import { WORLD_HEIGHT, WORLD_WIDTH } from '../data/types';

export type CoverPress = {
  kind: 'swipe_clear' | 'rub_clean';
  pointerId: number;
};

export interface PointerState {
  /** World-space raw pointer coordinates */
  rawX: number;
  rawY: number;
  /** World-space lens target (adaptive physical-pixel offset on touch so fingers NEVER cover the animal!) */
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

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Pure Ergonomic Touch-to-Lens Mapping ("Cầm Đúng Cán Kính Lúp"):
 * - Guarantees ~102 CSS px (~1.6–1.8 cm physical clearance) between fingertip and lens center on ANY phone or tablet!
 * - In upper/mid screen: lens floats cleanly ABOVE the finger (finger grips the wooden handle below).
 * - Near bottom edge (y > 640): smoothly swings the lens diagonally to upper-left (or upper-right near left edge)
 *   so bottom-pond animals (y ≈ 780) remain 100% reachable with zero finger occlusion!
 */
export function computeAdaptiveTouchLensPos(
  rawX: number,
  rawY: number,
  stageScale: number,
): { x: number; y: number } {
  const safeScale = Math.max(0.22, stageScale);
  // Target ~102 CSS px vertical clearance in normal zones, capped sensibly for tablets & desktop touchscreens
  const upClearance = clamp(102 / safeScale, 150, 245);
  const sideClearance = clamp(96 / safeScale, 145, 225);

  const bottomT = smoothstep(640, 865, rawY);
  const offsetY = upClearance * (1 - bottomT) + 76 * bottomT;

  // Slightly left of fingertip by default (matches wooden handle down-right); swings wider sideways near bottom edge,
  // and flips gracefully to the right when inspecting bottom-left corners!
  const leftFlipT = smoothstep(470, 240, rawX);
  const sideSign = 1 - 2 * leftFlipT; // +1 => lens left of finger; -1 => lens right of finger
  const baseShiftX = clamp(26 / safeScale, 26, 48);
  const horizontalMag = baseShiftX * (1 - bottomT) + sideClearance * bottomT;

  const lensX = clamp(rawX - sideSign * horizontalMag, 110, WORLD_WIDTH - 110);
  const lensY = clamp(rawY - offsetY, 105, WORLD_HEIGHT - 88);
  return { x: lensX, y: lensY };
}

/**
 * Kid-safe Unified Input Manager:
 * - Single-finger lock & Palm Rejection (ignores extra accidental palm touches on tablets)
 * - Adaptive Physical-Pixel Offset Lens on mobile touch so fingers grip the wooden handle without covering animals
 * - Soft Lens Freeze when pressing interactive props (food, knocks, flowers, sun) so lens stays rock-steady on the animal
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
  private touchStart: { x: number; y: number } | null = null;
  private touchTap: { x: number; y: number } | null = null;
  private suppressedLensGesture = false;
  private coverPress: CoverPress | null = null;
  private screenToWorld: (clientX: number, clientY: number) => { x: number; y: number };
  private getStageScale: () => number;
  private onFirstGesture?: () => void;
  private unlocked = false;

  constructor(
    private target: HTMLElement,
    screenToWorld: (clientX: number, clientY: number) => { x: number; y: number },
    onFirstGesture?: () => void,
    getStageScale: () => number = () => 1,
  ) {
    this.screenToWorld = screenToWorld;
    this.getStageScale = getStageScale;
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

  /**
   * Called by interactive prop pointerdown handlers (food, knock hollow, flowers, sun, HUD)
   * so pressing a treat on mobile NEVER teleports the magnifying lens away from the discovered animal!
   */
  suppressLensMoveForActiveGesture(coverPress?: CoverPress): void {
    if (coverPress && this.activePointerId !== null && coverPress.pointerId !== this.activePointerId) return;
    this.suppressedLensGesture = true;
    this.coverPress = coverPress ?? null;
  }

  takeCoverMotion(): { kind: CoverPress['kind']; speed: number } | null {
    const speed = this.state.speed;
    this.state.speed = 0;
    if (!this.state.isDown || !this.coverPress || this.coverPress.pointerId !== this.activePointerId || !speed) {
      return null;
    }
    return { kind: this.coverPress.kind, speed };
  }

  /** Synchronizes lens target explicitly (e.g. when entering a biome) */
  pinLensTarget(x: number, y: number): void {
    this.state.lensX = x;
    this.state.lensY = y;
  }

  takeTouchTap(): { x: number; y: number } | null {
    const tap = this.touchTap;
    this.touchTap = null;
    return tap;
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
    this.state.isTouch = isTouch;
    this.state.hasMoved = true;

    // Keep lens anchored in place while grabbing/tapping an interactive prop!
    if (this.suppressedLensGesture || this.state.draggingItem) {
      return;
    }

    if (isTouch) {
      const target = computeAdaptiveTouchLensPos(pt.x, pt.y, this.getStageScale());
      this.state.lensX = target.x;
      this.state.lensY = target.y;
    } else {
      this.state.lensX = pt.x;
      this.state.lensY = pt.y;
    }
  }

  private handleDown = (e: PointerEvent): void => {
    if (!this.unlocked) {
      this.unlocked = true;
      this.onFirstGesture?.();
    }

    const isTouch = e.pointerType === 'touch' || e.pointerType === 'pen';

    // Kid UX Rule #3: Palm Rejection — ignore huge contact areas or secondary fingers
    if (isTouch) {
      if (e.width > 90 || e.height > 90) return;
      if (this.activePointerId !== null && this.activePointerId !== e.pointerId) return;
    }

    this.activePointerId = e.pointerId;
    this.state.isDown = true;
    this.touchStart = isTouch ? { x: e.clientX, y: e.clientY } : null;
    this.applyCoords(e.clientX, e.clientY, isTouch);
    this.state.speed = 0;
  };

  private handleMove = (e: PointerEvent): void => {
    const isTouch = e.pointerType === 'touch' || e.pointerType === 'pen';
    if (isTouch) {
      if (this.activePointerId !== e.pointerId) return;
      e.preventDefault();
      if (this.touchStart && Math.hypot(e.clientX - this.touchStart.x, e.clientY - this.touchStart.y) > 10) {
        this.touchStart = null;
      }
    } else if (this.activePointerId !== null && this.activePointerId !== e.pointerId) {
      return;
    }
    this.applyCoords(e.clientX, e.clientY, isTouch);
  };

  private handleUp = (e: PointerEvent): void => {
    if (this.activePointerId !== e.pointerId) return;
    if (
      this.touchStart && !this.suppressedLensGesture && e.type === 'pointerup' &&
      Math.hypot(e.clientX - this.touchStart.x, e.clientY - this.touchStart.y) <= 10
    ) {
      this.touchTap = this.screenToWorld(e.clientX, e.clientY);
    }
    this.touchStart = null;
    this.activePointerId = null;
    this.state.isDown = false;
    this.state.speed = 0;
    this.suppressedLensGesture = false;
    this.coverPress = null;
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
