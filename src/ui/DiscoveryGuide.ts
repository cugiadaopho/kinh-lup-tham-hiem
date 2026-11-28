import { Container, Graphics, Sprite, Text, Texture } from 'pixi.js';
import { getEffectivePropPoints } from '../data/biomeVariants';
import { DISCOVERY_HINTS, getDiscoveryHintKeys, type DiscoveryHint } from '../data/discoveryHints';
import type { AnimalConfig, BiomeConfig } from '../data/types';
import { getDiscoveryPreviewPosition, PREVIEW_RADIUS } from './discoveryLayout';

export class DiscoveryGuide extends Container {
  private marker = new Graphics();
  private hint = new Container();
  private hintBackground = new Graphics();
  private hintText = new Text({
    style: { fontFamily: 'system-ui, sans-serif', fontSize: 38, fontWeight: '700', fill: 0xfff4dd },
  });
  private preview = new Container();
  private previewFrame = new Graphics();
  private portrait = new Sprite();
  private point = new Graphics();
  private seconds = 0;
  private phase: DiscoveryHint | null;
  private announced: DiscoveryHint | null = null;
  private hintKeys: readonly [DiscoveryHint, DiscoveryHint];
  private firstTarget: { x: number; y: number };
  private treatTarget: { x: number; y: number };
  private previewSeconds = 0;
  private inspectedAnimal?: AnimalConfig;
  private rescueSeconds = 0;
  private externalCopy = false;

  constructor(
    private biome: BiomeConfig,
    private firstAnimal: AnimalConfig,
    teachFirstAnimal: boolean,
    private speak: (hint: DiscoveryHint) => void,
  ) {
    super();
    this.hintKeys = getDiscoveryHintKeys(biome.id);
    this.phase = teachFirstAnimal ? this.hintKeys[0] : null;
    this.firstTarget = { x: firstAnimal.hideX, y: firstAnimal.hideY };
    this.treatTarget = getEffectivePropPoints(firstAnimal)[0];
    this.eventMode = 'none';
    this.hint.position.set(800, 145);
    this.hintText.anchor.set(0.5);
    this.hint.addChild(this.hintBackground, this.hintText);
    this.previewFrame.circle(0, 0, PREVIEW_RADIUS)
      .fill({ color: 0x404b32 })
      .stroke({ width: 10, color: 0xf9d586 })
      .circle(0, 0, 108)
      .stroke({ width: 2, color: 0xc9a569 });
    this.portrait.anchor.set(0.5);
    this.preview.addChild(this.previewFrame, this.portrait);
    this.addChild(this.point, this.preview, this.marker, this.hint);
    this.preview.visible = false;
    this.hint.visible = false;
  }

  get hidesLens(): boolean {
    return this.previewSeconds > 0 || this.rescueSeconds > 0;
  }

  get isTeachingClue(): boolean {
    return this.phase === this.hintKeys[0];
  }

  get hintCopy(): string {
    return this.phase ? DISCOVERY_HINTS[this.phase] : '';
  }

  get inspected(): AnimalConfig | undefined {
    return this.previewSeconds > 0 ? this.inspectedAnimal : undefined;
  }

  setExternalCopy(enabled: boolean): void {
    this.externalCopy = enabled;
  }

  showAnimal(animal: AnimalConfig, texture: Texture): void {
    const x = animal.hideX;
    const y = animal.hideY;
    const position = getDiscoveryPreviewPosition(this.biome, animal);
    this.preview.position.set(position.x, position.y);
    this.portrait.texture = texture;
    this.portrait.scale.set(188 / Math.max(texture.width, texture.height));
    this.point.clear()
      .moveTo(x, y).lineTo(this.preview.x, this.preview.y)
      .stroke({ width: 5, color: 0xffda86, alpha: 0.85 })
      .circle(x, y, 33)
      .stroke({ width: 6, color: 0xffedb3 });
    this.previewSeconds = 4;
    this.inspectedAnimal = animal;
  }

  clearPreview(): void {
    this.previewSeconds = 0;
    this.inspectedAnimal = undefined;
    this.preview.visible = false;
    this.point.visible = false;
  }

  animalFound(id: AnimalConfig['id']): void {
    if (id === this.firstAnimal.id && this.isTeachingClue) this.phase = this.hintKeys[1];
  }

  animalRescued(id: AnimalConfig['id']): void {
    this.clearPreview();
    this.rescueSeconds = 2.4;
    if (id === this.firstAnimal.id) this.phase = null;
  }

  update(dt: number, active: boolean): void {
    this.visible = active;
    if (!active) {
      this.clearPreview();
      return;
    }
    this.previewSeconds = Math.max(0, this.previewSeconds - dt);
    this.rescueSeconds = Math.max(0, this.rescueSeconds - dt);
    this.preview.visible = this.previewSeconds > 0;
    this.point.visible = this.preview.visible;
    this.hint.visible = this.phase !== null && !this.externalCopy;
    this.marker.visible = this.phase !== null;
    if (!this.phase) return;

    if (this.announced !== this.phase) {
      this.announced = this.phase;
      this.hintText.text = DISCOVERY_HINTS[this.phase];
      const width = this.hintText.width + 66;
      this.hintBackground.clear()
        .roundRect(-width / 2, -35, width, 70, 29)
        .fill({ color: 0x263020, alpha: 0.95 })
        .stroke({ width: 3, color: 0xf4ce7f });
      this.speak(this.phase);
    }

    const target = this.isTeachingClue ? this.firstTarget : this.treatTarget;
    this.seconds += dt;
    const pulse = (Math.sin(this.seconds * 5) + 1) / 2;
    const radius = 51 + pulse * 13;
    this.marker.position.set(target.x, target.y);
    this.marker.clear().circle(0, 0, radius)
      .stroke({ width: 9, color: 0x3c3020, alpha: 0.85 })
      .circle(0, 0, radius)
      .stroke({ width: 5, color: 0xffe7a4 });
    if (this.isTeachingClue && this.biome.id === 'forest') {
      this.marker.ellipse(0, 10, 16, 12).circle(-16, -9, 7).circle(0, -17, 7).circle(16, -9, 7)
        .fill({ color: 0xffe7a4 })
        .stroke({ width: 2, color: 0x59391f });
    } else if (this.isTeachingClue) {
      this.marker.poly([0, -25, 7, -7, 25, 0, 7, 7, 0, 25, -7, 7, -25, 0, -7, -7])
        .fill({ color: 0xffe7a4 })
        .stroke({ width: 2, color: 0x59391f });
    }
  }
}
