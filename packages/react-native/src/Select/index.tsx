import type { ChoiceOption, SelectContract } from '@lucasfeitosatech/design-core';
import { easing, motion } from '@lucasfeitosatech/design-tokens';
import { useContext, useEffect, useRef, useState, type ComponentRef } from 'react';
import { Animated, Easing, Keyboard, Pressable, View, type LayoutChangeEvent } from 'react-native';
import { BringIntoView } from '../BringIntoView';
import { Collapse } from '../Collapse';
import { Field } from '../Field';
import {
  FIELD_BOTTOM_PADDING,
  FIELD_FOCUS_TINT_OPACITY,
  FIELD_HEIGHT,
  FIELD_LABEL_GAP,
  FIELD_LABEL_RAISED_SCALE,
  FIELD_LABEL_REST_LINE,
  FIELD_TOP_PADDING,
  fieldFocusOutlineColor,
  fieldLabelColor,
  fieldOutlineColor,
  fieldRestTranslateY,
} from '../internal/fieldFrame';
import { Glyph } from '../internal/Glyph';
import { useFieldMotion } from '../internal/useFieldMotion';
import { useReduceMotion } from '../internal/useReduceMotion';
import { SegmentedControl } from '../SegmentedControl';
import { Text } from '../Text';
import { useTheme } from '../theme/ThemeProvider';
import { gridRows, resolveSelectPresentation, type SelectPresentation } from './selectPresentation';
import { styles } from './styles';

export type { SelectPresentation } from './selectPresentation';

export type SelectProps = SelectContract & {
  /**
   * @deprecated Select opens in place rather than in a bottom sheet. Kept accepted so existing
   * callers keep compiling; it has no effect.
   */
  safeBottom?: number;
  /** How to draw the control. `auto` uses segmented for 2–4 short options and list otherwise. */
  presentation?: SelectPresentation;
  /** Draws the expanding options as a grid with this many equal columns (for example, months). */
  columns?: number;
};

/**
 * In-place choice control that never opens a second window or sheet. Short 2–4 option sets render
 * directly as a stretched `SegmentedControl`; everything else shares the native `TextField` frame
 * and expands its options below the field with `Collapse`, pushing the rest of the page.
 */
export function Select({
  options,
  value,
  onValueChange,
  label,
  hideLabel = false,
  hint,
  error,
  required,
  disabled,
  placeholder = 'Selecione',
  open,
  onOpenChange,
  readOnly,
  presentation = 'auto',
  columns,
}: SelectProps) {
  const resolved = resolveSelectPresentation(options, presentation, columns);

  if (resolved === 'segmented') {
    return (
      <SegmentedSelect
        options={options}
        value={value}
        onValueChange={onValueChange}
        label={label}
        hideLabel={hideLabel}
        hint={hint}
        error={error}
        required={required}
        disabled={disabled}
        readOnly={readOnly}
      />
    );
  }

  return (
    <ListSelect
      options={options}
      value={value}
      onValueChange={onValueChange}
      label={label}
      hideLabel={hideLabel}
      hint={hint}
      error={error}
      required={required}
      disabled={disabled}
      placeholder={placeholder}
      open={open}
      onOpenChange={onOpenChange}
      readOnly={readOnly}
      columns={columns}
    />
  );
}

type SegmentedSelectProps = Pick<
  SelectProps,
  'options' | 'value' | 'onValueChange' | 'label' | 'hideLabel' | 'hint' | 'error' | 'required' | 'disabled' | 'readOnly'
>;

function SegmentedSelect({
  options,
  value,
  onValueChange,
  label,
  hideLabel = false,
  hint,
  error,
  required,
  disabled,
  readOnly,
}: SegmentedSelectProps) {
  // SegmentedControl takes a string value; use an unmatched sentinel when nothing is selected yet.
  const segmentedValue = value ?? (options.some((o) => o.value === '') ? '__ds_unselected__' : '');
  const locked = Boolean(disabled || readOnly);

  return (
    <Field label={label} hideLabel={hideLabel} hint={hint} error={error} required={required} disabled={disabled}>
      {(control) => (
        <SegmentedControl
          value={segmentedValue}
          onValueChange={(next) => {
            if (locked) return;
            onValueChange?.(next);
          }}
          options={options.map((option) => ({
            value: option.value,
            label: option.label,
            disabled: option.disabled,
          }))}
          label={control.accessibilityLabel}
          hideLabel
          stretch
          disabled={locked}
        />
      )}
    </Field>
  );
}

type ListSelectProps = Pick<
  SelectProps,
  | 'options'
  | 'value'
  | 'onValueChange'
  | 'label'
  | 'hideLabel'
  | 'hint'
  | 'error'
  | 'required'
  | 'disabled'
  | 'placeholder'
  | 'open'
  | 'onOpenChange'
  | 'readOnly'
  | 'columns'
>;

function ListSelect({
  options,
  value,
  onValueChange,
  label,
  hideLabel = false,
  hint,
  error,
  required,
  disabled,
  placeholder = 'Selecione',
  open,
  onOpenChange,
  readOnly,
  columns,
}: ListSelectProps) {
  const { palette } = useTheme();
  const reduced = useReduceMotion();
  const bring = useContext(BringIntoView);
  const whole = useRef<ComponentRef<typeof View>>(null);
  const frame = useRef<ComponentRef<typeof View>>(null);
  const [uncontrolled, setUncontrolled] = useState(false);
  const locked = Boolean(disabled || readOnly);
  const isOpen = locked ? false : (open ?? uncontrolled);

  const setOpen = (next: boolean) => {
    if (open === undefined) setUncontrolled(next);
    onOpenChange?.(next);
  };

  const selected = options.find((o) => o.value === value);
  const lifted = isOpen || selected !== undefined;
  const { labelProgress, focusProgress } = useFieldMotion(lifted, isOpen);

  const chevronProgress = useRef(new Animated.Value(isOpen ? 1 : 0)).current;
  useEffect(() => {
    const target = isOpen ? 1 : 0;
    if (reduced) {
      chevronProgress.setValue(target);
      return;
    }
    const turn = Animated.timing(chevronProgress, {
      toValue: target,
      duration: motion.base,
      easing: Easing.bezier(...easing.out),
      useNativeDriver: true,
    });
    turn.start();
    return () => turn.stop();
  }, [isOpen, reduced, chevronProgress]);

  const [frameHeight, setFrameHeight] = useState(0);
  const [labelHeight, setLabelHeight] = useState(0);

  const hasError = Boolean(error);
  const fill = disabled ? palette.surfaceRaised : palette.surface;
  const topPad = FIELD_TOP_PADDING.md;
  const bottomPad = FIELD_BOTTOM_PADDING.md;
  const slotGap = FIELD_LABEL_GAP.md;

  const restY = fieldRestTranslateY(
    frameHeight > 0 ? frameHeight : FIELD_HEIGHT.md,
    labelHeight > 0 ? labelHeight : FIELD_LABEL_REST_LINE,
    topPad,
  );
  const translateY = labelProgress.interpolate({ inputRange: [0, 1], outputRange: [restY, 0] });
  const scale = labelProgress.interpolate({ inputRange: [0, 1], outputRange: [1, FIELD_LABEL_RAISED_SCALE] });
  const focusTintOpacity = focusProgress.interpolate({ inputRange: [0, 1], outputRange: [0, FIELD_FOCUS_TINT_OPACITY] });
  const chevronRotate = chevronProgress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });

  const handleToggle = () => {
    if (locked) return;
    Keyboard.dismiss();
    setOpen(!isOpen);
  };

  const handleSelect = (option: ChoiceOption) => {
    if (option.disabled || locked) return;
    onValueChange?.(option.value);
    setOpen(false);
    // Chosen from far down a long list: the field with the answer comes back.
    if (frame.current) bring(frame.current);
  };

  const onFrameLayout = (event: LayoutChangeEvent) => {
    setFrameHeight(event.nativeEvent.layout.height);
  };
  const onLabelLayout = (event: LayoutChangeEvent) => {
    setLabelHeight(event.nativeEvent.layout.height);
  };

  const gridColumns = columns !== undefined && columns > 0 ? Math.floor(columns) : undefined;
  const showPlaceholder = selected === undefined && (lifted || hideLabel);

  return (
    <Field label={label} hideLabel hint={hint} error={error} required={required} disabled={disabled}>
      {(control) => (
        <View
          ref={whole}
          collapsable={false}
          onLayout={() => {
            // While the options open, the page follows them.
            if (isOpen && whole.current) bring(whole.current, { animated: false });
          }}
        >
          <View
            ref={frame}
            collapsable={false}
            style={[styles.container, { backgroundColor: fill }, disabled ? styles.disabled : null]}
            onLayout={onFrameLayout}
          >
            <Animated.View
              pointerEvents="none"
              style={[
                styles.overlay,
                {
                  backgroundColor: hasError ? 'transparent' : palette.accent,
                  opacity: focusTintOpacity,
                },
              ]}
            />
            <Pressable
              onPress={handleToggle}
              disabled={locked}
              accessibilityRole="button"
              accessibilityLabel={control.accessibilityLabel}
              accessibilityHint={control.accessibilityHint}
              accessibilityValue={selected ? { text: selected.label } : undefined}
              accessibilityState={{ disabled: locked, expanded: isOpen }}
              style={styles.frame}
            >
              <View
                style={[
                  styles.main,
                  hideLabel
                    ? styles.mainCentered
                    : { paddingTop: topPad, paddingBottom: bottomPad, gap: slotGap },
                ]}
              >
                {hideLabel ? null : (
                  <Text
                    accessible={false}
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                    pointerEvents="none"
                    lines={1}
                    style={styles.labelSlot}
                  >
                    {' '}
                  </Text>
                )}
                <View style={styles.valueRow}>
                  {selected !== undefined ? (
                    <Text size="base" tone="default" lines={1}>
                      {selected.label}
                    </Text>
                  ) : showPlaceholder ? (
                    <Text size="base" tone="tertiary" lines={1}>
                      {placeholder}
                    </Text>
                  ) : null}
                </View>
                {hideLabel ? null : (
                  <Animated.Text
                    accessible={false}
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                    pointerEvents="none"
                    numberOfLines={1}
                    onLayout={onLabelLayout}
                    style={[
                      styles.label,
                      {
                        top: topPad,
                        color: fieldLabelColor(palette, isOpen, hasError),
                        transform: [{ translateY }, { scale }],
                      },
                    ]}
                  >
                    {label}
                    {required ? ' *' : ''}
                  </Animated.Text>
                )}
              </View>
              <Animated.View style={[styles.chevron, { transform: [{ rotate: chevronRotate }] }]}>
                <Glyph name="chevronDown" size={18} color={isOpen ? palette.accent : palette.textTertiary} />
              </Animated.View>
            </Pressable>
            <View pointerEvents="none" style={[styles.outline, { borderColor: fieldOutlineColor(palette, hasError) }]} />
            <Animated.View
              pointerEvents="none"
              style={[
                styles.focusOutline,
                {
                  borderColor: fieldFocusOutlineColor(palette, hasError),
                  opacity: focusProgress,
                },
              ]}
            />
          </View>

          <Collapse open={isOpen} duration={motion.base}>
            <View style={styles.panelWrap}>
              {gridColumns !== undefined ? (
                <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.grid}>
                  {gridRows(options, gridColumns).map((row, rowIndex) => (
                    <View key={rowIndex} style={styles.gridRow}>
                      {row.map((option, colIndex) => {
                        if (option === null) {
                          return <View key={`spacer-${colIndex}`} style={styles.gridSpacer} />;
                        }
                        const isSelected = option.value === value;
                        return (
                          <Pressable
                            key={option.value}
                            onPress={() => handleSelect(option)}
                            disabled={option.disabled}
                            accessibilityRole="radio"
                            accessibilityLabel={option.label}
                            accessibilityState={{
                              selected: isSelected,
                              checked: isSelected,
                              disabled: Boolean(option.disabled),
                            }}
                            style={({ pressed }) => [
                              styles.gridCell,
                              isSelected
                                ? { backgroundColor: palette.accent, borderColor: palette.accent }
                                : {
                                    backgroundColor:
                                      pressed && !option.disabled ? palette.surfaceMuted : palette.surface,
                                    borderColor: palette.border,
                                  },
                              option.disabled ? styles.disabled : null,
                            ]}
                          >
                            <Text
                              size="md"
                              weight={isSelected ? 'semibold' : 'medium'}
                              style={[styles.gridCellLabel, { color: isSelected ? palette.onAccent : palette.text }]}
                            >
                              {option.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  ))}
                </View>
              ) : (
                <View
                  accessibilityRole="radiogroup"
                  accessibilityLabel={label}
                  style={[styles.list, { backgroundColor: palette.surface, borderColor: palette.border }]}
                >
                  {options.map((option, index) => {
                    const isSelected = option.value === value;
                    return (
                      <Pressable
                        key={option.value}
                        onPress={() => handleSelect(option)}
                        disabled={option.disabled}
                        accessibilityRole="radio"
                        accessibilityLabel={option.label}
                        accessibilityHint={typeof option.description === 'string' ? option.description : undefined}
                        accessibilityState={{
                          selected: isSelected,
                          checked: isSelected,
                          disabled: Boolean(option.disabled),
                        }}
                        style={({ pressed }) => [
                          styles.row,
                          index > 0 ? [styles.rowSeparated, { borderTopColor: palette.borderSoft }] : null,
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
                </View>
              )}
            </View>
          </Collapse>
        </View>
      )}
    </Field>
  );
}
