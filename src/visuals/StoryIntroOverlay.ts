import { Container, Graphics, Sprite } from 'pixi.js';
import { WORLD_HEIGHT, WORLD_WIDTH, type BiomeConfig } from '../data/biomes';
import type { PainterlyTextures } from './PainterlyTextures';

interface FlyingShard {
  sprite: Sprite;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  delay: number;
  duration: number;
}

/** Data-Driven Act 1 Wordless Story Intro (works identically for every Biome!) */
export class StoryIntroOverlay extends Container {
  private phase: 'waiting' | 'playing' | 'done' = 'waiting';
  private time = 0;
  private introClock = 0;

  private dimBackdrop: Graphics;
  private pickupBtn = new Container();
  private pickupGlow: Sprite;
  private pickupLens: Sprite;
  private windRibbon = new Container();
  private windTrail: Graphics;
  private shards: FlyingShard[] = [];

  constructor(
    private biome: BiomeConfig,
    private textures: PainterlyTextures,
    private onPickLens: () => void,
    private onIntroComplete: () => void,
  ) {
    super();

    this.dimBackdrop = new Graphics();
    this.dimBackdrop.rect(-100, -100, WORLD_WIDTH + 200, WORLD_HEIGHT + 200).fill({ color: 0x162413, alpha: 0.34 });
    this.addChild(this.dimBackdrop);

    this.pickupBtn.position.set(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.54);
    this.pickupBtn.eventMode = 'static';
    this.pickupBtn.cursor = 'pointer';

    this.pickupGlow = new Sprite(textures.getGlow('#FFE494', 320));
    this.pickupGlow.anchor.set(0.5);
    this.pickupGlow.scale.set(1.35);
    this.pickupBtn.addChild(this.pickupGlow);

    this.pickupLens = new Sprite(textures.getMagnifyingGlass(116));
    this.pickupLens.anchor.set(0.42, 0.42);
    this.pickupBtn.addChild(this.pickupLens);

    const ring = new Graphics();
    ring.circle(0, 0, 42).stroke({ width: 4, color: 0xfff7d6, alpha: 0.72 });
    ring.circle(0, 0, 14).fill({ color: 0xfff8dc, alpha: 0.75 });
    this.pickupBtn.addChild(ring);

    this.pickupBtn.on('pointerdown', () => this.start());
    this.addChild(this.pickupBtn);

    this.windTrail = new Graphics();
    this.windRibbon.addChild(this.windTrail);
    this.windRibbon.visible = false;
    this.addChild(this.windRibbon);
  }

  skipImmediately(): void {
    this.phase = 'done';
    this.visible = false;
  }

  resetToWaiting(): void {
    this.phase = 'waiting';
    this.introClock = 0;
    this.visible = true;
    this.dimBackdrop.alpha = 1;
    this.pickupBtn.visible = true;
    this.pickupBtn.scale.set(1);
    this.pickupBtn.alpha = 1;
    this.windRibbon.visible = false;
    for (const s of this.shards) s.sprite.destroy();
    this.shards = [];
  }

  start(): void {
    if (this.phase !== 'waiting') return;
    this.phase = 'playing';
    this.introClock = 0;
    this.onPickLens();
    this.windRibbon.visible = true;

    const shardTex = this.textures.getStarlightShard();
    this.shards = this.biome.animals.map((a, idx) => {
      const sp = new Sprite(shardTex);
      sp.anchor.set(0.5);
      sp.scale.set(0.72);
      sp.position.set(this.biome.lanternPos.x, this.biome.lanternPos.y);
      sp.alpha = 0;
      this.addChild(sp);
      return {
        sprite: sp,
        startX: this.biome.lanternPos.x,
        startY: this.biome.lanternPos.y,
        endX: a.hideX,
        endY: a.hideY,
        delay: 0.65 + idx * 0.18,
        duration: 1.45,
      };
    });
  }

  isBlockingGameplay(): boolean {
    return this.phase !== 'done';
  }

  isWaiting(): boolean {
    return this.phase === 'waiting';
  }

  update(dt: number): void {
    if (this.phase === 'done') return;
    this.time += dt;

    if (this.phase === 'waiting') {
      const bob = Math.sin(this.time * 2.4);
      this.pickupBtn.position.y = WORLD_HEIGHT * 0.54 + bob * 10;
      this.pickupLens.rotation = Math.sin(this.time * 1.6) * 0.06;
      this.pickupGlow.scale.set(1.25 + (bob + 1) * 0.14);
      this.pickupGlow.alpha = 0.65 + (bob + 1) * 0.15;
      return;
    }

    this.introClock += dt;
    this.dimBackdrop.alpha = Math.max(0, 1 - this.introClock * 1.8);
    this.pickupBtn.alpha = Math.max(0, 1 - this.introClock * 3.5);
    this.pickupBtn.scale.set(1 + this.introClock * 0.45);
    if (this.pickupBtn.alpha <= 0.01) this.pickupBtn.visible = false;

    const wt = Math.min(1, this.introClock / 2.1);
    const wx = -140 + wt * (WORLD_WIDTH + 340);
    const wy = this.biome.lanternPos.y + Math.sin(wt * Math.PI * 2.6) * 85 - 20;
    this.windTrail.clear();
    if (wt < 1) {
      this.windTrail
        .moveTo(wx - 210, wy + 25)
        .bezierCurveTo(wx - 130, wy - 45, wx - 55, wy + 35, wx, wy)
        .stroke({ width: 16, color: 0xfff9e2, alpha: 0.72, cap: 'round' });
      this.windTrail
        .moveTo(wx - 170, wy + 40)
        .bezierCurveTo(wx - 105, wy - 10, wx - 40, wy + 42, wx - 12, wy + 12)
        .stroke({ width: 8, color: 0xffe59c, alpha: 0.52, cap: 'round' });
      this.windTrail.circle(wx - 8, wy - 5, 3.2).fill({ color: 0x45605a, alpha: 0.85 });
      this.windTrail.circle(wx + 6, wy - 5, 3.2).fill({ color: 0x45605a, alpha: 0.85 });
    }

    for (const s of this.shards) {
      const localT = (this.introClock - s.delay) / s.duration;
      if (localT <= 0) continue;
      if (localT >= 1) {
        s.sprite.alpha = Math.max(0, 1 - (localT - 1) * 4);
        continue;
      }
      const ease = 1 - Math.pow(1 - localT, 3);
      const arcLift = Math.sin(localT * Math.PI) * 145;
      s.sprite.position.set(
        s.startX + (s.endX - s.startX) * ease,
        s.startY + (s.endY - s.startY) * ease - arcLift,
      );
      s.sprite.alpha = Math.sin(localT * Math.PI) * 0.95 + 0.1;
      s.sprite.rotation += dt * 4;
      s.sprite.scale.set(0.45 + Math.sin(localT * Math.PI) * 0.5);
    }

    if (this.introClock >= 3.5) {
      this.phase = 'done';
      this.visible = false;
      for (const s of this.shards) s.sprite.destroy();
      this.shards = [];
      this.onIntroComplete();
    }
  }
}
