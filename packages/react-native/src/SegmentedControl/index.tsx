import { SEGMENTED_HEIGHT, type SegmentedControlContract } from '@lucasfeitosatech/design-core';
import { radius } from '@lucasfeitosatech/design-tokens';
import { useEffect, useRef, useState } from 'react';
import { Animated, type LayoutChangeEvent, Pressable, StyleSheet, View } from 'react-native';
import { springTo } from '../internal/spring';
import { useReduceMotion } from '../internal/useReduceMotion';
import { Text } from '../Text';
import { useTheme } from '../theme/ThemeProvider';

export type SegmentedControlProps = SegmentedControlContract;

/** The track around the thumb, and the room on each side of a word inside its option. */
const INSET = 4;
const WORD = 14;

/**
 * One of a few, all in sight, with a thumb that travels to the option taken. Every option has the
 * same width, so the thumb moves with a transform alone. Without `stretch` that width is the widest
 * word's, measured; with it, the share of the line.
 */
export function SegmentedControl({ value, onValueChange, options, label, hideLabel = false, stretch = false, disabled = false }: SegmentedControlProps) {
  const { palette, scheme } = useTheme();
  const reduced = useReduceMotion();
  const index = options.findIndex((option) => option.value === value);
  const [track, setTrack] = useState(0);
  const [widest, setWidest] = useState(0);
  const share = track > 0 ? (track - INSET * 2) / options.length : 0;
  const x = useRef(new Animated.Value(0)).current;
  // The first placement is not a movement: the control opens with the thumb where it belongs.
  const placed = useRef(false);

  useEffect(() => {
    if (share === 0 || index < 0) return;
    if (!placed.current || reduced) {
      placed.current = true;
      x.setValue(index * share);
      return;
    }
    const travel = springTo(x, index * share);
    travel.start();
    return () => travel.stop();
  }, [index, share, reduced, x]);

  // The width is read before the state is asked for: React may run the updater after the event is gone.
  const measureWord = (event: LayoutChangeEvent) => {
    const width = Math.ceil(event.nativeEvent.layout.width) + WORD * 2;
    setWidest((seen) => Math.max(seen, width));
  };

  return (
    <View style={[styles.group, stretch ? null : styles.hug]}>
      {!hideLabel ? (
        <Text size="sm" tone="secondary" weight="medium" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {label}
        </Text>
      ) : null}
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
        onLayout={(event) => setTrack(event.nativeEvent.layout.width)}
        style={[styles.track, { backgroundColor: palette.surfaceRaised }, disabled ? styles.disabled : null]}
      >
        {/* Nothing taken yet is a state: the thumb only shows when there is an option under it. */}
        {index >= 0 && share > 0 ? (
          <Animated.View style={[styles.thumb, { width: share, backgroundColor: scheme === 'dark' ? palette.border : palette.surface, transform: [{ translateX: x }] }]} />
        ) : null}
        {options.map((option) => {
          const selected = option.value === value;
          const off = disabled || option.disabled === true;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{ selected, checked: selected, disabled: off }}
              disabled={off}
              onPress={() => (selected ? undefined : onValueChange(option.value))}
              style={[styles.option, stretch ? styles.share : { minWidth: widest }, option.disabled && !disabled ? styles.disabled : null]}
            >
              <View onLayout={stretch ? undefined : measureWord}>
                <Text size="md" weight={selected ? 'semibold' : 'medium'} tone={selected ? 'default' : 'secondary'} maxFontSizeMultiplier={1.2} style={styles.label}>
                  {option.label}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 6 },
  hug: { alignSelf: 'flex-start', maxWidth: '100%' },
  track: { flexDirection: 'row', minHeight: SEGMENTED_HEIGHT, padding: INSET, borderRadius: radius.md },
  thumb: { position: 'absolute', left: INSET, top: INSET, bottom: INSET, borderRadius: radius.sm },
  option: { alignItems: 'center', justifyContent: 'center', borderRadius: radius.sm, paddingHorizontal: 8 },
  share: { flex: 1 },
  label: { textAlign: 'center' },
  disabled: { opacity: 0.55 },
});
