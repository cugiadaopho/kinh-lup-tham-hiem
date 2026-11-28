import { Container, Rectangle, Sprite, Texture } from 'pixi.js';
import type { AnimalId } from '../core/EventBus';
import { WORLD_HEIGHT, WORLD_WIDTH, type BiomeConfig } from '../data/biomes';
import type { PainterlyTextures } from '../visuals/PainterlyTextures';

/**
 * Diegetic Zero-Text Multi-Biome HUD (< 5% of screen area):
 * - Top-left: Carved Compass (return to World Map) + Stitched Leather Field Guide
 * - Top-center: 6 Carved Wooden Medallions displaying each animal's real miniature hand-painted portrait
 *   (soft dark wood silhouette when hidden -> crisp vibrant full-color portrait when rescued — works for all 72 animals!)
 * - Top-right: Subtle Brass Padlock opening Adult Parental Gate
 * - Ephemeral celebratory Wooden Camera button popping briefly when an animal is rescued
 */
export class DiegeticHUD extends Container {
  private mapBtn: Sprite;
  private bookBtn: Sprite;
  private lockBtn: Sprite;
  private replayBtn: Sprite;
  private fullscreenBtn: Sprite;
  private cameraBtn: Sprite;
  private medallions = new Map<AnimalId, { wrap: Container; bg: Sprite; portrait: Sprite }>();

  private totalAnimals: number;
  private cameraTimer = 0;
  private lastRescuedId: AnimalId | null = null;
  private bookBounce = 0;
  private replayPulse = 0;
  private touchSize = 0;

  constructor(
    biome: BiomeConfig,
    animalTextures: Record<AnimalId, Texture>,
    private textures: PainterlyTextures,
    private onBackToMap: () => void,
    private onOpenGuide: (focus?: AnimalId) => void,
    private onOpenParentGate: () => void,
    private onCameraSnap: (id: AnimalId) => void,
    private onReplayShuffle?: () => void,
  ) {
    super();
    this.totalAnimals = biome.animals.length;

    // 1. Carved Compass Back-to-World-Map Button (top-left)
    this.mapBtn = new Sprite(textures.getCarvedButton('map'));
    this.mapBtn.anchor.set(0.5);
    this.mapBtn.scale.set(0.84);
    this.mapBtn.position.set(66, 68);
    this.mapBtn.eventMode = 'static';
    this.mapBtn.cursor = 'pointer';
    this.mapBtn.on('pointerdown', (e) => {
      e.stopPropagation();
      this.mapBtn.scale.set(0.74);
      this.onBackToMap();
    });
    this.addChild(this.mapBtn);

    // 2. Stitched Leather Field Guide Icon (next to Compass)
    this.bookBtn = new Sprite(textures.getLeatherBookIcon());
    this.bookBtn.anchor.set(0.5);
    this.bookBtn.scale.set(0.92);
    this.bookBtn.position.set(152, 68);
    this.bookBtn.eventMode = 'static';
    this.bookBtn.cursor = 'pointer';
    this.bookBtn.on('pointerdown', (e) => {
      e.stopPropagation();
      this.bookBtn.scale.set(0.82);
      this.onOpenGuide();
    });
    this.addChild(this.bookBtn);

    // 3. 6 Carved Wooden Medallions with real miniature animal silhouettes -> full-color portraits!
    const spacing = 78;
    const startX = WORLD_WIDTH * 0.5 - ((biome.animals.length - 1) * spacing) / 2;
    biome.animals.forEach((cfg, idx) => {
      const wrap = new Container();
      wrap.position.set(startX + idx * spacing, 64);
      wrap.eventMode = 'static';
      wrap.cursor = 'pointer';

      const bg = new Sprite(textures.getWoodenMedallion(false));
      bg.anchor.set(0.5);
      wrap.addChild(bg);

      const tex = animalTextures[cfg.id];
      const portrait = new Sprite(tex);
      portrait.anchor.set(0.5);
      const maxDim = Math.max(1, tex ? Math.max(tex.width, tex.height) : 64);
      portrait.scale.set(36 / maxDim);
      portrait.tint = 0x2f1c0e;
      portrait.alpha = 0.48;
      wrap.addChild(portrait);

      wrap.on('pointerdown', (e) => {
        e.stopPropagation();
        wrap.scale.set(0.9);
        this.onOpenGuide(cfg.id);
      });

      this.addChild(wrap);
      this.medallions.set(cfg.id, { wrap, bg, portrait });
    });

    // 4. Subtle Brass Parent Padlock (top-right)
    this.lockBtn = new Sprite(textures.getCarvedButton('lock'));
    this.lockBtn.anchor.set(0.5);
    this.lockBtn.scale.set(0.68);
    this.lockBtn.alpha = 0.78;
    this.lockBtn.position.set(WORLD_WIDTH - 62, 62);
    this.lockBtn.eventMode = 'static';
    this.lockBtn.cursor = 'pointer';
    this.lockBtn.on('pointerdown', (e) => {
      e.stopPropagation();
      this.lockBtn.scale.set(0.6);
      this.onOpenParentGate();
    });
    this.addChild(this.lockBtn);

    // 4b. Mobile Fullscreen Toggle (tucked cleanly beside Padlock when Fullscreen API is supported!)
    this.fullscreenBtn = new Sprite(textures.getCarvedButton('fullscreen'));
    this.fullscreenBtn.anchor.set(0.5);
    this.fullscreenBtn.scale.set(0.68);
    this.fullscreenBtn.alpha = 0.78;
    this.fullscreenBtn.position.set(WORLD_WIDTH - 134, 62);
    this.fullscreenBtn.eventMode = 'static';
    this.fullscreenBtn.cursor = 'pointer';
    const canFullscreen =
      typeof document !== 'undefined' &&
      typeof document.documentElement?.requestFullscreen === 'function';
    this.fullscreenBtn.visible = canFullscreen;
    this.fullscreenBtn.on('pointerdown', (e) => {
      e.stopPropagation();
      this.fullscreenBtn.scale.set(0.6);
      try {
        if (!document.fullscreenElement) {
          void document.documentElement.requestFullscreen();
        } else {
          void document.exitFullscreen();
        }
      } catch {
        // Ignore browser fullscreen restriction gracefully
      }
    });
    this.addChild(this.fullscreenBtn);

    // 4c. Replay / Shuffle New Hiding Spots Button (appears once all 6 friends in this world are rescued!)
    this.replayBtn = new Sprite(textures.getCarvedButton('replay'));
    this.replayBtn.anchor.set(0.5);
    this.replayBtn.scale.set(0.8);
    this.replayBtn.position.set(canFullscreen ? WORLD_WIDTH - 210 : WORLD_WIDTH - 138, 64);
    this.replayBtn.eventMode = 'static';
    this.replayBtn.cursor = 'pointer';
    this.replayBtn.visible = false;
    this.replayBtn.on('pointerdown', (e) => {
      e.stopPropagation();
      this.replayBtn.scale.set(0.7);
      this.onReplayShuffle?.();
    });
    this.addChild(this.replayBtn);

    // 5. Ephemeral Wooden Camera Snapshot Button
    this.cameraBtn = new Sprite(textures.getCarvedButton('camera'));
    this.cameraBtn.anchor.set(0.5);
    this.cameraBtn.position.set(WORLD_WIDTH - 108, WORLD_HEIGHT - 102);
    this.cameraBtn.eventMode = 'static';
    this.cameraBtn.cursor = 'pointer';
    this.cameraBtn.visible = false;
    this.cameraBtn.on('pointerdown', (e) => {
      e.stopPropagation();
      if (this.lastRescuedId) {
        this.cameraBtn.visible = false;
        this.cameraTimer = 0;
        this.onCameraSnap(this.lastRescuedId);
      }
    });
    this.addChild(this.cameraBtn);
  }

  setTouchTargets(stageScale: number, touch: boolean): void {
    this.touchSize = touch ? 44 / stageScale : 0;
    const buttons = [this.mapBtn, this.bookBtn, this.lockBtn, this.fullscreenBtn, this.replayBtn, this.cameraBtn];
    if (!this.touchSize) {
      for (const btn of buttons) btn.hitArea = null;
      this.mapBtn.position.set(66, 68);
      this.bookBtn.position.set(152, 68);
      this.lockBtn.position.set(WORLD_WIDTH - 62, 62);
      this.fullscreenBtn.position.set(WORLD_WIDTH - 134, 62);
      this.replayBtn.position.set(this.fullscreenBtn.visible ? WORLD_WIDTH - 210 : WORLD_WIDTH - 138, 64);
      return;
    }

    const half = this.touchSize / 2;
    const edge = half + 12;
    const separation = this.touchSize + 12;
    this.mapBtn.position.set(edge, edge);
    this.bookBtn.position.set(edge + separation, edge);
    this.lockBtn.position.set(WORLD_WIDTH - edge, edge);
    this.fullscreenBtn.position.set(WORLD_WIDTH - edge - separation, edge);
    this.replayBtn.position.set(WORLD_WIDTH - edge, edge + separation);
    for (const btn of buttons) btn.hitArea = new Rectangle();
    this.updateTouchTargets();
  }

  private updateTouchTargets(): void {
    for (const btn of [this.mapBtn, this.bookBtn, this.lockBtn, this.fullscreenBtn, this.replayBtn, this.cameraBtn]) {
      const rect = btn.hitArea as Rectangle;
      const size = this.touchSize / btn.scale.x;
      rect.x = rect.y = -size / 2;
      rect.width = rect.height = size;
    }
  }

  syncRescued(rescued: AnimalId[]): void {
    for (const [id, item] of this.medallions.entries()) {
      const lit = rescued.includes(id);
      item.bg.texture = this.textures.getWoodenMedallion(lit);
      item.portrait.tint = lit ? 0xffffff : 0x2f1c0e;
      item.portrait.alpha = lit ? 1 : 0.48;
    }
    this.replayBtn.visible = rescued.length >= this.totalAnimals && Boolean(this.onReplayShuffle);
  }

  celebrateRescue(id: AnimalId): void {
    this.bookBounce = 1;
    this.lastRescuedId = id;
    this.cameraTimer = 5.5;
    this.cameraBtn.visible = true;
    this.cameraBtn.scale.set(0.2);

    const item = this.medallions.get(id);
    if (item) {
      item.wrap.scale.set(1.32);
    }
  }

  update(dt: number): void {
    this.mapBtn.scale.x += (0.84 - this.mapBtn.scale.x) * Math.min(1, dt * 10);
    this.mapBtn.scale.y = this.mapBtn.scale.x;

    const bookTarget = 0.92 + this.bookBounce * 0.16;
    this.bookBounce = Math.max(0, this.bookBounce - dt * 2.5);
    this.bookBtn.scale.x += (bookTarget - this.bookBtn.scale.x) * Math.min(1, dt * 10);
    this.bookBtn.scale.y = this.bookBtn.scale.x;

    this.lockBtn.scale.x += (0.68 - this.lockBtn.scale.x) * Math.min(1, dt * 10);
    this.lockBtn.scale.y = this.lockBtn.scale.x;

    this.fullscreenBtn.scale.x += (0.68 - this.fullscreenBtn.scale.x) * Math.min(1, dt * 10);
    this.fullscreenBtn.scale.y = this.fullscreenBtn.scale.x;

    if (this.replayBtn.visible) {
      this.replayPulse += dt * 3.2;
      const targetReplay = 0.8 + Math.sin(this.replayPulse) * 0.05;
      this.replayBtn.scale.x += (targetReplay - this.replayBtn.scale.x) * Math.min(1, dt * 8);
      this.replayBtn.scale.y = this.replayBtn.scale.x;
    }

    for (const item of this.medallions.values()) {
      item.wrap.scale.x += (1 - item.wrap.scale.x) * Math.min(1, dt * 8);
      item.wrap.scale.y = item.wrap.scale.x;
    }

    if (this.cameraTimer > 0) {
      this.cameraTimer -= dt;
      const pulse = 1.05 + Math.sin(this.cameraTimer * 6) * 0.08;
      this.cameraBtn.scale.x += (pulse - this.cameraBtn.scale.x) * Math.min(1, dt * 10);
      this.cameraBtn.scale.y = this.cameraBtn.scale.x;
      if (this.cameraTimer <= 0) {
        this.cameraBtn.visible = false;
      }
    }
    if (this.touchSize) this.updateTouchTargets();
  }
}
