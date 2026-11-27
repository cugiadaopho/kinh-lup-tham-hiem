import { Texture } from 'pixi.js';

export function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

/** Subtle organic gouache grain overlay for hand-painted storybook feel */
export function sprinkleGrain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  count: number,
  alpha = 0.05,
): void {
  for (let i = 0; i < count; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const r = 0.8 + Math.random() * 2.2;
    ctx.fillStyle = i % 2 === 0 ? `rgba(255,248,225,${alpha})` : `rgba(26,38,18,${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

export class TextureCache {
  private map = new Map<string, Texture>();

  getOrCreate(key: string, factory: () => HTMLCanvasElement): Texture {
    const hit = this.map.get(key);
    if (hit) return hit;
    const tex = Texture.from(factory());
    this.map.set(key, tex);
    return tex;
  }

  destroyAll(): void {
    for (const tex of this.map.values()) {
      tex.destroy(true);
    }
    this.map.clear();
  }
}
