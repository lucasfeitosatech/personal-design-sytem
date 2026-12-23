import type { InputMode } from '@lucasfeitosatech/design-core';
import { space } from '@lucasfeitosatech/design-tokens';
import { StyleSheet, type KeyboardTypeOptions } from 'react-native';
import {
  FIELD_LABEL_RAISED_LINE,
  FIELD_LABEL_RAISED_SIZE,
  FIELD_LABEL_REST_LINE,
  FIELD_LABEL_REST_SIZE,
  FIELD_PADDING_X,
  FIELD_RADIUS,
  FIELD_VALUE_LINE,
} from '../internal/fieldFrame';
import { fontFamily } from '../Text/styles';

/** `numeric` and `decimal` raise different keyboards on a phone; the web only distinguishes inputMode. */
export function keyboardFor(mode: InputMode): KeyboardTypeOptions {
  switch (mode) {
    case 'numeric':
      return 'number-pad';
    case 'decimal':
      return 'decimal-pad';
    case 'email':
      return 'email-address';
    case 'tel':
      return 'phone-pad';
    case 'url':
      return 'url';
    default:
      return 'default';
  }
}

export const styles = StyleSheet.create({
  container: {
    position: 'relative',
    borderRadius: FIELD_RADIUS,
    overflow: 'hidden',
  },
  frame: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingHorizontal: FIELD_PADDING_X,
  },
  main: {
    position: 'relative',
    flex: 1,
    minWidth: 0,
    alignSelf: 'stretch',
  },
  mainCentered: {
    justifyContent: 'center',
  },
  // Invisible spacer at the raised label's metrics so the value line stays fixed and scales with Dynamic Type.
  labelSlot: {
    fontSize: FIELD_LABEL_RAISED_SIZE,
    lineHeight: FIELD_LABEL_RAISED_LINE,
    fontFamily: fontFamily('regular', false),
    opacity: 0,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    minHeight: FIELD_VALUE_LINE,
  },
  prefix: {
    flexShrink: 0,
  },
  suffix: {
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    position: 'absolute',
    left: 0,
    right: 0,
    fontSize: FIELD_LABEL_REST_SIZE,
    lineHeight: FIELD_LABEL_REST_LINE,
    fontFamily: fontFamily('regular', false),
    transformOrigin: 'left top',
  },
  input: {
    flex: 1,
    minWidth: 0,
    padding: 0,
    fontSize: FIELD_LABEL_REST_SIZE,
    fontFamily: fontFamily('regular', false),
  },
  figures: {
    fontFamily: fontFamily('medium', true),
    fontVariant: ['tabular-nums'],
  },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: FIELD_RADIUS,
  },
  outline: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: FIELD_RADIUS,
    borderWidth: 1,
  },
  focusOutline: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: FIELD_RADIUS,
    borderWidth: 2,
  },
});
