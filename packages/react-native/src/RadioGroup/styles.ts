import { radius, space } from '@lucasfeitosatech/design-tokens';
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  group: { gap: space[2] },
  disabled: { opacity: 0.55 },
  options: { gap: space[2] },
  inline: { flexDirection: 'row', flexWrap: 'wrap', gap: space[4] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: 44 },
  dot: { width: 24, height: 24, borderWidth: 1.5, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  inner: { width: 12, height: 12, borderRadius: radius.pill },
  labels: { flex: 1, gap: 2 },
});
