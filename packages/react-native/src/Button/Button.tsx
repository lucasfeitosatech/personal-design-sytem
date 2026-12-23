import { BUTTON_MIN_HEIGHT, type ButtonContract } from '@lucasfeitosatech/design-core';
import { radius, space, tap, type Palette } from '@lucasfeitosatech/design-tokens';
import type { ReactNode } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleSheet, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { usePressScale } from '../internal/usePressScale';
import { Text } from '../Text';
import { useTheme } from '../theme/ThemeProvider';

export type ButtonProps = Omit<PressableProps, 'style' | 'children'> &
  ButtonContract & {
    children: ReactNode;
    icon?: ReactNode;
    /** Where the button sits (`flex`, `alignSelf`, margins). What it looks like is the variant's. */
    style?: StyleProp<ViewStyle>;
  };

/** The main action of a sheet or a form, a thumb's width tall. The small one keeps the touch target. */
const MD_HEIGHT = 50;

/** The same contract as the web Button. Hover becomes pressed: the button sinks under the finger. */
export function Button({ variant = 'secondary', size = 'md', loading = false, block = false, icon, disabled, children, style, onPressIn, onPressOut, ...rest }: ButtonProps) {
  const { palette } = useTheme();
  const press = usePressScale();
  const tone = toneOf(variant, palette);
  const inactive = disabled === true || loading;
  const small = size === 'sm';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      hitSlop={small ? 4 : 0}
      onPressIn={(event) => {
        press.onPressIn();
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        press.onPressOut();
        onPressOut?.(event);
      }}
      style={[block ? styles.block : null, style]}
      {...rest}
    >
      {({ pressed }) => (
        <Animated.View
          style={[
            styles.base,
            small ? styles.sm : styles.md,
            { minHeight: small ? Math.max(BUTTON_MIN_HEIGHT.sm, tap) : MD_HEIGHT },
            { backgroundColor: pressed && !inactive ? tone.pressed : tone.background, borderColor: tone.border },
            inactive ? styles.inactive : null,
            press.style,
          ]}
        >
          {loading ? <ActivityIndicator size="small" color={tone.label} /> : null}
          {icon && !loading ? (
            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              {icon}
            </View>
          ) : null}
          <Text size={small ? 'md' : 'base'} weight="semibold" style={[styles.label, { color: tone.label }]}>
            {children}
          </Text>
        </Animated.View>
      )}
    </Pressable>
  );
}

function toneOf(variant: NonNullable<ButtonContract['variant']>, palette: Palette) {
  switch (variant) {
    case 'primary':
      return { background: palette.accent, pressed: palette.accentHover, border: palette.accent, label: palette.onAccent };
    case 'danger':
      return { background: palette.overdue, pressed: palette.overdue, border: palette.overdue, label: palette.onOverdue };
    // A quiet action reads as one by colour and weight; it needs neither an outline nor an underline.
    case 'ghost':
      return { background: 'transparent', pressed: palette.accentSoft, border: 'transparent', label: palette.accent };
    default:
      return { background: palette.surface, pressed: palette.surfaceMuted, border: palette.border, label: palette.text };
  }
}

const styles = StyleSheet.create({
  base: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space[2], borderWidth: 1 },
  md: { borderRadius: radius.md, paddingHorizontal: 20, paddingVertical: space[2] },
  sm: { borderRadius: radius.sm, paddingHorizontal: 14, paddingVertical: space[1] },
  block: { alignSelf: 'stretch' },
  inactive: { opacity: 0.55 },
  label: { textAlign: 'center', flexShrink: 1 },
});
