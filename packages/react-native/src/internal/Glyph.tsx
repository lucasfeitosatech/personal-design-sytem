import { Path, Svg } from 'react-native-svg';

/**
 * The few marks the components draw for themselves, on a 24 box. Not an icon set — an application
 * injects its own — but a chevron typed as "›" sits on the text's baseline and never on its centre.
 */
const SHAPES = {
  chevronRight: 'M9.5 6l6 6-6 6',
  chevronLeft: 'M14.5 6l-6 6 6 6',
  chevronDown: 'M6 9.5l6 6 6-6',
  arrowLeft: 'M19 12H5M11.5 5.5 5 12l6.5 6.5',
  check: 'M5 12.5l4.5 4.5L19 7',
  close: 'M6.5 6.5l11 11M17.5 6.5l-11 11',
  minus: 'M6 12h12',
  alert: 'M12 6.5v7M12 17.4v.1',
  spark: 'M12 3.5l1.9 5.1a2.5 2.5 0 0 0 1.5 1.5l5.1 1.9-5.1 1.9a2.5 2.5 0 0 0-1.5 1.5L12 20.5l-1.9-5.1a2.5 2.5 0 0 0-1.5-1.5L3.5 12l5.1-1.9a2.5 2.5 0 0 0 1.5-1.5z',
} as const;

export type GlyphName = keyof typeof SHAPES;

export function Glyph({ name, size = 20, color, weight = 2 }: { name: GlyphName; size?: number; color: string; weight?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Path d={SHAPES[name]} />
    </Svg>
  );
}
