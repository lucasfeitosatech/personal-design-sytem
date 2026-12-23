import type { ComponentRef } from 'react';
import { Keyboard, Platform, type TextInput } from 'react-native';

/**
 * Focus asked by a touch on the frame around an input: its label, its prefix, its padding.
 *
 * Android's back gesture closes the keypad and leaves the input focused, and React Native ignores a
 * focus on the input that already has it: the keypad would only come back by touching the text line
 * itself. There the focus is let go and taken again.
 */
export function focusFromFrame(input: ComponentRef<typeof TextInput> | null): void {
  if (!input) return;
  if (Platform.OS === 'android' && input.isFocused() && !Keyboard.isVisible()) input.blur();
  input.focus();
}
