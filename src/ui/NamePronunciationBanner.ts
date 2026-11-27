import { Container, Graphics, Text, TextStyle } from 'pixi.js';
import type { AnimalId } from '../core/EventBus';
import {
  DEFAULT_SELECTED_LANGUAGES,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  getAnimalById,
  getAnimalName,
  getLanguageMeta,
  normalizeSelectedLanguages,
  type LangCode,
} from '../data/biomes';

interface LanguagePillNode {
  lang: LangCode;
  wrap: Container;
  bg: Graphics;
  label: Text;
  pillWidth: number;
}

/**
 * Handcrafted Storybook Multi-Language Discovery Banner (Supports 1 to 3 Active Languages!):
 * - Dynamically lays out 1, 2, or 3 color-coded language pills inside a carved wooden tray
 * - Highlights whichever language is currently speaking; tapping any pill replays that language immediately!
 */
export class NamePronunciationBanner extends Container {
  private cardRoot = new Container();
  private tray = new Graphics();
  private pillsLayer = new Container();
  private pills: LanguagePillNode[] = [];

  private languages: LangCode[] = [...DEFAULT_SELECTED_LANGUAGES];
  private activeAnimalId: AnimalId | null = null;
  private speakingLang: LangCode | null = null;
  private hideTimer = 0;
  private popScale = 0;
  private isShowing = false;

  constructor(
    initialLanguages: LangCode[],
    private onTapLanguage: (id: AnimalId, lang: LangCode) => void,
  ) {
    super();

    this.cardRoot.position.set(WORLD_WIDTH * 0.5, WORLD_HEIGHT - 86);
    this.cardRoot.addChild(this.tray, this.pillsLayer);
    this.addChild(this.cardRoot);

    this.setLanguages(initialLanguages);
    this.visible = false;
  }

  setLanguages(langs: LangCode[]): void {
    this.languages = normalizeSelectedLanguages(langs);
    this.rebuildPills();
    if (this.activeAnimalId) {
      this.syncTexts(this.activeAnimalId);
    }
  }

  private rebuildPills(): void {
    const oldChildren = this.pillsLayer.removeChildren();
    for (const c of oldChildren) c.destroy({ children: true });
    this.pills = [];

    const count = this.languages.length;
    const pillWidth = count === 1 ? 396 : count === 2 ? 336 : 330;
    const gap = count === 3 ? 14 : 18;
    const trayPadX = 20;
    const trayWidth = count * pillWidth + Math.max(0, count - 1) * gap + trayPadX * 2;

    this.tray.clear();
    this.tray
      .roundRect(-trayWidth / 2, -46, trayWidth, 92, 46)
      .fill({ color: 0x3f2612, alpha: 0.78 })
      .stroke({ width: 3.5, color: 0xe6be6e, alpha: 0.92 });

    const badgeStyle = new TextStyle({
      fontFamily: '"Segoe UI", system-ui, sans-serif',
      fontSize: 13,
      fontWeight: '800',
      fill: 0xfffaf0,
    });

    const startX = -((count - 1) * (pillWidth + gap)) / 2;

    this.languages.forEach((lang, idx) => {
      const meta = getLanguageMeta(lang);
      const wrap = new Container();
      wrap.position.set(startX + idx * (pillWidth + gap), 0);
      wrap.eventMode = 'static';
      wrap.cursor = 'pointer';

      const bg = new Graphics();
      wrap.addChild(bg);

      const halfW = pillWidth / 2;
      const badge = new Graphics();
      badge.roundRect(-halfW + 14, -16, 40, 32, 16).fill({ color: meta.badgeColor });
      wrap.addChild(badge);

      const textRes = Math.max(2, Math.min(window.devicePixelRatio || 1, 3));
      const codeText = new Text({ text: meta.shortLabel, style: badgeStyle, resolution: textRes });
      codeText.anchor.set(0.5);
      codeText.position.set(-halfW + 34, 0);
      wrap.addChild(codeText);

      const label = new Text({
        text: '',
        resolution: textRes,
        style: new TextStyle({
          fontFamily: '"Segoe UI", "Nunito", "Noto Sans CJK JP", "Malgun Gothic", system-ui, sans-serif',
          fontSize: 26,
          fontWeight: '800',
          fill: 0x452810,
          letterSpacing: 0.2,
        }),
      });
      label.anchor.set(0.5);
      label.position.set(6, 0);
      wrap.addChild(label);

      wrap.addChild(this.makeSpeakerGlyph(halfW - 30, 0, meta.speakerColor));

      wrap.on('pointerdown', (e) => {
        e.stopPropagation();
        if (!this.activeAnimalId) return;
        wrap.scale.set(0.94);
        this.hideTimer = Math.max(this.hideTimer, 5.0);
        this.onTapLanguage(this.activeAnimalId, lang);
      });

      this.pillsLayer.addChild(wrap);
      this.pills.push({ lang, wrap, bg, label, pillWidth });
    });

    this.redrawPillBgs();
  }

  private makeSpeakerGlyph(x: number, y: number, color: number): Graphics {
    const g = new Graphics();
    g.position.set(x, y);
    g.poly([-8, -4, -3, -4, 3, -10, 3, 10, -3, 4, -8, 4]).fill({ color });
    g.arc(3, 0, 8, -0.65, 0.65).stroke({ width: 2.2, color, cap: 'round' });
    g.arc(3, 0, 13, -0.65, 0.65).stroke({ width: 2, color, alpha: 0.65, cap: 'round' });
    return g;
  }

  private redrawPillBgs(): void {
    for (const pill of this.pills) {
      const meta = getLanguageMeta(pill.lang);
      const active = this.speakingLang === pill.lang;
      pill.bg.clear();
      pill.bg
        .roundRect(-pill.pillWidth / 2, -34, pill.pillWidth, 68, 34)
        .fill({ color: active ? meta.activeFill : 0xfbf1da })
        .stroke({ width: active ? 4 : 2.5, color: active ? meta.activeBorder : 0xa57542 });
    }
  }

  private syncTexts(id: AnimalId): void {
    const cfg = getAnimalById(id);
    if (!cfg) return;
    for (const pill of this.pills) {
      const txt = getAnimalName(cfg, pill.lang);
      pill.label.text = txt;
      const isCjk = pill.lang === 'zh' || pill.lang === 'ja' || pill.lang === 'ko';
      const maxChars = isCjk ? 7 : 13;
      pill.label.style.fontSize = txt.length > maxChars ? 21 : 26;
    }
  }

  showAnimal(id: AnimalId): void {
    const cfg = getAnimalById(id);
    if (!cfg) return;
    this.activeAnimalId = id;
    this.syncTexts(id);
    this.isShowing = true;
    this.visible = true;
    this.popScale = 0.6;
    this.alpha = 1;
    // Give extra reading/listening time when 3 languages are active
    this.hideTimer = this.languages.length === 3 ? 7.2 : 5.6;
    this.redrawPillBgs();
  }

  setSpeakingLang(lang: LangCode | null): void {
    this.speakingLang = lang;
    this.redrawPillBgs();
  }

  hideImmediately(): void {
    this.isShowing = false;
    this.visible = false;
    this.speakingLang = null;
  }

  update(dt: number): void {
    if (!this.isShowing) return;

    this.popScale += (1 - this.popScale) * Math.min(1, dt * 11);
    this.cardRoot.scale.set(this.popScale);

    for (const pill of this.pills) {
      const target = this.speakingLang === pill.lang ? 1.04 : 1;
      pill.wrap.scale.x += (target - pill.wrap.scale.x) * Math.min(1, dt * 10);
      pill.wrap.scale.y = pill.wrap.scale.x;
    }

    this.hideTimer -= dt;
    if (this.hideTimer < 0.6) {
      this.alpha = Math.max(0, this.hideTimer / 0.6);
    }
    if (this.hideTimer <= 0) {
      this.isShowing = false;
      this.visible = false;
    }
  }
}
