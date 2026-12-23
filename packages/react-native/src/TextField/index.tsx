import type { FieldContract, TextFieldContract } from '@lucasfeitosatech/design-core';
import { forwardRef, useImperativeHandle, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Animated, Pressable, Text, TextInput, View, type LayoutChangeEvent, type TextInputProps } from 'react-native';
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
import { focusFromFrame } from '../internal/focusFromFrame';
import { useFieldMotion } from '../internal/useFieldMotion';
import { useTheme } from '../theme/ThemeProvider';
import { keyboardFor, styles } from './styles';

export type TextFieldProps = Omit<TextInputProps, 'style' | 'value' | 'editable' | 'onChangeText' | 'placeholder'> &
  Omit<FieldContract, 'children'> &
  TextFieldContract & {
    prefix?: ReactNode;
    suffix?: ReactNode;
    /**
     * @deprecated The label floats inside the frame with no border notch, so there is no
     * background colour to declare. Kept accepted so existing callers keep compiling; it has no
     * effect.
     */
    surfaceBehind?: string;
  };

/**
 * Single-line text entry with an in-frame floating label.
 *
 * The label moves exclusively with `transform` (`translateY` + `scale`, anchored at the left) on
 * the native driver so it never shakes across frames. Focus draws a 2 pt stroke overlay and a light
 * accent wash via opacity over a constant 1 pt outline, so content never shifts on focus.
 */
export const TextField = forwardRef<ComponentRef<typeof TextInput>, TextFieldProps>(function TextField(
  {
    label,
    hideLabel = false,
    hint,
    error,
    required,
    disabled,
    size = 'md',
    secret = false,
    mode = 'text',
    mono = false,
    align = 'left',
    readOnly,
    prefix,
    suffix,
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
  const [frameHeight, setFrameHeight] = useState(0);
  const [labelHeight, setLabelHeight] = useState(0);

  // A prefix already occupies the value line, so the label starts raised.
  const lifted = focused || (value ?? '').length > 0 || prefix !== undefined;
  const { labelProgress, focusProgress } = useFieldMotion(lifted, focused);

  const hasError = Boolean(error);
  const fill = disabled ? palette.surfaceRaised : palette.surface;
  const topPad = FIELD_TOP_PADDING[size];
  const bottomPad = FIELD_BOTTOM_PADDING[size];
  const slotGap = FIELD_LABEL_GAP[size];

  const restY = fieldRestTranslateY(
    frameHeight > 0 ? frameHeight : FIELD_HEIGHT[size],
    labelHeight > 0 ? labelHeight : FIELD_LABEL_REST_LINE,
    topPad,
  );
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

  const onFrameLayout = (event: LayoutChangeEvent) => {
    setFrameHeight(event.nativeEvent.layout.height);
  };
  const onLabelLayout = (event: LayoutChangeEvent) => {
    setLabelHeight(event.nativeEvent.layout.height);
  };

  return (
    <Field label={label} hideLabel hint={hint} error={error} required={required} disabled={disabled}>
      {(control) => (
        <View style={[styles.container, { backgroundColor: fill }]} onLayout={onFrameLayout}>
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
            style={[styles.frame, { minHeight: FIELD_HEIGHT[size] }]}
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
                  numberOfLines={1}
                  style={styles.labelSlot}
                >
                  {' '}
                </Text>
              )}
              <View style={styles.valueRow}>
                {prefix != null ? <View style={styles.prefix}>{prefix}</View> : null}
                <TextInput
                  ref={input}
                  keyboardType={keyboardFor(mode)}
                  autoCapitalize={mode === 'email' || mode === 'url' ? 'none' : undefined}
                  autoCorrect={mode === 'text' ? undefined : false}
                  // The app may be dark on a light device: the keypad follows the app.
                  keyboardAppearance={scheme}
                  placeholderTextColor={palette.textTertiary}
                  accessibilityLabel={control.accessibilityLabel}
                  accessibilityHint={control.accessibilityHint}
                  {...rest}
                  style={[
                    styles.input,
                    { color: palette.text, textAlign: align },
                    mono ? styles.figures : null,
                  ]}
                  placeholder={lifted || hideLabel ? placeholder : undefined}
                  value={value}
                  onChangeText={onValueChange}
                  secureTextEntry={secret}
                  editable={control.editable && readOnly !== true}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                />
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
            {suffix != null ? <View style={styles.suffix}>{suffix}</View> : null}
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
