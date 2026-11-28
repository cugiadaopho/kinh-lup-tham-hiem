import { Application, Container, Graphics, Texture } from 'pixi.js';
import { BilingualSpeechEngine } from '../audio/BilingualSpeechEngine';
import { FoleyAudioEngine } from '../audio/FoleyAudioEngine';
import { getNextBiome, getSuggestedBiome, isBiomeComplete } from '../data/adventureProgress';
import {
  WORLD_HEIGHT,
  WORLD_WIDTH,
  getAnimalById,
  getBiomeById,
  normalizeSelectedLanguages,
  resolveBiomeForSeed,
  type BiomeConfig,
  type LangCode,
} from '../data/biomes';
import { ButterflyHint } from '../gameplay/ButterflyHint';
import { BiomeEncounters } from '../gameplay/BiomeEncounters';
import { StarlightLantern } from '../gameplay/StarlightLantern';
import { UnifiedInput } from '../input/UnifiedInput';
import { DiegeticHUD } from '../ui/DiegeticHUD';
import { AdventureFinishDialog } from '../ui/AdventureFinishDialog';
import { DiscoveryGuide } from '../ui/DiscoveryGuide';
import { LivingFieldGuide } from '../ui/LivingFieldGuide';
import { MobileFieldGuide } from '../ui/MobileFieldGuide';
import { NamePronunciationBanner } from '../ui/NamePronunciationBanner';
import { ParentalGateModal } from '../ui/ParentalGateModal';
import { PortraitAdventure } from '../ui/PortraitAdventure';
import { PainterlyTextures } from '../visuals/PainterlyTextures';
import { ParallaxBiome } from '../visuals/ParallaxBiome';
import { StoryIntroOverlay } from '../visuals/StoryIntroOverlay';
import { WorldMapScene } from '../visuals/WorldMapScene';
import { XRayLensController } from '../visuals/XRayLensController';
import { BiomeAssetLoader, type LoadedBiomeAssets } from './BiomeAssetLoader';
import { EventBus, type AnimalId, type BiomeId, type StickerId } from './EventBus';
import { getGameViewport } from './gameViewport';
import {
  createPlatformAdapter,
  getBiomeProgress,
  type IPlatformAdapter,
  type SaveState,
} from './PlatformAdapter';

interface ActiveBiomeRuntime {
  biome: BiomeConfig;
  loaded: LoadedBiomeAssets;
  parallax: ParallaxBiome;
  lens: XRayLensController;
  lantern: StarlightLantern;
  encounters: BiomeEncounters;
  butterfly: ButterflyHint;
  hud: DiegeticHUD;
  nameBanner: NamePronunciationBanner;
  intro: StoryIntroOverlay;
  discoveryGuide?: DiscoveryGuide;
  completionReady: boolean;
  lastRescued?: AnimalId;
}

/**
 * Multi-Biome Lazy-Loading Game Application:
 * - Instant boot: loads ONLY World Map (`world_map_bg.webp` ~191 KB)
 * - Entering any Biome: streams ONLY that Biome's WebP art + 14 cute neural voiceovers while cloud veil zooms in
 * - Returning to World Map / switching Biomes: unmounts Pixi scene graph & calls `Assets.unload()` to keep GPU VRAM flat!
 */
export class GameApp {
  private app!: Application;
  private worldRoot = new Container();
  private activeBiomeRoot = new Container();

  private bus = new EventBus();
  private platform: IPlatformAdapter = createPlatformAdapter();
  private loader = new BiomeAssetLoader();
  private save: SaveState;
  private audio = new FoleyAudioEngine();
  private speech = new BilingualSpeechEngine(() => this.audio.getContext());
  private textures = new PainterlyTextures();

  private input!: UnifiedInput;
  private worldMap!: WorldMapScene;
  private fieldGuide!: LivingFieldGuide;
  private mobileFieldGuide!: MobileFieldGuide;
  private finishDialog!: AdventureFinishDialog;
  private portraitAdventure!: PortraitAdventure;
  private portrait = false;
  private useMobileFieldGuide = false;
  private parentModal!: ParentalGateModal;

  private activeRuntime: ActiveBiomeRuntime | null = null;
  private activeScene: 'world_map' | 'biome' = 'world_map';
  private lastBiomeId: BiomeId = 'forest';
  private isSwitchingBiome = false;

  private stageScale = 1;
  private stageScaleY = 1;
  private stageOffsetX = 0;
  private stageOffsetY = 0;
  private pausedByModal = false;

  constructor(private mountEl: HTMLElement) {
    this.save = this.platform.loadSave();
  }

  async init(): Promise<void> {
    this.app = new Application();
    await this.app.init({
      resizeTo: this.mountEl,
      preference: 'webgl',
      resolution: Math.min(window.devicePixelRatio || 1, 3),
      autoDensity: true,
      antialias: true,
      backgroundColor: 0x1b2f19,
    });

    this.mountEl.appendChild(this.app.canvas);
    this.app.stage.addChild(this.worldRoot);

    // Clip storybook viewport cleanly to 1600x900 so parallax & sunbeams never spill into letterbox bars!
    const viewportClip = new Graphics();
    viewportClip.rect(0, 0, WORLD_WIDTH, WORLD_HEIGHT).fill({ color: 0xffffff });
    this.worldRoot.addChild(viewportClip);
    this.worldRoot.mask = viewportClip;

    this.audio.setMuted(this.save.muted);
    this.speech.setMuted(this.save.muted);
    this.speech.setSelectedLanguages(this.save.selectedLanguages);

    // 1. Instant Boot: load ONLY Chapter 1 World Map artwork (~191 KB)!
    const worldMapBg = await this.loader.loadWorldMap(1);

    // 2. Unified Input (Desktop Mouse + Adaptive Handle-Hold Touch + Palm Rejection)
    this.input = new UnifiedInput(
      this.app.canvas,
      (clientX, clientY) => this.screenToWorld(clientX, clientY),
      () => this.audio.unlock(),
      () => this.stageScale,
    );

    // 3. Container where whichever Biome is active gets mounted lazily
    this.worldRoot.addChild(this.activeBiomeRoot);
    this.activeBiomeRoot.visible = false;

    // 4. Hand-Painted 3-Chapter / 12-World Archipelago World Map (Entry Scene!)
    this.worldMap = new WorldMapScene(
      worldMapBg,
      this.textures,
      this.audio,
      this.platform,
      (chapterId) => this.loader.loadWorldMap(chapterId),
      (biomeId) => this.enterBiome(biomeId),
      () => this.openFieldGuide(),
      () => this.openParentGate(),
    );
    this.worldMap.syncProgress(this.save);
    this.worldRoot.addChild(this.worldMap);
    const suggested = getSuggestedBiome(this.save);
    if (suggested && suggested.chapter !== 1) {
      void this.worldMap.switchChapter(suggested.chapter, true).catch(() => {});
    }

    // 5. Shared Multi-Biome Living Field Guide Sketchbook (accessible from World Map & every Biome!)
    this.fieldGuide = new LivingFieldGuide(
      (id) => this.getCachedAnimalTexture(id),
      this.textures,
      this.audio,
      this.speech,
      this.platform,
      () => {
        this.speech.stop();
        if (this.activeScene === 'biome' && this.activeRuntime) {
          this.activeRuntime.lens.setActive(!this.activeRuntime.intro.isBlockingGameplay());
        }
      },
      (animalId, stickers) => this.saveAnimalStickers(animalId, stickers),
    );
    this.worldRoot.addChild(this.fieldGuide);
    this.mobileFieldGuide = new MobileFieldGuide(
      this.speech,
      () => this.audio.unlock(),
      () => this.speech.stop(),
      (animalId, stickers) => this.saveAnimalStickers(animalId, stickers),
    );
    this.finishDialog = new AdventureFinishDialog(
      () => void this.advanceToNextBiome(),
      () => this.replayCurrentBiome(),
      () => this.showCompletion(),
    );
    this.portraitAdventure = new PortraitAdventure({
      map: () => this.returnToWorldMap(),
      guide: () => this.openFieldGuide(),
      settings: () => this.openParentGate(),
      start: () => this.activeRuntime?.intro.start(),
      selectChapter: (chapter) => { void this.worldMap.switchChapter(chapter).catch(() => {}); },
      selectIsland: (id) => this.worldMap.selectIsland(id),
      finish: () => this.showCompletion(),
      pronounce: (id, lang) => {
        this.audio.unlock();
        this.speech.speakSingle(id, lang);
      },
    });

    // 6. Adult Parental Gate Modal
    this.parentModal = new ParentalGateModal(
      () => this.audio.isMuted(),
      () => this.speech.getSelectedLanguages(),
      () => {
        const next = !this.audio.isMuted();
        this.audio.setMuted(next);
        this.speech.setMuted(next);
        this.save.muted = next;
        this.platform.persistSave(this.save);
      },
      (nextLangs: LangCode[]) => {
        const normalized = normalizeSelectedLanguages(nextLangs);
        this.speech.setSelectedLanguages(normalized);
        this.save.selectedLanguages = normalized;
        this.platform.persistSave(this.save);
        if (this.activeRuntime) {
          this.activeRuntime.nameBanner.setLanguages(normalized);
          this.speech.preloadBiomeVoices(this.activeRuntime.biome);
        }
      },
      () => this.resetAdventure(),
      () => {
        this.pausedByModal = false;
      },
    );

    this.wireEvents();
    this.bindAppLifecycle();

    this.handleResize();
    window.addEventListener('resize', () => this.handleResize());

    this.app.ticker.add((ticker) => {
      const dt = Math.min(0.05, ticker.deltaMS / 1000);
      this.tick(dt);
    });
  }

  /** Mobile & Browser Lifecycle: suspend audio & render loop immediately when backgrounded */
  private bindAppLifecycle(): void {
    this.platform.onLifecycleChange?.((isActive) => {
      if (!isActive) {
        this.speech.stop();
        this.audio.suspendForBackground();
        this.app.ticker.stop();
      } else {
        this.audio.resumeFromBackground();
        if (!this.app.ticker.started) {
          this.app.ticker.start();
        }
      }
    });
  }

  private getCachedAnimalTexture(id: AnimalId): Texture | undefined {
    return this.activeRuntime?.loaded.animalTextures[id];
  }

  private async enterBiome(biomeId: BiomeId): Promise<void> {
    if (this.isSwitchingBiome) return;
    this.isSwitchingBiome = true;

    try {
      const baseBiome = getBiomeById(biomeId);
      const progress = getBiomeProgress(this.save, biomeId);
      const biome = resolveBiomeForSeed(baseBiome, progress.variantSeed ?? 0);
      this.lastBiomeId = biome.id;

      // Cleanly tear down previous biome display tree before swapping GPU textures
      this.unmountActiveBiome();

      // Lazy-load ONLY this biome's 2K WebP backdrop + 6 800px animals + 14 cute neural voiceovers!
      const loaded = await this.loader.loadBiome(biome);
      this.speech.preloadBiomeVoices(biome);
      this.audio.setActiveBiomeAnimals(biome.animals);

      const parallax = new ParallaxBiome(biome, this.textures, loaded.bgTexture);
      this.activeBiomeRoot.addChild(parallax);

      const lens = new XRayLensController(this.textures);
      this.syncLensCompactMode(lens);
      this.activeBiomeRoot.addChild(lens.maskGraphic);
      parallax.xrayWorldLayer.mask = lens.maskGraphic;
      parallax.xrayWorldLayer.addChild(lens.xrayTorchLight);

      const lantern = new StarlightLantern(biome, this.textures, (instrumentId) => {
        this.audio.unlock();
        const on = this.audio.toggleCampStem(instrumentId);
        this.audio.playWoodClick(instrumentId === 'mushroom' ? biome.mushroomPos.x : biome.chimePos.x);
        this.platform.triggerHaptic('pop');
        return on;
      });
      parallax.midSurfaceLayer.addChild(lantern);

      const encounters = new BiomeEncounters(
        biome,
        parallax.midSurfaceLayer,
        parallax.xrayWorldLayer,
        parallax.rescuedCampLayer,
        parallax.interactivePropsLayer,
        loaded.animalTextures,
        this.textures,
        this.audio,
        this.platform,
        this.bus,
        (id) => this.handleCampAnimalTap(id),
        (press) => this.input.suppressLensMoveForActiveGesture(press),
      );

      // Keep torchlight above all X-Ray rigs
      parallax.xrayWorldLayer.setChildIndex(
        lens.xrayTorchLight,
        parallax.xrayWorldLayer.children.length - 1,
      );

      const butterfly = new ButterflyHint(this.textures);
      this.activeBiomeRoot.addChild(butterfly);
      this.activeBiomeRoot.addChild(lens);

      const firstAnimal = biome.animals.find((animal) => animal.interaction === 'drag_feed');
      const discoveryGuide = firstAnimal ? new DiscoveryGuide(
        biome,
        firstAnimal,
        !progress.variantSeed && !progress.rescuedAnimals.includes(firstAnimal.id),
        (hint) => this.speech.speakDiscoveryHint(hint),
      ) : undefined;
      if (discoveryGuide) this.activeBiomeRoot.addChild(discoveryGuide);

      const hud = new DiegeticHUD(
        biome,
        loaded.animalTextures,
        this.textures,
        () => this.returnToWorldMap(),
        (focus) => this.openFieldGuide(focus),
        () => this.openParentGate(),
        (id) => {
          this.audio.playCameraShutter();
          this.openFieldGuide(id);
        },
      );
      this.activeBiomeRoot.addChild(hud);

      const nameBanner = new NamePronunciationBanner(this.save.selectedLanguages, (id, lang) => {
        this.audio.unlock();
        this.activeRuntime?.encounters.getCampRig(id)?.triggerHop();
        this.platform.triggerHaptic('pop');
        this.speech.speakSingle(
          id,
          lang,
          (l) => this.activeRuntime?.nameBanner.setSpeakingLang(l),
          () => this.activeRuntime?.nameBanner.setSpeakingLang(null),
        );
      });
      this.activeBiomeRoot.addChild(nameBanner);

      const intro = new StoryIntroOverlay(
        biome,
        this.textures,
        () => {
          this.audio.unlock();
          this.audio.playWoodClick(800);
          this.audio.playWindWhoosh();
          this.platform.triggerHaptic('pop');
        },
        () => {
          lens.setActive(true);
          lens.snapTo(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.56);
          this.input.pinLensTarget(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.56);
        },
      );
      this.activeBiomeRoot.addChild(intro);

      this.activeRuntime = {
        biome,
        loaded,
        parallax,
        lens,
        lantern,
        encounters,
        butterfly,
        hud,
        nameBanner,
        intro,
        discoveryGuide,
        completionReady: isBiomeComplete(biome, this.save),
        lastRescued: progress.rescuedAnimals.at(-1),
      };
      this.syncSceneControls(this.activeRuntime);

      // Restore saved progress for THIS specific biome
      if (progress.rescuedAnimals.length > 0) {
        intro.skipImmediately();
        encounters.restoreRescued(progress.rescuedAnimals, this.save.animalStickers);
        parallax.setRescuedCount(progress.rescuedAnimals.length);
        hud.syncRescued(progress.rescuedAnimals);
        lantern.setLitCount(progress.rescuedAnimals.length, progress.nightLit);
        lens.setActive(true);
        lens.snapTo(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.54);
        this.input.pinLensTarget(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.54);
        if (progress.nightLit) {
          parallax.setNightAmount(1);
          this.audio.enableCampOrchestra(true);
        }
      } else {
        lens.setActive(false);
        intro.resetToWaiting();
      }

      this.activeScene = 'biome';
      this.activeBiomeRoot.visible = true;
    } finally {
      this.isSwitchingBiome = false;
    }
  }

  private unmountActiveBiome(): void {
    this.finishDialog.close();
    this.finishDialog.setTriggerVisible(false);
    this.audio.enableCampOrchestra(false);
    if (this.activeRuntime) {
      this.activeRuntime.parallax.xrayWorldLayer.mask = null;
      this.activeRuntime = null;
    }
    const children = this.activeBiomeRoot.removeChildren();
    for (const child of children) {
      child.destroy({ children: true, texture: false });
    }
  }

  private returnToWorldMap(): void {
    this.speech.clearVoiceBuffers();
    this.audio.playWoodClick(100);
    this.activeScene = 'world_map';
    this.activeBiomeRoot.visible = false;
    this.unmountActiveBiome();
    // Free active biome GPU textures cleanly when returning to World Map!
    void this.loader.unloadActiveBiome();
    this.worldMap.syncProgress(this.save, this.lastBiomeId);
    this.worldMap.showFromBiome();
  }

  private wireEvents(): void {
    this.bus.on('sun:progress', ({ nightAmount }) => {
      this.activeRuntime?.parallax.setNightAmount(nightAmount);
    });

    this.bus.on('animal:revealed', ({ biomeId, id }) => {
      const runtime = this.activeRuntime;
      if (runtime?.biome.id === biomeId) runtime.discoveryGuide?.animalFound(id);
    });

    this.bus.on('animal:rescued', ({ biomeId, id, worldX, worldY }) => {
      const runtime = this.activeRuntime;
      if (!runtime || runtime.biome.id !== biomeId) return;

      const progress = getBiomeProgress(this.save, biomeId);
      if (!progress.rescuedAnimals.includes(id)) {
        progress.rescuedAnimals.push(id);
      }

      const climaxAnimal = runtime.biome.animals.find((a) => a.interaction === 'sky_climax');
      const completed = isBiomeComplete(runtime.biome, this.save);
      const isFinale = completed ||
        (climaxAnimal !== undefined && climaxAnimal.id === id);

      if (isFinale) {
        progress.nightLit = true;
      }
      this.platform.persistSave(this.save);

      runtime.parallax.setRescuedCount(progress.rescuedAnimals.length);
      runtime.hud.syncRescued(progress.rescuedAnimals);
      this.worldMap.syncProgress(this.save, runtime.biome.id);
      runtime.hud.celebrateRescue(id);
      runtime.discoveryGuide?.animalRescued(id);
      runtime.lastRescued = id;

      // Show and pronounce the animal name in the selected languages.
      runtime.nameBanner.showAnimal(id);
      window.setTimeout(() => {
        if (!this.pausedByModal && !this.isFieldGuideShowing() && this.activeRuntime === runtime) {
          this.speech.speakRescued(id, (lang) => runtime.nameBanner.setSpeakingLang(lang));
        }
      }, 360);

      runtime.lantern.flyShardFrom(worldX, worldY, () => {
        if (this.activeRuntime !== runtime) return;
        const count = progress.rescuedAnimals.length;
        runtime.lantern.setLitCount(count, progress.nightLit);
        if (completed) runtime.completionReady = true;
        if (isFinale) {
          runtime.parallax.setNightAmount(1);
          this.audio.playLanternGrandBloom();
          this.audio.enableCampOrchestra(true);
          for (const aid of progress.rescuedAnimals) {
            runtime.encounters.getCampRig(aid)?.setDanceMode(true);
          }
          window.setTimeout(() => {
            if (
              !this.pausedByModal &&
              !this.isFieldGuideShowing() &&
              this.activeScene === 'biome' &&
              this.activeRuntime === runtime
            ) {
              this.speech.speakCelebration(runtime.biome.celebrateClipKey);
            }
          }, 2600);
        }
      });
    });
  }

  private handleCampAnimalTap(id: AnimalId): void {
    const runtime = this.activeRuntime;
    if (!runtime) return;
    const progress = getBiomeProgress(this.save, runtime.biome.id);
    if (progress.nightLit) {
      const on = this.audio.toggleCampStem(id);
      const rig = runtime.encounters.getCampRig(id);
      rig?.setDanceMode(on);
      rig?.pulseMusicBeat();
    }
  }

  private openFieldGuide(focus?: AnimalId): void {
    if (this.activeScene === 'biome' && this.activeRuntime) {
      if (this.activeRuntime.intro.isBlockingGameplay()) return;
      this.activeRuntime.nameBanner.hideImmediately();
      this.activeRuntime.lens.setActive(false);
    }
    const targetBiome = this.activeRuntime?.biome.id ?? this.lastBiomeId;
    if (this.useMobileFieldGuide) this.mobileFieldGuide.open(this.save, targetBiome, focus);
    else this.fieldGuide.open(this.save, targetBiome, focus);
  }

  private isFieldGuideShowing(): boolean {
    return this.fieldGuide.isShowing() || this.mobileFieldGuide.isOpen;
  }

  private openParentGate(): void {
    this.pausedByModal = true;
    this.input.suppressLensMoveForActiveGesture();
    this.speech.stop();
    this.parentModal.open();
  }

  private saveAnimalStickers(animalId: AnimalId, stickers: StickerId[]): void {
    this.save.animalStickers[animalId] = stickers;
    this.platform.persistSave(this.save);
    this.activeRuntime?.encounters.applyAllStickers(this.save.animalStickers);
  }

  private resetAdventure(): void {
    this.save = this.platform.resetSave();
    this.audio.setMuted(this.save.muted);
    this.speech.setMuted(this.save.muted);
    this.speech.setSelectedLanguages(this.save.selectedLanguages);
    this.fieldGuide.close();
    this.mobileFieldGuide.close();
    this.worldMap.syncProgress(this.save);
    if (this.activeScene === 'biome') {
      this.returnToWorldMap();
    }
  }

  private showCompletion(): void {
    const runtime = this.activeRuntime;
    if (!runtime?.completionReady) return;
    this.finishDialog.open(runtime.biome, getNextBiome(runtime.biome));
  }

  private async advanceToNextBiome(): Promise<void> {
    const runtime = this.activeRuntime;
    if (!runtime || this.isSwitchingBiome || !isBiomeComplete(runtime.biome, this.save)) return;
    const next = getNextBiome(runtime.biome);
    this.finishDialog.close();
    if (!next) {
      this.returnToWorldMap();
      return;
    }

    this.speech.clearVoiceBuffers();
    this.audio.unlock();
    this.audio.playWindWhoosh();
    this.platform.triggerHaptic('pop');
    try {
      await this.enterBiome(next.id);
    } catch {
      this.returnToWorldMap();
      return;
    }
    void this.worldMap.switchChapter(next.chapter, true).catch(() => {});
  }

  /** Replays the current biome with brand-new creative hiding spots while keeping Stickers & all other worlds! */
  private replayCurrentBiome(): void {
    const rt = this.activeRuntime;
    if (!rt || this.isSwitchingBiome) return;
    const biomeId = rt.biome.id;
    const progress = getBiomeProgress(this.save, biomeId);
    const previousProgress = { ...progress };
    progress.rescuedAnimals = [];
    progress.nightLit = false;
    progress.variantSeed = (progress.variantSeed ?? 0) + 1;
    this.platform.persistSave(this.save);
    this.worldMap.syncProgress(this.save, biomeId);
    this.audio.playWindWhoosh();
    this.platform.triggerHaptic('pop');
    this.speech.clearVoiceBuffers();
    void this.enterBiome(biomeId).catch(() => {
      this.save.biomes[biomeId] = previousProgress;
      this.platform.persistSave(this.save);
      this.returnToWorldMap();
    });
  }

  private isTouchScreen(): boolean {
    return Boolean(window.matchMedia?.('(pointer: coarse)')?.matches || navigator.maxTouchPoints > 0);
  }

  private syncLensCompactMode(lens: XRayLensController): void {
    const vw = this.mountEl.clientWidth || window.innerWidth;
    const vh = this.mountEl.clientHeight || window.innerHeight;
    lens.setCompactTouchMode(this.isTouchScreen() && Math.min(vw, vh) < 620);
  }

  private handleResize(): void {
    const vw = this.mountEl.clientWidth || window.innerWidth;
    const vh = this.mountEl.clientHeight || window.innerHeight;
    const viewport = getGameViewport(vw, vh);
    this.portrait = viewport.portrait;
    this.stageScale = viewport.scale;
    this.stageScaleY = viewport.scaleY;
    this.useMobileFieldGuide = this.portrait || (this.isTouchScreen() && Math.min(vw, vh) < 620);
    this.stageOffsetX = viewport.x;
    this.stageOffsetY = viewport.y;

    this.worldRoot.scale.set(this.stageScale, this.stageScaleY);
    this.worldRoot.position.set(this.stageOffsetX, this.stageOffsetY);
    this.portraitAdventure.setViewport(this.portrait, viewport.y, viewport.bottom);
    this.finishDialog.placeTrigger(viewport.x + 10, viewport.y + Math.max(55, viewport.scale * 112));
    if (this.activeRuntime) {
      this.syncSceneControls(this.activeRuntime);
    }
  }

  private syncSceneControls(runtime: ActiveBiomeRuntime): void {
    this.syncLensCompactMode(runtime.lens);
    runtime.hud.visible = !this.portrait;
    runtime.hud.setTouchTargets(this.stageScale, !this.portrait && this.isTouchScreen());
    runtime.nameBanner.renderable = !this.portrait;
    runtime.nameBanner.eventMode = this.portrait ? 'none' : 'auto';
    runtime.discoveryGuide?.setExternalCopy(this.portrait);
    runtime.encounters.setPortraitTouchTargets(this.portrait ? this.stageScale : undefined);
  }

  private screenToWorld(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.app.canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left - this.stageOffsetX) / this.stageScale,
      y: (clientY - rect.top - this.stageOffsetY) / this.stageScaleY,
    };
  }

  private tick(dt: number): void {
    const tap = this.input.takeTouchTap();
    const coverMotion = this.input.takeCoverMotion();
    if (this.pausedByModal) return;

    const p = this.input.state;
    this.audio.update(dt);

    if (this.worldMap.visible) {
      this.worldMap.update(dt, p.rawX, p.rawY);
    }

    if (this.activeScene === 'world_map' || !this.activeRuntime || this.worldMap.visible) {
      if (this.portrait) this.portraitAdventure.showMap(this.worldMap.getActiveChapter(), this.save, this.lastBiomeId);
      this.fieldGuide.update(dt, p.rawX, p.rawY);
      return;
    }

    const rt = this.activeRuntime;
    const guide = rt.discoveryGuide;
    const fieldGuideShowing = this.isFieldGuideShowing();
    this.finishDialog.setTriggerVisible(!this.portrait && rt.completionReady && !fieldGuideShowing);
    const gameplayActive = !rt.intro.isBlockingGameplay() && !fieldGuideShowing && !this.finishDialog.isOpen;
    p.draggingItem = rt.encounters.isDraggingProp();

    if (gameplayActive && guide && !p.draggingItem) {
      if (p.isDown || tap) guide.clearPreview();
      if (tap && tap.x >= 0 && tap.x <= WORLD_WIDTH && tap.y >= 0 && tap.y <= WORLD_HEIGHT) {
        const animal = rt.encounters.inspectAt(tap.x, tap.y, 22 / this.stageScale);
        if (animal) {
          this.input.pinLensTarget(animal.hideX, animal.hideY);
          rt.lens.snapTo(animal.hideX, animal.hideY);
          guide.showAnimal(animal, rt.loaded.animalTextures[animal.id]);
        }
      }
    }

    rt.parallax.update(dt, p.rawX, p.rawY);
    rt.lantern.update(dt);
    rt.intro.update(dt);

    const awaitingFirstTouch = guide?.isTeachingClue && (p.isTouch || this.portrait) && !p.isDown;
    const lensPos = awaitingFirstTouch ? { x: -9999, y: -9999 } : rt.lens.getPosition();
    const proximity = rt.encounters.update(dt, p, lensPos.x, lensPos.y, gameplayActive, coverMotion);

    if (guide) {
      guide.update(dt, gameplayActive);
      const lensActive = gameplayActive && !rt.completionReady && !guide.hidesLens && !awaitingFirstTouch;
      if (lensActive !== rt.lens.isActive()) rt.lens.setActive(lensActive);
    }

    if (gameplayActive) {
      rt.lens.update(dt, p.lensX, p.lensY, proximity, p.draggingItem, {
        rawX: p.rawX,
        rawY: p.rawY,
        active: p.isTouch && p.isDown,
      });
      const hintPos = guide?.isTeachingClue ? null : rt.encounters.getNextHintTarget();
      if (hintPos) rt.butterfly.guideTo(hintPos.x, hintPos.y);
      else rt.butterfly.hide();
    } else {
      rt.butterfly.hide();
    }

    rt.butterfly.update(dt);
    rt.hud.update(dt);
    rt.nameBanner.update(dt);
    if (this.portrait) {
      this.portraitAdventure.showGame({
        biome: rt.biome,
        count: this.save.biomes[rt.biome.id]?.rescuedAnimals.length ?? 0,
        waiting: rt.intro.isWaiting(),
        intro: rt.intro.isBlockingGameplay(),
        hint: guide?.hintCopy ?? '',
        preview: guide?.inspected,
        rescued: rt.lastRescued ? getAnimalById(rt.lastRescued) : undefined,
        languages: this.save.selectedLanguages,
        complete: rt.completionReady,
      });
    }
    this.fieldGuide.update(dt, p.rawX, p.rawY);
  }
}
