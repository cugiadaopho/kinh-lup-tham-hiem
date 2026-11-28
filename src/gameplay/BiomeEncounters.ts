import { Circle, Container, Ellipse, Graphics, Sprite, Texture } from 'pixi.js';
import type { AnimalId, EventBus, StickerId } from '../core/EventBus';
import type { FoleyAudioEngine } from '../audio/FoleyAudioEngine';
import type { IPlatformAdapter } from '../core/PlatformAdapter';
import type { AnimalConfig, BiomeConfig } from '../data/biomes';
import { isWithinMagneticSnap, type CoverPress, type PointerState } from '../input/UnifiedInput';
import { LivingAnimalRig } from '../visuals/LivingAnimals';
import type { PainterlyTextures } from '../visuals/PainterlyTextures';

export type AnimalLifecycleState =
  | 'locked'
  | 'hidden'
  | 'revealed'
  | 'interacting'
  | 'celebrating'
  | 'collected';

interface CoverPiece {
  sprite: Sprite;
  baseX: number;
  baseY: number;
  vx: number;
  vy: number;
  rotSpeed: number;
  swept: boolean;
}

interface SubFeedProp {
  sprite: Sprite;
  homeX: number;
  homeY: number;
  fed: boolean;
}

interface BloomProp {
  sprite: Sprite;
  tintHex: number;
  eaten: boolean;
}

interface ParticleFx {
  graphic: Graphics;
  vx: number;
  vy: number;
  life: number;
}

interface EncounterRuntime {
  config: AnimalConfig;
  state: AnimalLifecycleState;
  xrayRig: LivingAnimalRig;
  campRig: LivingAnimalRig;
  surfaceClue: Container;
  revealHoldTimer: number;
  celebrateTimer: number;
}

/**
 * Universal Data-Driven Multi-Biome Encounter Engine:
 * Instantiates ALL 6 kid-proof interaction archetypes purely from `BiomeConfig`!
 * Powers Màn 1 (Forest), Màn 2 (Macro Garden), and scales effortlessly to Màn 3..12 (72 Animals)
 * with zero per-level boilerplate code.
 */
export class BiomeEncounters {
  private encounters = new Map<AnimalId, EncounterRuntime>();
  private fxLayer = new Container();
  private particles: ParticleFx[] = [];
  private smallPropTargets = new Map<Sprite, number>();

  // Archetype 1: drag_feed (Carrot -> Rabbit, Cookie Crumb -> Ant)
  private dragFeedAnimalId: AnimalId | null = null;
  private dragFeedSprite: Sprite | null = null;
  private dragFeedHome = { x: 0, y: 0 };
  private dragFeedStart: { x: number; y: number } | null = null;
  private draggingSingleTreat = false;

  // Archetype 2: knock_and_feed (Squirrel + 3 Acorns, Snail + 3 Dewdrops)
  private knockAnimalId: AnimalId | null = null;
  private knockHint: Graphics | null = null;
  private knocks = 0;
  private subTreats: SubFeedProp[] = [];
  private draggingSubTreat: SubFeedProp | null = null;
  private subTreatDragStart: { x: number; y: number } | null = null;

  // Archetype 3: swipe_clear (Hedgehog + 6 Autumn Leaves, Butterfly + 6 Blossom Petals)
  private swipeAnimalId: AnimalId | null = null;
  private coverPieces: CoverPiece[] = [];

  // Archetype 4: rub_clean (Frog + Lotus Pad, Ladybug + Clover Pad)
  private rubAnimalId: AnimalId | null = null;
  private rubCoverSprite: Sprite | null = null;

  // Archetype 5: tap_bloom (Chameleon + 3 Magic Berries, Honeybee + 3 Flower Buds)
  private bloomAnimalId: AnimalId | null = null;
  private bloomLayer = new Container();
  private bloomProps: BloomProp[] = [];
  private bloomEaten = 0;

  // Archetype 6: sky_climax (Owl / Firefly + Draggable/Tappable Radiant Sun!)
  private climaxAnimalId: AnimalId | null = null;
  private sunContainer = new Container();
  private sunGuideTrail = new Graphics();
  private draggingSun = false;
  private sunDragStartY = 0;
  private sunProgress = 0;

  private time = 0;
  private heartbeatCooldown = 0;
  private idleSinceDiscovery = 0;

  constructor(
    private biome: BiomeConfig,
    private surfaceLayer: Container,
    private xrayLayer: Container,
    private campLayer: Container,
    private interactiveLayer: Container,
    private animalTextures: Record<AnimalId, Texture>,
    private textures: PainterlyTextures,
    private audio: FoleyAudioEngine,
    private platform: IPlatformAdapter,
    private bus: EventBus,
    private onCampAnimalTap: (id: AnimalId) => void,
    private onPropPress?: (press?: CoverPress) => void,
  ) {
    this.buildAllEncounters();
  }

  private buildAllEncounters(): void {
    for (const cfg of this.biome.animals) {
      const tex = this.animalTextures[cfg.id];

      const xrayRig = new LivingAnimalRig(cfg.id, tex, this.textures);
      xrayRig.position.set(cfg.hideX, cfg.hideY);
      xrayRig.scale.set(cfg.forestScale);
      if (cfg.interaction === 'swipe_clear') xrayRig.setCurled(true);
      this.xrayLayer.addChild(xrayRig);

      const campRig = new LivingAnimalRig(cfg.id, tex, this.textures);
      campRig.position.set(cfg.campX, cfg.campY);
      campRig.scale.set(cfg.forestScale * 0.96);
      campRig.visible = false;
      campRig.eventMode = 'static';
      campRig.cursor = 'pointer';
      campRig.clearAllMud();
      campRig.on('pointerdown', (e) => {
        e.stopPropagation();
        campRig.triggerHop();
        this.audio.playAnimalVoice(cfg.id, campRig.x);
        this.platform.triggerHaptic('pop');
        this.onCampAnimalTap(cfg.id);
      });
      this.campLayer.addChild(campRig);

      const surfaceClue = new Container();
      surfaceClue.position.set(cfg.hideX, cfg.hideY);
      this.surfaceLayer.addChild(surfaceClue);

      const initialState: AnimalLifecycleState = cfg.unlockAfterCount ? 'locked' : 'hidden';
      this.encounters.set(cfg.id, {
        config: cfg,
        state: initialState,
        xrayRig,
        campRig,
        surfaceClue,
        revealHoldTimer: 0,
        celebrateTimer: 0,
      });

      // Attach exact data-driven interactive prop for each archetype!
      if (cfg.interaction === 'drag_feed') this.setupDragFeed(cfg);
      else if (cfg.interaction === 'knock_and_feed') this.setupKnockAndFeed(cfg);
      else if (cfg.interaction === 'swipe_clear') this.setupSwipeClear(cfg);
      else if (cfg.interaction === 'rub_clean') this.setupRubClean(cfg);
      else if (cfg.interaction === 'tap_bloom') this.setupTapBloom(cfg);
      else if (cfg.interaction === 'sky_climax') this.setupSkyClimax(cfg);
    }

    this.interactiveLayer.addChild(this.fxLayer);
  }

  /** Builds biome- and species-appropriate subtle surface discovery hints */
  private populateSurfaceClue(cfg: AnimalConfig, clue: Container, fallback: 'eyes' | 'sparkles' | 'ripples'): void {
    const style = cfg.surfaceClueKind && cfg.surfaceClueKind !== 'auto' ? cfg.surfaceClueKind : fallback;
    const g = new Graphics();

    if (style === 'ripples') {
      g.circle(-35, -36, 7).stroke({ width: 2.2, color: 0xe6fffc, alpha: 0.8 });
      g.circle(42, -28, 5).stroke({ width: 2.2, color: 0xe6fffc, alpha: 0.75 });
      g.ellipse(0, 12, 34, 14).stroke({ width: 1.8, color: 0xdcf7ff, alpha: 0.45 });
    } else if (style === 'sparkles' || style === 'firefly_dots') {
      const col = style === 'firefly_dots' ? 0xe4ff8c : 0xfff0a8;
      for (const [sx, sy, r] of [
        [-22, -16, 5.5],
        [20, -10, 4.5],
        [4, 18, 4],
      ]) {
        g.poly([sx, sy - r, sx + r * 0.32, sy - r * 0.32, sx + r, sy, sx + r * 0.32, sy + r * 0.32, sx, sy + r, sx - r * 0.32, sy + r * 0.32, sx - r, sy, sx - r * 0.32, sy - r * 0.32]).fill({ color: col, alpha: 0.9 });
      }
    } else if (style === 'rustle_leaves') {
      g.ellipse(-18, -10, 11, 5.5).fill({ color: cfg.accentColor, alpha: 0.72 });
      g.ellipse(16, 6, 10, 5).fill({ color: 0xf4e2a0, alpha: 0.65 });
      g.circle(0, -18, 4).fill({ color: 0xfff5cc, alpha: 0.75 });
    } else if (style === 'paw_tracks') {
      for (const [px, py] of [
        [-18, 12],
        [14, 18],
      ]) {
        g.ellipse(px, py, 7, 5).fill({ color: 0x5c3c1e, alpha: 0.55 });
        g.circle(px - 5, py - 6, 2.4).fill({ color: 0x5c3c1e, alpha: 0.55 });
        g.circle(px, py - 8, 2.4).fill({ color: 0x5c3c1e, alpha: 0.55 });
        g.circle(px + 5, py - 6, 2.4).fill({ color: 0x5c3c1e, alpha: 0.55 });
      }
    } else {
      // Classic gentle peeking eyes (used selectively for owls / hollow critters)
      g.circle(-13, -14, 5.5).fill({ color: 0xffd65c, alpha: 0.9 }).stroke({ width: 1.4, color: 0x2c3618 });
      g.circle(13, -14, 5.5).fill({ color: 0xffd65c, alpha: 0.9 }).stroke({ width: 1.4, color: 0x2c3618 });
      g.circle(-13, -14, 2.4).fill({ color: 0x1a120a });
      g.circle(13, -14, 2.4).fill({ color: 0x1a120a });
    }

    clue.addChild(g);
  }

  private setupDragFeed(cfg: AnimalConfig): void {
    this.dragFeedAnimalId = cfg.id;
    const home = cfg.propHome ?? { x: cfg.hideX + 105, y: cfg.hideY - 105 };
    this.dragFeedHome = { ...home };
    const tex = this.textures.getSingleTreat(cfg.propVisual);

    const sp = new Sprite(tex);
    sp.anchor.set(0.5);
    sp.position.set(home.x, home.y);
    sp.hitArea = new Circle(0, 0, 74); // Generous +35% mobile touch hit-zone
    this.smallPropTargets.set(sp, 74);
    sp.eventMode = 'static';
    sp.cursor = 'grab';
    sp.on('pointerdown', (e) => {
      const enc = this.encounters.get(cfg.id)!;
      if (enc.state === 'collected' || enc.state === 'celebrating') return;
      e.stopPropagation();
      this.onPropPress?.();
      this.draggingSingleTreat = true;
      this.dragFeedStart = null;
      this.interactiveLayer.setChildIndex(sp, this.interactiveLayer.children.length - 1);
      sp.scale.set(1.2);
      this.audio.playWoodClick(sp.x);
      this.platform.triggerHaptic('light');
    });
    this.interactiveLayer.addChild(sp);
    this.dragFeedSprite = sp;
  }

  private setupKnockAndFeed(cfg: AnimalConfig): void {
    this.knockAnimalId = cfg.id;
    const hit = new Graphics();
    hit.circle(0, 0, 92).fill({ color: 0xffffff, alpha: 0.001 });
    hit.position.set(cfg.hideX, cfg.hideY);
    hit.eventMode = 'static';
    hit.cursor = 'pointer';
    hit.on('pointerdown', (e) => {
      const enc = this.encounters.get(cfg.id)!;
      if (enc.state === 'collected' || enc.state === 'celebrating' || this.knocks >= 2) return;
      if (enc.state === 'hidden' && (e.pointerType === 'touch' || e.pointerType === 'pen')) return;
      e.stopPropagation();
      this.onPropPress?.();
      this.knocks++;
      this.idleSinceDiscovery = 0;
      this.audio.playHollowKnock(cfg.hideX);
      this.platform.triggerHaptic('pop');
      enc.xrayRig.triggerWiggle();
      enc.state = 'interacting';

      const ring = new Graphics();
      ring.circle(cfg.hideX, cfg.hideY, 34 + this.knocks * 14).stroke({ width: 4, color: 0xffe8a6, alpha: 0.8 });
      this.fxLayer.addChild(ring);
      this.particles.push({ graphic: ring, vx: 0, vy: -12, life: 0.45 });

      if (this.knocks >= 2) {
        this.audio.playAnimalVoice(cfg.id, cfg.hideX);
        this.subTreats.forEach((t) => {
          t.sprite.visible = true;
          t.sprite.scale.set(0.2);
        });
      }
    });
    this.interactiveLayer.addChild(hit);

    this.knockHint = new Graphics();
    this.knockHint.position.set(cfg.hideX, cfg.hideY);
    this.knockHint.visible = false;
    this.interactiveLayer.addChild(this.knockHint);

    const treatTex = this.textures.getSingleTreat(cfg.propVisual ?? 'acorn');
    const positions = cfg.subPropPositions ?? [
      [cfg.hideX - 75, cfg.hideY + 108],
      [cfg.hideX, cfg.hideY + 122],
      [cfg.hideX + 75, cfg.hideY + 104],
    ];
    for (const [tx, ty] of positions) {
      const sp = new Sprite(treatTex);
      sp.anchor.set(0.5);
      sp.position.set(tx, ty);
      sp.hitArea = new Circle(0, 0, 68);
      this.smallPropTargets.set(sp, 68);
      sp.visible = false;
      sp.eventMode = 'static';
      sp.cursor = 'grab';
      const item: SubFeedProp = { sprite: sp, homeX: tx, homeY: ty, fed: false };
      sp.on('pointerdown', (e) => {
        const enc = this.encounters.get(cfg.id)!;
        if (item.fed || enc.state === 'collected' || enc.state === 'celebrating') return;
        e.stopPropagation();
        this.onPropPress?.();
        this.draggingSubTreat = item;
        this.subTreatDragStart = null;
        this.interactiveLayer.setChildIndex(sp, this.interactiveLayer.children.length - 1);
        sp.scale.set(1.24);
        this.audio.playWoodClick(sp.x);
        this.platform.triggerHaptic('light');
      });
      this.interactiveLayer.addChild(sp);
      this.subTreats.push(item);
    }
  }

  private setupSwipeClear(cfg: AnimalConfig): void {
    this.swipeAnimalId = cfg.id;
    const offsets: [number, number, number][] = [
      [-55, -22, -0.4],
      [48, -26, 0.5],
      [-28, 18, 0.25],
      [34, 22, -0.3],
      [0, -32, 0.1],
      [2, 4, -0.15],
    ];
    offsets.forEach(([ox, oy, rot], i) => {
      const tex = this.textures.getSwipeCover(cfg.propVisual, i);
      const sp = new Sprite(tex);
      sp.anchor.set(0.5);
      const bx = cfg.hideX + ox;
      const by = cfg.hideY + oy;
      sp.position.set(bx, by);
      sp.rotation = rot;
      sp.scale.set(1.06);
      sp.hitArea = new Circle(0, 0, 68);
      sp.eventMode = 'static';
      sp.cursor = 'pointer';
      const item: CoverPiece = { sprite: sp, baseX: bx, baseY: by, vx: 0, vy: 0, rotSpeed: 0, swept: false };
      sp.on('pointerdown', (e) => {
        const enc = this.encounters.get(cfg.id)!;
        if (item.swept || enc.state === 'collected' || enc.state === 'celebrating') return;
        if (enc.state === 'hidden' && (e.pointerType === 'touch' || e.pointerType === 'pen')) return;
        e.stopPropagation();
        this.onPropPress?.({ kind: 'swipe_clear', pointerId: e.pointerId });
        this.sweepCoverPiece(item, (Math.random() - 0.5) * 220);
      });
      this.interactiveLayer.addChild(sp);
      this.coverPieces.push(item);
    });
  }

  private setupRubClean(cfg: AnimalConfig): void {
    this.rubAnimalId = cfg.id;
    const coverTex = this.textures.getRubCover(cfg.coverVisual);
    const sp = new Sprite(coverTex);
    sp.anchor.set(0.5);
    sp.position.set(cfg.hideX, cfg.hideY + 5);
    sp.hitArea = new Circle(0, 0, 145);
    sp.eventMode = 'static';
    sp.cursor = 'pointer';
    sp.on('pointerdown', (e) => {
      const enc = this.encounters.get(cfg.id)!;
      if (enc.state !== 'revealed' && enc.state !== 'interacting') return;
      e.stopPropagation();
      this.onPropPress?.({ kind: 'rub_clean', pointerId: e.pointerId });
      const pt = this.interactiveLayer.toLocal(e.global);
      // Try exact tap point first, then center fallback for forgiving mobile tapping!
      const cleaned = this.tryCleanMud(enc, pt.x, pt.y);
      if (!cleaned) {
        this.tryCleanMud(enc, cfg.hideX, cfg.hideY);
      }
    });
    this.interactiveLayer.addChild(sp);
    this.rubCoverSprite = sp;

    const clue = this.encounters.get(cfg.id)!.surfaceClue;
    this.populateSurfaceClue(cfg, clue, cfg.xrayHabitat === 'water' ? 'ripples' : 'sparkles');
  }

  private setupTapBloom(cfg: AnimalConfig): void {
    this.bloomAnimalId = cfg.id;
    const enc = this.encounters.get(cfg.id)!;
    this.populateSurfaceClue(cfg, enc.surfaceClue, 'sparkles');

    const pts = cfg.subPropPositions ?? [
      [cfg.hideX - 125, cfg.hideY - 40],
      [cfg.hideX - 75, cfg.hideY + 80],
      [cfg.hideX + 112, cfg.hideY - 44],
    ];
    const styles: { color: string; dark: string; tint: number }[] = [
      { color: '#ff667c', dark: '#a81e36', tint: 0xffb3c1 },
      { color: '#ffda59', dark: '#b37b12', tint: 0xffe994 },
      { color: '#b480ff', dark: '#5e2ca8', tint: 0xd6b8ff },
    ];

    this.bloomLayer.visible = false;
    pts.forEach(([bx, by], idx) => {
      const st = styles[idx % styles.length];
      const tex = this.textures.getBloomProp(cfg.propVisual, st.color, st.dark);
      const sp = new Sprite(tex);
      sp.anchor.set(0.5);
      sp.position.set(bx, by);
      sp.hitArea = new Circle(0, 0, 68);
      this.smallPropTargets.set(sp, 68);
      sp.eventMode = 'static';
      sp.cursor = 'pointer';
      const bp: BloomProp = { sprite: sp, tintHex: st.tint, eaten: false };

      sp.on('pointerdown', (e) => {
        if (bp.eaten || enc.state === 'collected' || enc.state === 'celebrating') return;
        e.stopPropagation();
        this.onPropPress?.();
        bp.eaten = true;
        sp.visible = false;
        this.bloomEaten++;
        this.idleSinceDiscovery = 0;
        enc.state = 'interacting';

        if (cfg.colorShiftOnBloom) {
          const localTX = (bx - cfg.hideX) / cfg.forestScale;
          const localTY = (by - cfg.hideY) / cfg.forestScale;
          enc.xrayRig.zapBerry(localTX, localTY, st.tint);
          enc.campRig.artSprite.tint = st.tint;
          this.audio.playTongueZap(cfg.hideX);
        } else {
          enc.xrayRig.triggerHop();
          this.audio.playAnimalVoice(cfg.id, cfg.hideX);
        }
        this.platform.triggerHaptic('pop');

        for (let k = 0; k < 6; k++) {
          const dot = new Graphics();
          dot.circle(0, 0, 5 + Math.random() * 5).fill({ color: st.tint, alpha: 0.9 });
          dot.position.set(bx, by);
          this.fxLayer.addChild(dot);
          this.particles.push({
            graphic: dot,
            vx: (Math.random() - 0.5) * 120,
            vy: (Math.random() - 0.5) * 120,
            life: 0.55,
          });
        }

        if (this.bloomEaten >= 2) {
          this.bloomLayer.visible = false;
          this.completeRescue(cfg.id);
        }
      });

      this.bloomLayer.addChild(sp);
      this.bloomProps.push(bp);
    });
    this.interactiveLayer.addChild(this.bloomLayer);
  }

  private setupSkyClimax(cfg: AnimalConfig): void {
    this.climaxAnimalId = cfg.id;
    const { sunStartPos, sunSetPos } = this.biome;

    for (let i = 0; i < 6; i++) {
      const t = (i + 1) / 7;
      const py = sunStartPos.y + (sunSetPos.y - sunStartPos.y) * t;
      this.sunGuideTrail.circle(sunStartPos.x, py, 5 - i * 0.4).fill({ color: 0xffe9a3, alpha: 0.55 });
    }
    this.sunGuideTrail.visible = false;
    this.interactiveLayer.addChild(this.sunGuideTrail);

    this.sunContainer.position.set(sunStartPos.x, sunStartPos.y);
    this.sunContainer.hitArea = new Circle(0, 0, 118);
    this.sunContainer.eventMode = 'static';
    this.sunContainer.cursor = 'grab';
    const sunSprite = new Sprite(this.textures.getRadiantSun());
    sunSprite.anchor.set(0.5);
    this.sunContainer.addChild(sunSprite);

    this.sunContainer.on('pointerdown', (e) => {
      const enc = this.encounters.get(cfg.id)!;
      if (enc.state === 'locked' || enc.state === 'collected' || enc.state === 'celebrating') return;
      e.stopPropagation();
      this.onPropPress?.();
      this.draggingSun = true;
      this.sunDragStartY = this.sunContainer.position.y;
      this.audio.playWoodClick(this.sunContainer.x);
      this.platform.triggerHaptic('light');
    });
    this.interactiveLayer.addChild(this.sunContainer);

    const clue = this.encounters.get(cfg.id)!.surfaceClue;
    this.populateSurfaceClue(cfg, clue, 'eyes');
    clue.visible = false;
  }

  restoreRescued(rescued: AnimalId[], stickers: Record<string, StickerId[]>): void {
    const climaxDone = this.climaxAnimalId ? rescued.includes(this.climaxAnimalId) : false;
    for (const id of rescued) {
      const enc = this.encounters.get(id);
      if (!enc) continue;
      enc.state = 'collected';
      enc.xrayRig.visible = false;
      enc.surfaceClue.visible = false;
      enc.campRig.visible = true;
      enc.campRig.setDanceMode(climaxDone);

      if (id === this.dragFeedAnimalId && this.dragFeedSprite) this.dragFeedSprite.visible = false;
      if (id === this.knockAnimalId) {
        this.knocks = 2;
        for (const t of this.subTreats) {
          t.fed = true;
          t.sprite.visible = false;
        }
      }
      if (id === this.swipeAnimalId) {
        for (const c of this.coverPieces) {
          c.swept = true;
          c.sprite.visible = false;
        }
      }
      if (id === this.rubAnimalId) {
        enc.xrayRig.clearAllMud();
        if (this.rubCoverSprite) this.rubCoverSprite.alpha = 0.55;
      }
      if (id === this.bloomAnimalId) {
        this.bloomEaten = 2;
        this.bloomLayer.visible = false;
      }
      if (id === this.climaxAnimalId) {
        this.sunProgress = 1;
        this.sunContainer.position.y = this.biome.sunSetPos.y;
        this.sunContainer.alpha = 0;
        this.sunGuideTrail.visible = false;
      }
    }
    this.applyAllStickers(stickers);
    this.checkUnlockClimax();
  }

  applyAllStickers(stickers: Record<string, StickerId[]>): void {
    for (const [id, enc] of this.encounters.entries()) {
      enc.campRig.applyStickers(stickers[id] ?? []);
    }
  }

  private getRescuedCount(): number {
    let n = 0;
    for (const enc of this.encounters.values()) {
      if (enc.state === 'collected' || enc.state === 'celebrating') n++;
    }
    return n;
  }

  private checkUnlockClimax(): void {
    if (!this.climaxAnimalId) return;
    const climax = this.encounters.get(this.climaxAnimalId)!;
    if (climax.state !== 'locked') return;
    const needed = climax.config.unlockAfterCount ?? 5;
    let done = 0;
    for (const [id, enc] of this.encounters.entries()) {
      if (id === this.climaxAnimalId) continue;
      if (enc.state === 'collected' || enc.state === 'celebrating') done++;
    }
    if (done >= needed) {
      climax.state = 'hidden';
      climax.surfaceClue.visible = true;
      this.sunGuideTrail.visible = true;
    }
  }

  isDraggingProp(): boolean {
    return this.draggingSingleTreat || this.draggingSubTreat !== null || this.draggingSun;
  }

  setPortraitTouchTargets(scale?: number): void {
    for (const [sprite, radius] of this.smallPropTargets) {
      const width = scale ? Math.max(radius, Math.min(radius * 1.18, 22 / scale)) : radius;
      sprite.hitArea = width === radius ? new Circle(0, 0, radius) : new Ellipse(0, 0, width, radius);
    }
  }

  getCampRig(id: AnimalId): LivingAnimalRig | undefined {
    return this.encounters.get(id)?.campRig;
  }

  getNextHintTarget(): { x: number; y: number } | null {
    if (this.idleSinceDiscovery < 5) return null;
    for (const cfg of this.biome.animals) {
      const enc = this.encounters.get(cfg.id)!;
      if (enc.state === 'hidden' || enc.state === 'revealed' || enc.state === 'interacting') {
        if (cfg.interaction === 'sky_climax') {
          return { x: this.biome.sunStartPos.x, y: this.biome.sunStartPos.y + 40 };
        }
        return { x: cfg.hideX, y: cfg.hideY };
      }
    }
    return null;
  }

  inspectAt(x: number, y: number, touchRadius: number): AnimalConfig | undefined {
    let closest: EncounterRuntime | undefined;
    let closestDistance = Infinity;
    for (const enc of this.encounters.values()) {
      if (enc.state !== 'hidden' && enc.state !== 'revealed' && enc.state !== 'interacting') continue;
      const dist = Math.hypot(x - enc.config.hideX, y - enc.config.hideY);
      if (dist <= Math.max(touchRadius, enc.config.discoverRadius) && dist < closestDistance) {
        closest = enc;
        closestDistance = dist;
      }
    }
    if (!closest) return;
    this.reveal(closest);
    return closest.config;
  }

  private reveal(enc: EncounterRuntime): void {
    if (enc.state !== 'hidden') return;
    const { id, hideX } = enc.config;
    enc.state = 'revealed';
    this.idleSinceDiscovery = 0;
    enc.xrayRig.triggerWiggle();
    if (id === this.bloomAnimalId) {
      this.bloomLayer.visible = true;
      this.audio.playAnimalVoice(id, hideX);
    }
    this.bus.emit('animal:revealed', { biomeId: this.biome.id, id });
  }

  private completeRescue(id: AnimalId): void {
    const enc = this.encounters.get(id)!;
    if (enc.state === 'celebrating' || enc.state === 'collected') return;

    enc.state = 'celebrating';
    enc.celebrateTimer = 0.85;
    enc.surfaceClue.visible = false;
    this.idleSinceDiscovery = 0;

    if (id === this.dragFeedAnimalId && this.dragFeedSprite) {
      this.dragFeedSprite.visible = false;
      this.audio.playCrunch(enc.config.hideX);
    } else if (id === this.knockAnimalId) {
      this.audio.playCrunch(enc.config.hideX);
      for (const t of this.subTreats) t.sprite.visible = false;
    } else if (id === this.swipeAnimalId) {
      enc.xrayRig.setCurled(false);
    } else if (id === this.rubAnimalId && this.rubCoverSprite) {
      this.rubCoverSprite.alpha = 0.55;
    } else if (id === this.bloomAnimalId) {
      this.bloomLayer.visible = false;
    } else if (id === this.climaxAnimalId) {
      this.sunGuideTrail.visible = false;
    }

    this.audio.playAnimalVoice(id, enc.config.hideX);
    this.audio.playPeekabooFanfare(enc.config.hideX);
    this.platform.triggerHaptic('celebrate');
    this.spawnCelebrationBurst(enc.config.hideX, enc.config.hideY, enc.config.accentColor);

    enc.xrayRig.visible = false;
    enc.campRig.visible = true;
    enc.campRig.position.set(enc.config.hideX, enc.config.hideY);
    enc.campRig.triggerHop();

    this.bus.emit('animal:rescued', {
      biomeId: this.biome.id,
      id,
      worldX: enc.config.hideX,
      worldY: enc.config.hideY,
    });
    this.checkUnlockClimax();
  }

  private spawnCelebrationBurst(x: number, y: number, accentColor: number): void {
    const colors = [0xffe785, 0xfff8d6, accentColor, 0xffc6d9, 0xa8e878];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      const spd = 75 + Math.random() * 145;
      const g = new Graphics();
      const col = colors[i % colors.length];
      if (i % 2 === 0) {
        g.poly([0, -7, 2.2, -2.2, 7, 0, 2.2, 2.2, 0, 7, -2.2, 2.2, -7, 0, -2.2, -2.2]).fill({ color: col, alpha: 0.95 });
      } else {
        g.ellipse(0, 0, 5.5, 3.5).fill({ color: col, alpha: 0.9 });
      }
      g.position.set(x, y);
      this.fxLayer.addChild(g);
      this.particles.push({ graphic: g, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 55, life: 0.85 });
    }
  }

  private sweepCoverPiece(piece: CoverPiece, vxImpulse: number): void {
    if (!this.swipeAnimalId) return;
    const enc = this.encounters.get(this.swipeAnimalId)!;
    piece.swept = true;
    piece.sprite.eventMode = 'none';
    piece.vx = vxImpulse;
    piece.vy = -175 - Math.random() * 135;
    piece.rotSpeed = (Math.random() - 0.5) * 10;
    enc.state = 'interacting';
    this.audio.playLeafRustle(piece.sprite.x);
    this.platform.triggerHaptic('pop');
    this.idleSinceDiscovery = 0;

    if (this.coverPieces.filter((p) => p.swept).length >= this.coverPieces.length - 1) {
      for (const p of this.coverPieces) p.swept = true;
      this.completeRescue(this.swipeAnimalId);
    }
  }

  private tryCleanMud(enc: EncounterRuntime, worldX: number, worldY: number): boolean {
    const localX = (worldX - enc.config.hideX) / enc.config.forestScale;
    const localY = (worldY - enc.config.hideY) / enc.config.forestScale;
    const res = enc.xrayRig.cleanMudAt(localX, localY);
    if (!res.cleaned) return false;
    enc.state = 'interacting';
    this.idleSinceDiscovery = 0;
    this.audio.playBubblePop(enc.config.hideX);
    this.platform.triggerHaptic('pop');
    for (let b = 0; b < 5; b++) {
      const g = new Graphics();
      const r = 8 + Math.random() * 11;
      g.circle(0, 0, r).fill({ color: 0xe6ffff, alpha: 0.48 }).stroke({ width: 2, color: 0xffffff, alpha: 0.85 });
      g.position.set(worldX + (Math.random() - 0.5) * 35, worldY + (Math.random() - 0.5) * 35);
      this.fxLayer.addChild(g);
      this.particles.push({ graphic: g, vx: (Math.random() - 0.5) * 75, vy: -45 - Math.random() * 65, life: 0.72 });
    }
    if (res.remaining <= 0) this.completeRescue(enc.config.id);
    return true;
  }

  private feedSubTreat(treat: SubFeedProp): void {
    if (!this.knockAnimalId) return;
    const enc = this.encounters.get(this.knockAnimalId)!;
    treat.fed = true;
    treat.sprite.visible = false;
    this.draggingSubTreat = null;
    this.idleSinceDiscovery = 0;
    this.audio.playCrunch(enc.config.hideX);
    this.platform.triggerHaptic('pop');
    enc.xrayRig.triggerHop();
    if (this.subTreats.every((t) => t.fed)) this.completeRescue(this.knockAnimalId);
  }

  update(
    dt: number,
    pointer: PointerState,
    lensX: number,
    lensY: number,
    gameplayActive: boolean,
    coverMotion: { kind: CoverPress['kind']; speed: number } | null,
  ): number {
    this.time += dt;
    this.heartbeatCooldown = Math.max(0, this.heartbeatCooldown - dt);
    if (gameplayActive && this.getRescuedCount() < this.biome.animals.length) {
      this.idleSinceDiscovery += dt;
    } else {
      this.idleSinceDiscovery = 0;
    }

    let maxProximity = 0;

    // 1. drag_feed (Drag Magnetic Snap + Kid-proof Single Tap!)
    if (this.dragFeedAnimalId && this.dragFeedSprite) {
      const enc = this.encounters.get(this.dragFeedAnimalId)!;
      if (this.draggingSingleTreat) {
        if (pointer.isDown) {
          if (!this.dragFeedStart) {
            this.dragFeedStart = { x: pointer.rawX, y: pointer.rawY };
          }
          this.dragFeedSprite.position.set(pointer.rawX, pointer.rawY);
          if (isWithinMagneticSnap(pointer.rawX, pointer.rawY, enc.config.hideX, enc.config.hideY, 135)) {
            this.draggingSingleTreat = false;
            this.completeRescue(this.dragFeedAnimalId);
          }
        } else {
          this.draggingSingleTreat = false;
          const moved = this.dragFeedStart
            ? Math.hypot(pointer.rawX - this.dragFeedStart.x, pointer.rawY - this.dragFeedStart.y)
            : 0;
          if (
            moved < 28 ||
            isWithinMagneticSnap(this.dragFeedSprite.x, this.dragFeedSprite.y, enc.config.hideX, enc.config.hideY, 165)
          ) {
            this.completeRescue(this.dragFeedAnimalId);
          } else {
            this.dragFeedSprite.scale.set(1);
          }
        }
      } else if (this.dragFeedSprite.visible) {
        this.dragFeedSprite.x += (this.dragFeedHome.x - this.dragFeedSprite.x) * Math.min(1, dt * 8);
        this.dragFeedSprite.y +=
          (this.dragFeedHome.y + Math.sin(this.time * 2.4) * 5 - this.dragFeedSprite.y) * Math.min(1, dt * 8);
      }
    }

    // 2. knock_and_feed
    if (this.knockAnimalId) {
      const enc = this.encounters.get(this.knockAnimalId)!;
      if (this.draggingSubTreat) {
        const t = this.draggingSubTreat;
        if (pointer.isDown) {
          if (!this.subTreatDragStart) {
            this.subTreatDragStart = { x: pointer.rawX, y: pointer.rawY };
          }
          t.sprite.position.set(pointer.rawX, pointer.rawY);
          if (isWithinMagneticSnap(pointer.rawX, pointer.rawY, enc.config.hideX, enc.config.hideY, 125)) {
            this.feedSubTreat(t);
          }
        } else {
          const moved = this.subTreatDragStart
            ? Math.hypot(pointer.rawX - this.subTreatDragStart.x, pointer.rawY - this.subTreatDragStart.y)
            : 0;
          if (moved < 28 || isWithinMagneticSnap(t.sprite.x, t.sprite.y, enc.config.hideX, enc.config.hideY, 160)) {
            this.feedSubTreat(t);
          } else {
            t.sprite.scale.set(1);
            this.draggingSubTreat = null;
          }
        }
      }
      for (const t of this.subTreats) {
        if (t.fed || !t.sprite.visible || t === this.draggingSubTreat) continue;
        t.sprite.scale.x += (1 - t.sprite.scale.x) * Math.min(1, dt * 9);
        t.sprite.scale.y = t.sprite.scale.x;
        t.sprite.x += (t.homeX - t.sprite.x) * Math.min(1, dt * 8);
        t.sprite.y += (t.homeY + Math.sin(this.time * 2.5 + t.homeX) * 4 - t.sprite.y) * Math.min(1, dt * 8);
      }
      if (this.knockHint) {
        const showHint = (enc.state === 'revealed' || enc.state === 'interacting') && this.knocks < 2;
        this.knockHint.visible = showHint;
        if (showHint) {
          const wave = (Math.sin(this.time * 4.5) + 1) * 0.5;
          this.knockHint.clear();
          this.knockHint.circle(0, 0, 22 + wave * 28).stroke({ width: 3.5, color: 0xffe696, alpha: (1 - wave) * 0.85 });
        }
      }
    }

    // Ensure rescued camp animals NEVER steal pointer events while dragging a treat or Sun!
    this.campLayer.interactiveChildren = !this.isDraggingProp();

    // 3. swipe_clear uses the pointer after a press on the leaves.
    if (this.swipeAnimalId) {
      const enc = this.encounters.get(this.swipeAnimalId)!;
      if (gameplayActive && (enc.state === 'revealed' || enc.state === 'interacting' || enc.state === 'hidden')) {
        for (const piece of this.coverPieces) {
          if (piece.swept) {
            piece.sprite.x += piece.vx * dt;
            piece.sprite.y += piece.vy * dt;
            piece.vy += 220 * dt;
            piece.sprite.rotation += piece.rotSpeed * dt;
            piece.sprite.alpha = Math.max(0, piece.sprite.alpha - dt * 1.4);
            if (piece.sprite.alpha <= 0.01) piece.sprite.visible = false;
          } else {
            piece.sprite.y = piece.baseY + Math.sin(this.time * 2.6 + piece.baseX) * 2.8;
            const dist = Math.hypot(pointer.rawX - piece.sprite.x, pointer.rawY - piece.sprite.y);
            const swiping = coverMotion?.kind === 'swipe_clear' && coverMotion.speed > 6.5 && dist < 82;
            if (swiping && (enc.state === 'revealed' || enc.state === 'interacting')) {
              this.sweepCoverPiece(piece, (pointer.rawX - pointer.prevX) * 16 + (Math.random() - 0.5) * 140);
            }
          }
        }
      }
    }

    // 4. rub_clean uses the pointer after a press on the cover.
    if (this.rubAnimalId && gameplayActive && coverMotion?.kind === 'rub_clean' && coverMotion.speed > 3.2) {
      const enc = this.encounters.get(this.rubAnimalId)!;
      if (enc.state === 'revealed' || enc.state === 'interacting') {
        const dRaw = Math.hypot(pointer.rawX - enc.config.hideX, pointer.rawY - enc.config.hideY);
        if (dRaw < 135) this.tryCleanMud(enc, pointer.rawX, pointer.rawY);
      }
    }

    // 5. tap_bloom
    if (this.bloomLayer.visible) {
      this.bloomProps.forEach((b, idx) => {
        if (!b.eaten) b.sprite.scale.set(1 + Math.sin(this.time * 3.2 + idx * 1.4) * 0.08);
      });
    }

    // Animate shared particle bursts
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.graphic.x += p.vx * dt;
      p.graphic.y += p.vy * dt;
      p.graphic.alpha = Math.max(0, p.life / 0.75);
      if (p.life <= 0) {
        p.graphic.destroy();
        this.particles.splice(i, 1);
      }
    }

    // 6. sky_climax (Drag OR Tap Sun downward!)
    if (this.climaxAnimalId) {
      const enc = this.encounters.get(this.climaxAnimalId)!;
      const { sunStartPos, sunSetPos } = this.biome;
      if (this.draggingSun) {
        if (pointer.isDown) {
          const clampedY = Math.max(sunStartPos.y, Math.min(sunSetPos.y, pointer.rawY));
          this.sunContainer.position.y = clampedY;
          this.sunProgress = (clampedY - sunStartPos.y) / (sunSetPos.y - sunStartPos.y);
          this.bus.emit('sun:progress', { nightAmount: this.sunProgress });
          if (this.sunProgress >= 0.84) {
            this.draggingSun = false;
            this.sunProgress = 1;
            this.bus.emit('sun:progress', { nightAmount: 1 });
            this.sunContainer.alpha = 0;
            this.completeRescue(this.climaxAnimalId);
          }
        } else {
          this.draggingSun = false;
          if (Math.abs(this.sunContainer.position.y - this.sunDragStartY) < 16) {
            this.sunProgress = Math.min(1, this.sunProgress + 0.36);
            this.sunContainer.position.y = sunStartPos.y + (sunSetPos.y - sunStartPos.y) * this.sunProgress;
            this.bus.emit('sun:progress', { nightAmount: this.sunProgress });
            if (this.sunProgress >= 0.84) {
              this.sunProgress = 1;
              this.bus.emit('sun:progress', { nightAmount: 1 });
              this.sunContainer.alpha = 0;
              this.completeRescue(this.climaxAnimalId);
            }
          }
        }
      } else if (enc.state !== 'locked' && enc.state !== 'collected' && enc.state !== 'celebrating') {
        this.sunContainer.scale.set(1 + Math.sin(this.time * 2.8) * 0.06);
        this.sunGuideTrail.alpha = 0.45 + Math.sin(this.time * 3) * 0.25;
      }
    }

    // 7. Lens Proximity + Living Animal Updates
    for (const enc of this.encounters.values()) {
      if (enc.xrayRig.visible) enc.xrayRig.update(dt, lensX, lensY);
      if (enc.campRig.visible) {
        if (enc.state === 'celebrating') {
          enc.celebrateTimer -= dt;
          enc.campRig.x += (enc.config.campX - enc.campRig.x) * Math.min(1, dt * 4.5);
          enc.campRig.y += (enc.config.campY - enc.campRig.y) * Math.min(1, dt * 4.5);
          if (enc.celebrateTimer <= 0) enc.state = 'collected';
        }
        enc.campRig.update(dt, pointer.rawX, pointer.rawY);
      }

      if (!gameplayActive) continue;
      if (enc.state === 'hidden' || enc.state === 'revealed' || enc.state === 'interacting') {
        const dist = Math.hypot(lensX - enc.config.hideX, lensY - enc.config.hideY);
        if (dist < enc.config.heartbeatRadius) {
          const prox = Math.max(0, 1 - dist / enc.config.heartbeatRadius);
          if (prox > maxProximity) maxProximity = prox;
          const interval = 0.72 - prox * 0.48;
          if (this.heartbeatCooldown <= 0 && prox > 0.22) {
            this.heartbeatCooldown = interval;
            this.audio.playHeartbeat(prox, enc.config.hideX);
            this.platform.triggerHaptic('heartbeat', prox);
          }
        }

        if (dist < enc.config.discoverRadius) {
          enc.revealHoldTimer += dt;
          if (enc.revealHoldTimer > 0.28) this.reveal(enc);
        } else {
          enc.revealHoldTimer = 0;
        }
      }
    }

    return maxProximity;
  }
}
