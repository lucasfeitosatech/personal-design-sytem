/**
 * Pure drag recognition, upward resistance and exit-timing math for the bottom sheet.
 */

export type DragZone = 'header' | 'content';

/** Minimum vertical travel before a touch becomes a drag rather than a tap. */
export const DRAG_SLOP = 6;

/** Vertical movement must beat horizontal movement by this factor so horizontal gestures survive. */
export const VERTICAL_BIAS = 1.2;

/** Scroll offset still treated as "at the top" (covers sub-pixel float rounding). */
export const SCROLL_TOP_TOLERANCE = 1;

/** Asymptotic ceiling for upward rubber-band drag, in points. */
export const UPWARD_LIMIT = 24;

/** Pull distance at which upward resistance reaches half of `UPWARD_LIMIT`. */
const UPWARD_DAMP = 80;

/** Distance thresholds for releasing a drag into close. */
export const CLOSE_DISTANCE_MAX = 110;
export const CLOSE_DISTANCE_MIN = 48;
export const CLOSE_DISTANCE_RATIO = 0.35;

/** Downward release velocity (pt/ms) and minimum travel that flicks the panel closed. */
export const CLOSE_VELOCITY = 0.65;
export const FLICK_MIN_DISTANCE = 12;

/** Sharp upward flick (pt/ms) that cancels dismissal even past the distance threshold. */
export const CANCEL_UPWARD_VELOCITY = -0.3;

/** Full exit duration from rest, and shortest duration when flung fast: less than this reads as a cut. */
export const EXIT_DURATION_MS = 200;
export const MIN_EXIT_DURATION_MS = 120;

/** How far back the finger is read to know its speed at release. */
export const VELOCITY_WINDOW_MS = 100;

/**
 * Critically damped entrance spring: ζ = 42 / (2 * √(0.9 * 420)) ≈ 1.08 >= 1, so it settles fast
 * with zero overshoot. `overshootClamping` guarantees no bounce even with upward drag velocity.
 */
export const ENTER_SPRING = {
  damping: 42,
  stiffness: 420,
  mass: 0.9,
  overshootClamping: true,
  restDisplacementThreshold: 0.5,
  restSpeedThreshold: 5,
} as const;

export type ClaimDragInput = {
  dx: number;
  dy: number;
  zone: DragZone;
  scrollOffsetY: number;
  busy: boolean;
  interactive: boolean;
};

/**
 * Decides whether the sheet should claim an in-progress move gesture.
 *
 * The header claims both downward drags and resisted upward pulls; content only claims downward
 * drags when its scroll sits at the top, leaving scrolling, taps and horizontal swipes intact.
 */
export function shouldClaimDrag({ dx, dy, zone, scrollOffsetY, busy, interactive }: ClaimDragInput): boolean {
  if (busy || !interactive) return false;
  const absY = Math.abs(dy);
  const absX = Math.abs(dx);
  if (absY < DRAG_SLOP) return false;
  if (absY <= absX * VERTICAL_BIAS) return false;
  if (zone === 'header') return true;
  return dy > 0 && scrollOffsetY <= SCROLL_TOP_TOLERANCE;
}

/**
 * Maps raw vertical displacement to panel `translateY`: 1:1 downward, rubber-banded upward so the
 * bottom edge never detaches harshly from the screen.
 */
export function dragOffset(dy: number): number {
  if (dy >= 0) return dy;
  const pull = -dy;
  return -((pull * UPWARD_LIMIT) / (pull + UPWARD_DAMP));
}

/** Distance in points past which releasing a slow drag asks to close. */
export function closeThreshold(panelHeight: number): number {
  if (panelHeight <= 0) return CLOSE_DISTANCE_MAX;
  const scaled = panelHeight * CLOSE_DISTANCE_RATIO;
  return Math.min(CLOSE_DISTANCE_MAX, Math.max(CLOSE_DISTANCE_MIN, scaled));
}

export type ReleaseInput = {
  offsetY: number;
  /** PanResponder vertical velocity in pt/ms (positive = downward). */
  vy: number;
  panelHeight: number;
  busy: boolean;
};

export function shouldCloseOnRelease({ offsetY, vy, panelHeight, busy }: ReleaseInput): boolean {
  if (busy || offsetY <= 0) return false;
  if (vy <= CANCEL_UPWARD_VELOCITY) return false;
  if (offsetY > closeThreshold(panelHeight)) return true;
  return offsetY > FLICK_MIN_DISTANCE && vy >= CLOSE_VELOCITY;
}

export type DragSample = { at: number; dy: number };

/**
 * The finger's speed at release (pt/ms), over the last `VELOCITY_WINDOW_MS`. PanResponder's own `vy`
 * is the one between the last two moves: noisy, and still fast after the finger has stopped and waited.
 */
export function releaseVelocity(samples: readonly DragSample[], now: number): number {
  const recent = samples.filter((sample) => now - sample.at <= VELOCITY_WINDOW_MS);
  const first = recent[0];
  const last = recent[recent.length - 1];
  if (!first || !last || first === last) return 0;
  return (last.dy - first.dy) / Math.max(1, now - first.at);
}

export type ExitDurationInput = {
  currentOffset: number;
  panelHeight: number;
  /** Downward finger velocity in pt/ms; positive speeds up the exit. */
  vy?: number;
};

/**
 * Exit timing duration in milliseconds: 200 ms from rest, scaled down when already partway out
 * (interruption or drag) and shortened further when the finger flung the panel downward.
 */
export function exitDurationMs({ currentOffset, panelHeight, vy = 0 }: ExitDurationInput): number {
  if (panelHeight <= 0) return EXIT_DURATION_MS;
  const clampedOffset = Math.max(0, currentOffset);
  const remaining = panelHeight - clampedOffset;
  if (remaining <= 0) return 0;

  const proportional = Math.round(EXIT_DURATION_MS * (remaining / panelHeight));
  const base = Math.min(EXIT_DURATION_MS, Math.max(MIN_EXIT_DURATION_MS, proportional));
  if (vy <= 0) return base;

  const byVelocity = Math.round(remaining / vy);
  return Math.min(base, Math.max(MIN_EXIT_DURATION_MS, byVelocity));
}

/** Converts PanResponder velocity (pt/ms) to `Animated.spring` velocity (pt/s), clamped against noise. */
export function springVelocity(vy: number): number {
  const perSecond = vy * 1000;
  return Math.max(-4000, Math.min(4000, perSecond));
}
