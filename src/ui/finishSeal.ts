import { drawCarvedButtonCanvas } from '../visuals/textures/uiTextures';
import './finishSeal.css';

let lanternUrl: string | undefined;

export function createStarlightIcon(): HTMLImageElement {
  lanternUrl ??= drawCarvedButtonCanvas('lantern').toDataURL();
  const lantern = new Image();
  lantern.className = 'finish-seal-icon';
  lantern.src = lanternUrl;
  lantern.alt = '';
  return lantern;
}

export function decorateFinishButton(button: HTMLButtonElement): void {
  const lantern = createStarlightIcon();

  const plate = document.createElement('span');
  plate.className = 'finish-seal-plate';
  plate.textContent = 'Hoàn thành';

  const arrow = document.createElement('span');
  arrow.className = 'finish-seal-arrow';
  arrow.textContent = '›';
  arrow.setAttribute('aria-hidden', 'true');
  plate.append(arrow);

  button.classList.add('finish-seal');
  button.setAttribute('aria-haspopup', 'dialog');
  button.setAttribute('aria-controls', 'adventure-finish-dialog');
  button.replaceChildren(lantern, plate);
}
