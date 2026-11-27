import { Container, Graphics, Sprite } from 'pixi.js';
import type { BiomeConfig } from '../data/biomes';
import type { PainterlyTextures } from '../visuals/PainterlyTextures';

interface InboundShard {
  sprite: Sprite;
  startX: number;
  startY: number;
  t: number;
  duration: number;
  onArrive: () => void;
}

/** Data-Driven Starlight Lantern & Nighttime Musical Props (adapts cleanly to every Biome!) */
export class StarlightLantern extends Container {
  private lanternBody = new Container();
  private auraGlow: Sprite;
  private petals: Graphics[] = [];
  private inboundShards: InboundShard[] = [];
  private litCount = 0;
  private time = 0;

  private campPropsLayer = new Container();
  private mushroomGlow!: Sprite;
  private chimeGlow!: Sprite;
  private mushroomActive = true;
  private chimeActive = false;

  constructor(
    private biome: BiomeConfig,
    private textures: PainterlyTextures,
    private onToggleInstrument: (id: 'mushroom' | 'chime') => boolean,
  ) {
    super();

    this.auraGlow = new Sprite(textures.getGlow(biome.theme.lanternGlowHex, 320));
    this.auraGlow.anchor.set(0.5);
    this.auraGlow.position.set(biome.lanternPos.x, biome.lanternPos.y + 12);
    this.auraGlow.alpha = 0.08;
    this.auraGlow.blendMode = 'add';
    this.addChild(this.auraGlow);

    this.lanternBody.position.set(biome.lanternPos.x, biome.lanternPos.y - 38);
    this.buildLanternVisual();
    this.addChild(this.lanternBody);

    this.buildCampMusicalProps();
    this.campPropsLayer.visible = false;
    this.addChild(this.campPropsLayer);
  }

  private buildLanternVisual(): void {
    const frame = new Graphics();
    frame.moveTo(0, 0).lineTo(0, 26).stroke({ width: 3.5, color: 0x5c3c1e });
    frame.ellipse(0, 28, 28, 9).fill({ color: 0x6e4722 }).stroke({ width: 2, color: 0x3b220c });
    frame.roundRect(-22, 32, 44, 54, 14).fill({ color: 0x2a3b34, alpha: 0.72 }).stroke({ width: 3.5, color: 0xc99642 });
    frame.ellipse(0, 88, 26, 8).fill({ color: 0x6e4722 }).stroke({ width: 2, color: 0x3b220c });
    this.lanternBody.addChild(frame);

    const offsets: [number, number][] = [
      [-9, 46],
      [9, 46],
      [-11, 60],
      [11, 60],
      [-8, 73],
      [8, 73],
    ];
    for (const [px, py] of offsets) {
      const p = new Graphics();
      p.circle(0, 0, 6).fill({ color: 0xfff5c0 });
      p.position.set(px, py);
      p.alpha = 0.14;
      this.lanternBody.addChild(p);
      this.petals.push(p);
    }
  }

  private buildCampMusicalProps(): void {
    const mush = new Container();
    mush.position.set(this.biome.mushroomPos.x, this.biome.mushroomPos.y);
    mush.eventMode = 'static';
    mush.cursor = 'pointer';

    this.mushroomGlow = new Sprite(this.textures.getGlow('#9FFFD8', 160));
    this.mushroomGlow.anchor.set(0.5);
    this.mushroomGlow.position.set(0, -14);
    this.mushroomGlow.blendMode = 'add';
    mush.addChild(this.mushroomGlow);

    const mg = new Graphics();
    mg.roundRect(-22, -16, 10, 26, 4).fill({ color: 0xf4e8ce });
    mg.roundRect(4, -28, 12, 38, 5).fill({ color: 0xf7ecd6 });
    mg.ellipse(-17, -18, 22, 13).fill({ color: 0x52c7a8 }).stroke({ width: 2, color: 0x266b5b });
    mg.ellipse(10, -30, 26, 15).fill({ color: 0x66e0be }).stroke({ width: 2, color: 0x266b5b });
    mg.circle(-22, -20, 3).fill({ color: 0xeafff5 });
    mg.circle(-10, -17, 2.5).fill({ color: 0xeafff5 });
    mg.circle(4, -33, 3.5).fill({ color: 0xeafff5 });
    mg.circle(18, -29, 3).fill({ color: 0xeafff5 });
    mush.addChild(mg);

    mush.on('pointerdown', (e) => {
      e.stopPropagation();
      this.mushroomActive = this.onToggleInstrument('mushroom');
      mush.scale.set(1.18, 0.86);
    });
    this.campPropsLayer.addChild(mush);

    const chime = new Container();
    chime.position.set(this.biome.chimePos.x, this.biome.chimePos.y);
    chime.eventMode = 'static';
    chime.cursor = 'pointer';

    this.chimeGlow = new Sprite(this.textures.getGlow('#FFE89E', 160));
    this.chimeGlow.anchor.set(0.5);
    this.chimeGlow.position.set(0, 24);
    this.chimeGlow.blendMode = 'add';
    this.chimeGlow.alpha = 0.2;
    chime.addChild(this.chimeGlow);

    const cg = new Graphics();
    cg.roundRect(-26, -6, 52, 8, 4).fill({ color: 0x8b5a2b });
    for (const [cx, len] of [
      [-16, 42],
      [0, 54],
      [16, 38],
    ]) {
      cg.moveTo(cx, 2).lineTo(cx, len).stroke({ width: 2, color: 0xf4dc98 });
      cg.roundRect(cx - 4, 10, 8, len - 8, 4).fill({ color: 0xf6d58e }).stroke({ width: 1.5, color: 0x996a24 });
    }
    chime.addChild(cg);

    chime.on('pointerdown', (e) => {
      e.stopPropagation();
      this.chimeActive = this.onToggleInstrument('chime');
      chime.rotation = 0.25;
    });
    this.campPropsLayer.addChild(chime);
  }

  setLitCount(count: number, showCampProps = false): void {
    this.litCount = Math.max(0, Math.min(6, count));
    this.petals.forEach((p, idx) => {
      p.alpha = idx < this.litCount ? 1 : 0.14;
    });
    this.campPropsLayer.visible = showCampProps || this.litCount >= 6;
  }

  flyShardFrom(worldX: number, worldY: number, onArrive: () => void): void {
    const sp = new Sprite(this.textures.getStarlightShard());
    sp.anchor.set(0.5);
    sp.position.set(worldX, worldY);
    sp.scale.set(0.95);
    this.addChild(sp);
    this.inboundShards.push({
      sprite: sp,
      startX: worldX,
      startY: worldY,
      t: 0,
      duration: 1.15,
      onArrive,
    });
  }

  update(dt: number): void {
    this.time += dt;
    this.lanternBody.rotation = Math.sin(this.time * 1.45) * 0.045;

    const targetAuraAlpha = this.litCount === 0 ? 0.08 : 0.2 + (this.litCount / 6) * 0.74;
    const targetAuraScale = 0.55 + (this.litCount / 6) * 1.4 + Math.sin(this.time * 2.4) * 0.06;
    this.auraGlow.alpha += (targetAuraAlpha - this.auraGlow.alpha) * Math.min(1, dt * 4);
    this.auraGlow.scale.set(targetAuraScale);

    for (let i = this.inboundShards.length - 1; i >= 0; i--) {
      const s = this.inboundShards[i];
      s.t += dt / s.duration;
      if (s.t >= 1) {
        s.sprite.destroy();
        this.inboundShards.splice(i, 1);
        s.onArrive();
        continue;
      }
      const ease = 1 - Math.pow(1 - s.t, 3);
      const lift = Math.sin(s.t * Math.PI) * 135;
      s.sprite.position.set(
        s.startX + (this.biome.lanternPos.x - s.startX) * ease,
        s.startY + (this.biome.lanternPos.y + 18 - s.startY) * ease - lift,
      );
      s.sprite.rotation += dt * 6;
      s.sprite.scale.set(0.5 + Math.sin(s.t * Math.PI) * 0.65);
    }

    if (this.campPropsLayer.visible) {
      const mush = this.campPropsLayer.children[0];
      const chime = this.campPropsLayer.children[1];
      mush.scale.x += (1 - mush.scale.x) * Math.min(1, dt * 8);
      mush.scale.y += (1 - mush.scale.y) * Math.min(1, dt * 8);
      chime.rotation += (Math.sin(this.time * 1.6) * 0.06 - chime.rotation) * Math.min(1, dt * 6);

      this.mushroomGlow.alpha = this.mushroomActive ? 0.62 + Math.sin(this.time * 4) * 0.22 : 0.12;
      this.chimeGlow.alpha = this.chimeActive ? 0.62 + Math.cos(this.time * 4) * 0.22 : 0.12;
    }
  }
}
