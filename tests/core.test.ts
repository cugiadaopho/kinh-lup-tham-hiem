import { describe, expect, it, vi } from 'vitest';
import { EventBus } from '../src/core/EventBus';
import { isWithinMagneticSnap } from '../src/input/UnifiedInput';

describe('Core EventBus & Kid-Friendly Magnetic Snap', () => {
  it('delivers typed payloads and supports clean unsubscription', () => {
    const bus = new EventBus();
    const onRescued = vi.fn();
    const unsubscribe = bus.on('animal:rescued', onRescued);

    bus.emit('animal:rescued', { biomeId: 'garden', id: 'ant', worldX: 335, worldY: 705 });
    expect(onRescued).toHaveBeenCalledTimes(1);
    expect(onRescued).toHaveBeenCalledWith({
      biomeId: 'garden',
      id: 'ant',
      worldX: 335,
      worldY: 705,
    });

    unsubscribe();
    bus.emit('animal:rescued', { biomeId: 'garden', id: 'snail', worldX: 735, worldY: 610 });
    expect(onRescued).toHaveBeenCalledTimes(1);
  });

  it('computes generous radial magnetic snap accurately for young hands', () => {
    expect(isWithinMagneticSnap(100, 100, 100, 100, 135)).toBe(true);
    expect(isWithinMagneticSnap(100, 100, 235, 100, 135)).toBe(true);
    expect(isWithinMagneticSnap(100, 100, 236, 100, 135)).toBe(false);
    expect(isWithinMagneticSnap(0, 0, 30, 40, 50)).toBe(true);
    expect(isWithinMagneticSnap(0, 0, 31, 40, 50)).toBe(false);
  });
});
