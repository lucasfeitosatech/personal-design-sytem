import { darkPalette, lightPalette } from '@lucasfeitosatech/design-tokens';
import { describe, expect, it } from 'vitest';
import {
  FIELD_BOTTOM_PADDING,
  FIELD_FOCUS_DURATION,
  FIELD_HEIGHT,
  FIELD_LABEL_DURATION,
  FIELD_LABEL_GAP,
  FIELD_LABEL_RAISED_LINE,
  FIELD_LABEL_RAISED_SCALE,
  FIELD_LABEL_RAISED_SIZE,
  FIELD_LABEL_REST_LINE,
  FIELD_LABEL_REST_SIZE,
  FIELD_PADDING_X,
  FIELD_RADIUS,
  FIELD_TOP_PADDING,
  FIELD_VALUE_LINE,
  TEXTAREA_LABEL_GAP,
  fieldFocusOutlineColor,
  fieldLabelColor,
  fieldOutlineColor,
  fieldRestTranslateY,
  textareaRestTranslateY,
} from './fieldFrame';

describe('fieldFrame constants', () => {
  it('matches the native frame measurements', () => {
    expect(FIELD_HEIGHT).toEqual({ sm: 52, md: 60 });
    expect(FIELD_RADIUS).toBe(14);
    expect(FIELD_PADDING_X).toBe(16);
    expect(FIELD_LABEL_DURATION).toBe(180);
    expect(FIELD_FOCUS_DURATION).toBe(150);
  });

  it('scales the resting label to 12 pt when raised', () => {
    expect(FIELD_LABEL_REST_SIZE * FIELD_LABEL_RAISED_SCALE).toBeCloseTo(FIELD_LABEL_RAISED_SIZE, 5);
  });

  it('sums the internal vertical slots exactly to the minimum frame height for both sizes', () => {
    for (const size of ['sm', 'md'] as const) {
      const total = FIELD_TOP_PADDING[size] + FIELD_LABEL_RAISED_LINE + FIELD_LABEL_GAP[size] + FIELD_VALUE_LINE + FIELD_BOTTOM_PADDING[size];
      expect(total).toBe(FIELD_HEIGHT[size]);
    }
  });
});

describe('fieldFrame geometry', () => {
  it('centres the resting label vertically inside the frame at default font scale', () => {
    const mdOffset = fieldRestTranslateY(FIELD_HEIGHT.md, FIELD_LABEL_REST_LINE, FIELD_TOP_PADDING.md);
    expect(FIELD_TOP_PADDING.md + mdOffset + FIELD_LABEL_REST_LINE / 2).toBe(FIELD_HEIGHT.md / 2);

    const smOffset = fieldRestTranslateY(FIELD_HEIGHT.sm, FIELD_LABEL_REST_LINE, FIELD_TOP_PADDING.sm);
    expect(FIELD_TOP_PADDING.sm + smOffset + FIELD_LABEL_REST_LINE / 2).toBe(FIELD_HEIGHT.sm / 2);
  });

  it('keeps the resting label centred when Dynamic Type grows the frame and label', () => {
    const scaledFrame = 99;
    const scaledLabel = FIELD_LABEL_REST_LINE * 2;
    const offset = fieldRestTranslateY(scaledFrame, scaledLabel, FIELD_TOP_PADDING.md);
    expect(FIELD_TOP_PADDING.md + offset + scaledLabel / 2).toBe(scaledFrame / 2);
  });

  it('never moves the resting label above the raised line', () => {
    expect(fieldRestTranslateY(20, 30, 9)).toBe(0);
  });

  it('places the Textarea resting label on the first line below the raised slot', () => {
    expect(textareaRestTranslateY(FIELD_LABEL_RAISED_LINE)).toBe(FIELD_LABEL_RAISED_LINE + TEXTAREA_LABEL_GAP);
    expect(textareaRestTranslateY(32)).toBe(32 + TEXTAREA_LABEL_GAP);
    expect(textareaRestTranslateY(-5, 0)).toBe(0);
  });
});

describe('fieldFrame colours', () => {
  it.each([
    ['light', lightPalette],
    ['dark', darkPalette],
  ])('resolves outline, focus stroke and label colours (%s)', (_name, palette) => {
    expect(fieldOutlineColor(palette, false)).toBe(palette.borderStrong);
    expect(fieldOutlineColor(palette, true)).toBe(palette.overdue);

    expect(fieldFocusOutlineColor(palette, false)).toBe(palette.accent);
    expect(fieldFocusOutlineColor(palette, true)).toBe(palette.overdue);

    expect(fieldLabelColor(palette, false, false)).toBe(palette.textSecondary);
    expect(fieldLabelColor(palette, true, false)).toBe(palette.accent);
    expect(fieldLabelColor(palette, false, true)).toBe(palette.overdue);
    expect(fieldLabelColor(palette, true, true)).toBe(palette.overdue);
  });
});
