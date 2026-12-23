import { TEXT_TONE_TOKEN, type TextContract } from '@lucasfeitosatech/design-core';
import { nativeText as textScale } from '@lucasfeitosatech/design-tokens';
import { Text as RNText, type TextProps as RNTextProps } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { fontFamily, fontWeight, LINE_HEIGHT, styles, TRACKING } from './styles';

export type TextProps = Omit<RNTextProps, 'children'> & TextContract;

/**
 * Every string on a device goes through here. React Native has no cascade, so a raw `<Text>`
 * silently leaves the type scale and the palette.
 */
export function Text({ size = 'base', tone = 'default', weight = 'regular', mono = false, lines, style, children, ...rest }: TextProps) {
  const { palette } = useTheme();
  return (
    <RNText
      numberOfLines={lines}
      style={[
        {
          fontSize: textScale[size],
          lineHeight: LINE_HEIGHT[size],
          letterSpacing: TRACKING[size],
          color: palette[TEXT_TONE_TOKEN[tone]],
          fontWeight: fontWeight(weight),
          fontFamily: fontFamily(weight, mono),
        },
        mono ? styles.figures : null,
        style,
      ]}
      {...rest}
    >
      {children}
    </RNText>
  );
}
