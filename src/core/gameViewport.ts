import { WORLD_HEIGHT, WORLD_WIDTH } from '../data/types';

export function getGameViewport(width: number, height: number) {
  const portrait = width < height && width < 768;
  const scale = Math.min(width / WORLD_WIDTH, height / WORLD_HEIGHT);
  const sceneHeight = WORLD_HEIGHT * scale;
  const room = height - sceneHeight;
  const y = portrait ? Math.min(room, Math.max(88, Math.round(room * 0.34))) : room / 2;
  return { portrait, scale, x: (width - WORLD_WIDTH * scale) / 2, y, bottom: y + sceneHeight };
}
