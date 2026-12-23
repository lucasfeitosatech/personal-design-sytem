import { INPUT_HEIGHT, SELECT_ROW_HEIGHT, type SelectContract } from '@lucasfeitosatech/design-core';
import { radius, space } from '@lucasfeitosatech/design-tokens';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Field } from '../Field';
import { Glyph } from '../internal/Glyph';
import { NotchedOutline } from '../internal/NotchedOutline';
import { Sheet } from '../Sheet';
import { Text } from '../Text';
import { NATIVE_LABEL_FLOAT_LINE, NATIVE_LABEL_FLOAT_SIZE, NOTCH_GAP } from '../TextField/styles';
import { useTheme } from '../theme/ThemeProvider';

export type SelectProps = SelectContract & {
  /** Bottom inset, passed through to the sheet. */
  safeBottom?: number;
};

const PAD = space[3] + 1;

/**
 * The field opens a bottom sheet, not a popover.
 *
 * A popover on a phone lands under the thumb that opened it or off the edge of the screen; a sheet
 * comes from where the thumb already is. A row tap selects and closes, so the control needs no
 * confirm button.
 *
 * Its label sits on the border like a text field's: there is always a word in the frame, the value or
 * the invitation to choose, so the label is always up.
 */
export function Select({ options, value, onValueChange, label, hideLabel, hint, error, required, disabled, placeholder = 'Selecione', open, onOpenChange, readOnly, safeBottom }: SelectProps) {
  const { palette } = useTheme();
  const [uncontrolled, setUncontrolled] = useState(false);
  const isOpen = open ?? uncontrolled;
  const setOpen = (next: boolean) => {
    if (open === undefined) setUncontrolled(next);
    onOpenChange?.(next);
  };
  const selected = options.find((o) => o.value === value);
  const [bounds, setBounds] = useState({ width: 0, height: 0 });
  const [labelWidth, setLabelWidth] = useState(0);
  const notch = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const most = Math.max(0, bounds.width - PAD - radius.sm);
    notch.setValue(hideLabel || labelWidth === 0 ? 0 : Math.min(labelWidth + 2 * NOTCH_GAP, most));
  }, [bounds.width, hideLabel, labelWidth, notch]);
  const borderColor = error ? palette.overdue : isOpen ? palette.accent : palette.borderStrong;
  const borderWidth = isOpen ? 2 : 1;

  return (
    <Field label={label} hideLabel hint={hint} error={error} required={required} disabled={disabled}>
      {(control) => (
        <>
          <View style={disabled ? styles.disabled : null} onLayout={(event) => setBounds({ width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height })}>
            <Pressable
              onPress={() => !disabled && !readOnly && setOpen(true)}
              accessibilityRole="button"
              accessibilityLabel={control.accessibilityLabel}
              accessibilityHint={control.accessibilityHint}
              accessibilityValue={selected ? { text: selected.label } : undefined}
              accessibilityState={{ disabled: disabled || readOnly, expanded: isOpen }}
              style={[styles.frame, { minHeight: INPUT_HEIGHT.md, backgroundColor: disabled ? palette.surfaceRaised : palette.surface }]}
            >
              <Text size="base" tone={selected ? 'default' : 'tertiary'} lines={1} style={styles.value}>
                {selected?.label ?? placeholder}
              </Text>
              <Glyph name="chevronDown" size={18} color={palette.textTertiary} />
            </Pressable>
            <NotchedOutline width={bounds.width} height={bounds.height} borderWidth={borderWidth} borderColor={borderColor} borderRadius={radius.sm} notchStart={PAD - NOTCH_GAP} notchWidth={notch} />
            {hideLabel ? null : (
              <View pointerEvents="none" style={[styles.label, { top: borderWidth / 2 - NATIVE_LABEL_FLOAT_LINE / 2 }]}>
                <Text
                  lines={1}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                  onLayout={(event) => setLabelWidth(event.nativeEvent.layout.width)}
                  style={[styles.labelText, { color: error ? palette.overdue : isOpen ? palette.accent : palette.textSecondary }]}
                >
                  {label}
                  {required ? ' *' : ''}
                </Text>
              </View>
            )}
          </View>

          <Sheet open={isOpen} onRequestClose={() => setOpen(false)} safeBottom={safeBottom} accessibilityLabel={label} scroll={false}>
            <Text size="xl" weight="bold" accessibilityRole="header">
              {label}
            </Text>
            <ScrollView style={styles.list}>
              {options.map((option) => {
                const isSelected = option.value === value;
                return (
                  <Pressable
                    key={option.value}
                    onPress={() => {
                      if (option.disabled) return;
                      onValueChange?.(option.value);
                      setOpen(false);
                    }}
                    accessibilityRole="menuitem"
                    accessibilityState={{ selected: isSelected, disabled: option.disabled }}
                    style={({ pressed }) => [
                      styles.row,
                      isSelected ? { backgroundColor: palette.accentTint } : null,
                      pressed && !option.disabled ? { backgroundColor: palette.surfaceMuted } : null,
                      option.disabled ? styles.disabled : null,
                    ]}
                  >
                    <View style={styles.rowText}>
                      <Text size="base" weight={isSelected ? 'semibold' : 'regular'}>
                        {option.label}
                      </Text>
                      {option.description ? (
                        <Text size="sm" tone="tertiary">
                          {option.description}
                        </Text>
                      ) : null}
                    </View>
                    {isSelected ? <Glyph name="check" size={20} color={palette.accent} weight={2.4} /> : null}
                  </Pressable>
                );
              })}
            </ScrollView>
          </Sheet>
        </>
      )}
    </Field>
  );
}

const styles = StyleSheet.create({
  frame: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[2], borderRadius: radius.sm, paddingHorizontal: PAD },
  disabled: { opacity: 0.55 },
  value: { flex: 1 },
  // A row wide, so the label measures its own words and not the frame.
  label: { position: 'absolute', left: PAD, right: PAD, flexDirection: 'row' },
  labelText: { fontSize: NATIVE_LABEL_FLOAT_SIZE, lineHeight: NATIVE_LABEL_FLOAT_LINE },
  list: { marginTop: space[3], marginHorizontal: -space[3] },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[3], minHeight: SELECT_ROW_HEIGHT.native, paddingVertical: space[2], paddingHorizontal: space[3], borderRadius: radius.md },
  rowText: { flex: 1, gap: 2 },
});
