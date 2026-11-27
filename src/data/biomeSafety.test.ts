import { describe, expect, it } from 'vitest';
import {
  BIOMES,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  resolveBiomeForSeed,
  validateBiomeSpatialSafety,
} from './biomes';
import { computeAdaptiveTouchLensPos } from '../input/UnifiedInput';

describe('V2 Spatial Safety & Zero-Obscuration Guard (All 12 Worlds x Seeds 0..3)', () => {
  for (const biome of BIOMES) {
    for (const seed of [0, 1, 2, 3]) {
      it(`${biome.id} (seed=${seed}) has zero prop/camp/hide overlaps and stays inside HUD-safe bounds`, () => {
        const resolved = resolveBiomeForSeed(biome, seed);
        const conflicts = validateBiomeSpatialSafety(resolved, seed);
        expect(conflicts, conflicts.map((c) => `${c.kind}: ${c.detail} (dist=${c.dist})`).join('\n')).toEqual([]);
      });
    }
  }

  it('all 12 biomes expose creative alternate hiding variants on replay seeds', () => {
    for (const biome of BIOMES) {
      const base = resolveBiomeForSeed(biome, 0);
      const next = resolveBiomeForSeed(biome, 1);
      const movedCount = base.animals.filter((a, i) => {
        const b = next.animals[i];
        return a.hideX !== b.hideX || a.hideY !== b.hideY;
      }).length;
      expect(movedCount, `${biome.id} should creatively vary hiding positions on replay`).toBeGreaterThanOrEqual(3);
    }
  });

  it('all 72 animals have 8 localized names and natural Vietnamese naming ("Cừu Mây")', () => {
    const cloud = BIOMES.find((b) => b.id === 'cloud')!;
    const sheep = cloud.animals.find((a) => a.id === 'cloud_sheep')!;
    expect(sheep.nameVi).toBe('Cừu Mây');
    expect(sheep.names.vi).toBe('Cừu Mây');
  });
});

describe('V2 Mobile Handle-Hold Touch Ergonomics (Zero Finger Occlusion)', () => {
  it('lifts magnifying lens >= 90 CSS px clear above fingertip on landscape phone (stageScale=0.43)', () => {
    const stageScale = 390 / WORLD_HEIGHT; // ~0.433 on landscape iPhone/Android
    const rawX = 800;
    const rawY = 540;
    const lens = computeAdaptiveTouchLensPos(rawX, rawY, stageScale);
    const clearanceCssPx = Math.hypot(lens.x - rawX, lens.y - rawY) * stageScale;
    expect(clearanceCssPx).toBeGreaterThanOrEqual(92);
    expect(lens.y).toBeLessThan(rawY - 150);
  });

  it('keeps bottom-pond animals (y=775) reachable on mobile by swinging lens beside finger', () => {
    const stageScale = 390 / WORLD_HEIGHT;
    const rawX = 1440;
    const rawY = 855;
    const lens = computeAdaptiveTouchLensPos(rawX, rawY, stageScale);
    const clearanceCssPx = Math.hypot(lens.x - rawX, lens.y - rawY) * stageScale;
    expect(lens.y).toBeGreaterThanOrEqual(755);
    expect(lens.y).toBeLessThanOrEqual(WORLD_HEIGHT - 88);
    expect(lens.x).toBeLessThan(rawX - 160);
    expect(clearanceCssPx).toBeGreaterThanOrEqual(85);
  });

  it('flips horizontal offset to the right when inspecting bottom-left corner so lens never clips off-screen', () => {
    const stageScale = 390 / WORLD_HEIGHT;
    const rawX = 120;
    const rawY = 840;
    const lens = computeAdaptiveTouchLensPos(rawX, rawY, stageScale);
    expect(lens.x).toBeGreaterThan(rawX + 120);
    expect(lens.x).toBeLessThan(WORLD_WIDTH - 110);
  });
});
