import { radius, space } from '@lucasfeitosatech/design-tokens';
import { StyleSheet } from 'react-native';

const BLEED = space[2];

export const styles = StyleSheet.create({
  down: { transform: [{ rotate: '90deg' }] },
  up: { transform: [{ rotate: '-90deg' }] },
  // Room inside the row (operator, 04/11/2026: lists read cramped). The highlight goes past the
  // text on each side, so the words never touch its edge.
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[4], paddingHorizontal: BLEED, marginHorizontal: -BLEED, borderRadius: radius.md },
  main: { flex: 1, minWidth: 0, gap: space[1] },
  icon: { width: 36, height: 36, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  separated: { borderTopWidth: StyleSheet.hairlineWidth },
  disabled: { opacity: 0.55 },
});
