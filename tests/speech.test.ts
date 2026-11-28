import { afterEach, describe, expect, it, vi } from 'vitest';
import { BilingualSpeechEngine } from '../src/audio/BilingualSpeechEngine';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('animal pronunciation', () => {
  it('finishes all selected languages before starting an end-of-level celebration', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('window', globalThis);
    const clips: FakeAudio[] = [];
    class FakeAudio {
      onended: (() => void) | null = null;
      constructor(readonly url: string) { clips.push(this); }
      play() { return Promise.resolve(); }
    }
    vi.stubGlobal('Audio', FakeAudio);

    const speech = new BilingualSpeechEngine();
    speech.setSelectedLanguages(['vi', 'en', 'zh']);
    speech.speakRescued('rabbit');
    speech.speakCelebration('celebrate');

    for (const [index, lang] of ['vi', 'en', 'zh'].entries()) {
      expect(clips[index].url).toContain(`/${lang}/rabbit.mp3`);
      expect(clips).toHaveLength(index + 1);
      clips[index].onended?.();
      await vi.advanceTimersByTimeAsync(260);
    }
    expect(clips[3].url).toContain('/vi/celebrate.mp3');
  });

  it('uses the Mandarin voice explicitly and skips fallback if only Cantonese is available', async () => {
    let voices = [{ lang: 'yue-HK' }, { lang: 'zh-CN' }];
    const speak = vi.fn();
    const done = vi.fn();
    vi.stubGlobal('window', {
      speechSynthesis: { cancel: vi.fn(), getVoices: () => voices, speak },
    });
    vi.stubGlobal('SpeechSynthesisUtterance', class {
      constructor(readonly text: string) {}
    });
    vi.stubGlobal('Audio', class {
      play() { return Promise.reject(new Error('Playback failed')); }
    });

    const speech = new BilingualSpeechEngine();
    speech.speakSingle('rabbit', 'zh');
    await Promise.resolve();
    expect(speak).toHaveBeenCalledWith(expect.objectContaining({ lang: 'zh-CN', voice: voices[1] }));

    voices = [{ lang: 'yue-HK' }];
    speech.speakSingle('rabbit', 'zh', undefined, done);
    await Promise.resolve();
    expect(speak).toHaveBeenCalledTimes(1);
    expect(done).toHaveBeenCalledOnce();
  });
});
