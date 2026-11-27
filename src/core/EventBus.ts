export type ChapterId = 1 | 2 | 3;

export type BiomeId =
  | 'forest'
  | 'garden'
  | 'coral'
  | 'snow'
  | 'savanna'
  | 'farm'
  | 'rainforest'
  | 'desert'
  | 'lotus'
  | 'dino'
  | 'bamboo'
  | 'cloud';

export type AnimalId = string;
export type StickerId = 'flower_crown' | 'leaf_hat' | 'berry';

export interface GameEvents {
  'story:picked_lens': void;
  'story:intro_finished': void;
  'animal:revealed': { biomeId: BiomeId; id: AnimalId };
  'animal:rescued': { biomeId: BiomeId; id: AnimalId; worldX: number; worldY: number };
  'lantern:lit_all': { biomeId: BiomeId };
  'sun:progress': { nightAmount: number };
}

type Handler<T> = (payload: T) => void;

export class EventBus {
  private listeners = new Map<keyof GameEvents, Set<Handler<unknown>>>();

  on<K extends keyof GameEvents>(event: K, handler: Handler<GameEvents[K]>): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(handler as Handler<unknown>);
    return () => {
      set?.delete(handler as Handler<unknown>);
    };
  }

  emit<K extends keyof GameEvents>(
    event: K,
    ...args: GameEvents[K] extends void ? [] : [GameEvents[K]]
  ): void {
    const set = this.listeners.get(event);
    if (!set) return;
    const payload = args[0];
    for (const fn of set) {
      fn(payload);
    }
  }
}
