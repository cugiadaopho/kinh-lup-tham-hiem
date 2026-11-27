import {
  DEFAULT_SELECTED_LANGUAGES,
  normalizeSelectedLanguages,
  type LangCode,
} from '../data/languages';
import type { AnimalId, BiomeId, StickerId } from './EventBus';

export interface BiomeProgress {
  rescuedAnimals: AnimalId[];
  nightLit: boolean;
  /** Persistent ecological hiding-spot variant seed (increments when player taps Replay/Shuffle!) */
  variantSeed?: number;
}

export interface SaveState {
  biomes: Partial<Record<BiomeId, BiomeProgress>>;
  animalStickers: Record<string, StickerId[]>;
  muted: boolean;
  /** 1 to 3 active display & pronunciation languages chosen in Parent Settings */
  selectedLanguages: LangCode[];
}

export type HapticStyle = 'heartbeat' | 'light' | 'pop' | 'celebrate';

export interface IPlatformAdapter {
  readonly platformName: 'web' | 'ios' | 'android';
  loadSave(): SaveState;
  persistSave(state: SaveState): void;
  resetSave(): SaveState;
  triggerHaptic(style: HapticStyle, intensity?: number): void;
  /** Subscribe to OS-level app pause/resume events (mobile backgrounding & tab switching) */
  onLifecycleChange?(handler: (isActive: boolean) => void): () => void;
}

export const STORAGE_KEY_V3 = 'kinh_lup_tham_hiem_save_v3';
export const STORAGE_KEY_V2 = 'kinh_lup_tham_hiem_save_v2';

export function createDefaultSave(): SaveState {
  return {
    biomes: {
      forest: { rescuedAnimals: [], nightLit: false },
      garden: { rescuedAnimals: [], nightLit: false },
    },
    animalStickers: {},
    muted: false,
    selectedLanguages: [...DEFAULT_SELECTED_LANGUAGES],
  };
}

export function getBiomeProgress(state: SaveState, biomeId: BiomeId): BiomeProgress {
  let entry = state.biomes[biomeId];
  if (!entry) {
    entry = { rescuedAnimals: [], nightLit: false };
    state.biomes[biomeId] = entry;
  }
  return entry;
}

function migrateLegacySpeechMode(speechMode?: string): LangCode[] {
  if (speechMode === 'vi') return ['vi'];
  if (speechMode === 'en') return ['en'];
  return [...DEFAULT_SELECTED_LANGUAGES];
}

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

/**
 * Multi-Biome Web/PWA Offline Adapter (0 cookies, 0 tracking, 100% local storage).
 * Automatically migrates legacy v2 saves and old `speechMode` preferences seamlessly into `selectedLanguages`.
 */
export class WebPlatformAdapter implements IPlatformAdapter {
  readonly platformName: 'web' | 'ios' | 'android' = 'web';

  constructor(private storage?: StorageLike) {}

  private getStore(): StorageLike | null {
    if (this.storage) return this.storage;
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
    return null;
  }

  loadSave(): SaveState {
    const store = this.getStore();
    if (!store) return createDefaultSave();
    try {
      const rawV3 = store.getItem(STORAGE_KEY_V3);
      if (rawV3) {
        const parsed = JSON.parse(rawV3) as Partial<SaveState> & { speechMode?: string };
        const selectedLanguages = Array.isArray(parsed.selectedLanguages)
          ? normalizeSelectedLanguages(parsed.selectedLanguages)
          : migrateLegacySpeechMode(parsed.speechMode);
        return {
          biomes:
            parsed.biomes && typeof parsed.biomes === 'object'
              ? parsed.biomes
              : createDefaultSave().biomes,
          animalStickers:
            parsed.animalStickers && typeof parsed.animalStickers === 'object'
              ? parsed.animalStickers
              : {},
          muted: Boolean(parsed.muted),
          selectedLanguages,
        };
      }

      // Seamless migration from v2 single-biome Forest save
      const rawV2 = store.getItem(STORAGE_KEY_V2);
      if (rawV2) {
        const old = JSON.parse(rawV2) as {
          rescuedAnimals?: string[];
          animalStickers?: Record<string, StickerId[]>;
          nightLit?: boolean;
          muted?: boolean;
          speechMode?: string;
        };
        const migrated = createDefaultSave();
        migrated.biomes.forest = {
          rescuedAnimals: Array.isArray(old.rescuedAnimals) ? old.rescuedAnimals : [],
          nightLit: Boolean(old.nightLit),
        };
        migrated.animalStickers = old.animalStickers ?? {};
        migrated.muted = Boolean(old.muted);
        migrated.selectedLanguages = migrateLegacySpeechMode(old.speechMode);
        this.persistSave(migrated);
        return migrated;
      }
      return createDefaultSave();
    } catch {
      return createDefaultSave();
    }
  }

  persistSave(state: SaveState): void {
    const store = this.getStore();
    if (!store) return;
    try {
      store.setItem(STORAGE_KEY_V3, JSON.stringify(state));
    } catch {
      // Ignore private browsing quota errors gracefully
    }
  }

  resetSave(): SaveState {
    const fresh = createDefaultSave();
    this.persistSave(fresh);
    return fresh;
  }

  triggerHaptic(style: HapticStyle, intensity = 0.5): void {
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
    const ua = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } })
      .userActivation;
    if (ua && !ua.hasBeenActive) return;
    try {
      if (style === 'heartbeat') {
        navigator.vibrate(Math.round(10 + intensity * 18));
      } else if (style === 'light') {
        navigator.vibrate(14);
      } else if (style === 'pop') {
        navigator.vibrate(24);
      } else if (style === 'celebrate') {
        navigator.vibrate([22, 45, 35, 45, 55]);
      }
    } catch {
      // No-op
    }
  }

  onLifecycleChange(handler: (isActive: boolean) => void): () => void {
    if (typeof document === 'undefined' || typeof window === 'undefined') return () => {};
    const onVis = () => handler(!document.hidden);
    const onPageHide = () => handler(false);
    const onPageShow = () => handler(true);
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('pageshow', onPageShow);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('pageshow', onPageShow);
    };
  }
}

interface CapacitorBridgeGlobal {
  isNativePlatform?: () => boolean;
  getPlatform?: () => string;
  Plugins?: {
    Haptics?: {
      impact?: (opts: { style: 'LIGHT' | 'MEDIUM' | 'HEAVY' }) => Promise<void>;
      notification?: (opts: { type: 'SUCCESS' | 'WARNING' | 'ERROR' }) => Promise<void>;
    };
    Preferences?: {
      set?: (opts: { key: string; value: string }) => Promise<void>;
    };
    App?: {
      addListener?: (
        event: 'appStateChange',
        cb: (state: { isActive: boolean }) => void,
      ) => Promise<{ remove: () => Promise<void> }>;
    };
  };
}

/**
 * Drop-in Capacitor iOS / Android Native Adapter:
 * - Zero extra npm dependency needed on Web builds (reads Capacitor global bridge automatically when packaged!)
 * - Drives native iPhone/iPad Taptic Engine (`@capacitor/haptics`), mirrors saves into `@capacitor/preferences`,
 *   and hooks native OS `appStateChange` for instant audio/ticker suspend on iOS & Android.
 */
export class CapacitorPlatformAdapter extends WebPlatformAdapter {
  override readonly platformName: 'ios' | 'android';

  constructor(private bridge: CapacitorBridgeGlobal) {
    super();
    this.platformName = bridge.getPlatform?.() === 'ios' ? 'ios' : 'android';
  }

  override persistSave(state: SaveState): void {
    super.persistSave(state);
    try {
      void this.bridge.Plugins?.Preferences?.set?.({
        key: STORAGE_KEY_V3,
        value: JSON.stringify(state),
      });
    } catch {
      // Fall back silently to WebView localStorage
    }
  }

  override triggerHaptic(style: HapticStyle, intensity = 0.5): void {
    const haptics = this.bridge.Plugins?.Haptics;
    if (haptics) {
      try {
        if (style === 'celebrate' && haptics.notification) {
          void haptics.notification({ type: 'SUCCESS' });
          return;
        }
        if (haptics.impact) {
          const level =
            style === 'pop' ? 'MEDIUM' : style === 'heartbeat' && intensity > 0.7 ? 'MEDIUM' : 'LIGHT';
          void haptics.impact({ style: level });
          return;
        }
      } catch {
        // Fall through
      }
    }
    super.triggerHaptic(style, intensity);
  }

  override onLifecycleChange(handler: (isActive: boolean) => void): () => void {
    const detachWeb = super.onLifecycleChange(handler);
    let nativeHandle: { remove: () => Promise<void> } | null = null;
    try {
      void this.bridge.Plugins?.App?.addListener?.('appStateChange', ({ isActive }) => {
        handler(isActive);
      }).then((h) => {
        nativeHandle = h;
      });
    } catch {
      // Ignore if App plugin is not bundled yet
    }
    return () => {
      detachWeb();
      void nativeHandle?.remove?.();
    };
  }
}

/** Auto-detect runtime environment and construct the optimal Platform Adapter */
export function createPlatformAdapter(): IPlatformAdapter {
  if (typeof window !== 'undefined') {
    const cap = (window as unknown as { Capacitor?: CapacitorBridgeGlobal }).Capacitor;
    if (cap?.isNativePlatform?.()) {
      return new CapacitorPlatformAdapter(cap);
    }
  }
  return new WebPlatformAdapter();
}
