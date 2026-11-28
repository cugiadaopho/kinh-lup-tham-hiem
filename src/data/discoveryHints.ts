import type { BiomeId } from '../core/EventBus';
import hints from './discoveryHints.json';

export type DiscoveryHint = keyof typeof hints;
export const DISCOVERY_HINTS = hints;

export function getDiscoveryHintKeys(biome: BiomeId): readonly [DiscoveryHint, DiscoveryHint] {
  return biome === 'forest'
    ? ['forest_hint_tracks', 'forest_hint_carrot']
    : [`${biome}_hint_find`, `${biome}_hint_feed`];
}
