import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { WORLD_HEIGHT, WORLD_WIDTH, type BiomeConfig } from '../data/biomes';
import type { PainterlyTextures } from './PainterlyTextures';

interface ParticleDot {
  sprite: Sprite;
  baseX: number;
  baseY: number;
  vx: number;
  vy: number;
  phase: number;
  isFirefly: boolean;
}

/**
 * Data-Driven Parallax Biome Environment (Powers Màn 1 -> Màn 12 cleanly!):
 * - Dynamically mounts any biome's lazy-loaded WebP backdrop, X-Ray habitats, blooming wildflowers,
 *   themed sunset/night sky grading, pollen/firefly particles, and water ripples purely from `BiomeConfig`.
 */
export class ParallaxBiome extends Container {
  readonly skyLayer = new Container();
  readonly midSurfaceLayer = new Container();
  readonly xrayWorldLayer = new Container();
  readonly rescuedCampLayer = new Container();
  /** Dedicated interactive props layer ALWAYS above rescuedCampLayer so camp animals never obscure food/props! */
  readonly interactivePropsLayer = new Container();
  readonly atmosphereLayer = new Container();
  readonly foregroundLayer = new Container();

  private bgSprite: Sprite;
  private sunsetOverlay: Graphics;
  private nightOverlay: Graphics;
  private starField = new Container();
  private godRays = new Container();
  private bloomingFlowers: Container[] = [];
  private particles: ParticleDot[] = [];
  private waterShimmer: Graphics;

  private nightAmount = 0;
  private targetNightAmount = 0;
  private rescuedCount = 0;
  private time = 0;
  private parallaxX = 0;
  private parallaxY = 0;

  constructor(
    private biome: BiomeConfig,
    private textures: PainterlyTextures,
    bgTexture: Texture,
  ) {
    super();

    this.addChild(
      this.skyLayer,
      this.midSurfaceLayer,
      this.xrayWorldLayer,
      this.rescuedCampLayer,
      this.interactivePropsLayer,
      this.atmosphereLayer,
      this.foregroundLayer,
    );

    this.bgSprite = new Sprite(bgTexture);
    this.bgSprite.anchor.set(0.5);
    this.bgSprite.position.set(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.5);
    const fitScale = Math.max(
      (WORLD_WIDTH + 90) / Math.max(1, bgTexture.width),
      (WORLD_HEIGHT + 60) / Math.max(1, bgTexture.height),
    );
    this.bgSprite.scale.set(fitScale);
    this.skyLayer.addChild(this.bgSprite);

    this.buildAtmosphericOverlays();
    this.buildSurfaceDetailsAndFlowers();
    this.buildXRayUnderworld();
    this.buildParticles();

    this.waterShimmer = new Graphics();
    this.midSurfaceLayer.addChild(this.waterShimmer);

    this.sunsetOverlay = new Graphics();
    this.sunsetOverlay
      .rect(-140, -140, WORLD_WIDTH + 280, WORLD_HEIGHT + 280)
      .fill({ color: biome.theme.sunsetColor, alpha: 1 });
    this.sunsetOverlay.blendMode = 'multiply';
    this.sunsetOverlay.alpha = 0;

    this.nightOverlay = new Graphics();
    this.nightOverlay
      .rect(-140, -140, WORLD_WIDTH + 280, WORLD_HEIGHT + 280)
      .fill({ color: biome.theme.nightColor, alpha: 1 });
    this.nightOverlay.alpha = 0;

    this.atmosphereLayer.addChild(this.sunsetOverlay, this.nightOverlay, this.starField);
  }

  private buildAtmosphericOverlays(): void {
    for (let i = 0; i < 4; i++) {
      const ray = new Graphics();
      const rx = 120 + i * 195;
      ray
        .poly([rx, -60, rx + 95, -60, rx + 340, WORLD_HEIGHT + 40, rx + 210, WORLD_HEIGHT + 40])
        .fill({ color: 0xfff3be, alpha: 0.08 + (i % 2) * 0.03 });
      ray.blendMode = 'add';
      this.godRays.addChild(ray);
    }
    this.skyLayer.addChild(this.godRays);

    for (let i = 0; i < 48; i++) {
      const star = new Graphics();
      const r = 1.3 + Math.random() * 2.5;
      star.circle(0, 0, r).fill({ color: i % 3 === 0 ? 0xffefad : 0xffffff });
      star.position.set(40 + Math.random() * 760, 22 + Math.random() * 340);
      this.starField.addChild(star);
    }
    this.starField.alpha = 0;
  }

  private buildSurfaceDetailsAndFlowers(): void {
    if (this.biome.pawClues) {
      const paws = new Graphics();
      for (const [px, py] of this.biome.pawClues) {
        paws.ellipse(px, py, 9.5, 6.5).fill({ color: 0x3b2614, alpha: 0.72 });
        for (const [tx, ty] of [
          [-8, -9],
          [0, -12],
          [8, -9],
        ]) {
          paws.circle(px + tx, py + ty, 3.2).fill({ color: 0x3b2614, alpha: 0.72 });
        }
      }
      this.midSurfaceLayer.addChild(paws);
    }

    for (const [fx, fy, color] of this.biome.bloomFlowers) {
      const flower = new Container();
      flower.position.set(fx, fy);
      const g = new Graphics();
      g.moveTo(0, 0).lineTo(0, -20).stroke({ width: 2.6, color: 0x457c2d });
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        g.circle(Math.cos(a) * 5.5, -22 + Math.sin(a) * 5.5, 4.2).fill({ color });
      }
      g.circle(0, -22, 3.4).fill({ color: 0xf4a928 });
      flower.addChild(g);
      flower.scale.set(0);
      this.midSurfaceLayer.addChild(flower);
      this.bloomingFlowers.push(flower);
    }
  }

  /** Builds each animal's X-Ray habitat dynamically from `AnimalConfig.xrayHabitat` */
  private buildXRayUnderworld(): void {
    const canopyGlowTint: Record<string, string> = {
      desert: '#8F622C',
      savanna: '#7E5E24',
      snow: '#5489AD',
      coral: '#1F7B8F',
      cloud: '#B99CE0',
      farm: '#4D7B32',
    };
    const canopyHex = canopyGlowTint[this.biome.id] ?? '#2B5228';

    for (const a of this.biome.animals) {
      const habitatTex = this.textures.getXRayHabitat(a.xrayHabitat);
      if (habitatTex) {
        const sp = new Sprite(habitatTex);
        sp.anchor.set(0.5);
        sp.position.set(a.hideX, a.hideY);
        this.xrayWorldLayer.addChild(sp);
      } else if (a.xrayHabitat === 'leaf_nest') {
        const nest = new Graphics();
        nest.ellipse(a.hideX, a.hideY + 4, 128, 76).fill({ color: 0x472d16, alpha: 0.9 });
        nest.ellipse(a.hideX, a.hideY + 8, 102, 58).fill({ color: 0x6d4724, alpha: 0.84 });
        this.xrayWorldLayer.addChild(nest);
      } else if (a.xrayHabitat === 'water') {
        const under = new Graphics();
        under.ellipse(a.hideX, a.hideY + 5, 165, 92).fill({ color: 0x206b70, alpha: 0.9 });
        under.ellipse(a.hideX, a.hideY, 130, 68).fill({ color: 0x399896, alpha: 0.84 });
        under.circle(a.hideX - 65, a.hideY + 40, 10).fill({ color: 0x7acbc0, alpha: 0.5 });
        under.circle(a.hideX + 60, a.hideY + 35, 12).fill({ color: 0x7acbc0, alpha: 0.48 });
        this.xrayWorldLayer.addChild(under);
      } else {
        // Soft biome-tinted misty canopy/sky vignette (no harsh circular edges!)
        const glow = new Sprite(this.textures.getGlow(canopyHex, 310));
        glow.anchor.set(0.5);
        glow.position.set(a.hideX, a.hideY);
        glow.alpha = 0.78;
        this.xrayWorldLayer.addChild(glow);
      }
    }
  }

  private buildParticles(): void {
    const pollenTex = this.textures.getGlow(this.biome.theme.pollenHex, 48);
    const fireflyTex = this.textures.getGlow(this.biome.theme.fireflyHex, 64);

    for (let i = 0; i < 24; i++) {
      const sp = new Sprite(pollenTex);
      sp.anchor.set(0.5);
      sp.scale.set(0.16 + Math.random() * 0.24);
      const bx = Math.random() * WORLD_WIDTH;
      const by = 70 + Math.random() * (WORLD_HEIGHT - 140);
      sp.position.set(bx, by);
      sp.alpha = 0.35 + Math.random() * 0.4;
      this.foregroundLayer.addChild(sp);
      this.particles.push({
        sprite: sp,
        baseX: bx,
        baseY: by,
        vx: 8 + Math.random() * 14,
        vy: -5 - Math.random() * 8,
        phase: Math.random() * Math.PI * 2,
        isFirefly: false,
      });
    }

    for (let i = 0; i < 32; i++) {
      const sp = new Sprite(fireflyTex);
      sp.anchor.set(0.5);
      sp.scale.set(0.32 + Math.random() * 0.42);
      const bx = 100 + Math.random() * (WORLD_WIDTH - 200);
      const by = 160 + Math.random() * 600;
      sp.position.set(bx, by);
      sp.alpha = 0;
      this.foregroundLayer.addChild(sp);
      this.particles.push({
        sprite: sp,
        baseX: bx,
        baseY: by,
        vx: (Math.random() - 0.5) * 24,
        vy: (Math.random() - 0.5) * 18,
        phase: Math.random() * Math.PI * 2,
        isFirefly: true,
      });
    }
  }

  setRescuedCount(count: number): void {
    this.rescuedCount = count;
  }

  setNightAmount(amount: number): void {
    this.targetNightAmount = Math.max(0, Math.min(1, amount));
  }

  update(dt: number, pointerWorldX: number, pointerWorldY: number): void {
    this.time += dt;

    const targetPX = (pointerWorldX / WORLD_WIDTH - 0.5) * 16;
    const targetPY = (pointerWorldY / WORLD_HEIGHT - 0.5) * 8;
    this.parallaxX += (targetPX - this.parallaxX) * Math.min(1, dt * 4);
    this.parallaxY += (targetPY - this.parallaxY) * Math.min(1, dt * 4);

    this.bgSprite.position.set(WORLD_WIDTH * 0.5 - this.parallaxX * 0.5, WORLD_HEIGHT * 0.5 - this.parallaxY * 0.5);
    this.foregroundLayer.position.set(-this.parallaxX * 1.1, -this.parallaxY * 0.6);

    this.godRays.alpha = (1 - this.nightAmount * 0.94) * (0.85 + Math.sin(this.time * 0.8) * 0.15);

    this.nightAmount += (this.targetNightAmount - this.nightAmount) * Math.min(1, dt * 4);
    const sunsetPeak = Math.sin(Math.min(1, this.nightAmount * 1.35) * Math.PI);
    this.sunsetOverlay.alpha = sunsetPeak * 0.42;
    this.nightOverlay.alpha = Math.max(0, (this.nightAmount - 0.22) / 0.78) * 0.58;
    this.starField.alpha = Math.max(0, (this.nightAmount - 0.35) / 0.65) * (0.8 + Math.sin(this.time * 2.2) * 0.2);

    const bloomTarget = Math.min(1, this.rescuedCount / 3);
    this.bloomingFlowers.forEach((f, idx) => {
      const unlocked = idx < this.rescuedCount * 2 ? 1 : 0;
      const targetScale = unlocked * (0.85 + bloomTarget * 0.25);
      f.scale.x += (targetScale - f.scale.x) * Math.min(1, dt * 4);
      f.scale.y = f.scale.x;
      f.rotation = Math.sin(this.time * 1.8 + idx) * 0.06;
    });

    this.waterShimmer.clear();
    if (this.biome.pondRippleArea) {
      const rippleColor = this.nightAmount > 0.5 ? 0xd9f2ff : 0xfff8d6;
      for (let i = 0; i < 4; i++) {
        const rx = this.biome.pondRippleArea.x + i * 70 + Math.sin(this.time * 1.2 + i) * 14;
        const ry = this.biome.pondRippleArea.y + (i % 2) * 48;
        const rw = 26 + Math.sin(this.time * 2 + i * 1.4) * 8;
        this.waterShimmer
          .moveTo(rx - rw, ry)
          .lineTo(rx + rw, ry)
          .stroke({ width: 2.4, color: rippleColor, alpha: 0.28 + Math.sin(this.time * 2 + i) * 0.1 });
      }
    }

    for (const p of this.particles) {
      if (p.isFirefly) {
        const show = Math.max(0, (this.nightAmount - 0.35) / 0.65);
        p.sprite.alpha = show * (0.42 + Math.sin(this.time * 3.1 + p.phase) * 0.45);
        p.sprite.position.set(
          p.baseX + Math.sin(this.time * 0.9 + p.phase) * 44,
          p.baseY + Math.cos(this.time * 1.1 + p.phase * 1.3) * 28,
        );
      } else {
        p.baseX = (p.baseX + p.vx * dt) % WORLD_WIDTH;
        p.baseY += p.vy * dt;
        if (p.baseY < 50) p.baseY = WORLD_HEIGHT - 80;
        p.sprite.position.set(p.baseX, p.baseY + Math.sin(this.time * 1.5 + p.phase) * 10);
        p.sprite.alpha = (1 - this.nightAmount * 0.78) * (0.32 + Math.sin(this.time * 2 + p.phase) * 0.2);
      }
    }
  }
}
