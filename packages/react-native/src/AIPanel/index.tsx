import type { AIActionContract, AIPanelContract } from '@lucasfeitosatech/design-core';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import { Glyph } from '../internal/Glyph';
import { useReduceMotion } from '../internal/useReduceMotion';
import { Skeleton } from '../Skeleton';
import { Spinner } from '../Spinner';
import { Text } from '../Text';
import { useTheme } from '../theme/ThemeProvider';
import { styles } from './styles';

export type AIPanelProps = AIPanelContract;
export type AIActionProps = AIActionContract;

/**
 * The quiet control that asks for a generation: a spark and a word, in the accent, never filled.
 * It keeps the 44 pt target through padding rather than through a background, so it does not read as
 * a button competing with the section's own. Working, the spark breathes.
 */
export function AIAction({ label, onPress, loading = false, disabled = false }: AIActionProps) {
  const { palette } = useTheme();
  const inactive = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [styles.action, pressed && !inactive ? { backgroundColor: palette.accentSoft } : null, disabled && !loading ? styles.inactive : null]}
    >
      <Spark breathing={loading} color={palette.accent} />
      <Text size="md" weight="semibold" tone="accent" maxFontSizeMultiplier={1.2}>
        {label}
      </Text>
    </Pressable>
  );
}

function Spark({ breathing, color }: { breathing: boolean; color: string }) {
  const reduced = useReduceMotion();
  const breath = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!breathing || reduced) {
      breath.setValue(0);
      return;
    }
    const half = { duration: 550, easing: Easing.inOut(Easing.ease), useNativeDriver: true };
    const loop = Animated.loop(Animated.sequence([Animated.timing(breath, { toValue: 1, ...half }), Animated.timing(breath, { toValue: 0, ...half })]));
    loop.start();
    return () => loop.stop();
  }, [breathing, reduced, breath]);
  return (
    <Animated.View
      style={{
        opacity: breath.interpolate({ inputRange: [0, 1], outputRange: [1, 0.5] }),
        transform: [{ scale: breath.interpolate({ inputRange: [0, 1], outputRange: [1, 0.7] }) }],
      }}
    >
      <Glyph name="spark" size={18} color={color} weight={1.8} />
    </Animated.View>
  );
}

/**
 * Generated text, in the three shapes it can take. `unavailable` drops the tint and says so in
 * words: a provider that is not answering is a state of this panel and never an error on the screen
 * around it, which keeps writing possible while the model is down.
 */
export function AIPanel({ state = 'ready', title, meta, busyLabel = 'Gerando…', children }: AIPanelProps) {
  const { palette } = useTheme();
  const frame = { backgroundColor: palette.accentTint };

  if (state === 'loading') {
    return (
      <View style={[styles.panel, frame]}>
        <View style={styles.busy}>
          <Spinner label={busyLabel} size="sm" />
          {/* The spinner already announces it; hearing the same sentence twice is not more informative. */}
          <Text size="sm" tone="secondary" maxFontSizeMultiplier={1.2} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {busyLabel}
          </Text>
        </View>
        <Skeleton width="90%" height={8} />
        <Skeleton width="70%" height={8} />
      </View>
    );
  }

  if (state === 'unavailable') {
    return (
      <View accessibilityRole="alert" style={[styles.panel, { backgroundColor: palette.surfaceMuted }]}>
        <View style={styles.busy}>
          <Glyph name="alert" size={16} color={palette.textTertiary} />
          <Text size="sm" tone="secondary" maxFontSizeMultiplier={1.2} style={styles.grow}>
            {children}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.panel, frame]}>
      {title || meta ? (
        <View style={styles.header}>
          <Text size="sm" weight="medium" tone="secondary" maxFontSizeMultiplier={1.2}>
            {title}
          </Text>
          {meta ? (
            <Text size="xs" tone="tertiary" mono maxFontSizeMultiplier={1.2}>
              {meta}
            </Text>
          ) : null}
        </View>
      ) : null}
      {typeof children === 'string' ? (
        <Text size="base" tone="secondary" maxFontSizeMultiplier={1.2}>
          {children}
        </Text>
      ) : (
        children
      )}
    </View>
  );
}
