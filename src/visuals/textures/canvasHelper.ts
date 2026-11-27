import { CanvasSource, Texture } from 'pixi.js';

/**
 * Supersampled 2x HiDPI scale for all procedural painterly Canvas2D textures.
 * Keeps logical display sizes 100% identical while delivering 4x pixel density on 1080p/2K/4K/Retina displays!
 */
export const TEXTURE_HIDPI_SCALE = 2;

export function makeCanvas(
  w: number,
  h: number,
  scale = TEXTURE_HIDPI_SCALE,
): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(w * scale));
  canvas.height = Math.max(1, Math.round(h * scale));
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);
  return [canvas, ctx];
}

/** Wraps an HiDPI supersampled canvas into a crisp PixiJS 8 Texture with automatic mipmaps */
export function canvasToHiDpiTexture(
  canvas: HTMLCanvasElement,
  resolution = TEXTURE_HIDPI_SCALE,
): Texture {
  const source = new CanvasSource({
    resource: canvas,
    resolution,
    autoGenerateMipmaps: true,
    scaleMode: 'linear',
  });
  return new Texture({ source });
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
    const tex = canvasToHiDpiTexture(factory());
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
