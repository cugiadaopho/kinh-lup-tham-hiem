import { Container, Graphics, Sprite } from 'pixi.js';
import type { PainterlyTextures } from './PainterlyTextures';

export const LENS_RADIUS = 126;
const HANDLE_REST_ANGLE = Math.PI * 0.24;

function normalizeAngleDelta(delta: number): number {
  let d = delta;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/**
 * Optical Explorer's Magnifying Lens:
 * - Drives the circular PixiJS mask revealing the X-Ray underground / hidden world
 * - Casts a warm golden torchlight halo inside the X-Ray layer sweeping across animal fur/skin
 * - Displays a pulsing golden Heartbeat Ring ("Hot–Cold" guidance on Desktop & Mobile!)
 * - Desktop: gentle wooden-handle inertia sway
 * - Mobile Touch: smoothly aims the wooden handle straight toward the player's fingertip & scales aperture +14%
 *   on compact phone screens so the animal is big, crisp, and 100% unobstructed!
 */
export class XRayLensController extends Container {
  readonly maskGraphic: Graphics;
  readonly xrayTorchLight: Sprite;

  private lensSprite: Sprite;
  private heartbeatRing: Graphics;
  private currentX = 800;
  private currentY = 450;
  private tiltAngle = 0;
  private pulsePhase = 0;
  private active = false;
  private lensScale = 1;

  constructor(textures: PainterlyTextures) {
    super();

    // Circular mask revealing hidden world inside radius LENS_RADIUS
    this.maskGraphic = new Graphics();
    this.maskGraphic.circle(0, 0, LENS_RADIUS - 3).fill({ color: 0xffffff });
    this.maskGraphic.position.set(-9999, -9999);

    // Warm golden glow placed inside X-Ray layer so light sweeps over fur & burrow walls!
    this.xrayTorchLight = new Sprite(textures.getGlow('#FFE296', 320));
    this.xrayTorchLight.anchor.set(0.5);
    this.xrayTorchLight.scale.set(0.92);
    this.xrayTorchLight.alpha = 0.42;
    this.xrayTorchLight.blendMode = 'add';

    // Pulsing hot-cold proximity aura around brass bezel
    this.heartbeatRing = new Graphics();
    this.addChild(this.heartbeatRing);

    // Painterly brass-and-wood magnifying glass sprite
    this.lensSprite = new Sprite(textures.getMagnifyingGlass(LENS_RADIUS));
    this.lensSprite.anchor.set(0.42, 0.42);
    this.addChild(this.lensSprite);

    this.visible = false;
  }

  /** Expands magnifying lens aperture slightly (+14%) on compact phone viewports for easy visibility */
  setCompactTouchMode(compact: boolean): void {
    const next = compact ? 1.14 : 1.0;
    if (Math.abs(next - this.lensScale) < 0.001) return;
    this.lensScale = next;
    this.lensSprite.scale.set(next);
    this.maskGraphic.scale.set(next);
    this.xrayTorchLight.scale.set(0.92 * next);
  }

  setActive(active: boolean): void {
    this.active = active;
    this.visible = active;
    this.syncPositions();
  }

  isActive(): boolean {
    return this.active;
  }

  getPosition(): { x: number; y: number } {
    return { x: this.currentX, y: this.currentY };
  }

  snapTo(x: number, y: number): void {
    this.currentX = x;
    this.currentY = y;
    this.syncPositions();
  }

  private syncPositions(): void {
    this.position.set(this.currentX, this.currentY);
    if (this.active) {
      this.maskGraphic.position.set(this.currentX, this.currentY);
    } else {
      this.maskGraphic.position.set(-9999, -9999);
    }
    this.xrayTorchLight.position.set(this.currentX, this.currentY);
  }

  update(
    dt: number,
    targetX: number,
    targetY: number,
    proximity01: number,
    dimmedForDrag: boolean,
    touchGrip?: { rawX: number; rawY: number; active: boolean },
  ): void {
    if (!this.active) return;

    const prevX = this.currentX;
    const smooth = Math.min(1, dt * 18);
    this.currentX += (targetX - this.currentX) * smooth;
    this.currentY += (targetY - this.currentY) * smooth;
    this.syncPositions();

    // Mobile Handle-Hold Ergonomics: aim wooden handle smoothly toward user's fingertip!
    if (touchGrip && touchGrip.active && !dimmedForDrag) {
      const dx = touchGrip.rawX - this.currentX;
      const dy = touchGrip.rawY - this.currentY;
      if (Math.hypot(dx, dy) > 40) {
        const desiredAngle = Math.atan2(dy, dx) - HANDLE_REST_ANGLE;
        const delta = normalizeAngleDelta(desiredAngle - this.tiltAngle);
        this.tiltAngle += delta * Math.min(1, dt * 12);
      }
    } else {
      // Desktop / idle: return gently to classic natural sway
      const vx = (this.currentX - prevX) / Math.max(dt, 0.008);
      const targetTilt = Math.max(-0.18, Math.min(0.18, vx * 0.00018));
      const delta = normalizeAngleDelta(targetTilt - this.tiltAngle);
      this.tiltAngle += delta * Math.min(1, dt * 10);
    }
    this.lensSprite.rotation = this.tiltAngle;

    // Fade lens bezel gently out of the way when dragging an item (carrot / sun)
    const targetAlpha = dimmedForDrag ? 0.34 : 1;
    this.alpha += (targetAlpha - this.alpha) * Math.min(1, dt * 10);

    // Visual Heartbeat Ring ("Hot–Cold" guidance — critical for Desktop Web & 4-5yo delight!)
    this.heartbeatRing.clear();
    if (proximity01 > 0.05 && !dimmedForDrag) {
      const pulseSpeed = 3.2 + proximity01 * 9.5;
      this.pulsePhase += dt * pulseSpeed;
      const wave = (Math.sin(this.pulsePhase) + 1) * 0.5;
      const effectiveRadius = LENS_RADIUS * this.lensScale;
      const ringRadius = effectiveRadius + 14 + wave * (10 + proximity01 * 18);
      const ringAlpha = (0.18 + proximity01 * 0.52) * (1 - wave * 0.45);
      this.heartbeatRing
        .circle(0, 0, ringRadius)
        .stroke({ width: 4 + proximity01 * 4, color: 0xffe48c, alpha: ringAlpha });
    }
  }
}
