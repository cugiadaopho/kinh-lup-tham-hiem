import type { SaveState } from '../core/PlatformAdapter';
import { BIOMES, type BiomeConfig } from './biomes';

export function isBiomeComplete(biome: BiomeConfig, save: SaveState): boolean {
  const rescued = save.biomes[biome.id]?.rescuedAnimals;
  return Boolean(rescued && biome.animals.every((animal) => rescued.includes(animal.id)));
}

export function getNextBiome(biome: BiomeConfig): BiomeConfig | undefined {
  const index = BIOMES.findIndex((entry) => entry.id === biome.id);
  return index < 0 ? undefined : BIOMES.slice(index + 1).find((entry) => entry.unlocked);
}

export function getSuggestedBiome(save: SaveState, preferred?: BiomeConfig['id']): BiomeConfig | undefined {
  const unfinished = BIOMES.filter((biome) => biome.unlocked && !isBiomeComplete(biome, save));
  const inProgress = unfinished.filter((biome) => save.biomes[biome.id]?.rescuedAnimals.length);
  return inProgress.find((biome) => biome.id === preferred) ?? inProgress[0] ?? unfinished[0];
}
