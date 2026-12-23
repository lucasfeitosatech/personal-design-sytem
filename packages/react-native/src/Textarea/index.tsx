import { TEXTAREA_LINE_HEIGHT, type FieldContract, type TextareaContract } from '@lucasfeitosatech/design-core';
import { forwardRef, useImperativeHandle, useRef, useState, type ComponentRef } from 'react';
import { Animated, Pressable, Text, TextInput, View, type LayoutChangeEvent, type TextInputProps } from 'react-native';
import { Field } from '../Field';
import {
  FIELD_FOCUS_TINT_OPACITY,
  FIELD_LABEL_RAISED_LINE,
  FIELD_LABEL_RAISED_SCALE,
  TEXTAREA_LABEL_GAP,
  fieldFocusOutlineColor,
  fieldLabelColor,
  fieldOutlineColor,
  textareaRestTranslateY,
} from '../internal/fieldFrame';
import { focusFromFrame } from '../internal/focusFromFrame';
import { useFieldMotion } from '../internal/useFieldMotion';
import { useTheme } from '../theme/ThemeProvider';
import { styles } from './styles';

export type TextareaProps = Omit<TextInputProps, 'style' | 'value' | 'editable' | 'onChangeText' | 'multiline' | 'placeholder'> &
  Omit<FieldContract, 'children'> &
  TextareaContract & {
    /**
     * @deprecated The label floats inside the frame with no border notch, so there is no
     * background colour to declare. Kept accepted so existing callers keep compiling; it has no
     * effect.
     */
    surfaceBehind?: string;
  };

/**
 * Multi-line entry sharing the native TextField frame. The label rests on the first line and rises
 * to the same upper line inside the frame; the scrollable `TextInput` begins strictly below that
 * header slot, so scrolled text never passes behind the raised label.
 */
export const Textarea = forwardRef<ComponentRef<typeof TextInput>, TextareaProps>(function Textarea(
  {
    label,
    hideLabel = false,
    hint,
    error,
    required,
    disabled,
    rows = 4,
    maxRows,
    readOnly,
    surfaceBehind,
    value,
    onValueChange,
    placeholder,
    onFocus,
    onBlur,
    ...rest
  },
  ref,
) {
  const { palette, scheme } = useTheme();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  useImperativeHandle(ref, () => input.current as ComponentRef<typeof TextInput>, []);

  const [focused, setFocused] = useState(false);
  const [slotHeight, setSlotHeight] = useState(0);

  const lifted = focused || (value ?? '').length > 0;
  const { labelProgress, focusProgress } = useFieldMotion(lifted, focused);

  const hasError = Boolean(error);
  const fill = disabled ? palette.surfaceRaised : palette.surface;
  const restY = textareaRestTranslateY(slotHeight > 0 ? slotHeight : FIELD_LABEL_RAISED_LINE, TEXTAREA_LABEL_GAP);
  const translateY = labelProgress.interpolate({ inputRange: [0, 1], outputRange: [restY, 0] });
  const scale = labelProgress.interpolate({ inputRange: [0, 1], outputRange: [1, FIELD_LABEL_RAISED_SCALE] });
  const focusTintOpacity = focusProgress.interpolate({ inputRange: [0, 1], outputRange: [0, FIELD_FOCUS_TINT_OPACITY] });

  const handleFocus: NonNullable<TextInputProps['onFocus']> = (event) => {
    setFocused(true);
    onFocus?.(event);
  };
  const handleBlur: NonNullable<TextInputProps['onBlur']> = (event) => {
    setFocused(false);
    onBlur?.(event);
  };

  const onSlotLayout = (event: LayoutChangeEvent) => {
    setSlotHeight(event.nativeEvent.layout.height);
  };

  return (
    <Field label={label} hideLabel hint={hint} error={error} required={required} disabled={disabled}>
      {(control) => (
        <View style={[styles.container, { backgroundColor: fill }]}>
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
            accessible={false}
            onPress={() => {
              if (!disabled && !readOnly) focusFromFrame(input.current);
            }}
            style={[styles.frame, hideLabel ? styles.frameWithoutLabel : null]}
          >
            <View style={styles.content}>
              {hideLabel ? null : (
                <Text
                  accessible={false}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                  pointerEvents="none"
                  numberOfLines={1}
                  onLayout={onSlotLayout}
                  style={styles.labelSlot}
                >
                  {' '}
                </Text>
              )}
              <TextInput
                ref={input}
                multiline
                textAlignVertical="top"
                keyboardAppearance={scheme}
                placeholderTextColor={palette.textTertiary}
                accessibilityLabel={control.accessibilityLabel}
                accessibilityHint={control.accessibilityHint}
                {...rest}
                style={[
                  styles.input,
                  {
                    color: palette.text,
                    minHeight: rows * TEXTAREA_LINE_HEIGHT,
                    maxHeight: maxRows ? maxRows * TEXTAREA_LINE_HEIGHT : undefined,
                  },
                ]}
                placeholder={lifted || hideLabel ? placeholder : undefined}
                value={value}
                onChangeText={onValueChange}
                editable={control.editable && readOnly !== true}
                onFocus={handleFocus}
                onBlur={handleBlur}
              />
              {hideLabel ? null : (
                <Animated.Text
                  accessible={false}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                  pointerEvents="none"
                  numberOfLines={1}
                  style={[
                    styles.label,
                    {
                      color: fieldLabelColor(palette, focused, hasError),
                      transform: [{ translateY }, { scale }],
                    },
                  ]}
                >
                  {label}
                  {required ? ' *' : ''}
                </Animated.Text>
              )}
            </View>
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
      )}
    </Field>
  );
});
