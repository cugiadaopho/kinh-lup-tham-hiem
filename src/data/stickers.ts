import type { StickerId } from '../core/EventBus';

export const stickerNames: Record<StickerId, string> = {
  flower_crown: 'Vòng hoa',
  leaf_hat: 'Mũ lá',
  berry: 'Quả dâu',
};

export function getVisibleStickers(list: readonly StickerId[]): StickerId[] {
  const head = [...list].reverse().find((id) => id === 'flower_crown' || id === 'leaf_hat');
  const visible: StickerId[] = head ? [head] : [];
  if (list.includes('berry')) visible.push('berry');
  return visible;
}

export function toggleAnimalSticker(list: readonly StickerId[], id: StickerId): StickerId[] {
  const visible = getVisibleStickers(list);
  if (visible.includes(id)) return visible.filter((item) => item !== id);
  return getVisibleStickers([...visible, id]);
}
