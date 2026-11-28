import { Assets, Container, Graphics, Sprite, Text, TextStyle, Texture } from 'pixi.js';
import type { BilingualSpeechEngine } from '../audio/BilingualSpeechEngine';
import type { FoleyAudioEngine } from '../audio/FoleyAudioEngine';
import type { AnimalId, BiomeId, ChapterId, StickerId } from '../core/EventBus';
import { getVisibleStickers, stickerNames, toggleAnimalSticker } from '../data/stickers';
import { getBiomeProgress, type IPlatformAdapter, type SaveState } from '../core/PlatformAdapter';
import {
  CHAPTERS,
  DEFAULT_SELECTED_LANGUAGES,
  FIELD_GUIDE_STICKERS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  getAnimalById,
  getAnimalName,
  getBiomeById,
  getBiomesByChapter,
  getLanguageMeta,
  normalizeSelectedLanguages,
  type BiomeConfig,
  type LangCode,
} from '../data/biomes';
import { LivingAnimalRig } from '../visuals/LivingAnimals';
import type { PainterlyTextures } from '../visuals/PainterlyTextures';
import { canvasToHiDpiTexture, makeCanvas } from '../visuals/textures/canvasHelper';

interface GuideLangRow {
  lang: LangCode;
  bg: Graphics;
  text: Text;
  rowHeight: number;
}

function makeParchmentBookTexture(): Texture {
  const [c, ctx] = makeCanvas(1140, 680);

  ctx.fillStyle = 'rgba(12, 20, 10, 0.5)';
  ctx.beginPath();
  ctx.roundRect(24, 32, 1094, 628, 22);
  ctx.fill();

  const leather = ctx.createLinearGradient(0, 0, 1140, 680);
  leather.addColorStop(0, '#926137');
  leather.addColorStop(0.5, '#6e4522');
  leather.addColorStop(1, '#4a2b12');
  ctx.fillStyle = leather;
  ctx.beginPath();
  ctx.roundRect(14, 16, 1112, 646, 20);
  ctx.fill();

  const leftPage = ctx.createLinearGradient(42, 40, 568, 40);
  leftPage.addColorStop(0, '#efe1c2');
  leftPage.addColorStop(0.86, '#faf1dc');
  leftPage.addColorStop(1, '#d8c39b');
  ctx.fillStyle = leftPage;
  ctx.beginPath();
  ctx.roundRect(42, 42, 528, 594, [12, 4, 4, 12]);
  ctx.fill();

  const rightPage = ctx.createLinearGradient(570, 40, 1096, 40);
  rightPage.addColorStop(0, '#d8c39b');
  rightPage.addColorStop(0.14, '#faf1dc');
  rightPage.addColorStop(1, '#efe1c2');
  ctx.fillStyle = rightPage;
  ctx.beginPath();
  ctx.roundRect(570, 42, 528, 594, [4, 12, 12, 4]);
  ctx.fill();

  ctx.strokeStyle = '#8b6844';
  ctx.lineWidth = 3;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.moveTo(570, 62);
  ctx.lineTo(570, 616);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = 'rgba(138, 102, 62, 0.28)';
  ctx.lineWidth = 2;
  ctx.strokeRect(72, 74, 464, 528);
  ctx.strokeRect(604, 74, 464, 528);

  return canvasToHiDpiTexture(c);
}

/**
 * 3-Chapter / 12-World / 72-Animal Open Handmade Parchment "Living Field Guide":
 * - Left top 3 glowing Chapter Gems switch smoothly between Chapters 1, 2 & 3
 * - Left 4 hand-drawn Biome Emblem Ribbons switch between the 4 worlds in that Chapter
 * - Top 6 pressed-leaf animal tabs switch among the 6 animals of the selected world
 * - Left page: Crisp 1:1 living hand-painted animal + 1 to 3 active language pronunciation rows
 * - Right page: 3 Tactile Nature Stickers (Daisy Flower Crown, Oak Leaf Hat, Wild Strawberry)
 */
export class LivingFieldGuide extends Container {
  private backdrop: Graphics;
  private bookRoot = new Container();
  private animalStage = new Container();
  private tabLayer = new Container();
  private chapterRibbonLayer = new Container();
  private biomeRibbonLayer = new Container();
  private languageLayer = new Container();
  private stickerSlots = new Map<StickerId, { wrap: Container; ring: Graphics }>();

  private langRows: GuideLangRow[] = [];
  private activeLanguages: LangCode[] = [...DEFAULT_SELECTED_LANGUAGES];
  private speakingLang: LangCode | null = null;

  private activeChapter: ChapterId = 1;
  private activeBiome: BiomeConfig = getBiomeById('forest');
  private activeAnimalId: AnimalId = 'rabbit';
  private activeRig: LivingAnimalRig | null = null;
  private saveSnapshot: SaveState | null = null;
  private mountToken = 0;

  private openScale = 0;
  private isOpen = false;

  constructor(
    private getLoadedTexture: (id: AnimalId) => Texture | undefined,
    private textures: PainterlyTextures,
    private audio: FoleyAudioEngine,
    private speech: BilingualSpeechEngine,
    private platform: IPlatformAdapter,
    private onClose: () => void,
    private onStickersChanged: (animalId: AnimalId, stickers: StickerId[]) => void,
  ) {
    super();

    this.backdrop = new Graphics();
    this.backdrop.rect(-150, -150, WORLD_WIDTH + 300, WORLD_HEIGHT + 300).fill({ color: 0x122010, alpha: 0.72 });
    this.backdrop.eventMode = 'static';
    this.backdrop.on('pointerdown', (e) => {
      e.stopPropagation();
      this.close();
    });
    this.addChild(this.backdrop);

    this.bookRoot.position.set(WORLD_WIDTH * 0.5, WORLD_HEIGHT * 0.52);
    this.addChild(this.bookRoot);

    const bookSprite = new Sprite(makeParchmentBookTexture());
    bookSprite.anchor.set(0.5);
    bookSprite.eventMode = 'static';
    bookSprite.on('pointerdown', (e) => e.stopPropagation());
    this.bookRoot.addChild(bookSprite);

    // Chapter Switcher Gems (upper-left margin above Biome Ribbons)
    this.chapterRibbonLayer.position.set(-596, -248);
    this.bookRoot.addChild(this.chapterRibbonLayer);

    // 4 Biome Ribbons for current Chapter (left margin of leather book)
    this.biomeRibbonLayer.position.set(-592, -126);
    this.bookRoot.addChild(this.biomeRibbonLayer);

    // Top 6 pressed-leaf animal selector tabs
    this.tabLayer.position.set(0, -342);
    this.bookRoot.addChild(this.tabLayer);

    this.animalStage.position.set(-265, -36);
    this.bookRoot.addChild(this.animalStage);

    this.languageLayer.position.set(-265, 206);
    this.bookRoot.addChild(this.languageLayer);

    const stickerTitle = new Text({ text: 'Trang trí', style: { fontFamily: 'system-ui, sans-serif', fontSize: 32, fontWeight: '700', fill: 0x59381e } });
    stickerTitle.anchor.set(0.5);
    stickerTitle.position.set(265, -243);
    const stickerHelp = new Text({ text: 'Chạm để gắn hoặc gỡ', style: { fontFamily: 'system-ui, sans-serif', fontSize: 21, fill: 0x69472a } });
    stickerHelp.anchor.set(0.5);
    stickerHelp.position.set(265, -208);
    this.bookRoot.addChild(stickerTitle, stickerHelp);

    const stickerY = [-123, 8, 139];
    FIELD_GUIDE_STICKERS.forEach((cfg, idx) => {
      const wrap = new Container();
      wrap.position.set(265, stickerY[idx]);
      wrap.eventMode = 'static';
      wrap.cursor = 'pointer';

      const ring = new Graphics();
      wrap.addChild(ring);

      const sp = new Sprite(this.textures.getSticker(cfg.id));
      sp.anchor.set(0.5);
      sp.scale.set(0.78);
      wrap.addChild(sp);

      wrap.on('pointerdown', (e) => {
        e.stopPropagation();
        this.toggleSticker(cfg.id);
        wrap.scale.set(1.16);
      });

      this.bookRoot.addChild(wrap);
      const label = new Text({ text: stickerNames[cfg.id], style: { fontFamily: 'system-ui, sans-serif', fontSize: 19, fontWeight: '600', fill: 0x59381e } });
      label.anchor.set(0.5);
      label.position.set(265, stickerY[idx] + 59);
      this.bookRoot.addChild(label);
      this.stickerSlots.set(cfg.id, { wrap, ring });
    });

    const backBtn = new Sprite(this.textures.getCarvedButton('back'));
    backBtn.anchor.set(0.5);
    backBtn.position.set(-595, 315);
    backBtn.eventMode = 'static';
    backBtn.cursor = 'pointer';
    backBtn.on('pointerdown', (e) => {
      e.stopPropagation();
      this.audio.playWoodClick(400);
      this.close();
    });
    this.bookRoot.addChild(backBtn);

    const voiceBtn = new Sprite(this.textures.getCarvedButton('music'));
    voiceBtn.anchor.set(0.5);
    voiceBtn.position.set(595, 315);
    voiceBtn.eventMode = 'static';
    voiceBtn.cursor = 'pointer';
    voiceBtn.on('pointerdown', (e) => {
      e.stopPropagation();
      if (this.activeRig) {
        this.activeRig.triggerHop();
        this.audio.playAnimalVoice(this.activeAnimalId, 800);
        this.speech.speakRescued(this.activeAnimalId, (lang) => {
          this.speakingLang = lang;
          this.redrawLanguageRows();
        });
        this.platform.triggerHaptic('pop');
      }
    });
    this.bookRoot.addChild(voiceBtn);

    this.visible = false;
  }

  private rebuildLanguageRows(langs: LangCode[]): void {
    this.activeLanguages = normalizeSelectedLanguages(langs);
    const old = this.languageLayer.removeChildren();
    for (const c of old) c.destroy({ children: true });
    this.langRows = [];

    const count = this.activeLanguages.length;
    const isTriple = count === 3;
    const rowHeight = isTriple ? 42 : 48;
    const spacing = isTriple ? 49 : 60;
    this.animalStage.position.set(-265, isTriple ? -68 : -36);
    this.languageLayer.position.set(-265, isTriple ? 186 : 206);

    const codeStyle = new TextStyle({
      fontFamily: '"Segoe UI", system-ui, sans-serif',
      fontSize: 12,
      fontWeight: '800',
      fill: 0xfffaf0,
    });

    const makeSpeaker = (x: number, color: number): Graphics => {
      const g = new Graphics();
      g.position.set(x, 0);
      g.poly([-7, -3.5, -2.5, -3.5, 2.5, -8.5, 2.5, 8.5, -2.5, 3.5, -7, 3.5]).fill({ color });
      g.arc(2.5, 0, 7, -0.65, 0.65).stroke({ width: 2, color, cap: 'round' });
      return g;
    };

    const startY = -((count - 1) * spacing) / 2;

    this.activeLanguages.forEach((lang, idx) => {
      const meta = getLanguageMeta(lang);
      const wrap = new Container();
      wrap.position.set(0, startY + idx * spacing);
      wrap.eventMode = 'static';
      wrap.cursor = 'pointer';

      const bg = new Graphics();
      wrap.addChild(bg);

      const badge = new Graphics();
      badge.roundRect(-168, -13, 36, 26, 13).fill({ color: meta.badgeColor });
      wrap.addChild(badge);

      const textRes = Math.max(2, Math.min(window.devicePixelRatio || 1, 3));
      const code = new Text({ text: meta.shortLabel, style: codeStyle, resolution: textRes });
      code.anchor.set(0.5);
      code.position.set(-150, 0);
      wrap.addChild(code);

      const text = new Text({
        text: '',
        resolution: textRes,
        style: new TextStyle({
          fontFamily: '"Segoe UI", "Nunito", "Noto Sans CJK JP", "Malgun Gothic", system-ui, sans-serif',
          fontSize: isTriple ? 21 : 24,
          fontWeight: '800',
          fill: 0x452810,
        }),
      });
      text.anchor.set(0.5);
      text.position.set(0, 0);
      wrap.addChild(text);

      wrap.addChild(makeSpeaker(152, meta.speakerColor));
      wrap.on('pointerdown', (e) => {
        e.stopPropagation();
        if (!this.activeRig) return;
        this.activeRig.triggerHop();
        this.platform.triggerHaptic('pop');
        this.speech.speakSingle(
          this.activeAnimalId,
          lang,
          (l) => {
            this.speakingLang = l;
            this.redrawLanguageRows();
          },
          () => {
            this.speakingLang = null;
            this.redrawLanguageRows();
          },
        );
      });

      this.languageLayer.addChild(wrap);
      this.langRows.push({ lang, bg, text, rowHeight });
    });

    this.redrawLanguageRows();
  }

  private redrawLanguageRows(): void {
    for (const row of this.langRows) {
      const meta = getLanguageMeta(row.lang);
      const active = this.speakingLang === row.lang;
      row.bg.clear();
      row.bg
        .roundRect(-182, -row.rowHeight / 2, 364, row.rowHeight, row.rowHeight / 2)
        .fill({ color: active ? meta.activeFill : 0xf2e3c0 })
        .stroke({ width: active ? 3.5 : 2, color: active ? meta.activeBorder : 0x9c7448 });
    }
  }

  open(save: SaveState, initialBiomeId: BiomeId, focus?: AnimalId): void {
    this.saveSnapshot = save;
    this.isOpen = true;
    this.visible = true;
    this.openScale = 0.72;
    this.rebuildLanguageRows(save.selectedLanguages);
    const focusAnimal = focus ? getAnimalById(focus) : undefined;
    const biomeId: BiomeId = focusAnimal ? focusAnimal.biomeId : initialBiomeId;
    this.selectBiome(biomeId, focus);
    this.audio.playWoodClick(800);
  }

  private selectBiome(biomeId: BiomeId, focus?: AnimalId): void {
    this.activeBiome = getBiomeById(biomeId);
    this.activeChapter = this.activeBiome.chapter;
    const rescued = this.getActiveRescuedList();
    const fallbackId = this.activeBiome.animals[0]?.id ?? 'rabbit';
    const defaultId = rescued.length > 0 ? rescued[rescued.length - 1] : fallbackId;
    this.activeAnimalId = focus && rescued.includes(focus) ? focus : defaultId;
    this.rebuildChapterGems();
    this.rebuildBiomeRibbons();
    this.rebuildTabs();
    void this.mountActiveAnimal(rescued.includes(this.activeAnimalId));
  }

  private getActiveRescuedList(): AnimalId[] {
    if (!this.saveSnapshot) return [];
    return getBiomeProgress(this.saveSnapshot, this.activeBiome.id).rescuedAnimals;
  }

  close(): void {
    if (!this.isOpen) return;
    this.isOpen = false;
    this.visible = false;
    this.mountToken++;
    this.onClose();
  }

  isShowing(): boolean {
    return this.isOpen;
  }

  private rebuildChapterGems(): void {
    this.chapterRibbonLayer.removeChildren();
    CHAPTERS.forEach((ch, idx) => {
      const active = ch.id === this.activeChapter;
      const gem = new Container();
      gem.position.set(0, idx * 36);
      gem.eventMode = 'static';
      gem.cursor = 'pointer';

      const g = new Graphics();
      g.circle(0, 0, active ? 15 : 11)
        .fill({ color: ch.accentColor, alpha: active ? 1 : 0.5 })
        .stroke({ width: active ? 3 : 2, color: active ? 0xfff3c2 : 0x5c3a18 });
      gem.addChild(g);

      gem.on('pointerdown', (e) => {
        e.stopPropagation();
        if (ch.id === this.activeChapter) return;
        this.audio.playWoodClick(420);
        this.speech.stop();
        const firstBiome = getBiomesByChapter(ch.id)[0];
        if (firstBiome) this.selectBiome(firstBiome.id);
      });

      this.chapterRibbonLayer.addChild(gem);
    });
  }

  private drawBiomeEmblem(id: BiomeId): Graphics {
    const g = new Graphics();
    if (id === 'forest') {
      g.rect(-4, 4, 8, 12).fill({ color: 0x6b4220 });
      g.circle(0, -4, 13).fill({ color: 0x4d8f3c });
      g.circle(-7, 1, 8).fill({ color: 0x61a847 });
      g.circle(7, 1, 8).fill({ color: 0x3f7b32 });
    } else if (id === 'garden') {
      g.circle(-6, -6, 7.5).fill({ color: 0x58ad45 });
      g.circle(6, -6, 7.5).fill({ color: 0x6cc255 });
      g.circle(-6, 6, 7.5).fill({ color: 0x4b993a });
      g.circle(6, 6, 7.5).fill({ color: 0x58ad45 });
      g.circle(0, 0, 4).fill({ color: 0xffd2e5 });
    } else if (id === 'coral') {
      g.poly([0, -14, 4, -4, 14, -4, 6, 3, 9, 13, 0, 7, -9, 13, -6, 3, -14, -4, -4, -4]).fill({ color: 0xf47a8b });
    } else if (id === 'snow') {
      g.circle(0, 0, 12).stroke({ width: 2.5, color: 0x7bc2e6 });
      g.moveTo(-12, 0).lineTo(12, 0).moveTo(0, -12).lineTo(0, 12).stroke({ width: 3, color: 0x8cd4f5 });
    } else if (id === 'savanna') {
      g.circle(0, -4, 11).fill({ color: 0xf2a838 });
      g.rect(-14, 6, 28, 6).fill({ color: 0x8f5d24 });
    } else if (id === 'farm') {
      g.poly([-13, 0, 0, -13, 13, 0]).fill({ color: 0xc94235 });
      g.rect(-10, 0, 20, 13).fill({ color: 0xd94c3d });
      g.rect(-3, 4, 6, 9).fill({ color: 0xfff2d6 });
    } else if (id === 'rainforest') {
      g.ellipse(0, 0, 11, 15).fill({ color: 0x399452 });
      g.moveTo(0, -12).lineTo(0, 14).stroke({ width: 2, color: 0xb8f59a });
    } else if (id === 'desert') {
      g.circle(0, 2, 12).fill({ color: 0x45b3b8 });
      g.arc(0, 4, 14, 0, Math.PI).fill({ color: 0xe8b058 });
    } else if (id === 'lotus') {
      g.ellipse(-7, 2, 7, 11).fill({ color: 0xf6a2bd });
      g.ellipse(7, 2, 7, 11).fill({ color: 0xf6a2bd });
      g.ellipse(0, -2, 7, 13).fill({ color: 0xffd2e5 });
    } else if (id === 'dino') {
      g.circle(0, 5, 10).fill({ color: 0x62a84b });
      g.circle(-8, -7, 4.5).fill({ color: 0x62a84b });
      g.circle(0, -10, 4.5).fill({ color: 0x62a84b });
      g.circle(8, -7, 4.5).fill({ color: 0x62a84b });
    } else if (id === 'bamboo') {
      g.roundRect(-8, -14, 6, 28, 2).fill({ color: 0x4ea345 });
      g.roundRect(2, -10, 6, 24, 2).fill({ color: 0x6bbd55 });
    } else {
      // Cloud Kingdom Rainbow Cloud
      g.circle(-7, 4, 8).fill({ color: 0xfff8ff });
      g.circle(7, 4, 8).fill({ color: 0xfff8ff });
      g.circle(0, -2, 10).fill({ color: 0xfff8ff });
      g.arc(0, -2, 13, Math.PI, 0).stroke({ width: 3, color: 0xf4a8d2 });
    }
    return g;
  }

  private rebuildBiomeRibbons(): void {
    this.biomeRibbonLayer.removeChildren();
    const chapterBiomes = getBiomesByChapter(this.activeChapter);
    chapterBiomes.forEach((b, idx) => {
      const selected = b.id === this.activeBiome.id;
      const tab = new Container();
      tab.position.set(selected ? -6 : 6, idx * 78);
      tab.eventMode = 'static';
      tab.cursor = 'pointer';

      const bg = new Graphics();
      bg.roundRect(-34, -28, 72, 56, 14)
        .fill({ color: selected ? 0xfaf0d6 : 0x8f6b43 })
        .stroke({ width: 3, color: selected ? 0xd08826 : 0x5c3a18 });
      tab.addChild(bg);

      const emblem = this.drawBiomeEmblem(b.id);
      emblem.position.set(-2, 0);
      tab.addChild(emblem);

      tab.on('pointerdown', (e) => {
        e.stopPropagation();
        if (b.id === this.activeBiome.id) return;
        this.audio.playWoodClick(420);
        this.speech.stop();
        this.selectBiome(b.id);
      });

      this.biomeRibbonLayer.addChild(tab);
    });
  }

  private rebuildTabs(): void {
    this.tabLayer.removeChildren();
    const rescued = this.getActiveRescuedList();
    const animals = this.activeBiome.animals;
    const spacing = 94;
    const startX = -((animals.length - 1) * spacing) / 2;
    animals.forEach((cfg, idx) => {
      const unlocked = rescued.includes(cfg.id);
      const isSelected = cfg.id === this.activeAnimalId;
      const tab = new Container();
      tab.position.set(startX + idx * spacing, isSelected ? -8 : 4);
      tab.eventMode = 'static';
      tab.cursor = unlocked ? 'pointer' : 'default';

      const bg = new Graphics();
      bg.roundRect(-36, -24, 72, 48, 12)
        .fill({ color: isSelected ? 0xfaf0d6 : unlocked ? 0xd9c298 : 0x7b654a })
        .stroke({ width: 2.5, color: 0x6e4722 });
      tab.addChild(bg);

      const dot = new Graphics();
      dot
        .circle(0, -2, unlocked ? 11 : 7)
        .fill({ color: unlocked ? cfg.accentColor : 0x4b3826, alpha: unlocked ? 0.92 : 0.45 });
      tab.addChild(dot);

      if (unlocked) {
        tab.on('pointerdown', (e) => {
          e.stopPropagation();
          this.activeAnimalId = cfg.id;
          this.audio.playWoodClick(800);
          this.rebuildTabs();
          void this.mountActiveAnimal(true);
        });
      }
      this.tabLayer.addChild(tab);
    });
  }

  private async mountActiveAnimal(isUnlocked: boolean): Promise<void> {
    const token = ++this.mountToken;
    this.animalStage.removeChildren();
    this.activeRig = null;

    if (!isUnlocked) {
      this.languageLayer.visible = false;
      const mystery = new Graphics();
      mystery.circle(0, 0, 96).fill({ color: 0xdccaa5, alpha: 0.65 });
      mystery.circle(0, 0, 66).stroke({ width: 4, color: 0x9b7e54, alpha: 0.45 });
      this.animalStage.addChild(mystery);
      this.refreshStickerRings();
      return;
    }

    const cfg = getAnimalById(this.activeAnimalId);
    if (!cfg) return;

    const isTriple = this.activeLanguages.length === 3;
    for (const row of this.langRows) {
      const txt = getAnimalName(cfg, row.lang);
      row.text.text = txt;
      const isCjk = row.lang === 'zh' || row.lang === 'ja' || row.lang === 'ko';
      const maxLen = isCjk ? 7 : 13;
      row.text.style.fontSize = txt.length > maxLen ? (isTriple ? 18 : 20) : isTriple ? 21 : 24;
    }
    this.languageLayer.visible = true;
    this.speakingLang = null;
    this.redrawLanguageRows();

    let tex = this.getLoadedTexture(cfg.id);
    if (!tex) {
      try {
        tex = await Assets.load<Texture>(cfg.spriteUrl);
      } catch {
        return;
      }
    }
    if (token !== this.mountToken || !this.isOpen) return;

    const rig = new LivingAnimalRig(cfg.id, tex, this.textures);
    rig.scale.set(isTriple ? 0.8 : 0.92);
    rig.clearAllMud();
    rig.applyStickers(this.saveSnapshot?.animalStickers[cfg.id] ?? []);
    rig.eventMode = 'static';
    rig.cursor = 'pointer';
    rig.on('pointerdown', (e) => {
      e.stopPropagation();
      rig.triggerHop();
      rig.triggerWiggle();
      this.audio.playAnimalVoice(cfg.id, 600);
      this.platform.triggerHaptic('pop');
    });
    this.animalStage.addChild(rig);
    this.activeRig = rig;
    this.refreshStickerRings();
    this.speech.speakRescued(cfg.id, (lang) => {
      this.speakingLang = lang;
      this.redrawLanguageRows();
    });
  }

  private toggleSticker(id: StickerId): void {
    if (!this.activeRig || !this.saveSnapshot) return;
    const current = toggleAnimalSticker(this.saveSnapshot.animalStickers[this.activeAnimalId] ?? [], id);
    this.activeRig.applyStickers(current);
    this.onStickersChanged(this.activeAnimalId, current);
    this.audio.playBubblePop(1050);
    this.platform.triggerHaptic('pop');
    this.refreshStickerRings();
  }

  private refreshStickerRings(): void {
    const active = getVisibleStickers(this.saveSnapshot?.animalStickers[this.activeAnimalId] ?? []);
    for (const [id, slot] of this.stickerSlots.entries()) {
      const selected = active.includes(id);
      slot.ring.clear();
      slot.ring
        .circle(0, 0, 45)
        .fill({ color: selected ? 0xffe9a6 : 0xead8b3, alpha: selected ? 0.85 : 0.55 })
        .stroke({ width: selected ? 4.5 : 2.5, color: selected ? 0xd08826 : 0x9a7850 });
    }
  }

  update(dt: number, pointerWorldX: number, pointerWorldY: number): void {
    if (!this.isOpen) return;

    this.openScale += (1 - this.openScale) * Math.min(1, dt * 12);
    this.bookRoot.scale.set(this.openScale);

    if (this.activeRig) {
      this.activeRig.update(dt, pointerWorldX, pointerWorldY);
    }

    for (const slot of this.stickerSlots.values()) {
      slot.wrap.scale.x += (1 - slot.wrap.scale.x) * Math.min(1, dt * 10);
      slot.wrap.scale.y = slot.wrap.scale.x;
    }
  }
}
