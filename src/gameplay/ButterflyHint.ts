import { Container, Graphics, Sprite } from 'pixi.js';
import type { PainterlyTextures } from '../visuals/PainterlyTextures';

/**
 * Kid UX Rule #5 (Wordless 5-Second Hint):
 * If a 4–5 year old hasn't discovered a new animal after ~5 seconds,
 * this glowing golden butterfly flutters peacefully to the next hiding spot
 * and hovers gently over the clue — zero arrows, zero words!
 */
export class ButterflyHint extends Container {
  private leftWing: Graphics;
  private rightWing: Graphics;
  private glow: Sprite;

  private currentX = 240;
  private currentY = 240;
  private targetX = 435;
  private targetY = 560;
  private time = 0;
  private shown = false;

  constructor(textures: PainterlyTextures) {
    super();

    this.glow = new Sprite(textures.getGlow('#FFE694', 128));
    this.glow.anchor.set(0.5);
    this.glow.scale.set(0.72);
    this.glow.alpha = 0.65;
    this.glow.blendMode = 'add';
    this.addChild(this.glow);

    this.leftWing = new Graphics();
    this.leftWing.ellipse(-10, -4, 12, 16).fill({ color: 0xffd56b }).stroke({ width: 1.5, color: 0xa66316 });
    this.leftWing.ellipse(-8, 10, 8, 10).fill({ color: 0xffe9a3 });

    this.rightWing = new Graphics();
    this.rightWing.ellipse(10, -4, 12, 16).fill({ color: 0xffd56b }).stroke({ width: 1.5, color: 0xa66316 });
    this.rightWing.ellipse(8, 10, 8, 10).fill({ color: 0xffe9a3 });

    const body = new Graphics();
    body.ellipse(0, 2, 2.5, 11).fill({ color: 0x5c3614 });

    this.addChild(this.leftWing, this.rightWing, body);
    this.alpha = 0;
  }

  guideTo(x: number, y: number): void {
    this.targetX = x;
    this.targetY = y - 55;
    this.shown = true;
  }

  hide(): void {
    this.shown = false;
  }

  update(dt: number): void {
    this.time += dt;
    const targetAlpha = this.shown ? 1 : 0;
    this.alpha += (targetAlpha - this.alpha) * Math.min(1, dt * 4);
    if (this.alpha < 0.01) return;

    const hoverX = this.targetX + Math.sin(this.time * 2.1) * 34;
    const hoverY = this.targetY + Math.cos(this.time * 3.0) * 16;

    this.currentX += (hoverX - this.currentX) * Math.min(1, dt * 2.5);
    this.currentY += (hoverY - this.currentY) * Math.min(1, dt * 2.5);
    this.position.set(this.currentX, this.currentY);

    // Rapid delicate wing flutter
    const flap = 0.35 + Math.abs(Math.sin(this.time * 16)) * 0.72;
    this.leftWing.scale.x = flap;
    this.rightWing.scale.x = flap;
    this.rotation = Math.sin(this.time * 2.1) * 0.14;
  }
}
