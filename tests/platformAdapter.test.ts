import { describe, expect, it, vi } from 'vitest';
import {
  CapacitorPlatformAdapter,
  STORAGE_KEY_V2,
  STORAGE_KEY_V3,
  WebPlatformAdapter,
  createDefaultSave,
  getBiomeProgress,
} from '../src/core/PlatformAdapter';

function createMemoryStorage(seed: Record<string, string> = {}) {
  const data = new Map<string, string>(Object.entries(seed));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
  };
}

describe('PlatformAdapter Multi-Language Save v3, v2 Migration & Capacitor Bridge', () => {
  it('returns clean default multi-biome & bilingual save when storage is empty', () => {
    const store = createMemoryStorage();
    const adapter = new WebPlatformAdapter(store);
    const save = adapter.loadSave();

    expect(save.muted).toBe(false);
    expect(save.selectedLanguages).toEqual(['vi', 'en']);
    expect(getBiomeProgress(save, 'forest').rescuedAnimals).toEqual([]);
    expect(getBiomeProgress(save, 'garden').rescuedAnimals).toEqual([]);
  });

  it('migrates legacy v2 single-biome save & legacy speechMode into selectedLanguages', () => {
    const store = createMemoryStorage({
      [STORAGE_KEY_V2]: JSON.stringify({
        rescuedAnimals: ['rabbit', 'squirrel', 'owl'],
        animalStickers: { rabbit: ['flower_crown'] },
        nightLit: true,
        muted: true,
        speechMode: 'en',
      }),
    });
    const adapter = new WebPlatformAdapter(store);
    const migrated = adapter.loadSave();

    expect(migrated.muted).toBe(true);
    expect(migrated.selectedLanguages).toEqual(['en']);
    expect(migrated.biomes.forest?.rescuedAnimals).toEqual(['rabbit', 'squirrel', 'owl']);
    expect(migrated.biomes.forest?.nightLit).toBe(true);
    expect(migrated.biomes.garden?.rescuedAnimals).toEqual([]);
    expect(migrated.animalStickers.rabbit).toEqual(['flower_crown']);
    expect(store.getItem(STORAGE_KEY_V3)).not.toBeNull();
  });

  it('persists up to 3 selected languages and clamps invalid / excessive entries safely', () => {
    const store = createMemoryStorage({
      [STORAGE_KEY_V3]: JSON.stringify({
        biomes: { forest: { rescuedAnimals: ['rabbit'], nightLit: false } },
        animalStickers: {},
        muted: false,
        selectedLanguages: ['vi', 'en', 'ja', 'ko'],
      }),
    });
    const adapter = new WebPlatformAdapter(store);
    const loaded = adapter.loadSave();
    expect(loaded.selectedLanguages).toEqual(['vi', 'en', 'ja']);

    loaded.selectedLanguages = ['fr', 'de', 'es'];
    adapter.persistSave(loaded);
    expect(adapter.loadSave().selectedLanguages).toEqual(['fr', 'de', 'es']);
  });

  it('routes Capacitor native haptics & preferences cleanly on iOS/Android bridge', () => {
    const impact = vi.fn().mockResolvedValue(undefined);
    const notification = vi.fn().mockResolvedValue(undefined);
    const setPref = vi.fn().mockResolvedValue(undefined);

    const capAdapter = new CapacitorPlatformAdapter({
      isNativePlatform: () => true,
      getPlatform: () => 'ios',
      Plugins: {
        Haptics: { impact, notification },
        Preferences: { set: setPref },
      },
    });

    expect(capAdapter.platformName).toBe('ios');
    capAdapter.triggerHaptic('pop');
    capAdapter.triggerHaptic('celebrate');
    capAdapter.persistSave(createDefaultSave());

    expect(impact).toHaveBeenCalledWith({ style: 'MEDIUM' });
    expect(notification).toHaveBeenCalledWith({ type: 'SUCCESS' });
    expect(setPref).toHaveBeenCalledTimes(1);
  });
});
