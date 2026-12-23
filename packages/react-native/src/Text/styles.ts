import type { TextSize, TextWeight } from '@lucasfeitosatech/design-core';
import { nativeFonts } from '@lucasfeitosatech/design-tokens';
import { Platform, StyleSheet } from 'react-native';

/**
 * The families an app bundles: Android resolves them by asset file name, iOS by PostScript name, and
 * the token map carries both. An app that has not bundled the files resolves nothing and the platform
 * falls back to its own font, which is why `fontWeight` is still set beside the family.
 */
const families = Platform.select({ ios: nativeFonts.ios, android: nativeFonts.android, default: nativeFonts.ios });

export function fontFamily(weight: TextWeight, mono: boolean): string {
  if (mono) {
    if (weight === 'bold') return families.monoBold;
    if (weight === 'semibold') return families.monoSemibold;
    return weight === 'medium' ? families.monoMedium : families.monoRegular;
  }
  if (weight === 'bold') return families.uiBold;
  if (weight === 'semibold') return families.uiSemibold;
  return weight === 'medium' ? families.uiMedium : families.uiRegular;
}

/**
 * The weight that goes beside the family. The file already is the weight; at 700 Android stops
 * looking for the file itself and asks for `<family>_bold`, finds nothing and paints the system
 * font, so there the number stays under it.
 */
export function fontWeight(weight: TextWeight): '400' | '500' | '600' | '700' {
  if (weight === 'bold') return Platform.OS === 'android' ? '600' : '700';
  if (weight === 'semibold') return '600';
  return weight === 'medium' ? '500' : '400';
}

/** The face of the system for an input the application draws itself; everything else goes through `Text`. */
export function textFont(weight: TextWeight = 'regular', mono = false) {
  return { fontFamily: fontFamily(weight, mono), fontWeight: fontWeight(weight) };
}

/** Line heights in points: a device takes a height, not a proportion. Both platforms scale it with the type. */
export const LINE_HEIGHT = { xs: 18, sm: 19, md: 21, base: 23, lg: 25, xl: 30, '2xl': 36, '3xl': 46 } as const satisfies Record<TextSize, number>;

/** Large type closes up, as on the web. */
export const TRACKING: Partial<Record<TextSize, number>> = { lg: -0.25, xl: -0.4, '2xl': -0.7, '3xl': -1.2 };

export const styles = StyleSheet.create({
  figures: { fontVariant: ['tabular-nums'] },
});
