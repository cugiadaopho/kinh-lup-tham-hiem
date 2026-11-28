import { statSync } from 'node:fs';
import { Texture } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { BIOMES, WORLD_HEIGHT, WORLD_WIDTH, getEffectivePropPoints, resolveBiomeForSeed } from '../src/data/biomes';
import { DISCOVERY_HINTS, getDiscoveryHintKeys } from '../src/data/discoveryHints';
import { getDiscoveryPreviewPosition, PREVIEW_RADIUS } from '../src/ui/discoveryLayout';
import type { PainterlyTextures } from '../src/visuals/PainterlyTextures';
import { XRayLensController } from '../src/visuals/XRayLensController';

describe('discovery guide for each world', () => {
  for (const biome of BIOMES) {
    it(`${biome.id} starts with a reachable clue and two voiced steps`, () => {
      const firstAnimal = biome.animals.find((animal) => animal.interaction === 'drag_feed');
      expect(firstAnimal?.propHome).toBeDefined();
      expect(firstAnimal?.unlockAfterCount ?? 0).toBe(0);
      for (const key of getDiscoveryHintKeys(biome.id)) {
        expect(DISCOVERY_HINTS[key].length).toBeGreaterThan(0);
        expect(statSync(new URL(`../public/assets/voices/vi/${key}.mp3`, import.meta.url)).size).toBeGreaterThan(1500);
      }
    });

    it(`${biome.id} keeps portrait previews on screen and the highlighted treat clear`, () => {
      for (const seed of [0, 1, 2, 3]) {
        const layout = resolveBiomeForSeed(biome, seed);
        for (const animal of layout.animals) {
          const { x, y } = getDiscoveryPreviewPosition(layout, animal);
          const margin = PREVIEW_RADIUS + 5;
          expect(x - margin).toBeGreaterThanOrEqual(0);
          expect(x + margin).toBeLessThanOrEqual(WORLD_WIDTH);
          expect(y - margin).toBeGreaterThanOrEqual(0);
          expect(y + margin).toBeLessThanOrEqual(WORLD_HEIGHT);
          if (animal.interaction === 'drag_feed') {
            const [treat] = getEffectivePropPoints(animal);
            expect(Math.hypot(x - treat.x, y - treat.y)).toBeGreaterThanOrEqual(margin + 64);
          }
        }
      }
    });
  }

  it('keeps the world behind the lens hidden while moving a turned-off lens to a tap target', () => {
    const textures = {
      getGlow: () => Texture.EMPTY,
      getMagnifyingGlass: () => Texture.EMPTY,
    } as unknown as PainterlyTextures;
    const lens = new XRayLensController(textures);
    lens.snapTo(355, 695);
    expect(lens.maskGraphic.x).toBeLessThan(0);
    lens.setActive(true);
    expect(lens.maskGraphic.position).toMatchObject({ x: 355, y: 695 });
    lens.setActive(false);
    lens.snapTo(470, 510);
    expect(lens.maskGraphic.x).toBeLessThan(0);
  });
});
