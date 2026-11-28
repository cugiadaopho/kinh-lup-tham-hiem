import type { BiomeConfig } from '../data/types';
import { createStarlightIcon, decorateFinishButton } from './finishSeal';
import './adventureDialogs.css';

export class AdventureFinishDialog {
  private dialog = document.createElement('dialog');
  private trigger = document.createElement('button');
  private title: HTMLElement;
  private nextName: HTMLElement;
  private nextButton: HTMLButtonElement;
  private nextLabel: HTMLElement;
  private cover: HTMLElement;

  constructor(onNext: () => void, onReplay: () => void, onOpen: () => void) {
    this.dialog.className = 'adventure-dialog adventure-finish';
    this.dialog.id = 'adventure-finish-dialog';
    this.dialog.setAttribute('aria-labelledby', 'finish-title');
    this.dialog.innerHTML = `
      <button class="adventure-icon finish-close" type="button" aria-label="Ở lại màn này">×</button>
      <header class="finish-cover">
        <div class="finish-emblem" aria-hidden="true"></div>
        <h2 id="finish-title">Hoàn thành!</h2>
        <p class="finish-name"></p>
      </header>
      <div class="finish-actions">
        <button class="adventure-button" type="button" data-replay><span aria-hidden="true">↻</span> Chơi lại</button>
        <button class="adventure-button adventure-primary" type="button" data-next>
          <span class="finish-direction" aria-hidden="true">→</span>
          <span><span data-next-label></span><small class="finish-next"></small></span>
        </button>
      </div>
    `;
    this.title = this.dialog.querySelector('.finish-name')!;
    this.cover = this.dialog.querySelector('.finish-cover')!;
    this.dialog.querySelector('.finish-emblem')!.append(createStarlightIcon());
    this.nextName = this.dialog.querySelector('.finish-next')!;
    this.nextButton = this.dialog.querySelector('[data-next]')!;
    this.nextLabel = this.dialog.querySelector('[data-next-label]')!;
    this.nextButton.addEventListener('click', onNext);
    this.dialog.querySelector('[data-replay]')!.addEventListener('click', onReplay);
    this.dialog.querySelector('.finish-close')!.addEventListener('click', () => this.close());
    this.trigger.type = 'button';
    this.trigger.className = 'finish-trigger';
    decorateFinishButton(this.trigger);
    this.trigger.hidden = true;
    this.trigger.addEventListener('click', onOpen);
    document.body.append(this.dialog, this.trigger);
  }

  placeTrigger(right: number, top: number): void {
    this.trigger.style.setProperty('--finish-right', `${right}px`);
    this.trigger.style.setProperty('--finish-top', `${top}px`);
  }

  setTriggerVisible(visible: boolean): void {
    if (this.trigger.hidden === visible) this.trigger.hidden = !visible;
  }

  get isOpen(): boolean {
    return this.dialog.open;
  }

  open(biome: BiomeConfig, next?: BiomeConfig): void {
    if (this.isOpen) return;
    this.title.textContent = biome.nameVi;
    const artworkUrl = new URL(biome.bgUrl, document.baseURI).href;
    this.cover.style.setProperty('--finish-world-art', `url("${artworkUrl}")`);
    this.nextLabel.textContent = next ? 'Màn tiếp theo' : 'Về bản đồ';
    this.nextName.textContent = next?.nameVi ?? '';
    this.nextName.hidden = !next;
    this.dialog.showModal();
    this.nextButton.focus();
  }

  close(): void {
    if (this.isOpen) this.dialog.close();
  }
}
