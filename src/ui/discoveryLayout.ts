import { getEffectivePropPoints } from '../data/biomeVariants';
import { WORLD_HEIGHT, WORLD_WIDTH, type AnimalConfig, type BiomeConfig } from '../data/types';

export const PREVIEW_RADIUS = 122;

export function getDiscoveryPreviewPosition(biome: BiomeConfig, animal: AnimalConfig) {
  const { hideX: x, hideY: y } = animal;
  const dx = x < WORLD_WIDTH / 2 ? 230 : -230;
  const dy = y < WORLD_HEIGHT / 2 - 10 ? 165 : -165;
  const candidates = [
    [x + dx, y + dy],
    [x - dx, y + dy],
    [x + dx, y - dy],
    [x - dx, y - dy],
    [x + dx * 1.6, y + dy],
  ];
  const activeProps = getEffectivePropPoints(animal);
  const otherPoints = [
    biome.sunStartPos,
    ...biome.animals.filter((other) => other.id !== animal.id).flatMap((other) => [
      { x: other.hideX, y: other.hideY },
      ...getEffectivePropPoints(other),
    ]),
  ];

  let best = candidates[0];
  let leastActiveOverlap = Infinity;
  let lowestCost = Infinity;
  for (const candidate of candidates) {
    const [px, py] = candidate;
    if (px < 132 || px > WORLD_WIDTH - 132 || py < 240 || py > WORLD_HEIGHT - 132) continue;
    const overlap = (point: { x: number; y: number }) =>
      Math.max(0, PREVIEW_RADIUS + 69 - Math.hypot(point.x - px, point.y - py));
    const activeOverlap = activeProps.reduce((total, point) => total + overlap(point), 0);
    const cost = otherPoints.reduce((total, point) => total + overlap(point), 0);
    if (activeOverlap < leastActiveOverlap || (activeOverlap === leastActiveOverlap && cost < lowestCost)) {
      best = candidate;
      leastActiveOverlap = activeOverlap;
      lowestCost = cost;
    }
  }
  return { x: Math.max(132, Math.min(WORLD_WIDTH - 132, best[0])), y: Math.max(240, Math.min(WORLD_HEIGHT - 132, best[1])) };
}
