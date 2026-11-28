import { WORLD_HEIGHT, WORLD_WIDTH } from '../data/types';

export function getGameViewport(width: number, height: number) {
  const portrait = width < height && width < 768;
  const scale = Math.min(width / WORLD_WIDTH, height / WORLD_HEIGHT);
  const scaleY = portrait
    ? Math.max(scale, Math.min(scale * 1.45, (height - 195) / WORLD_HEIGHT, (height * 0.55) / WORLD_HEIGHT))
    : scale;
  const sceneHeight = WORLD_HEIGHT * scaleY;
  const room = height - sceneHeight;
  const y = portrait ? Math.min(room, Math.max(96, Math.round(room * 0.23))) : room / 2;
  return { portrait, scale, scaleY, x: (width - WORLD_WIDTH * scale) / 2, y, bottom: y + sceneHeight };
}
