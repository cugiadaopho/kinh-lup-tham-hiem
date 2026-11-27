import { WORLD_WIDTH, getAnimalById, type AnimalConfig, type VoiceStyle } from '../data/biomes';
import type { AnimalId } from '../core/EventBus';

/**
 * Multi-Biome Child-Safe Procedural Web Audio Engine:
 * - Soft dynamics compressor + low-pass (< 9.2 kHz) for young ears (-18 LUFS target)
 * - Stereo panning based on world X position
 * - Dynamic 92 BPM C-Major Camp Orchestra driven by whatever Biome is currently active!
 */
export class FoleyAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private muted = false;
  private ambienceStarted = false;

  private activeAnimals: AnimalConfig[] = [];
  private activeStems = new Set<string>();
  private stepIndex = 0;
  private stepTimer = 0;
  private readonly stepDuration = 60 / 92 / 2;
  private campPlaying = false;
  private backgroundSuspended = false;

  getContext(): AudioContext | null {
    return this.ctx;
  }

  suspendForBackground(): void {
    this.backgroundSuspended = true;
    if (this.ctx && this.ctx.state === 'running') {
      void this.ctx.suspend().catch(() => {});
    }
  }

  resumeFromBackground(): void {
    this.backgroundSuspended = false;
    if (this.ctx && this.ctx.state === 'suspended' && !this.muted) {
      void this.ctx.resume().catch(() => {});
    }
  }

  setActiveBiomeAnimals(animals: AnimalConfig[]): void {
    this.activeAnimals = animals;
    this.activeStems.clear();
    this.campPlaying = false;
  }

  unlock(): void {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.filterNode = this.ctx.createBiquadFilter();
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.value = 9200;

      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.knee.value = 18;
      comp.ratio.value = 4;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.42;

      this.filterNode.connect(comp);
      comp.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    if (!this.ambienceStarted) {
      this.ambienceStarted = true;
      this.startGentleWoodlandBreeze();
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.42, this.ctx.currentTime, 0.08);
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  private panForX(worldX: number): StereoPannerNode | null {
    if (!this.ctx || !this.filterNode) return null;
    if (typeof this.ctx.createStereoPanner !== 'function') return null;
    const pan = this.ctx.createStereoPanner();
    const norm = Math.max(-0.75, Math.min(0.75, (worldX / WORLD_WIDTH) * 1.5 - 0.75));
    pan.pan.value = norm;
    pan.connect(this.filterNode);
    return pan;
  }

  private outNode(worldX = WORLD_WIDTH / 2): AudioNode | null {
    return this.panForX(worldX) ?? this.filterNode;
  }

  private startGentleWoodlandBreeze(): void {
    if (!this.ctx || !this.filterNode) return;
    const bufferSize = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.996 * b0 + white * 0.03;
      b1 = 0.985 * b1 + white * 0.04;
      data[i] = (b0 + b1) * 0.35;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const band = this.ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = 420;
    band.Q.value = 0.7;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.06;

    noise.connect(band);
    band.connect(gain);
    gain.connect(this.filterNode);
    noise.start();
  }

  playWoodClick(worldX = 800): void {
    if (!this.ctx || this.muted) return;
    const out = this.outNode(worldX);
    if (!out) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.065);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  playWindWhoosh(): void {
    if (!this.ctx || this.muted) return;
    const out = this.outNode(800);
    if (!out) return;
    const now = this.ctx.currentTime;
    const len = this.ctx.sampleRate * 1.6;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.5;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 2.4;
    bp.frequency.setValueAtTime(260, now);
    bp.frequency.exponentialRampToValueAtTime(1100, now + 0.65);
    bp.frequency.exponentialRampToValueAtTime(340, now + 1.55);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.22, now + 0.45);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.55);

    src.connect(bp);
    bp.connect(g);
    g.connect(out);
    src.start(now);
  }

  playHeartbeat(proximity01: number, worldX: number): void {
    if (!this.ctx || this.muted) return;
    const out = this.outNode(worldX);
    if (!out) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    const baseFreq = 95 + proximity01 * 55;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.11);
    const vol = 0.06 + proximity01 * 0.16;
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  playBubblePop(worldX: number): void {
    if (!this.ctx || this.muted) return;
    const out = this.outNode(worldX);
    if (!out) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    const start = 360 + Math.random() * 240;
    osc.frequency.setValueAtTime(start, now);
    osc.frequency.exponentialRampToValueAtTime(start * 2.2, now + 0.07);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  playLeafRustle(worldX: number): void {
    if (!this.ctx || this.muted) return;
    const out = this.outNode(worldX);
    if (!out) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.14);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 1800 + Math.random() * 900;
    hp.Q.value = 1.4;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

    src.connect(hp);
    hp.connect(g);
    g.connect(out);
    src.start(now);
  }

  playCrunch(worldX: number): void {
    if (!this.ctx || this.muted) return;
    [0, 0.13, 0.27].forEach((offset) => {
      if (!this.ctx) return;
      const out = this.outNode(worldX);
      if (!out) return;
      const now = this.ctx.currentTime + offset;
      const len = Math.floor(this.ctx.sampleRate * 0.09);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.ctx.createBufferSource();
      src.buffer = buf;

      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1250 + Math.random() * 350;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

      src.connect(bp);
      bp.connect(g);
      g.connect(out);
      src.start(now);
    });
  }

  playHollowKnock(worldX = 940): void {
    if (!this.ctx || this.muted) return;
    const out = this.outNode(worldX);
    if (!out) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(290, now);
    osc.frequency.exponentialRampToValueAtTime(145, now + 0.08);
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  playTongueZap(worldX = 600): void {
    if (!this.ctx || this.muted) return;
    const out = this.outNode(worldX);
    if (!out) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.09);
    osc.frequency.exponentialRampToValueAtTime(620, now + 0.18);
    g.gain.setValueAtTime(0.2, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(g);
    g.connect(out);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  playAnimalVoice(id: AnimalId, worldX = 800): void {
    if (!this.ctx || this.muted) return;
    const out = this.outNode(worldX);
    if (!out) return;
    const style: VoiceStyle = getAnimalById(id)?.voiceStyle ?? 'hop_chime';
    const now = this.ctx.currentTime;

    if (style === 'croak') {
      [0, 0.16].forEach((delay, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(idx === 0 ? 190 : 230, now + delay);
        osc.frequency.exponentialRampToValueAtTime(idx === 0 ? 340 : 410, now + delay + 0.11);
        g.gain.setValueAtTime(0.22, now + delay);
        g.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.13);
        osc.connect(g);
        g.connect(out);
        osc.start(now + delay);
        osc.stop(now + delay + 0.14);
      });
    } else if (style === 'hoot') {
      [0, 0.24].forEach((delay, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(idx === 0 ? 520 : 440, now + delay);
        osc.frequency.exponentialRampToValueAtTime(idx === 0 ? 480 : 392, now + delay + (idx === 0 ? 0.16 : 0.36));
        g.gain.setValueAtTime(0.001, now + delay);
        g.gain.linearRampToValueAtTime(0.22, now + delay + 0.05);
        g.gain.exponentialRampToValueAtTime(0.001, now + delay + (idx === 0 ? 0.18 : 0.4));
        osc.connect(g);
        g.connect(out);
        osc.start(now + delay);
        osc.stop(now + delay + 0.42);
      });
    } else if (style === 'buzz') {
      // Friendly warm bumblebee hum-chime
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(280, now + 0.14);
      osc.frequency.linearRampToValueAtTime(240, now + 0.3);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.09, now + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(g);
      g.connect(out);
      osc.start(now);
      osc.stop(now + 0.34);
    } else if (style === 'flutter' || style === 'twinkle') {
      const notes = style === 'twinkle' ? [880, 1046.5, 1318.5, 1567.98] : [659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((f, i) => this.playTone(f, now + i * 0.06, 0.28, 'sine', 0.13, out));
    } else if (style === 'chatter') {
      [920, 1180, 980, 1320].forEach((f, i) => this.playTone(f, now + i * 0.05, 0.09, 'triangle', 0.15, out));
    } else if (style === 'shimmer') {
      [523.25, 659.25, 783.99, 987.77, 1174.66].forEach((f, i) => this.playTone(f, now + i * 0.055, 0.24, 'sine', 0.13, out));
    } else if (style === 'giggle') {
      [587, 740, 880, 987].forEach((f, i) => this.playTone(f, now + i * 0.06, 0.11, 'triangle', 0.14, out));
    } else {
      [660, 880, 1046].forEach((f, i) => this.playTone(f, now + i * 0.07, 0.14, 'sine', 0.14, out));
    }
  }

  playPeekabooFanfare(worldX = 800): void {
    if (!this.ctx || this.muted) return;
    const out = this.outNode(worldX);
    if (!out) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
      this.playTone(freq, now + i * 0.075, 0.55, 'triangle', 0.16, out);
    });
  }

  playCameraShutter(): void {
    if (!this.ctx || this.muted) return;
    this.playWoodClick(800);
    const out = this.outNode(800);
    if (!out) return;
    this.playTone(1046.5, this.ctx.currentTime + 0.07, 0.25, 'sine', 0.14, out);
  }

  playLanternGrandBloom(): void {
    if (!this.ctx || this.muted) return;
    const out = this.outNode(800);
    if (!out) return;
    const now = this.ctx.currentTime;
    [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      this.playTone(f, now + i * 0.09, 1.1, 'sine', 0.16, out);
      this.playTone(f * 0.5, now + i * 0.09, 1.1, 'triangle', 0.08, out);
    });
  }

  private playTone(
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    dest: AudioNode,
  ): void {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    g.gain.setValueAtTime(0.001, startTime);
    g.gain.linearRampToValueAtTime(volume, startTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    osc.connect(g);
    g.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  enableCampOrchestra(enabled: boolean): void {
    this.campPlaying = enabled;
    if (enabled && this.activeStems.size === 0) {
      this.activeStems.add('mushroom');
      const climaxAnimal = this.activeAnimals.find((a) => a.interaction === 'sky_climax');
      if (climaxAnimal) this.activeStems.add(climaxAnimal.id);
    }
  }

  toggleCampStem(stemId: string): boolean {
    if (this.activeStems.has(stemId)) {
      this.activeStems.delete(stemId);
      return false;
    }
    this.activeStems.add(stemId);
    this.campPlaying = true;
    return true;
  }

  update(dtSeconds: number): void {
    if (!this.campPlaying || !this.ctx || this.muted || this.backgroundSuspended || this.activeStems.size === 0) {
      return;
    }
    this.stepTimer += dtSeconds;
    if (this.stepTimer < this.stepDuration) return;
    this.stepTimer -= this.stepDuration;

    const now = this.ctx.currentTime;
    const out = this.outNode(800);
    if (!out) return;

    for (const animal of this.activeAnimals) {
      if (!this.activeStems.has(animal.id)) continue;
      const freq = animal.campNotes[this.stepIndex % animal.campNotes.length];
      if (freq > 0) {
        const wave: OscillatorType = animal.interaction === 'sky_climax' ? 'sine' : 'triangle';
        this.playTone(freq, now, 0.34, wave, 0.11, out);
      }
    }

    if (this.activeStems.has('mushroom')) {
      const mNotes = [392.0, 0, 523.25, 0, 440.0, 0, 392.0, 523.25];
      const f = mNotes[this.stepIndex % mNotes.length];
      if (f > 0) this.playTone(f, now, 0.22, 'sine', 0.09, out);
    }

    if (this.activeStems.has('chime')) {
      const cNotes = [1046.5, 0, 0, 1174.66, 0, 1318.5, 0, 0];
      const f = cNotes[this.stepIndex % cNotes.length];
      if (f > 0) this.playTone(f, now, 0.55, 'sine', 0.06, out);
    }

    this.stepIndex = (this.stepIndex + 1) % 8;
  }
}
