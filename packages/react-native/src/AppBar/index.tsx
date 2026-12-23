import { APP_BAR_HEIGHT, type AppBarContract } from '@lucasfeitosatech/design-core';
import type { ReactNode } from 'react';
import { Animated, Platform, Pressable, View } from 'react-native';
import { Eyebrow } from '../Eyebrow';
import { Glyph } from '../internal/Glyph';
import { usePressScale } from '../internal/usePressScale';
import { Text } from '../Text';
import { useTheme } from '../theme/ThemeProvider';
import { styles } from './styles';

export type AppBarProps = AppBarContract & {
  /** Takes the title's place in the row: the screens of a section. The title is then the screen's to draw. */
  nav?: ReactNode;
  /**
   * 0 while the screen's own large title is in view, 1 once it went under the bar. The title of the
   * row fades in with it, so the screen is never nameless and never named twice.
   */
  titleOpacity?: Animated.Value | Animated.AnimatedInterpolation<number>;
};

const android = Platform.OS === 'android';

/**
 * The top of a screen: a way back as a disc under the thumb, the title in the middle, the screen's
 * controls at the end. A root screen gives the middle to its section's screens instead (`nav`).
 *
 * It paints no ground of its own: it stands on the page, or over a picture that starts under it.
 *
 * The back mark is drawn, a chevron on iOS and an arrow on Android, and it carries no words: the
 * previous screen's name is announced, not shown, because beside a centred title it only competes.
 * A screen laid over another (`closes`) gets a cross instead: it is dismissed, not walked back from.
 */
export function AppBar({ title, subtitle, backLabel, onBack, closes = false, actions, large = false, eyebrow, nav, titleOpacity }: AppBarProps) {
  const { palette } = useTheme();

  return (
    <View>
      <View style={[styles.row, { height: Math.max(android ? 56 : APP_BAR_HEIGHT.ios, 52) }]}>
        {onBack ? (
          <View style={styles.side}>
            <Round label={closes ? (backLabel ?? 'Fechar') : backLabel ? `Voltar para ${backLabel}` : 'Voltar'} onPress={onBack}>
              <Glyph name={closes ? 'close' : android ? 'arrowLeft' : 'chevronLeft'} size={20} color={palette.text} weight={2.2} />
            </Round>
          </View>
        ) : nav || !actions?.length ? null : (
          <View style={styles.side} />
        )}

        <View style={styles.middle}>
          {nav ??
            (large ? null : (
              <Animated.View style={titleOpacity ? { opacity: titleOpacity } : null}>
                {/* Under a large title this one is the same name again: seen, not read twice. */}
                <Text
                  size="base"
                  weight="semibold"
                  lines={1}
                  maxFontSizeMultiplier={1.2}
                  accessibilityRole={titleOpacity ? undefined : 'header'}
                  accessibilityElementsHidden={titleOpacity !== undefined}
                  importantForAccessibility={titleOpacity ? 'no-hide-descendants' : 'yes'}
                  style={styles.title}
                >
                  {title}
                </Text>
              </Animated.View>
            ))}
        </View>

        {actions?.length ? (
          <View style={styles.side}>
            {actions.map((action) =>
              action.icon ? (
                <Pressable key={action.key} accessibilityRole="button" accessibilityLabel={action.label} onPress={action.onPress} style={({ pressed }) => [styles.control, pressed ? { opacity: 0.6 } : null]}>
                  {action.icon}
                </Pressable>
              ) : (
                <Pressable key={action.key} accessibilityRole="button" accessibilityLabel={action.label} onPress={action.onPress} style={({ pressed }) => [styles.word, pressed ? { opacity: 0.6 } : null]}>
                  <Text size="md" weight="semibold" tone="accent">
                    {action.label}
                  </Text>
                </Pressable>
              ),
            )}
          </View>
        ) : onBack && !nav ? (
          <View style={styles.side} />
        ) : null}
      </View>

      {large ? (
        <View style={styles.large}>
          {eyebrow ? <Eyebrow dot>{eyebrow}</Eyebrow> : null}
          <Text size="2xl" weight="bold" accessibilityRole="header">
            {title}
          </Text>
        </View>
      ) : null}
      {subtitle ? <View style={styles.subtitle}>{typeof subtitle === 'string' ? <Text tone="secondary">{subtitle}</Text> : subtitle}</View> : null}
    </View>
  );
}

function Round({ label, onPress, children }: { label: string; onPress: () => void; children: ReactNode }) {
  const { palette } = useTheme();
  const press = usePressScale(0.9);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} onPressIn={press.onPressIn} onPressOut={press.onPressOut} style={styles.control}>
      <Animated.View style={[styles.disc, { backgroundColor: palette.surface }, press.style]}>{children}</Animated.View>
    </Pressable>
  );
}
