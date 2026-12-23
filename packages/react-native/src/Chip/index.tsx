import { CHIP_TONE_GLYPH, CHIP_TONE_TOKEN, type ChipContract } from '@lucasfeitosatech/design-core';
import type { Palette } from '@lucasfeitosatech/design-tokens';
import type { ReactNode } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { Glyph, type GlyphName } from '../internal/Glyph';
import { usePressScale } from '../internal/usePressScale';
import { Text } from '../Text';
import { useTheme } from '../theme/ThemeProvider';
import { styles } from './styles';

export type ChipProps = ChipContract & {
  /** Makes the chip pressable. Without it the chip is a label and takes no focus. */
  onPress?: () => void;
};

/** The contract's glyphs, drawn. "○" waits, and what waits needs no mark beside the word that says so. */
const MARK: Record<string, GlyphName | undefined> = { '✓': 'check', '!': 'alert', '–': 'minus' };

/** A small label, optionally selectable, optionally removable. */
export function Chip({ label, tone = 'neutral', size = 'sm', icon, mono = false, selected, onRemove, removeLabel = 'Remover', disabled, onPress }: ChipProps) {
  const { palette } = useTheme();
  const press = usePressScale();
  const token = CHIP_TONE_TOKEN[tone];
  // A choice among chips: the ones not taken are outlined on the surface, the one taken is solid ink.
  const choice = onPress !== undefined;
  const background = choice ? (selected ? palette.text : palette.surface) : palette[token.background as keyof Palette];
  const foreground = choice ? (selected ? palette.bg : palette.textSecondary) : palette[token.foreground as keyof Palette];
  const mark = MARK[CHIP_TONE_GLYPH[tone] ?? ''];

  const body: ReactNode = (
    <View style={styles.inner}>
      {icon ?? (mark && !choice ? <Glyph name={mark} size={12} color={foreground} weight={3} /> : null)}
      <Text size={size === 'md' ? 'md' : 'xs'} weight={selected || !choice ? 'semibold' : 'medium'} mono={mono} maxFontSizeMultiplier={1.2} style={[size === 'md' ? null : styles.label, { color: foreground }]}>
        {label}
      </Text>
    </View>
  );

  return (
    <Animated.View style={[styles.wrap, press.style]}>
      {onPress ? (
        <Pressable
          onPressIn={press.onPressIn}
          onPressOut={press.onPressOut}
          onPress={onPress}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityState={{ selected, disabled }}
          hitSlop={size === 'md' ? 0 : 6}
          style={[
            styles.chip,
            styles.choice,
            size === 'md' ? styles.control : styles.small,
            { backgroundColor: background, borderColor: selected ? palette.text : palette.border },
            disabled ? styles.disabled : null,
          ]}
        >
          {body}
        </Pressable>
      ) : (
        <View style={[styles.chip, size === 'md' ? styles.control : null, { backgroundColor: background }]}>{body}</View>
      )}
      {onRemove ? (
        <Pressable
          onPress={onRemove}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={`${removeLabel} ${typeof label === 'string' ? label : ''}`.trim()}
          hitSlop={8}
          style={styles.remove}
        >
          <Glyph name="close" size={16} color={palette.textTertiary} />
        </Pressable>
      ) : null}
    </Animated.View>
  );
}
