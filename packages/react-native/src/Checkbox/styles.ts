import { space, tap } from '@lucasfeitosatech/design-tokens';
import { StyleSheet } from 'react-native';

export const BOX = 24;

export const styles = StyleSheet.create({
  wrap: { gap: space[1] },
  row: { flexDirection: 'row', alignItems: 'center', gap: space[3], minHeight: tap },
  disabled: { opacity: 0.55 },
  box: { borderWidth: 1.5, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  struck: { textDecorationLine: 'line-through' },
  labels: { flex: 1, gap: 2 },
  error: { marginLeft: BOX + space[3] },
});
