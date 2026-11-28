import { Container, Graphics, Sprite, Text, Texture } from 'pixi.js';
import type { FoleyAudioEngine } from '../audio/FoleyAudioEngine';
import type { BiomeId, ChapterId } from '../core/EventBus';
import { getBiomeProgress, type IPlatformAdapter, type SaveState } from '../core/PlatformAdapter';
import { getSuggestedBiome } from '../data/adventureProgress';
import {
  CHAPTERS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  getBiomesByChapter,
  getChapterById,
  type BiomeConfig,
} from '../data/biomes';
import type { PainterlyTextures } from './PainterlyTextures';

interface DriftingCloud {
  sprite: Sprite;
  baseX: number;
  baseY: number;
  speed: number;
  phase: number;
}

interface UnlockedIslandRuntime {
  biome: BiomeConfig;
  hotspot: Container;
  glow: Sprite;
  miniLens: Sprite;
  pill: Graphics;
  progressDots: Graphics[];
  recommendation: Container;
  recommendationLabel: Text;
  phaseOffset: number;
}

/**
 * Hand-Painted 3-Chapter / 12-World Archipelago World Map:
 * - Displays 4 playable islands per chapter with permanent nameplates and six progress dots
 * - Carved wooden left/right arrows & 3 glowing Chapter gems at bottom let kids sail smoothly across Chapters 1, 2 & 3!
 * - Silky Cloud Zoom Transition zooms into the tapped island while lazy-loading its WebP & voice assets invisibly!
 */
export class WorldMapScene extends Container {
  private bgSprite: Sprite;
  private islandsLayer = new Container();
  private unlockedIslands = new Map<BiomeId, UnlockedIslandRuntime>();
  private clouds: DriftingCloud[] = [];
  private auroraGlow: Sprite;
  private chapterPagerLayer = new Container();
  private chapterDots = new Map<ChapterId, { wrap: Container; ring: Graphics }>();
  private prevArrowBtn!: Sprite;
  private nextArrowBtn!: Sprite;

  private activeChapter: ChapterId = 1;
  private lastSave: SaveState | null = null;
  private preferredBiome?: BiomeId;
  private switchingChapter = false;

  private cloudVeil = new Container();
  private transitionTimer = 0;
  private transitionMode: 'idle' | 'entering_biome' | 'waiting_load' | 'returning_map' = 'idle';
  private zoomTargetX = WORLD_WIDTH * 0.5;
  private zoomTargetY = WORLD_HEIGHT * 0.5;
  private pendingBiomeReady = false;
  private onBiomeReveal?: () => void;

  private time = 0;
  private parallaxX = 0;
  private parallaxY = 0;

  constructor(
    initialMapTexture: Texture,
    private textures: PainterlyTextures,
    private audio: FoleyAudioEngine,
    private platform: IPlatformAdapter,
    private onLoadChapterMap: (chapter: ChapterId) => Promise<Texture>,
    private onSelectBiome: (biomeId: BiomeId) => Promise<void>,
    private onOpenGuide: () => void,
    private onOpenParentGate: () => void,
  ) {
    super();

    // Full-bleed hand-painted 4-island archipelago backdrop
    this.bgSprite = new Sprite(initialMapTexture);
    this.bgSprite.anchor.set(0.5);
    this.bgSprite.position.set(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.5);
    this.fitBackgroundSprite(initialMapTexture);
    this.addChild(this.bgSprite);

    // Subtle animated sky shimmer
    this.auroraGlow = new Sprite(textures.getGlow('#9FFFD8', 320));
    this.auroraGlow.anchor.set(0.5);
    this.auroraGlow.position.set(1180, 120);
    this.auroraGlow.scale.set(1.8, 0.75);
    this.auroraGlow.alpha = 0.25;
    this.auroraGlow.blendMode = 'add';
    this.addChild(this.auroraGlow);

    this.addChild(this.islandsLayer);
    this.rebuildChapterIslands(1);

    // Soft drifting golden clouds across edges
    const cloudTex = textures.getGlow('#FFF6DC', 256);
    for (let i = 0; i < 6; i++) {
      const sp = new Sprite(cloudTex);
      sp.anchor.set(0.5);
      sp.scale.set(1.2 + Math.random() * 1.0, 0.52 + Math.random() * 0.32);
      const bx = Math.random() * WORLD_WIDTH;
      const by = i < 3 ? 62 + Math.random() * 95 : WORLD_HEIGHT - 55 - Math.random() * 80;
      sp.position.set(bx, by);
      sp.alpha = 0.22 + Math.random() * 0.14;
      this.addChild(sp);
      this.clouds.push({
        sprite: sp,
        baseX: bx,
        baseY: by,
        speed: 10 + Math.random() * 12,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // Chapter Navigation Controls (Left/Right Carved Arrows + 3 Glowing Chapter Pearls at Bottom)
    this.buildChapterNavigation();

    // Diegetic Corner Buttons (Bottom-left: Leather Field Guide • Top-right: Brass Padlock)
    const bookBtn = new Sprite(textures.getLeatherBookIcon());
    bookBtn.anchor.set(0.5);
    bookBtn.position.set(92, WORLD_HEIGHT - 88);
    bookBtn.eventMode = 'static';
    bookBtn.cursor = 'pointer';
    bookBtn.on('pointerdown', (e) => {
      e.stopPropagation();
      if (this.transitionMode !== 'idle') return;
      this.audio.unlock();
      this.audio.playWoodClick(100);
      this.onOpenGuide();
    });
    this.addChild(bookBtn);

    const lockBtn = new Sprite(textures.getCarvedButton('lock'));
    lockBtn.anchor.set(0.5);
    lockBtn.scale.set(0.68);
    lockBtn.alpha = 0.82;
    lockBtn.position.set(WORLD_WIDTH - 62, 62);
    lockBtn.eventMode = 'static';
    lockBtn.cursor = 'pointer';
    lockBtn.on('pointerdown', (e) => {
      e.stopPropagation();
      if (this.transitionMode !== 'idle') return;
      this.audio.unlock();
      this.onOpenParentGate();
    });
    this.addChild(lockBtn);

    // Cinematic Fluffy Cloud Transition Veil
    this.buildCloudVeil(cloudTex);
    this.addChild(this.cloudVeil);
  }

  private fitBackgroundSprite(tex: Texture): void {
    const fit = Math.max(
      (WORLD_WIDTH + 80) / Math.max(1, tex.width),
      (WORLD_HEIGHT + 50) / Math.max(1, tex.height),
    );
    this.bgSprite.scale.set(fit);
  }

  getActiveChapter(): ChapterId {
    return this.activeChapter;
  }

  private buildChapterNavigation(): void {
    // Left Arrow (Previous Chapter)
    this.prevArrowBtn = new Sprite(this.textures.getCarvedButton('back'));
    this.prevArrowBtn.anchor.set(0.5);
    this.prevArrowBtn.position.set(66, WORLD_HEIGHT * 0.5);
    this.prevArrowBtn.eventMode = 'static';
    this.prevArrowBtn.cursor = 'pointer';
    this.prevArrowBtn.on('pointerdown', (e) => {
      e.stopPropagation();
      if (this.transitionMode !== 'idle' || this.switchingChapter) return;
      const prev: ChapterId = this.activeChapter === 1 ? 3 : ((this.activeChapter - 1) as ChapterId);
      void this.switchChapter(prev);
    });
    this.addChild(this.prevArrowBtn);

    // Right Arrow (Next Chapter — mirrored carved back arrow!)
    this.nextArrowBtn = new Sprite(this.textures.getCarvedButton('back'));
    this.nextArrowBtn.anchor.set(0.5);
    this.nextArrowBtn.scale.set(-1, 1);
    this.nextArrowBtn.position.set(WORLD_WIDTH - 66, WORLD_HEIGHT * 0.5);
    this.nextArrowBtn.eventMode = 'static';
    this.nextArrowBtn.cursor = 'pointer';
    this.nextArrowBtn.on('pointerdown', (e) => {
      e.stopPropagation();
      if (this.transitionMode !== 'idle' || this.switchingChapter) return;
      const next: ChapterId = this.activeChapter === 3 ? 1 : ((this.activeChapter + 1) as ChapterId);
      void this.switchChapter(next);
    });
    this.addChild(this.nextArrowBtn);

    // Bottom Center Wooden Pill holding 3 Glowing Chapter Gems (Ch.1 Emerald • Ch.2 Golden • Ch.3 Enchanted Violet)
    this.chapterPagerLayer.position.set(WORLD_WIDTH * 0.5, WORLD_HEIGHT - 54);
    const bar = new Graphics();
    bar
      .roundRect(-118, -26, 236, 52, 26)
      .fill({ color: 0x3b2613, alpha: 0.78 })
      .stroke({ width: 3, color: 0xe6be6e, alpha: 0.9 });
    this.chapterPagerLayer.addChild(bar);

    CHAPTERS.forEach((ch, idx) => {
      const wrap = new Container();
      wrap.position.set((idx - 1) * 72, 0);
      wrap.eventMode = 'static';
      wrap.cursor = 'pointer';

      const ring = new Graphics();
      wrap.addChild(ring);

      wrap.on('pointerdown', (e) => {
        e.stopPropagation();
        if (this.transitionMode !== 'idle' || this.switchingChapter || ch.id === this.activeChapter) return;
        void this.switchChapter(ch.id);
      });

      this.chapterPagerLayer.addChild(wrap);
      this.chapterDots.set(ch.id, { wrap, ring });
    });

    this.addChild(this.chapterPagerLayer);
    this.redrawChapterGems();
  }

  private redrawChapterGems(): void {
    for (const ch of CHAPTERS) {
      const entry = this.chapterDots.get(ch.id);
      if (!entry) continue;
      const active = ch.id === this.activeChapter;
      entry.ring.clear();
      if (active) {
        entry.ring
          .circle(0, 0, 20)
          .fill({ color: ch.accentColor, alpha: 0.96 })
          .stroke({ width: 3.5, color: 0xfff3c2 });
        entry.ring
          .poly([0, -9, 2.5, -2.5, 9, 0, 2.5, 2.5, 0, 9, -2.5, 2.5, -9, 0, -2.5, -2.5])
          .fill({ color: 0xfffdf2 });
      } else {
        entry.ring
          .circle(0, 0, 14)
          .fill({ color: ch.accentColor, alpha: 0.45 })
          .stroke({ width: 2, color: 0xe6be6e, alpha: 0.7 });
      }
    }
  }

  async switchChapter(chapter: ChapterId, silent = false): Promise<void> {
    if (this.switchingChapter) return;
    if (chapter === this.activeChapter && this.unlockedIslands.size > 0) return;
    this.switchingChapter = true;

    try {
      if (!silent) {
        this.audio.unlock();
        this.audio.playWindWhoosh();
        this.platform.triggerHaptic('pop');
      }

      const tex = await this.onLoadChapterMap(chapter);
      this.activeChapter = chapter;
      this.bgSprite.texture = tex;
      this.fitBackgroundSprite(tex);

      const chCfg = getChapterById(chapter);
      this.auroraGlow.texture = this.textures.getGlow(chCfg.auroraHex, 320);

      this.rebuildChapterIslands(chapter);
      this.redrawChapterGems();
      if (this.lastSave) {
        this.syncProgress(this.lastSave, this.preferredBiome);
      }
    } finally {
      this.switchingChapter = false;
    }
  }

  private rebuildChapterIslands(chapter: ChapterId): void {
    const old = this.islandsLayer.removeChildren();
    for (const c of old) c.destroy({ children: true });
    this.unlockedIslands.clear();

    const chapterBiomes = getBiomesByChapter(chapter);
    chapterBiomes.forEach((biome, idx) => {
      this.buildUnlockedIsland(biome, idx * 1.45);
    });
  }

  private buildUnlockedIsland(biome: BiomeConfig, phaseOffset: number): void {
    const hotspot = new Container();
    hotspot.position.set(biome.mapX, biome.mapY);
    hotspot.eventMode = 'static';
    hotspot.cursor = 'pointer';

    const glow = new Sprite(this.textures.getGlow(biome.theme.lanternGlowHex, 320));
    glow.anchor.set(0.5);
    glow.scale.set(1.48);
    glow.alpha = 0.42;
    glow.blendMode = 'add';
    hotspot.addChild(glow);

    const hitArea = new Graphics();
    hitArea.ellipse(0, 12, biome.mapHitRx, biome.mapHitRy).fill({ color: 0xffffff, alpha: 0.001 });
    hotspot.addChild(hitArea);

    const miniLens = new Sprite(this.textures.getMagnifyingGlass(58));
    miniLens.anchor.set(0.42, 0.42);
    miniLens.scale.set(0.6);
    miniLens.position.set(46, -52);
    hotspot.addChild(miniLens);

    const islandName = new Text({
      text: biome.nameVi,
      style: { fontFamily: 'system-ui, sans-serif', fontSize: 38, fontWeight: '800', fill: 0xfff3d1 },
    });
    islandName.anchor.set(0.5);
    islandName.position.set(0, 70);
    islandName.scale.set(Math.min(1, 456 / islandName.width));
    const nameplateWidth = Math.max(228, islandName.width + 44);
    const nameplate = new Graphics()
      .roundRect(-nameplateWidth / 2, 38, nameplateWidth, 64, 26)
      .fill({ color: 0x253823 })
      .stroke({ width: 3, color: 0xffe1a1 });
    hotspot.addChild(nameplate, islandName);

    const recommendation = new Container();
    recommendation.visible = false;
    const highlight = new Graphics()
      .circle(46, -52, 63)
      .stroke({ width: 7, color: 0xffed9e })
      .roundRect(-94, -4, 188, 44, 18)
      .fill({ color: 0xffdf8d })
      .stroke({ width: 4, color: 0xffd57d });
    const recommendationLabel = new Text({
      style: { fontFamily: 'system-ui, sans-serif', fontSize: 29, fontWeight: '800', fill: 0x28381f },
    });
    recommendationLabel.anchor.set(0.5);
    recommendationLabel.position.set(0, 18);
    recommendation.addChild(highlight, recommendationLabel);
    hotspot.addChild(recommendation);

    const dotRow = new Container();
    dotRow.position.set(0, 134);
    const pill = new Graphics();
    pill
      .roundRect(-84, -14, 168, 28, 14)
      .fill({ color: 0x3b2613, alpha: 0.74 })
      .stroke({ width: 2, color: 0xe9c472, alpha: 0.85 });
    dotRow.addChild(pill);

    const progressDots: Graphics[] = [];
    const totalDots = Math.max(1, biome.animals.length);
    for (let i = 0; i < totalDots; i++) {
      const d = new Graphics();
      d.circle(0, 0, 7).fill({ color: 0xffe696 });
      d.position.set(-60 + i * 24, 0);
      d.alpha = 0.24;
      dotRow.addChild(d);
      progressDots.push(d);
    }
    hotspot.addChild(dotRow);

    hotspot.on('pointerdown', (e) => {
      e.stopPropagation();
      this.selectIsland(biome.id);
    });

    this.islandsLayer.addChild(hotspot);
    this.unlockedIslands.set(biome.id, {
      biome,
      hotspot,
      glow,
      miniLens,
      pill,
      progressDots,
      recommendation,
      recommendationLabel,
      phaseOffset,
    });
  }

  selectIsland(id: BiomeId): void {
    const island = this.unlockedIslands.get(id);
    if (!island || this.transitionMode !== 'idle' || this.switchingChapter) return;
    this.audio.unlock();
    this.audio.playPeekabooFanfare(island.biome.mapX);
    this.platform.triggerHaptic('pop');
    this.launchBiomeTransition(island.biome);
  }

  private launchBiomeTransition(biome: BiomeConfig): void {
    this.zoomTargetX = biome.mapX;
    this.zoomTargetY = biome.mapY;
    this.transitionMode = 'entering_biome';
    this.transitionTimer = 0;
    this.pendingBiomeReady = false;
    this.cloudVeil.visible = true;
    this.cloudVeil.alpha = 0;

    this.onBiomeReveal = () => {
      this.visible = false;
      this.scale.set(1);
      this.position.set(0, 0);
      this.cloudVeil.visible = false;
      this.transitionMode = 'idle';
    };

    void this.onSelectBiome(biome.id)
      .then(() => {
        this.pendingBiomeReady = true;
        if (this.transitionMode === 'waiting_load') {
          this.onBiomeReveal?.();
        }
      })
      .catch(() => {
        this.transitionMode = 'idle';
        this.scale.set(1);
        this.position.set(0, 0);
        this.cloudVeil.visible = false;
      });
  }

  private buildCloudVeil(cloudTex: Texture): void {
    const wash = new Graphics();
    wash.rect(-150, -150, WORLD_WIDTH + 300, WORLD_HEIGHT + 300).fill({ color: 0xfbf4df, alpha: 0.96 });
    this.cloudVeil.addChild(wash);
    for (let i = 0; i < 8; i++) {
      const c = new Sprite(cloudTex);
      c.anchor.set(0.5);
      c.scale.set(2.8, 1.8);
      c.position.set((i % 4) * 480 + 80, i < 4 ? 220 : 680);
      this.cloudVeil.addChild(c);
    }
    this.cloudVeil.alpha = 0;
    this.cloudVeil.visible = false;
  }

  syncProgress(save: SaveState, preferred?: BiomeId): void {
    this.lastSave = save;
    this.preferredBiome = preferred;
    const suggested = getSuggestedBiome(save, preferred);
    const hasProgress = Object.values(save.biomes).some((progress) => progress?.rescuedAnimals.length);
    for (const [biomeId, island] of this.unlockedIslands.entries()) {
      island.recommendation.visible = biomeId === suggested?.id;
      if (island.recommendation.visible) {
        island.recommendationLabel.text = hasProgress ? 'Chơi tiếp' : 'Bắt đầu';
      }
      const progress = getBiomeProgress(save, biomeId);
      const count = progress.rescuedAnimals.length;
      island.progressDots.forEach((d, idx) => {
        d.alpha = idx < count ? 1 : 0.22;
      });
      const complete = count >= island.biome.animals.length;
      island.pill.clear();
      island.pill
        .roundRect(-84, -14, 168, 28, 14)
        .fill({ color: complete ? 0x523714 : 0x3b2613, alpha: 0.78 })
        .stroke({ width: complete ? 3 : 2, color: complete ? 0xffe484 : 0xe9c472, alpha: 0.92 });
    }
  }

  showFromBiome(): void {
    this.visible = true;
    this.scale.set(1);
    this.position.set(0, 0);
    this.cloudVeil.visible = true;
    this.cloudVeil.alpha = 1;
    this.transitionMode = 'returning_map';
    this.transitionTimer = 0;
    this.onBiomeReveal = undefined;
  }

  update(dt: number, pointerWorldX: number, pointerWorldY: number): void {
    if (!this.visible) return;
    this.time += dt;

    const tx = (pointerWorldX / WORLD_WIDTH - 0.5) * 18;
    const ty = (pointerWorldY / WORLD_HEIGHT - 0.5) * 10;
    this.parallaxX += (tx - this.parallaxX) * Math.min(1, dt * 4);
    this.parallaxY += (ty - this.parallaxY) * Math.min(1, dt * 4);
    this.bgSprite.position.set(WORLD_WIDTH * 0.5 - this.parallaxX, WORLD_HEIGHT * 0.5 - this.parallaxY);

    for (const island of this.unlockedIslands.values()) {
      const t = this.time + island.phaseOffset;
      const pulse = (Math.sin(t * 2.5) + 1) * 0.5;
      island.glow.alpha = 0.18 + pulse * 0.16;
      island.glow.scale.set(1.36 + pulse * 0.14);
      island.miniLens.position.y = -52 + Math.sin(t * 3.0) * 9;
      island.miniLens.rotation = Math.sin(t * 1.8) * 0.08;
    }

    // Subtle inviting float on left/right chapter arrows
    const arrowBob = Math.sin(this.time * 2.6) * 4;
    this.prevArrowBtn.position.x = 66 - arrowBob;
    this.nextArrowBtn.position.x = WORLD_WIDTH - 66 + arrowBob;

    this.auroraGlow.alpha = 0.18 + (Math.sin(this.time * 1.4) + 1) * 0.14;

    for (const c of this.clouds) {
      c.baseX = (c.baseX + c.speed * dt) % (WORLD_WIDTH + 260);
      c.sprite.position.set(c.baseX - 130, c.baseY + Math.sin(this.time * 0.9 + c.phase) * 8);
    }

    if (this.transitionMode === 'entering_biome') {
      this.transitionTimer += dt;
      const p = Math.min(1, this.transitionTimer / 0.65);
      const ease = p * p;
      const zoom = 1 + ease * 0.55;
      this.scale.set(zoom);
      this.position.set(-(this.zoomTargetX * (zoom - 1)), -(this.zoomTargetY * (zoom - 1)));
      this.cloudVeil.alpha = Math.min(1, p * 1.25);
      if (p >= 1) {
        if (this.pendingBiomeReady) {
          this.onBiomeReveal?.();
        } else {
          this.transitionMode = 'waiting_load';
        }
      }
    } else if (this.transitionMode === 'returning_map') {
      this.transitionTimer += dt;
      const p = Math.min(1, this.transitionTimer / 0.5);
      this.cloudVeil.alpha = Math.max(0, 1 - p);
      if (p >= 1) {
        this.transitionMode = 'idle';
        this.cloudVeil.visible = false;
      }
    }
  }
}
