import type { AnimalId } from '../core/EventBus';
import { DISCOVERY_HINTS, getDiscoveryHintKeys, type DiscoveryHint } from '../data/discoveryHints';
import {
  DEFAULT_SELECTED_LANGUAGES,
  getAnimalById,
  getAnimalName,
  getLanguageMeta,
  normalizeSelectedLanguages,
  type BiomeConfig,
  type LangCode,
} from '../data/biomes';

export type SpeechLang = LangCode;

const CELEBRATE_FALLBACK: Record<LangCode, string> = {
  vi: 'Hoan hô, chiếc đèn sao sáng rực rồi!',
  en: 'Hooray! The starlight lantern is glowing!',
  zh: '太棒啦，星星灯亮起来了！',
  ja: 'やったね！ほしのランタンがひかったよ！',
  ko: '와아, 별빛 등불이 반짝반짝 빛나요!',
  fr: 'Bravo ! La lanterne étoilée brille !',
  es: '¡Bravo! ¡La linterna de estrellas brilla!',
  de: 'Hurra! Die Sternenlaterne leuchtet!',
};

function normalizedLocale(locale: string): string {
  return locale.replace(/_/g, '-').toLowerCase();
}

function findFallbackVoice(voices: SpeechSynthesisVoice[], lang: LangCode): SpeechSynthesisVoice | undefined {
  const locale = normalizedLocale(getLanguageMeta(lang).bcp47);
  const exact = voices.find((voice) => normalizedLocale(voice.lang) === locale);
  if (exact) return exact;

  // Other Chinese locales can provide a Cantonese or Traditional Chinese voice.
  if (lang === 'zh') {
    return voices.find((voice) => /^(zh-hans(?:-cn)?|cmn(?:-hans)?-cn)$/.test(normalizedLocale(voice.lang)));
  }
  return voices.find((voice) => normalizedLocale(voice.lang).split('-')[0] === lang);
}

/**
 * Studio-Grade Multi-Language Cute Pronunciation Engine (Web Audio Buffer + 1–3 Active Languages):
 * - Decodes cute neural MP3 clips into native `AudioBuffer`s on the shared unlocked `AudioContext`
 * - Streams ONLY the active biome's voices for the currently selected 1–3 languages and releases unused buffers.
 * - Graceful 3-tier fallback: Web Audio Buffer -> HTMLAudioElement -> Web Speech API (BCP-47).
 */
export class BilingualSpeechEngine {
  private muted = false;
  private selectedLanguages: LangCode[] = [...DEFAULT_SELECTED_LANGUAGES];
  private bufferCache = new Map<string, AudioBuffer>();
  private pendingDecodes = new Map<string, Promise<AudioBuffer | null>>();
  private fallbackHtmlAudio = new Map<string, HTMLAudioElement>();

  private activeBufferSource: AudioBufferSourceNode | null = null;
  private activeHtmlAudio: HTMLAudioElement | null = null;
  private pendingTimer: number | null = null;
  private sequenceToken = 0;
  private speaking = false;
  private pendingCelebration: string | null = null;
  private resetSpeakingIndicator: (() => void) | null = null;

  constructor(private getAudioContext: () => AudioContext | null = () => null) {}

  setSelectedLanguages(langs: LangCode[]): void {
    this.selectedLanguages = normalizeSelectedLanguages(langs);
  }

  getSelectedLanguages(): LangCode[] {
    return [...this.selectedLanguages];
  }

  /** Lazy-preload & decode ONLY the active biome's voices for the active 1–3 languages */
  preloadBiomeVoices(biome: BiomeConfig): void {
    if (typeof window === 'undefined') return;
    const keys = [...biome.animals.map((a) => a.id), biome.celebrateClipKey];
    const allowed = new Set<string>();
    for (const item of keys) {
      for (const lang of this.selectedLanguages) {
        const key = `${lang}:${item}`;
        allowed.add(key);
        void this.ensureBufferLoaded(item, lang);
      }
    }
    for (const hint of getDiscoveryHintKeys(biome.id)) {
      allowed.add(`vi:${hint}`);
      void this.ensureBufferLoaded(hint, 'vi');
    }

    // Release voice buffers from previously visited biomes or deselected languages
    for (const cachedKey of Array.from(this.bufferCache.keys())) {
      if (!allowed.has(cachedKey)) {
        this.bufferCache.delete(cachedKey);
      }
    }
    for (const htmlKey of Array.from(this.fallbackHtmlAudio.keys())) {
      if (!allowed.has(htmlKey)) {
        this.fallbackHtmlAudio.delete(htmlKey);
      }
    }
  }

  /** Clear decoded voice buffers when returning to World Map */
  clearVoiceBuffers(): void {
    this.stop();
    this.bufferCache.clear();
    this.pendingDecodes.clear();
    this.fallbackHtmlAudio.clear();
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) this.stop();
  }

  stop(): void {
    this.sequenceToken++;
    this.speaking = false;
    this.pendingCelebration = null;
    this.resetSpeakingIndicator?.();
    this.resetSpeakingIndicator = null;
    if (this.pendingTimer !== null) {
      window.clearTimeout(this.pendingTimer);
      this.pendingTimer = null;
    }
    if (this.activeBufferSource) {
      try {
        this.activeBufferSource.onended = null;
        this.activeBufferSource.stop();
        this.activeBufferSource.disconnect();
      } catch {
        // Already stopped
      }
      this.activeBufferSource = null;
    }
    if (this.activeHtmlAudio) {
      try {
        this.activeHtmlAudio.pause();
        this.activeHtmlAudio.currentTime = 0;
        this.activeHtmlAudio.onended = null;
        this.activeHtmlAudio.onerror = null;
      } catch {
        // Ignore
      }
      this.activeHtmlAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }

  private async ensureBufferLoaded(clipName: string, lang: LangCode): Promise<AudioBuffer | null> {
    const key = `${lang}:${clipName}`;
    const existing = this.bufferCache.get(key);
    if (existing) return existing;

    const inflight = this.pendingDecodes.get(key);
    if (inflight) return inflight;

    const ctx = this.getAudioContext();
    if (!ctx || typeof fetch !== 'function') return null;

    const task = fetch(`./assets/voices/${lang}/${clipName}.mp3`)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((buf) => (buf ? ctx.decodeAudioData(buf.slice(0)) : null))
      .then((decoded) => {
        if (decoded && this.pendingDecodes.get(key) === task) this.bufferCache.set(key, decoded);
        return decoded;
      })
      .catch(() => null)
      .finally(() => {
        if (this.pendingDecodes.get(key) === task) this.pendingDecodes.delete(key);
      });

    this.pendingDecodes.set(key, task);
    return task;
  }

  private playClip(clipName: string, lang: LangCode, token: number, onDone: () => void): void {
    if (this.muted || token !== this.sequenceToken) {
      onDone();
      return;
    }

    const ctx = this.getAudioContext();
    const key = `${lang}:${clipName}`;
    const cachedBuf = this.bufferCache.get(key);

    if (ctx && cachedBuf) {
      this.playDecodedBuffer(ctx, cachedBuf, token, onDone);
      return;
    }

    if (ctx && typeof fetch === 'function') {
      void this.ensureBufferLoaded(clipName, lang).then((decoded) => {
        if (this.muted || token !== this.sequenceToken) {
          onDone();
          return;
        }
        if (decoded) {
          this.playDecodedBuffer(ctx, decoded, token, onDone);
        } else {
          this.playHtmlAudioFallback(clipName, lang, token, onDone);
        }
      });
      return;
    }

    this.playHtmlAudioFallback(clipName, lang, token, onDone);
  }

  private playDecodedBuffer(
    ctx: AudioContext,
    buffer: AudioBuffer,
    token: number,
    onDone: () => void,
  ): void {
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.value = 0.96;
    source.connect(gain);
    gain.connect(ctx.destination);

    this.activeBufferSource = source;
    let finished = false;
    const finishOnce = () => {
      if (finished) return;
      finished = true;
      source.onended = null;
      if (this.activeBufferSource === source) this.activeBufferSource = null;
      try {
        source.disconnect();
        gain.disconnect();
      } catch {
        // Ignore
      }
      if (token === this.sequenceToken) onDone();
    };

    source.onended = finishOnce;
    try {
      source.start(0);
    } catch {
      finishOnce();
    }
  }

  private playHtmlAudioFallback(clipName: string, lang: LangCode, token: number, onDone: () => void): void {
    const key = `${lang}:${clipName}`;
    const audio = this.fallbackHtmlAudio.get(key) ?? new Audio(`./assets/voices/${lang}/${clipName}.mp3`);
    this.fallbackHtmlAudio.set(key, audio);

    audio.currentTime = 0;
    audio.volume = 0.94;
    this.activeHtmlAudio = audio;

    let finished = false;
    const finishOnce = () => {
      if (finished) return;
      finished = true;
      audio.onended = null;
      audio.onerror = null;
      if (this.activeHtmlAudio === audio) this.activeHtmlAudio = null;
      onDone();
    };

    audio.onended = finishOnce;
    const useTTS = () => {
      if (finished || token !== this.sequenceToken) return;
      finished = true;
      audio.onended = null;
      audio.onerror = null;
      if (this.activeHtmlAudio === audio) this.activeHtmlAudio = null;
      this.speakFallbackTTS(clipName, lang, token, onDone);
    };
    audio.onerror = useTTS;

    void audio.play()?.catch(useTTS);
  }

  private speakFallbackTTS(clipName: string, lang: LangCode, token: number, onDone: () => void): void {
    if (
      this.muted ||
      token !== this.sequenceToken ||
      typeof window === 'undefined' ||
      !('speechSynthesis' in window)
    ) {
      onDone();
      return;
    }
    const cfg = getAnimalById(clipName);
    const text = clipName in DISCOVERY_HINTS
      ? DISCOVERY_HINTS[clipName as DiscoveryHint]
      : clipName.includes('celebrate')
      ? CELEBRATE_FALLBACK[lang]
      : cfg && getAnimalName(cfg, lang);
    try {
      const voice = findFallbackVoice(window.speechSynthesis.getVoices(), lang);
      if (!voice || !text) {
        onDone();
        return;
      }
      const utter = new SpeechSynthesisUtterance(text);
      utter.voice = voice;
      utter.lang = voice.lang;
      utter.rate = 0.88;
      utter.volume = 0.9;
      utter.onend = () => onDone();
      utter.onerror = () => onDone();
      window.speechSynthesis.speak(utter);
    } catch {
      onDone();
    }
  }

  /** Speak a single animal in a specific language (when tapping a language pill) */
  speakSingle(
    id: AnimalId,
    lang: LangCode,
    onStart?: (lang: LangCode) => void,
    onEnd?: () => void,
  ): void {
    if (this.muted) return;
    const celebration = this.pendingCelebration;
    this.stop();
    this.pendingCelebration = celebration;
    const token = this.sequenceToken;
    this.speaking = true;
    this.resetSpeakingIndicator = onEnd ?? null;
    onStart?.(lang);
    this.playClip(id, lang, token, () => {
      if (token === this.sequenceToken) this.finishSpeech();
    });
  }

  /** Speak a clip sequentially across all 1–3 currently selected languages */
  private speakSequence(
    clipName: string,
    langs: LangCode[],
    gapMs: number,
    onSpeakingLang?: (lang: LangCode | null) => void,
  ): void {
    if (this.muted || langs.length === 0) return;
    this.stop();
    const token = this.sequenceToken;
    this.speaking = true;
    this.resetSpeakingIndicator = () => onSpeakingLang?.(null);

    const playAt = (index: number) => {
      if (token !== this.sequenceToken) return;
      const lang = langs[index];
      onSpeakingLang?.(lang);
      this.playClip(clipName, lang, token, () => {
        if (token !== this.sequenceToken) return;
        if (index + 1 < langs.length) {
          onSpeakingLang?.(null);
          this.pendingTimer = window.setTimeout(() => {
            this.pendingTimer = null;
            playAt(index + 1);
          }, gapMs);
        } else {
          this.finishSpeech();
        }
      });
    };

    playAt(0);
  }

  speakRescued(id: AnimalId, onSpeakingLang?: (lang: LangCode | null) => void): void {
    this.speakSequence(id, this.selectedLanguages, 260, onSpeakingLang);
  }

  speakDiscoveryHint(hint: DiscoveryHint): void {
    this.speakSequence(hint, ['vi'], 0);
  }

  private finishSpeech(): void {
    this.speaking = false;
    this.resetSpeakingIndicator?.();
    this.resetSpeakingIndicator = null;
    const celebration = this.pendingCelebration;
    this.pendingCelebration = null;
    if (celebration) this.speakCelebration(celebration);
  }

  speakCelebration(celebrateClipKey = 'celebrate'): void {
    if (this.speaking) {
      this.pendingCelebration = celebrateClipKey;
      return;
    }
    this.speakSequence(celebrateClipKey, this.selectedLanguages, 300);
  }
}
