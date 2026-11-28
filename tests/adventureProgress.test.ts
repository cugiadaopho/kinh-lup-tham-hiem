import { describe, expect, it } from 'vitest';
import { createDefaultSave, getBiomeProgress } from '../src/core/PlatformAdapter';
import { getNextBiome, getSuggestedBiome, isBiomeComplete } from '../src/data/adventureProgress';
import { BIOMES, getBiomeById } from '../src/data/biomes';

describe('adventure navigation', () => {
  it('starts in the forest and suggests an unfinished world with saved rescues', () => {
    const save = createDefaultSave();
    expect(getSuggestedBiome(save)?.id).toBe('forest');
    getBiomeProgress(save, 'forest').rescuedAnimals = ['rabbit'];
    getBiomeProgress(save, 'coral').rescuedAnimals = ['clownfish'];
    expect(getSuggestedBiome(save, 'coral')?.id).toBe('coral');
    expect(getSuggestedBiome(save)?.id).toBe('forest');
  });

  it('moves through chapters and offers no next biome after the final world', () => {
    BIOMES.forEach((biome, index) => expect(getNextBiome(biome)?.id).toBe(BIOMES[index + 1]?.id));
  });

  it('requires every configured animal before treating a world as complete', () => {
    const save = createDefaultSave();
    const biome = getBiomeById('forest');
    const progress = getBiomeProgress(save, biome.id);
    progress.rescuedAnimals = Array(6).fill('rabbit');
    expect(isBiomeComplete(biome, save)).toBe(false);
    progress.rescuedAnimals = biome.animals.map((animal) => animal.id);
    expect(isBiomeComplete(biome, save)).toBe(true);
    expect(getSuggestedBiome(save)?.id).toBe('garden');
    for (const entry of BIOMES) {
      getBiomeProgress(save, entry.id).rescuedAnimals = entry.animals.map((animal) => animal.id);
    }
    expect(getSuggestedBiome(save)).toBeUndefined();
  });
});
