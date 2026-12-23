import { TEXTAREA_LINE_HEIGHT, TEXTAREA_PADDING_Y } from '@lucasfeitosatech/design-core';
import { StyleSheet } from 'react-native';
import {
  FIELD_LABEL_RAISED_LINE,
  FIELD_LABEL_RAISED_SIZE,
  FIELD_LABEL_REST_LINE,
  FIELD_LABEL_REST_SIZE,
  FIELD_PADDING_X,
  FIELD_RADIUS,
  FIELD_TOP_PADDING,
  TEXTAREA_LABEL_GAP,
} from '../internal/fieldFrame';
import { fontFamily } from '../Text/styles';

export const styles = StyleSheet.create({
  container: {
    position: 'relative',
    borderRadius: FIELD_RADIUS,
    overflow: 'hidden',
  },
  frame: {
    paddingHorizontal: FIELD_PADDING_X,
    paddingTop: FIELD_TOP_PADDING.md,
    paddingBottom: TEXTAREA_PADDING_Y,
  },
  frameWithoutLabel: {
    paddingTop: TEXTAREA_PADDING_Y,
  },
  content: {
    position: 'relative',
  },
  // Invisible spacer above the scrollable TextInput so scrolled lines never pass behind the raised label.
  labelSlot: {
    fontSize: FIELD_LABEL_RAISED_SIZE,
    lineHeight: FIELD_LABEL_RAISED_LINE,
    fontFamily: fontFamily('regular', false),
    opacity: 0,
    marginBottom: TEXTAREA_LABEL_GAP,
  },
  label: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    fontSize: FIELD_LABEL_REST_SIZE,
    lineHeight: FIELD_LABEL_REST_LINE,
    fontFamily: fontFamily('regular', false),
    transformOrigin: 'left top',
  },
  input: {
    padding: 0,
    fontSize: FIELD_LABEL_REST_SIZE,
    lineHeight: TEXTAREA_LINE_HEIGHT,
    fontFamily: fontFamily('regular', false),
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
