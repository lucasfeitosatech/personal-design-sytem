import type { CheckboxContract } from '@lucasfeitosatech/design-core';
import { Pressable, View } from 'react-native';
import { CheckMark, PopMark, useTurnedOn } from '../internal/CheckMark';
import { Glyph } from '../internal/Glyph';
import { Text } from '../Text';
import { useTheme } from '../theme/ThemeProvider';
import { BOX, styles } from './styles';

export type CheckboxProps = CheckboxContract;

/**
 * React Native has no checkbox primitive, so it is drawn. `accessibilityRole="checkbox"` plus a
 * `checked` state of `"mixed"` is what makes a screen reader say "partially checked"; a boolean
 * cannot express it.
 */
export function Checkbox({ checked, onCheckedChange, label, description, disabled, error, strike = false }: CheckboxProps) {
  const { palette } = useTheme();
  const on = checked === true || checked === 'indeterminate';
  const borderColor = error ? palette.overdue : on ? palette.accent : palette.pending;
  // Only marks that happen after mount pop and draw: a form that loads checked paints settled.
  const turnCount = useTurnedOn(checked === true);

  return (
    <View style={styles.wrap}>
      <Pressable
        onPress={() => !disabled && onCheckedChange(checked !== true)}
        accessibilityRole="checkbox"
        accessibilityLabel={label}
        accessibilityHint={typeof description === 'string' ? description : undefined}
        accessibilityState={{ checked: checked === 'indeterminate' ? 'mixed' : checked, disabled }}
        style={[styles.row, disabled ? styles.disabled : null]}
      >
        {/* The key remounts the box on every new marking, which is what replays the pop. */}
        <PopMark
          key={turnCount}
          animate={turnCount > 0}
          size={BOX}
          style={[styles.box, { borderColor, backgroundColor: on ? palette.accent : palette.surface }]}
        >
          {checked === 'indeterminate' ? (
            <Glyph name="minus" size={16} color={palette.onAccent} weight={3} />
          ) : checked === true ? (
            <CheckMark animate={turnCount > 0} color={palette.onAccent} />
          ) : null}
        </PopMark>
        <View style={styles.labels}>
          <Text size="base" tone={strike && checked === true ? 'tertiary' : 'default'} style={strike && checked === true ? styles.struck : null}>
            {label}
          </Text>
          {description ? (
            <Text size="sm" tone="tertiary">
              {description}
            </Text>
          ) : null}
        </View>
      </Pressable>
      {error ? (
        <Text size="xs" tone="danger" accessibilityLiveRegion="polite" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}
