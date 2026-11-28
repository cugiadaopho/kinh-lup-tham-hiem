import type { BilingualSpeechEngine } from '../audio/BilingualSpeechEngine';
import type { AnimalId, BiomeId, StickerId } from '../core/EventBus';
import type { SaveState } from '../core/PlatformAdapter';
import { getVisibleStickers, stickerNames, toggleAnimalSticker } from '../data/stickers';
import { BIOMES, FIELD_GUIDE_STICKERS, getAnimalById, getAnimalName, getBiomeById, getLanguageMeta, type AnimalConfig } from '../data/biomes';
import { drawStickerCanvas } from '../visuals/textures/uiTextures';
import './adventureDialogs.css';

export class MobileFieldGuide {
  private dialog = document.createElement('dialog');
  private biomePicker: HTMLSelectElement;
  private image: HTMLImageElement;
  private empty: HTMLElement;
  private name: HTMLElement;
  private languages: HTMLElement;
  private previous: HTMLButtonElement;
  private next: HTMLButtonElement;
  private counter: HTMLElement;
  private stickerToggle: HTMLButtonElement;
  private stickerList: HTMLElement;
  private stickerPreview: HTMLElement;
  private stickerImages = new Map<StickerId, string>();

  private save?: SaveState;
  private animals: AnimalConfig[] = [];
  private index = 0;
  private readingVersion = 0;

  constructor(
    private speech: BilingualSpeechEngine,
    private unlockAudio: () => void,
    private onClose: () => void,
    private onStickerChange: (id: AnimalId, stickers: StickerId[]) => void,
  ) {
    this.dialog.className = 'adventure-dialog mobile-guide';
    this.dialog.setAttribute('aria-labelledby', 'mobile-guide-title');
    this.dialog.innerHTML = `
      <header class="guide-header">
        <h2 id="mobile-guide-title">Sổ tay</h2>
        <select aria-label="Khu vực"></select>
        <button class="adventure-icon" type="button" data-close aria-label="Đóng sổ tay">×</button>
      </header>
      <div class="guide-card">
        <figure class="guide-portrait">
          <img class="guide-animal" alt="" hidden>
          <p class="guide-empty">Tìm một con vật để mở thẻ đầu tiên nhé!</p>
          <div class="guide-sticker-preview" aria-hidden="true"></div>
        </figure>
        <section class="guide-details">
          <h3></h3>
          <div class="guide-languages"></div>
          <button class="adventure-button" data-stickers type="button" aria-expanded="false" aria-controls="guide-sticker-list">Trang trí</button>
          <div id="guide-sticker-list" class="guide-stickers" hidden></div>
        </section>
      </div>
      <nav class="guide-navigation" aria-label="Đổi con vật">
        <button class="adventure-icon" type="button" data-previous aria-label="Con vật trước">‹</button>
        <span class="guide-count" aria-live="polite"></span>
        <button class="adventure-icon" type="button" data-next aria-label="Con vật sau">›</button>
      </nav>
    `;
    this.biomePicker = this.dialog.querySelector('select')!;
    this.image = this.dialog.querySelector('.guide-animal')!;
    this.empty = this.dialog.querySelector('.guide-empty')!;
    this.name = this.dialog.querySelector('h3')!;
    this.languages = this.dialog.querySelector('.guide-languages')!;
    this.previous = this.dialog.querySelector('[data-previous]')!;
    this.next = this.dialog.querySelector('[data-next]')!;
    this.counter = this.dialog.querySelector('.guide-count')!;
    this.stickerToggle = this.dialog.querySelector('[data-stickers]')!;
    this.stickerList = this.dialog.querySelector('.guide-stickers')!;
    this.stickerPreview = this.dialog.querySelector('.guide-sticker-preview')!;
    this.dialog.querySelector('[data-close]')!.addEventListener('click', () => this.close());
    this.dialog.addEventListener('close', () => {
      if (!this.isOpen) this.onClose();
    });
    this.biomePicker.addEventListener('change', () => this.selectBiome(getBiomeById(this.biomePicker.value as BiomeId).id));
    this.previous.addEventListener('click', () => this.move(-1));
    this.next.addEventListener('click', () => this.move(1));
    this.stickerToggle.addEventListener('click', () => {
      this.stickerList.hidden = !this.stickerList.hidden;
      this.stickerToggle.setAttribute('aria-expanded', String(!this.stickerList.hidden));
    });
    document.body.append(this.dialog);
  }

  get isOpen(): boolean {
    return this.dialog.open;
  }

  open(save: SaveState, initialBiome: BiomeId, focus?: AnimalId): void {
    this.save = save;
    const selected = (focus && getAnimalById(focus)?.biomeId) || initialBiome;
    this.biomePicker.replaceChildren(...BIOMES.filter((biome) =>
      biome.id === selected || biome.animals.some((animal) => save.biomes[biome.id]?.rescuedAnimals.includes(animal.id)),
    ).map((biome) => new Option(biome.nameVi, biome.id)));
    this.selectBiome(selected, focus);
    if (!this.isOpen) this.dialog.showModal();
  }

  close(): void {
    if (this.isOpen) this.dialog.close();
  }

  private selectBiome(id: BiomeId, focus?: AnimalId): void {
    this.biomePicker.value = id;
    const rescued = this.save?.biomes[id]?.rescuedAnimals ?? [];
    this.animals = getBiomeById(id).animals.filter((animal) => rescued.includes(animal.id));
    const selection = focus ?? [...rescued].reverse().find((id) => this.animals.some((animal) => animal.id === id));
    this.index = Math.max(0, this.animals.findIndex((animal) => animal.id === selection));
    this.renderCard();
  }

  private move(offset: number): void {
    const nextIndex = this.index + offset;
    if (nextIndex < 0 || nextIndex >= this.animals.length) return;
    this.index = nextIndex;
    this.renderCard();
  }

  private renderCard(): void {
    this.readingVersion++;
    this.speech.stop();
    const animal = this.animals[this.index];
    this.image.hidden = !animal;
    this.empty.hidden = Boolean(animal);
    this.name.hidden = !animal;
    this.stickerToggle.hidden = !animal;
    this.stickerList.hidden = true;
    this.stickerToggle.setAttribute('aria-expanded', 'false');
    this.previous.disabled = this.index === 0;
    this.next.disabled = this.index + 1 >= this.animals.length;
    this.counter.textContent = animal ? `${this.index + 1} / ${this.animals.length}` : '0 con vật';
    this.languages.replaceChildren();
    this.stickerPreview.replaceChildren();
    this.stickerList.replaceChildren();
    if (!animal || !this.save) {
      this.image.removeAttribute('src');
      return;
    }

    const heading = getAnimalName(animal, this.save.selectedLanguages[0]);
    this.image.removeAttribute('src');
    this.image.alt = heading;
    this.image.src = animal.spriteUrl;
    this.name.textContent = heading;
    for (const lang of this.save.selectedLanguages) {
      const button = document.createElement('button');
      const nativeName = getLanguageMeta(lang).nativeName;
      const translation = getAnimalName(animal, lang);
      button.type = 'button';
      button.className = 'guide-voice';
      button.setAttribute('aria-label', `Nghe ${translation} · ${nativeName}`);
      const symbol = document.createElement('span');
      symbol.textContent = '▶';
      symbol.setAttribute('aria-hidden', 'true');
      const text = document.createElement('span');
      text.textContent = translation;
      const caption = document.createElement('small');
      caption.textContent = nativeName;
      button.append(symbol, text, caption);
      button.addEventListener('click', () => {
        const version = ++this.readingVersion;
        this.unlockAudio();
        this.speech.speakSingle(animal.id, lang, () => {
          this.languages.querySelector('.is-speaking')?.classList.remove('is-speaking');
          button.classList.add('is-speaking');
        }, () => {
          if (version === this.readingVersion) button.classList.remove('is-speaking');
        });
      });
      this.languages.append(button);
    }
    this.renderStickers(animal.id);
  }

  private renderStickers(animalId: AnimalId): void {
    const selected = getVisibleStickers(this.save?.animalStickers[animalId] ?? []);
    this.stickerPreview.replaceChildren();
    this.stickerList.replaceChildren();
    const help = document.createElement('p');
    help.className = 'guide-sticker-help';
    help.textContent = 'Chạm để gắn hoặc gỡ.';
    this.stickerList.append(help);
    for (const { id } of FIELD_GUIDE_STICKERS) {
      let src = this.stickerImages.get(id);
      if (!src) {
        src = drawStickerCanvas(id).toDataURL();
        this.stickerImages.set(id, src);
      }
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', stickerNames[id]);
      button.setAttribute('aria-pressed', String(selected.includes(id)));
      const image = new Image();
      image.alt = '';
      image.src = src;
      button.append(image);
      if (selected.includes(id)) this.stickerPreview.append(image.cloneNode(true));
      button.addEventListener('click', () => {
        this.onStickerChange(animalId, toggleAnimalSticker(selected, id));
        this.renderStickers(animalId);
        this.stickerList.querySelector<HTMLButtonElement>(`[aria-label="${stickerNames[id]}"]`)?.focus();
      });
      this.stickerList.append(button);
    }
  }
}
