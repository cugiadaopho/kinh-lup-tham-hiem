import { describe, expect, it } from 'vitest';
import { getGameViewport } from '../src/core/gameViewport';
import { WORLD_HEIGHT, WORLD_WIDTH } from '../src/data/types';

describe('game viewport', () => {
  it.each([[320, 568], [390, 844], [412, 915]])('fits the full scene at %i × %i with space for portrait controls', (width, height) => {
    const viewport = getGameViewport(width, height);
    expect(viewport.portrait).toBe(true);
    expect(viewport.scale * WORLD_WIDTH).toBeCloseTo(width);
    expect(viewport.x).toBeCloseTo(0);
    expect(viewport.y).toBeGreaterThanOrEqual(96);
    expect(viewport.scaleY).toBeCloseTo(viewport.scale * 1.45);
    expect(viewport.bottom - viewport.y).toBeCloseTo(viewport.scaleY * WORLD_HEIGHT);
    expect(height - viewport.bottom).toBeGreaterThan(150);
  });

  it('retains centered scene geometry in landscape', () => {
    const viewport = getGameViewport(844, 390);
    expect(viewport.portrait).toBe(false);
    expect(viewport.scaleY).toBe(viewport.scale);
    expect(viewport.y).toBe(0);
    expect(viewport.x * 2 + viewport.scale * WORLD_WIDTH).toBeCloseTo(844);
    expect(viewport.bottom).toBe(390);
  });
});
