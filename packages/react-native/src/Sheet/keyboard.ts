/**
 * Pure keyboard overlap, resize de-duplication and max-height math for the bottom sheet.
 */

export const ANDROID_KEYBOARD_DURATION_MS = 200;
export const MAX_HEIGHT_RATIO = 0.9;

/** Fallback top inset on iOS when the caller does not pass `safeTop`. */
export const IOS_FALLBACK_TOP_INSET = 48;

export type RootBaseline = {
  width: number;
  height: number;
};

/**
 * Tracks the unresized height of the modal window for the current orientation width.
 *
 * A keyboard only ever shrinks the window on Android `adjustResize`; keeping the maximum height
 * observed at a given width lets us measure how much the OS already shrank the window even when
 * `onLayout` fires a frame before `keyboardDidShow`. Changing width (rotation) resets the baseline.
 */
export function updateRootBaseline(
  baseline: RootBaseline | null,
  layout: { width: number; height: number },
): RootBaseline {
  if (layout.width <= 0 || layout.height <= 0) {
    return baseline ?? { width: 0, height: 0 };
  }
  if (!baseline || baseline.width !== layout.width) {
    return { width: layout.width, height: layout.height };
  }
  return { width: baseline.width, height: Math.max(baseline.height, layout.height) };
}

export function defaultTopInset(platform: string, statusBarHeight?: number | null): number {
  if (platform === 'android') return Math.max(0, statusBarHeight ?? 0);
  if (platform === 'ios') return IOS_FALLBACK_TOP_INSET;
  return 0;
}

/**
 * Keyboard overlap on iOS from `keyboardWillChangeFrame.endCoordinates.screenY`.
 *
 * Measuring from `screenY` rather than `endCoordinates.height` handles hide frames (where iOS
 * still reports the keyboard's full height while `screenY === windowHeight`) and hardware-keyboard
 * shortcut bars.
 */
export function iosKeyboardOverlap(windowHeight: number, endScreenY: number): number {
  if (windowHeight <= 0) return 0;
  return Math.max(0, Math.round(windowHeight - endScreenY));
}

/**
 * How far the panel rises for that overlap. The panel keeps its bottom margin at all times and lets
 * the keyboard cover it: taking the margin away instead would be a layout change that lands after
 * the panel has already risen, and it would be seen going up and then back down.
 */
export function iosKeyboardLift(overlap: number, safeBottom: number): number {
  if (overlap <= 0) return 0;
  return overlap - Math.max(0, safeBottom);
}

export type AndroidKeyboardLiftInput = {
  keyboardHeight: number;
  baselineHeight: number;
  currentHeight: number;
  safeBottom: number;
};

/**
 * Lift needed on Android after subtracting whatever the OS already removed via `adjustResize`.
 *
 * Edge-to-edge Android 15+ leaves `currentHeight === baselineHeight` (`alreadyShrunk = 0`) and
 * gets the full keyboard height; older Android windows that resize get only the uncounted remainder
 * and settle down over their own bottom margin, which prevents double-counting.
 *
 * React Native reports the Android keyboard without the navigation bar under it. That bar is exactly
 * the bottom margin the panel keeps, so the reported height is the whole lift.
 */
export function androidKeyboardLift({ keyboardHeight, baselineHeight, currentHeight, safeBottom }: AndroidKeyboardLiftInput): number {
  if (keyboardHeight <= 0) return 0;
  const alreadyShrunk = baselineHeight > 0 && currentHeight > 0 ? Math.max(0, baselineHeight - currentHeight) : 0;
  return Math.max(-Math.max(0, safeBottom), Math.round(keyboardHeight - alreadyShrunk));
}

export type MaxSheetHeightInput = {
  /** Current layout height of the modal root (already shrunk if the OS resized for the keyboard). */
  availableRootHeight: number;
  topInset: number;
  /** Extra translation lift applied by the sheet itself (0 when OS already resized the window). */
  keyboardLift: number;
};

/** Maximum height of the panel: 90% of what remains above the keyboard and below the top inset. */
export function computeMaxSheetHeight({ availableRootHeight, topInset, keyboardLift }: MaxSheetHeightInput): number {
  const remaining = Math.max(0, availableRootHeight - Math.max(0, topInset) - Math.max(0, keyboardLift));
  return Math.floor(remaining * MAX_HEIGHT_RATIO);
}

export type KeyboardDurationInput = {
  platform: string;
  eventDuration: number;
  reduced: boolean;
  /** True before the sheet has entered visually, so an already-focused field enters in one move. */
  snap: boolean;
};

export function keyboardAnimationDuration({ platform, eventDuration, reduced, snap }: KeyboardDurationInput): number {
  if (reduced || snap) return 0;
  if (platform === 'ios') return Math.max(0, eventDuration);
  return ANDROID_KEYBOARD_DURATION_MS;
}
