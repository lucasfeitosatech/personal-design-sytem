import type { BaseSize } from '@lucasfeitosatech/design-core';
import { motion, nativeText, radius, space, type Palette } from '@lucasfeitosatech/design-tokens';

/**
 * Native field frame geometry. Deliberately separate from core's `INPUT_HEIGHT`, which serves the
 * web: the phone fields hold two lines (raised label + value) inside the frame with room to grow
 * under large system fonts via `minHeight`.
 */
export const FIELD_HEIGHT: Record<BaseSize, number> = { sm: 52, md: 60 };
export const FIELD_RADIUS = radius.md;
export const FIELD_PADDING_X = space[4];

/** Label lift/drop duration (transform-only, native driver). */
export const FIELD_LABEL_DURATION = 180;
/** Focus stroke and tint overlay duration (opacity-only, native driver). */
export const FIELD_FOCUS_DURATION = motion.fast;
/** Peak opacity of the accent wash over the frame surface on focus. */
export const FIELD_FOCUS_TINT_OPACITY = 0.05;

/** Resting label matches the value size; raised label is scaled to 12 pt via transform only. */
export const FIELD_LABEL_REST_SIZE = nativeText.base;
export const FIELD_LABEL_REST_LINE = 22;
export const FIELD_LABEL_RAISED_SIZE = 12;
export const FIELD_LABEL_RAISED_LINE = 16;
export const FIELD_LABEL_RAISED_SCALE = FIELD_LABEL_RAISED_SIZE / FIELD_LABEL_REST_SIZE;

/** Nominal single-line value row height, matching `Text` base line height so prefix and input align. */
export const FIELD_VALUE_LINE = 23;

/** Vertical chrome per size: top + raised label (16) + gap + value (23) + bottom === FIELD_HEIGHT. */
export const FIELD_TOP_PADDING: Record<BaseSize, number> = { sm: 6, md: 9 };
export const FIELD_BOTTOM_PADDING: Record<BaseSize, number> = { sm: 6, md: 9 };
export const FIELD_LABEL_GAP: Record<BaseSize, number> = { sm: 1, md: 3 };

/** Clearance between the raised label slot and the first scrollable line of a Textarea. */
export const TEXTAREA_LABEL_GAP = space[1];

/**
 * Vertical offset from the raised top edge (`topPadding`) to the vertically centred resting
 * position of a single-line field label. Uses measured heights so Dynamic Type stays centred.
 */
export function fieldRestTranslateY(frameHeight: number, labelHeight: number, topPadding: number): number {
  return Math.max(0, (frameHeight - labelHeight) / 2 - topPadding);
}

/**
 * Vertical offset from the raised top edge to the first line of a Textarea. Using the measured
 * label slot height keeps the resting label aligned with line 1 under large system fonts.
 */
export function textareaRestTranslateY(slotHeight: number, gap: number = TEXTAREA_LABEL_GAP): number {
  return Math.max(0, slotHeight + gap);
}

/** Constant 1 pt base outline colour. */
export function fieldOutlineColor(palette: Palette, error: boolean): string {
  return error ? palette.overdue : palette.borderStrong;
}

/** 2 pt focus overlay stroke colour. */
export function fieldFocusOutlineColor(palette: Palette, error: boolean): string {
  return error ? palette.overdue : palette.accent;
}

/** Floating label colour across rest, focus and error states. */
export function fieldLabelColor(palette: Palette, focused: boolean, error: boolean): string {
  return error ? palette.overdue : focused ? palette.accent : palette.textSecondary;
}
