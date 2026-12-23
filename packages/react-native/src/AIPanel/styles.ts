import { radius, space, tap } from '@lucasfeitosatech/design-tokens';
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  panel: { borderRadius: radius.md, padding: space[4], gap: space[2] },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space[2] },
  busy: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  grow: { flex: 1 },
  action: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: tap, paddingHorizontal: 10, marginHorizontal: -10, borderRadius: radius.sm },
  inactive: { opacity: 0.55 },
});
