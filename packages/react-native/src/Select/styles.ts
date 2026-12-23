import { SELECT_ROW_HEIGHT } from '@lucasfeitosatech/design-core';
import { radius, space, tap } from '@lucasfeitosatech/design-tokens';
import { StyleSheet } from 'react-native';
import {
  FIELD_HEIGHT,
  FIELD_LABEL_RAISED_LINE,
  FIELD_LABEL_RAISED_SIZE,
  FIELD_LABEL_REST_LINE,
  FIELD_LABEL_REST_SIZE,
  FIELD_PADDING_X,
  FIELD_RADIUS,
  FIELD_VALUE_LINE,
} from '../internal/fieldFrame';
import { fontFamily } from '../Text/styles';

export const styles = StyleSheet.create({
  disabled: { opacity: 0.55 },
  container: {
    position: 'relative',
    borderRadius: FIELD_RADIUS,
    overflow: 'hidden',
  },
  frame: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    minHeight: FIELD_HEIGHT.md,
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
  labelSlot: {
    fontSize: FIELD_LABEL_RAISED_SIZE,
    lineHeight: FIELD_LABEL_RAISED_LINE,
    fontFamily: fontFamily('regular', false),
    opacity: 0,
  },
  valueRow: {
    minHeight: FIELD_VALUE_LINE,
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
  chevron: {
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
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
  // Padding sits inside Collapse so the 8 pt gap animates smoothly with the options panel.
  panelWrap: {
    paddingTop: space[2],
  },
  list: {
    borderRadius: FIELD_RADIUS,
    borderWidth: 1,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space[3],
    minHeight: SELECT_ROW_HEIGHT.native,
    paddingVertical: space[2],
    paddingHorizontal: FIELD_PADDING_X,
  },
  rowSeparated: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  grid: {
    gap: space[2],
  },
  gridRow: {
    flexDirection: 'row',
    gap: space[2],
  },
  gridCell: {
    flex: 1,
    minHeight: tap,
    paddingVertical: space[2],
    paddingHorizontal: space[2],
    borderRadius: radius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridCellLabel: {
    textAlign: 'center',
  },
  gridSpacer: {
    flex: 1,
  },
});
