import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  BIOMES,
  CHAPTERS,
  DEFAULT_SELECTED_LANGUAGES,
  MAX_SELECTED_LANGUAGES,
  SUPPORTED_LANGUAGES,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  getAnimalById,
  getAnimalName,
  getBiomeById,
  getBiomesByChapter,
  getUnlockedBiomes,
  normalizeSelectedLanguages,
  type InteractionKind,
} from '../src/data/biomes';

const PUBLIC_DIR = resolve(process.cwd(), 'public');
const REQUIRED_INTERACTIONS: InteractionKind[] = [
  'drag_feed',
  'knock_and_feed',
  'swipe_clear',
  'rub_clean',
  'tap_bloom',
  'sky_climax',
];

describe('12-World / 3-Chapter / 72-Animal / 8-Language Data Integrity & On-Disk Asset Verification', () => {
  it('enforces 1 to MAX_SELECTED_LANGUAGES (3) selection rules cleanly', () => {
    expect(SUPPORTED_LANGUAGES).toHaveLength(8);
    expect(MAX_SELECTED_LANGUAGES).toBe(3);
    expect(normalizeSelectedLanguages([])).toEqual(DEFAULT_SELECTED_LANGUAGES);
    expect(normalizeSelectedLanguages(['ja'])).toEqual(['ja']);
    expect(normalizeSelectedLanguages(['vi', 'en', 'ja', 'ko', 'fr'])).toEqual(['vi', 'en', 'ja']);
    expect(normalizeSelectedLanguages(['zh', 'zh', 'invalid', 'de'])).toEqual(['zh', 'de']);
  });

  it('registers all 3 chapters (4 worlds each = 12 unlocked worlds) with valid maps on disk', () => {
    expect(CHAPTERS).toHaveLength(3);
    expect(BIOMES).toHaveLength(12);
    expect(getUnlockedBiomes()).toHaveLength(12);

    for (const ch of CHAPTERS) {
      expect(getBiomesByChapter(ch.id)).toHaveLength(4);
      const mapPath = resolve(PUBLIC_DIR, ch.mapBgUrl.replace(/^\.\//, ''));
      expect(existsSync(mapPath), `Missing chapter map: ${ch.mapBgUrl}`).toBe(true);
    }

    const biomeIds = new Set<string>();
    for (const biome of BIOMES) {
      expect(biomeIds.has(biome.id)).toBe(false);
      biomeIds.add(biome.id);
      expect(biome.nameVi.trim().length).toBeGreaterThan(0);
      expect(biome.nameEn.trim().length).toBeGreaterThan(0);
      expect(biome.mapX).toBeGreaterThan(0);
      expect(biome.mapX).toBeLessThan(WORLD_WIDTH);
      expect(biome.mapY).toBeGreaterThan(0);
      expect(biome.mapY).toBeLessThan(WORLD_HEIGHT);
      expect(getBiomeById(biome.id).id).toBe(biome.id);
    }
  });

  it('guarantees all 12 worlds have 6 unique animals (72 total) with all 8 localized names & 6 archetypes', () => {
    const globalAnimalIds = new Set<string>();

    for (const biome of getUnlockedBiomes()) {
      expect(biome.animals).toHaveLength(6);

      const interactions = new Set<InteractionKind>();
      for (const animal of biome.animals) {
        expect(globalAnimalIds.has(animal.id)).toBe(false);
        globalAnimalIds.add(animal.id);

        expect(animal.biomeId).toBe(biome.id);
        expect(getAnimalById(animal.id)?.id).toBe(animal.id);

        for (const lang of SUPPORTED_LANGUAGES) {
          const localized = getAnimalName(animal, lang.code);
          expect(localized.trim().length, `Missing ${lang.code} name for ${animal.id}`).toBeGreaterThan(0);
        }

        expect(animal.hideX).toBeGreaterThanOrEqual(80);
        expect(animal.hideX).toBeLessThanOrEqual(WORLD_WIDTH - 80);
        expect(animal.hideY).toBeGreaterThanOrEqual(80);
        expect(animal.hideY).toBeLessThanOrEqual(WORLD_HEIGHT - 60);
        expect(animal.campX).toBeGreaterThanOrEqual(80);
        expect(animal.campX).toBeLessThanOrEqual(WORLD_WIDTH - 80);
        expect(animal.campY).toBeGreaterThanOrEqual(80);
        expect(animal.campY).toBeLessThanOrEqual(WORLD_HEIGHT - 60);

        interactions.add(animal.interaction);
      }

      for (const kind of REQUIRED_INTERACTIONS) {
        expect(interactions.has(kind), `Missing ${kind} in biome ${biome.id}`).toBe(true);
      }
    }

    expect(globalAnimalIds.size).toBe(72);
  });

  it('verifies all 12 backdrops, 72 WebP sprites, and all 672 MP3 voiceovers (8 languages) exist on disk', () => {
    for (const biome of getUnlockedBiomes()) {
      const bgDiskPath = resolve(PUBLIC_DIR, biome.bgUrl.replace(/^\.\//, ''));
      expect(existsSync(bgDiskPath), `Missing backdrop: ${biome.bgUrl}`).toBe(true);

      for (const lang of SUPPORTED_LANGUAGES) {
        const celebPath = resolve(PUBLIC_DIR, `assets/voices/${lang.code}/${biome.celebrateClipKey}.mp3`);
        expect(existsSync(celebPath), `Missing celebration voice: ${celebPath}`).toBe(true);
      }

      for (const animal of biome.animals) {
        const spriteDiskPath = resolve(PUBLIC_DIR, animal.spriteUrl.replace(/^\.\//, ''));
        expect(existsSync(spriteDiskPath), `Missing animal sprite: ${animal.spriteUrl}`).toBe(true);

        for (const lang of SUPPORTED_LANGUAGES) {
          const voicePath = resolve(PUBLIC_DIR, `assets/voices/${lang.code}/${animal.id}.mp3`);
          expect(existsSync(voicePath), `Missing voice clip: ${voicePath}`).toBe(true);
        }
      }
    }
  });
});
