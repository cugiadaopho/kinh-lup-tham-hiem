import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import type { AnimalId, StickerId } from '../core/EventBus';
import { FIELD_GUIDE_STICKERS, getAnimalById } from '../data/biomes';
import { getVisibleStickers } from '../data/stickers';
import type { PainterlyTextures } from './PainterlyTextures';

/**
 * Universal Museum-Grade 2D Lifelike Animal Rig (Powers all 12 Biomes / 72 Animals!):
 * - Renders high-resolution transparent hand-painted WebP illustration
 * - Continuous breathing squash & stretch + curious head/body lean toward lens/pointer
 * - Automatic mud overlays for any `'rub_clean'` creature (Frog, Ladybug, Baby Pig, Elephant...)
 * - Automatic elastic tongue-zap & magical tint shift for `colorShiftOnBloom` creatures (Chameleon...)
 * - Creative Sticker anchor (Flower Crown, Oak Leaf Hat, Wild Strawberry)
 */
export class LivingAnimalRig extends Container {
  readonly animalId: AnimalId;
  readonly shadow: Graphics;
  readonly bodyRoot = new Container();
  readonly artSprite: Sprite;
  readonly stickerLayer = new Container();

  private mudOverlays: Graphics[] = [];
  private tongueGraphic?: Graphics;
  private rimGlow: Sprite;

  private breathPhase = Math.random() * Math.PI * 2;
  private hopTimer = 0;
  private wiggleTimer = 0;
  private danceMode = false;
  private musicBounce = 0;
  private curled = false;
  private mudRemaining = 0;
  private targetTint = 0xffffff;
  private tongueTimer = 0;
  private tongueTarget = { x: 180, y: 0 };
  private stickers = new Map<StickerId, Sprite>();
  private stickerAnchorY: number;

  constructor(
    id: AnimalId,
    animalTexture: Texture,
    private textures: PainterlyTextures,
  ) {
    super();
    this.animalId = id;
    const cfg = getAnimalById(id);
    this.stickerAnchorY = cfg?.stickerAnchorY ?? -110;

    this.shadow = new Graphics();
    this.shadow.ellipse(0, 148, 128, 34).fill({ color: 0x12200e, alpha: 0.34 });
    this.addChild(this.shadow);

    this.rimGlow = new Sprite(textures.getGlow('#FFE9A8', 256));
    this.rimGlow.anchor.set(0.5);
    this.rimGlow.scale.set(1.75);
    this.rimGlow.alpha = 0.24;
    this.rimGlow.blendMode = 'add';
    this.bodyRoot.addChild(this.rimGlow);

    this.artSprite = new Sprite(animalTexture);
    this.artSprite.anchor.set(0.5, 0.56);
    // Normalize display size to logical 512px reference so 800px HiDPI sprites render razor-sharp without inflating scale!
    const maxDim = Math.max(1, animalTexture.width, animalTexture.height);
    this.artSprite.scale.set((512 / maxDim) * 0.76);
    this.bodyRoot.addChild(this.artSprite);

    // Removable mud/dew spots for ANY rub_clean encounter (Frog, Ladybug, etc.)
    if (cfg?.interaction === 'rub_clean') {
      const mudSpots: [number, number, number][] = [
        [-48, 12, 36],
        [44, 18, 40],
        [0, -14, 34],
        [-24, 62, 32],
        [56, -24, 30],
      ];
      for (const [mx, my, mr] of mudSpots) {
        const m = new Graphics();
        m.circle(0, 0, mr).fill({ color: 0x6b4728, alpha: 0.9 });
        m.circle(-mr * 0.25, -mr * 0.2, mr * 0.55).fill({ color: 0x875d39, alpha: 0.85 });
        m.position.set(mx, my);
        this.bodyRoot.addChild(m);
        this.mudOverlays.push(m);
      }
      this.mudRemaining = this.mudOverlays.length;
    }

    if (cfg?.colorShiftOnBloom) {
      this.tongueGraphic = new Graphics();
      this.bodyRoot.addChild(this.tongueGraphic);
    }

    this.bodyRoot.addChild(this.stickerLayer);

    this.addChild(this.bodyRoot);
  }

  setCurled(curled: boolean): void {
    this.curled = curled;
  }

  cleanMudAt(localX: number, localY: number): { cleaned: boolean; remaining: number } {
    for (const spot of this.mudOverlays) {
      if (!spot.visible) continue;
      if (Math.hypot(spot.x - localX, spot.y - localY) < 95) {
        spot.visible = false;
        this.mudRemaining--;
        this.triggerWiggle();
        return { cleaned: true, remaining: this.mudRemaining };
      }
    }
    return { cleaned: false, remaining: this.mudRemaining };
  }

  clearAllMud(): void {
    for (const spot of this.mudOverlays) spot.visible = false;
    this.mudRemaining = 0;
  }

  resetMud(): void {
    for (const spot of this.mudOverlays) spot.visible = true;
    this.mudRemaining = this.mudOverlays.length;
  }

  zapBerry(localTargetX: number, localTargetY: number, newTintHex: number): void {
    this.tongueTarget = { x: localTargetX, y: localTargetY };
    this.tongueTimer = 0.34;
    this.targetTint = newTintHex;
    this.artSprite.tint = newTintHex;
    this.triggerWiggle();
  }

  resetTint(): void {
    this.targetTint = 0xffffff;
    this.artSprite.tint = 0xffffff;
  }

  triggerHop(): void {
    this.hopTimer = 0.62;
  }

  triggerWiggle(): void {
    this.wiggleTimer = 0.48;
  }

  setDanceMode(active: boolean): void {
    this.danceMode = active;
  }

  pulseMusicBeat(): void {
    this.musicBounce = 1;
  }

  private setSticker(id: StickerId, attached: boolean): void {
    const existing = this.stickers.get(id);
    if (!attached) {
      if (existing) {
        existing.destroy();
        this.stickers.delete(id);
      }
      return;
    }
    if (existing) return;
    const sp = new Sprite(this.textures.getSticker(id));
    sp.anchor.set(0.5);
    const width = this.artSprite.width;
    const height = this.artSprite.height;
    if (id === 'berry') {
      sp.scale.set(0.55);
      sp.position.set(width * 0.48 + 8, height * 0.31);
    } else {
      const top = -height * this.artSprite.anchor.y;
      sp.scale.set(Math.max(0.5, Math.min(0.84, width / 245)));
      sp.position.set(0, Math.max(top - 10, Math.min(top + 4, this.stickerAnchorY)));
    }
    this.stickerLayer.addChild(sp);
    this.stickers.set(id, sp);
    this.triggerWiggle();
  }

  applyStickers(list: StickerId[]): void {
    const visible = getVisibleStickers(list);
    for (const cfg of FIELD_GUIDE_STICKERS) {
      this.setSticker(cfg.id, visible.includes(cfg.id));
    }
  }

  update(dt: number, targetWorldX: number, targetWorldY: number): void {
    this.breathPhase += dt * (this.danceMode ? 5.2 : 2.25);
    const breath = Math.sin(this.breathPhase);

    const baseSX = this.curled ? 0.88 : 1.0;
    const baseSY = this.curled ? 0.82 : 1.0;
    let hopY = 0;
    let hopScaleX = 1;
    let hopScaleY = 1;

    if (this.hopTimer > 0) {
      this.hopTimer = Math.max(0, this.hopTimer - dt);
      const p = 1 - this.hopTimer / 0.62;
      hopY = -Math.sin(p * Math.PI) * 115;
      hopScaleY = 1 + Math.sin(p * Math.PI * 2) * 0.08;
      hopScaleX = 1 - Math.sin(p * Math.PI * 2) * 0.06;
    }

    if (this.musicBounce > 0) {
      this.musicBounce = Math.max(0, this.musicBounce - dt * 3.8);
      hopY -= this.musicBounce * 26;
      hopScaleY += this.musicBounce * 0.07;
      hopScaleX -= this.musicBounce * 0.04;
    }

    let wiggleRot = 0;
    if (this.wiggleTimer > 0) {
      this.wiggleTimer = Math.max(0, this.wiggleTimer - dt);
      wiggleRot = Math.sin(this.wiggleTimer * 34) * 0.1 * (this.wiggleTimer / 0.48);
    }

    const gp = this.getGlobalPosition();
    const leanX = Math.max(-1, Math.min(1, (targetWorldX - gp.x) / 380));
    const leanY = Math.max(-1, Math.min(1, (targetWorldY - gp.y) / 380));
    const curiousTilt = leanX * 0.045;
    const danceRot = this.danceMode ? Math.sin(this.breathPhase * 0.8) * 0.075 : 0;

    this.bodyRoot.position.set(leanX * 5, hopY + leanY * 3);
    this.bodyRoot.rotation = wiggleRot + danceRot + curiousTilt;
    this.bodyRoot.scale.set(
      baseSX * hopScaleX * (1 + breath * 0.026),
      baseSY * hopScaleY * (1 - breath * 0.028),
    );

    this.rimGlow.alpha = (this.danceMode ? 0.36 : 0.2) + (breath + 1) * 0.05;
    if (this.targetTint !== 0xffffff) {
      this.rimGlow.tint = this.targetTint;
    }

    const heightFactor = Math.max(0.5, 1 + hopY / 240);
    this.shadow.scale.set(heightFactor, heightFactor);
    this.shadow.alpha = 0.34 * heightFactor;

    if (this.tongueGraphic) {
      this.tongueGraphic.clear();
      if (this.tongueTimer > 0) {
        this.tongueTimer = Math.max(0, this.tongueTimer - dt);
        const reach = Math.sin((this.tongueTimer / 0.34) * Math.PI);
        const tx = 110 + (this.tongueTarget.x - 110) * reach;
        const ty = -10 + (this.tongueTarget.y + 10) * reach;
        this.tongueGraphic
          .moveTo(108, -10)
          .lineTo(tx, ty)
          .stroke({ width: 10, color: 0xf07898, cap: 'round' });
        this.tongueGraphic.circle(tx, ty, 11).fill({ color: 0xf48ca8 });
      }
    }
  }
}
