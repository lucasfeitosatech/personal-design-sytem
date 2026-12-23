import { radius, space, tap } from '@lucasfeitosatech/design-tokens';
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start' },
  chip: { borderRadius: radius.pill, paddingVertical: 3, paddingHorizontal: 9 },
  /** Beside a row's text the pill is small and the finger is not: the target reaches past it. */
  small: { minHeight: 32, justifyContent: 'center', paddingHorizontal: space[3] },
  /** A chip people aim at: the touch target, not the label's padding. */
  control: { minHeight: tap, justifyContent: 'center', paddingVertical: space[2], paddingHorizontal: space[4] },
  choice: { borderWidth: 1 },
  inner: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  label: { lineHeight: 16 },
  disabled: { opacity: 0.55 },
  remove: { width: 28, height: 28, marginLeft: -2, alignItems: 'center', justifyContent: 'center' },
});
