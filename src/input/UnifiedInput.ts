export interface PointerState {
  /** World-space raw pointer coordinates */
  rawX: number;
  rawY: number;
  /** World-space lens target (with +offsetY on touch so small fingers don't block the animal!) */
  lensX: number;
  lensY: number;
  /** Previous frame world coords (for swipe / rub velocity detection) */
  prevX: number;
  prevY: number;
  speed: number;
  isDown: boolean;
  isTouch: boolean;
  hasMoved: boolean;
  /** True when an interactive item (carrot / sun / sticker) owns the drag */
  draggingItem: boolean;
}

/**
 * Kid-safe Unified Input Manager:
 * - Single-finger lock & Palm Rejection (ignores extra accidental palm touches on tablets)
 * - Offset Lens (+54 world px ≈ 1.3 cm above finger on touch; 0 offset on desktop mouse)
 * - Generous Magnetic Snap helper for 4-5 year old motor skills
 */
export class UnifiedInput {
  readonly state: PointerState = {
    rawX: 800,
    rawY: 450,
    lensX: 800,
    lensY: 450,
    prevX: 800,
    prevY: 450,
    speed: 0,
    isDown: false,
    isTouch: false,
    hasMoved: false,
    draggingItem: false,
  };

  private activePointerId: number | null = null;
  private screenToWorld: (clientX: number, clientY: number) => { x: number; y: number };
  private onFirstGesture?: () => void;
  private unlocked = false;

  constructor(
    private target: HTMLElement,
    screenToWorld: (clientX: number, clientY: number) => { x: number; y: number },
    onFirstGesture?: () => void,
  ) {
    this.screenToWorld = screenToWorld;
    this.onFirstGesture = onFirstGesture;
    this.bind();
  }

  private bind(): void {
    this.target.addEventListener('pointerdown', this.handleDown, { passive: false });
    window.addEventListener('pointermove', this.handleMove, { passive: false });
    window.addEventListener('pointerup', this.handleUp);
    window.addEventListener('pointercancel', this.handleUp);
    this.target.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  destroy(): void {
    this.target.removeEventListener('pointerdown', this.handleDown);
    window.removeEventListener('pointermove', this.handleMove);
    window.removeEventListener('pointerup', this.handleUp);
    window.removeEventListener('pointercancel', this.handleUp);
  }

  private applyCoords(clientX: number, clientY: number, isTouch: boolean): void {
    const pt = this.screenToWorld(clientX, clientY);
    this.state.prevX = this.state.rawX;
    this.state.prevY = this.state.rawY;
    this.state.rawX = pt.x;
    this.state.rawY = pt.y;
    const dx = pt.x - this.state.prevX;
    const dy = pt.y - this.state.prevY;
    this.state.speed = Math.hypot(dx, dy);

    // Kid UX Rule #1: Offset lens upward on touch screens so a child's finger never covers the animal!
    const touchOffsetY = isTouch && !this.state.draggingItem ? -64 : 0;
    this.state.lensX = pt.x;
    this.state.lensY = Math.max(90, pt.y + touchOffsetY);
    this.state.isTouch = isTouch;
    this.state.hasMoved = true;
  }

  private handleDown = (e: PointerEvent): void => {
    if (!this.unlocked) {
      this.unlocked = true;
      this.onFirstGesture?.();
    }

    const isTouch = e.pointerType === 'touch' || e.pointerType === 'pen';

    // Kid UX Rule #3: Palm Rejection — ignore huge contact areas or secondary fingers
    if (isTouch) {
      if (e.width > 85 || e.height > 85) return;
      if (this.activePointerId !== null && this.activePointerId !== e.pointerId) return;
    }

    this.activePointerId = e.pointerId;
    this.state.isDown = true;
    this.applyCoords(e.clientX, e.clientY, isTouch);
  };

  private handleMove = (e: PointerEvent): void => {
    const isTouch = e.pointerType === 'touch' || e.pointerType === 'pen';
    if (isTouch) {
      if (this.activePointerId !== e.pointerId) return;
      e.preventDefault();
    } else if (this.activePointerId !== null && this.activePointerId !== e.pointerId) {
      return;
    }
    this.applyCoords(e.clientX, e.clientY, isTouch);
  };

  private handleUp = (e: PointerEvent): void => {
    if (this.activePointerId !== e.pointerId) return;
    this.activePointerId = null;
    this.state.isDown = false;
    this.state.speed = 0;
  };
}

/** Generous Magnetic Snap helper for 4–5 year old drag-and-drop interactions */
export function isWithinMagneticSnap(
  x: number,
  y: number,
  targetX: number,
  targetY: number,
  snapRadius: number,
): boolean {
  return Math.hypot(x - targetX, y - targetY) <= snapRadius;
}
