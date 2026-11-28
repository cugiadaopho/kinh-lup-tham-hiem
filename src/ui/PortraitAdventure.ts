import type { AnimalId, BiomeId, ChapterId } from '../core/EventBus';
import type { SaveState } from '../core/PlatformAdapter';
import { getSuggestedBiome } from '../data/adventureProgress';
import {
  CHAPTERS,
  WORLD_WIDTH,
  WORLD_HEIGHT,
  getAnimalName,
  getBiomesByChapter,
  getChapterById,
  getLanguageMeta,
  type AnimalConfig,
  type BiomeConfig,
  type LangCode,
} from '../data/biomes';
import './portraitAdventure.css';
import { decorateFinishButton } from './finishSeal';

interface PortraitActions {
  map: () => void;
  guide: () => void;
  settings: () => void;
  start: () => void;
  selectChapter: (chapter: ChapterId) => void;
  selectIsland: (id: BiomeId) => void;
  finish: () => void;
  pronounce: (id: AnimalId, lang: LangCode) => void;
}

interface PortraitGameState {
  biome: BiomeConfig;
  count: number;
  waiting: boolean;
  intro: boolean;
  hint: string;
  preview?: AnimalConfig;
  rescued?: AnimalConfig;
  languages: LangCode[];
  complete: boolean;
}

const inspectInstructions: Record<AnimalConfig['interaction'], string> = {
  drag_feed: 'Chạm món đồ bên cạnh để giúp bạn ấy.',
  knock_and_feed: 'Gõ vào chỗ trốn để gọi bạn ấy.',
  swipe_clear: 'Chạm hoặc vuốt lớp che để dọn đường.',
  rub_clean: 'Chạm hoặc lau sạch các vết bẩn.',
  tap_bloom: 'Chạm vào những vật vừa sáng lên.',
  sky_climax: 'Chạm hoặc kéo mặt trời xuống.',
};

export class PortraitAdventure {
  private root = document.createElement('div');
  private map: HTMLElement;
  private game: HTMLElement;
  private chapters: HTMLElement;
  private islands: HTMLElement;
  private title: HTMLElement;
  private hint: HTMLElement;
  private progress: HTMLProgressElement;
  private count: HTMLElement;
  private start: HTMLButtonElement;
  private finish: HTMLButtonElement;
  private portrait: HTMLImageElement;
  private voices: HTMLElement;
  private mapKey = '';
  private animalKey = '';

  constructor(private actions: PortraitActions) {
    this.root.className = 'portrait-adventure';
    this.root.hidden = true;
    this.root.innerHTML = `
      <section class="portrait-map" aria-label="Bản đồ">
        <header>
          <h1>Kính Lúp Thám Hiểm</h1>
          <nav aria-label="Công cụ">
            <button type="button" data-action="guide">Sổ tay</button>
            <button type="button" data-action="settings">Cài đặt</button>
          </nav>
        </header>
        <nav class="portrait-chapters" aria-label="Chọn chương"></nav>
        <div class="portrait-islands"></div>
      </section>
      <section class="portrait-game" aria-label="Màn chơi" hidden>
        <header class="portrait-game-header">
          <nav aria-label="Điều hướng màn chơi">
            <button type="button" data-action="map">‹ Bản đồ</button>
            <button type="button" data-action="guide">Sổ tay</button>
            <button type="button" data-action="settings">Cài đặt</button>
          </nav>
          <h2></h2>
        </header>
        <div class="portrait-game-footer">
          <div class="portrait-progress"><progress aria-label="Tiến trình" value="0"></progress><span></span></div>
          <button type="button" class="portrait-primary" data-action="start">Bắt đầu soi</button>
          <button type="button" data-action="finish" hidden></button>
          <p class="portrait-hint"></p>
          <div class="portrait-animal">
            <img alt="" hidden>
            <div class="portrait-voices"></div>
          </div>
        </div>
      </section>
    `;
    this.map = this.root.querySelector('.portrait-map')!;
    this.game = this.root.querySelector('.portrait-game')!;
    this.chapters = this.root.querySelector('.portrait-chapters')!;
    this.islands = this.root.querySelector('.portrait-islands')!;
    this.title = this.game.querySelector('h2')!;
    this.hint = this.root.querySelector('.portrait-hint')!;
    this.progress = this.root.querySelector('progress')!;
    this.count = this.root.querySelector('.portrait-progress span')!;
    this.start = this.root.querySelector('[data-action="start"]')!;
    this.finish = this.root.querySelector('[data-action="finish"]')!;
    decorateFinishButton(this.finish);
    this.portrait = this.root.querySelector('.portrait-animal img')!;
    this.voices = this.root.querySelector('.portrait-voices')!;
    for (const name of ['map', 'guide', 'settings', 'start', 'finish'] as const) {
      for (const button of this.root.querySelectorAll(`[data-action="${name}"]`)) {
        button.addEventListener('click', actions[name]);
      }
    }
    document.body.append(this.root);
  }

  setViewport(portrait: boolean, sceneTop: number, sceneBottom: number): void {
    this.root.hidden = !portrait;
    this.root.style.setProperty('--scene-top', `${sceneTop}px`);
    this.root.style.setProperty('--scene-bottom', `${sceneBottom}px`);
  }

  showMap(chapter: ChapterId, save: SaveState, preferred: BiomeId): void {
    if (this.map.hidden) {
      this.map.hidden = false;
      this.game.hidden = true;
    }
    const biomes = getBiomesByChapter(chapter).filter((biome) => biome.unlocked);
    const suggestion = getSuggestedBiome(save, preferred);
    const hasProgress = Object.values(save.biomes).some((value) => value?.rescuedAnimals.length);
    const key = JSON.stringify([chapter, suggestion?.id, hasProgress, biomes.map((b) => save.biomes[b.id]?.rescuedAnimals.length ?? 0)]);
    if (key === this.mapKey) return;
    this.mapKey = key;
    this.chapters.replaceChildren(...CHAPTERS.map((entry) => {
      const button = this.button(`Chương ${entry.id}`, () => this.actions.selectChapter(entry.id));
      button.setAttribute('aria-pressed', String(entry.id === chapter));
      return button;
    }));
    this.islands.replaceChildren(...biomes.map((biome) => {
      const button = this.button('', () => this.actions.selectIsland(biome.id));
      const art = document.createElement('span');
      art.className = 'portrait-island-art';
      art.style.backgroundImage = `url("${getChapterById(chapter).mapBgUrl}")`;
      art.style.backgroundPosition = `${biome.mapX < WORLD_WIDTH / 2 ? 'left' : 'right'} ${biome.mapY < WORLD_HEIGHT / 2 ? 'top' : 'bottom'}`;
      const name = document.createElement('strong');
      name.textContent = biome.nameVi;
      const progress = document.createElement('span');
      progress.className = 'portrait-island-progress';
      progress.textContent = `${save.biomes[biome.id]?.rescuedAnimals.length ?? 0} / ${biome.animals.length}`;
      if (biome.id === suggestion?.id) {
        const badge = document.createElement('span');
        badge.className = 'portrait-island-badge';
        badge.textContent = hasProgress ? 'Chơi tiếp' : 'Bắt đầu';
        art.append(badge);
      }
      button.append(art, name, progress);
      return button;
    }));
  }

  showGame(state: PortraitGameState): void {
    if (this.game.hidden) {
      this.map.hidden = true;
      this.game.hidden = false;
    }
    this.setText(this.title, state.biome.nameVi);
    if (this.progress.max !== state.biome.animals.length) this.progress.max = state.biome.animals.length;
    if (this.progress.value !== state.count) this.progress.value = state.count;
    this.setText(this.count, `${state.count} / ${state.biome.animals.length} con vật`);
    if (this.start.hidden === state.waiting) this.start.hidden = !state.waiting;
    if (this.finish.hidden === state.complete) this.finish.hidden = !state.complete;
    this.setText(this.hint, state.complete ? '' : state.intro
      ? (state.waiting ? '' : 'Chiếc kính đang mở màn…')
      : state.hint || (state.preview ? inspectInstructions[state.preview.interaction] : 'Chạm manh mối hoặc kéo kính để soi.'));

    const animal = state.preview ?? state.rescued;
    const key = animal ? `${animal.id}:${state.preview ? 'preview' : state.languages.join(',')}` : '';
    if (key === this.animalKey) return;
    this.animalKey = key;
    this.portrait.hidden = !animal;
    this.voices.replaceChildren();
    if (!animal) {
      this.portrait.removeAttribute('src');
      return;
    }
    this.portrait.src = animal.spriteUrl;
    this.portrait.alt = state.preview ? 'Con vật vừa soi' : getAnimalName(animal, state.languages[0]);
    if (!state.preview) {
      for (const lang of state.languages) {
        const name = getAnimalName(animal, lang);
        const button = this.button(`▶ ${name}`, () => this.actions.pronounce(animal.id, lang));
        button.setAttribute('aria-label', `Nghe ${name} · ${getLanguageMeta(lang).nativeName}`);
        this.voices.append(button);
      }
    }
  }

  private setText(element: HTMLElement, text: string): void {
    if (element.textContent !== text) element.textContent = text;
  }

  private button(text: string, action: () => void): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.addEventListener('click', action);
    return button;
  }
}
