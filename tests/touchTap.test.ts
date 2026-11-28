import { afterEach, describe, expect, it, vi } from 'vitest';
import { UnifiedInput } from '../src/input/UnifiedInput';

afterEach(() => vi.unstubAllGlobals());

function makeInput() {
  const target = new EventTarget();
  const browser = new EventTarget();
  vi.stubGlobal('window', browser);
  const input = new UnifiedInput(target as unknown as HTMLElement, (x, y) => ({ x: x * 2, y: y * 2 }));
  const send = (type: string, x: number, y: number, pointerType = 'touch') => {
    const event = new Event(type, { cancelable: true });
    Object.assign(event, { pointerId: 1, clientX: x, clientY: y, pointerType, width: 1, height: 1 });
    (type === 'pointerdown' ? target : browser).dispatchEvent(event);
  };
  return { input, send };
}

describe('direct touch inspection', () => {
  it('consumes a touch tap once at the raw position while preserving offset lens drag coordinates', () => {
    const { input, send } = makeInput();
    send('pointerdown', 200, 230);
    send('pointerup', 203, 232);
    expect(input.takeTouchTap()).toEqual({ x: 406, y: 464 });
    expect(input.takeTouchTap()).toBeNull();
    expect(input.state.lensY).toBeLessThan(input.state.rawY);
  });

  it('does not inspect after dragging, cancellation, a prop press, or mouse clicks', () => {
    const { input, send } = makeInput();
    send('pointerdown', 200, 230);
    send('pointermove', 253, 230);
    send('pointerup', 200, 230);
    expect(input.takeTouchTap()).toBeNull();

    send('pointerdown', 200, 230);
    send('pointercancel', 200, 230);
    expect(input.takeTouchTap()).toBeNull();

    send('pointerdown', 200, 230);
    input.suppressLensMoveForActiveGesture();
    send('pointerup', 200, 230);
    expect(input.takeTouchTap()).toBeNull();

    send('pointerdown', 200, 230, 'mouse');
    send('pointerup', 200, 230, 'mouse');
    expect(input.takeTouchTap()).toBeNull();
  });
});

describe('intentional cover gestures', () => {
  it('does not turn mouse hover or a drag started away from a prop into a cover action', () => {
    const { input, send } = makeInput();
    send('pointermove', 200, 230, 'mouse');
    expect(input.takeCoverMotion()).toBeNull();

    send('pointerdown', 100, 100);
    send('pointermove', 200, 230);
    expect(input.takeCoverMotion()).toBeNull();
  });

  it('uses fresh movement only after pressing a cover and stops after release', () => {
    const { input, send } = makeInput();
    input.suppressLensMoveForActiveGesture({ kind: 'rub_clean', pointerId: 1 });
    send('pointerdown', 200, 230);
    expect(input.takeCoverMotion()).toBeNull();
    send('pointermove', 210, 230);
    expect(input.takeCoverMotion()).toEqual({ kind: 'rub_clean', speed: 20 });
    expect(input.takeCoverMotion()).toBeNull();
    send('pointerup', 210, 230);
    expect(input.takeTouchTap()).toBeNull();
    send('pointerdown', 210, 230);
    send('pointermove', 215, 233);
    expect(input.takeCoverMotion()).toBeNull();
  });
});
