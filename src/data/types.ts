import type { AnimalId, BiomeId, ChapterId, StickerId } from '../core/EventBus';
import type { LangCode } from './languages';

export const WORLD_WIDTH = 1600;
export const WORLD_HEIGHT = 900;

/**
 * 6 Universal Kid-Proof 1-Gesture Interaction Archetypes powering all 12 Biomes / 72 Animals!
 * Every archetype supports forgiving touch + mouse (both drag/swipe/rub AND single-tap assist!).
 */
export type InteractionKind =
  | 'drag_feed'       // Drag or tap 1 yummy treat into hiding spot
  | 'knock_and_feed'  // Tap 2x to knock hollow/shell -> drag or tap 3 treats
  | 'swipe_clear'     // Swipe or tap 6 fluttering covers
  | 'rub_clean'       // Rub or tap away 5 mud/dew spots on hidden animal
  | 'tap_bloom'       // Reveal animal -> 3 glowing props bloom -> tap 2
  | 'sky_climax';     // Act 3 Climax: Drag or tap Sun down -> Sunset -> Starlight Night Finale!

export type XRayHabitatKind =
  | 'burrow'
  | 'oak_hollow'
  | 'leaf_nest'
  | 'water'
  | 'canopy_glow'
  | 'snail_shell'
  | 'sandstone_cave'
  | 'ice_cave'
  | 'coral_grotto'
  | 'moss_den'
  | 'stone_cave'
  | 'cloud_cushion'
  | 'star_cloud_nest';

export type PropVisualKind =
  | 'carrot'
  | 'cookie_crumb'
  | 'acorn'
  | 'dewdrop'
  | 'autumn_leaf'
  | 'blossom_petal'
  | 'lotus'
  | 'clover_pad'
  | 'berry'
  | 'flower_bud'
  // Bespoke themed props across Chapters 1, 2 & 3!
  | 'pearl_shell'
  | 'sea_pearl'
  | 'seaweed_frond'
  | 'sea_anemone_bud'
  | 'silver_fish'
  | 'snowflake'
  | 'frost_berry'
  | 'savanna_melon'
  | 'acacia_pod'
  | 'savanna_grass'
  | 'farm_apple'
  | 'banana'
  | 'tropical_leaf'
  | 'golden_date'
  | 'dino_fruit'
  | 'bamboo_shoot'
  | 'star_fruit';

export type CoverVisualKind =
  | 'lotus'
  | 'clover_pad'
  | 'clam_pad'
  | 'ice_floe'
  | 'cloud_pad'
  | 'sandstone_slab'
  | 'reeds_tuft'
  | 'moss_stone'
  | 'snow_drift';

export type SurfaceClueKind = 'auto' | 'sparkles' | 'rustle_leaves' | 'ripples' | 'eyes' | 'firefly_dots' | 'paw_tracks';

export interface HideSpotVariant {
  hideX: number;
  hideY: number;
  propHome?: { x: number; y: number };
  subPropPositions?: [number, number][];
}

export type VoiceStyle = 'hop_chime' | 'chatter' | 'giggle' | 'croak' | 'shimmer' | 'hoot' | 'buzz' | 'flutter' | 'twinkle';

export interface ChapterConfig {
  id: ChapterId;
  nameVi: string;
  nameEn: string;
  mapBgUrl: string;
  accentColor: number;
  auroraHex: string;
}

export interface AnimalConfig {
  id: AnimalId;
  biomeId: BiomeId;
  order: number;
  nameVi: string;
  nameEn: string;
  /** Localized child-friendly display names across all 8 supported languages */
  names: Record<LangCode, string>;
  spriteUrl: string;
  hideX: number;
  hideY: number;
  campX: number;
  campY: number;
  forestScale: number;
  stickerAnchorY: number;
  discoverRadius: number;
  heartbeatRadius: number;
  interaction: InteractionKind;
  xrayHabitat: XRayHabitatKind;
  propVisual?: PropVisualKind;
  coverVisual?: CoverVisualKind;
  propHome?: { x: number; y: number };
  subPropPositions?: [number, number][];
  /** Alternate biologically valid hiding anchors so fresh plays / replays creatively shift hiding spots */
  hideVariants?: HideSpotVariant[];
  /** Custom subtle surface hint style matching this species & biome */
  surfaceClueKind?: SurfaceClueKind;
  unlockAfterCount?: number;
  campNotes: number[];
  accentColor: number;
  voiceStyle: VoiceStyle;
  colorShiftOnBloom?: boolean;
}

export interface BiomeConfig {
  id: BiomeId;
  chapter: ChapterId;
  order: number;
  nameVi: string;
  nameEn: string;
  unlocked: boolean;
  /** Island hotspot coordinates on 1600x900 Chapter World Map */
  mapX: number;
  mapY: number;
  mapHitRx: number;
  mapHitRy: number;
  bgUrl: string;
  celebrateClipKey: string;
  lanternPos: { x: number; y: number };
  sunStartPos: { x: number; y: number };
  sunSetPos: { x: number; y: number };
  mushroomPos: { x: number; y: number };
  chimePos: { x: number; y: number };
  pawClues?: [number, number][];
  pondRippleArea?: { x: number; y: number };
  bloomFlowers: [number, number, number][];
  theme: {
    sunsetColor: number;
    nightColor: number;
    pollenHex: string;
    fireflyHex: string;
    lanternGlowHex: string;
  };
  animals: AnimalConfig[];
}

export interface StickerConfig {
  id: StickerId;
  offsetX: number;
  offsetY: number;
}

export const FIELD_GUIDE_STICKERS: StickerConfig[] = [
  { id: 'flower_crown', offsetX: 0, offsetY: -10 },
  { id: 'leaf_hat', offsetX: 4, offsetY: -16 },
  { id: 'berry', offsetX: 88, offsetY: 125 },
];
