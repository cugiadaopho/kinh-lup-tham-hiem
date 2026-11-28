import { describe, expect, it } from 'vitest';
import { getVisibleStickers, toggleAnimalSticker } from '../src/data/stickers';

describe('animal accessories', () => {
  it('uses only the most recent head accessory in older saves', () => {
    expect(getVisibleStickers(['flower_crown', 'leaf_hat', 'berry'])).toEqual(['leaf_hat', 'berry']);
  });

  it('replaces the head accessory and keeps the side decoration', () => {
    expect(toggleAnimalSticker(['leaf_hat', 'berry'], 'flower_crown')).toEqual(['flower_crown', 'berry']);
  });

  it('removes the chosen accessory without restoring an older one', () => {
    expect(toggleAnimalSticker(['flower_crown', 'leaf_hat', 'berry'], 'leaf_hat')).toEqual(['berry']);
  });
});
