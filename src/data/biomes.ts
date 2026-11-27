import type { AnimalId, BiomeId, ChapterId } from '../core/EventBus';
import { BAMBOO_BIOME } from './biomes/bamboo';
import { CLOUD_BIOME } from './biomes/cloud';
import { CORAL_BIOME } from './biomes/coral';
import { DESERT_BIOME } from './biomes/desert';
import { DINO_BIOME } from './biomes/dino';
import { FARM_BIOME } from './biomes/farm';
import { FOREST_BIOME } from './biomes/forest';
import { GARDEN_BIOME } from './biomes/garden';
import { LOTUS_BIOME } from './biomes/lotus';
import { RAINFOREST_BIOME } from './biomes/rainforest';
import { SAVANNA_BIOME } from './biomes/savanna';
import { SNOW_BIOME } from './biomes/snow';
import type { LangCode } from './languages';
import type { AnimalConfig, BiomeConfig, ChapterConfig } from './types';

export * from './languages';
export * from './types';
export * from './biomeVariants';

/** All 3 Storybook Archipelago Chapters (4 Worlds per Chapter = 12 Worlds / 72 Animals!) */
export const CHAPTERS: ChapterConfig[] = [
  {
    id: 1,
    nameVi: 'Chương 1: Quần Đảo Bốn Mùa',
    nameEn: 'Chapter 1: Four Seasons Isles',
    mapBgUrl: './assets/world_map_bg.webp',
    accentColor: 0x62a847,
    auroraHex: '#9FFFD8',
  },
  {
    id: 2,
    nameVi: 'Chương 2: Hành Trình Hoang Dã',
    nameEn: 'Chapter 2: Wild Horizons',
    mapBgUrl: './assets/world_map_ch2.webp',
    accentColor: 0xe69b38,
    auroraHex: '#FFE499',
  },
  {
    id: 3,
    nameVi: 'Chương 3: Miền Đất Thần Tiên',
    nameEn: 'Chapter 3: Enchanted Realms',
    mapBgUrl: './assets/world_map_ch3.webp',
    accentColor: 0xb585e8,
    auroraHex: '#FFD2F2',
  },
];

/** Complete 12-World / 72-Animal Master Catalog! */
export const BIOMES: BiomeConfig[] = [
  // Chapter 1
  FOREST_BIOME,
  GARDEN_BIOME,
  CORAL_BIOME,
  SNOW_BIOME,
  // Chapter 2
  SAVANNA_BIOME,
  FARM_BIOME,
  RAINFOREST_BIOME,
  DESERT_BIOME,
  // Chapter 3
  LOTUS_BIOME,
  DINO_BIOME,
  BAMBOO_BIOME,
  CLOUD_BIOME,
];

export function getChapterById(id: ChapterId): ChapterConfig {
  return CHAPTERS.find((c) => c.id === id) ?? CHAPTERS[0];
}

export function getBiomesByChapter(chapter: ChapterId): BiomeConfig[] {
  return BIOMES.filter((b) => b.chapter === chapter);
}

export function getBiomeById(id: BiomeId): BiomeConfig {
  return BIOMES.find((b) => b.id === id) ?? BIOMES[0];
}

export function getUnlockedBiomes(): BiomeConfig[] {
  return BIOMES.filter((b) => b.unlocked);
}

export function getAnimalById(id: AnimalId): AnimalConfig | undefined {
  for (const biome of BIOMES) {
    const found = biome.animals.find((a) => a.id === id);
    if (found) return found;
  }
  return undefined;
}

export function getAnimalName(animal: AnimalConfig, lang: LangCode): string {
  return animal.names[lang] ?? animal.nameEn ?? animal.nameVi;
}
