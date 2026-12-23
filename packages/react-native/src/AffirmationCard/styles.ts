import { radius, space } from '@lucasfeitosatech/design-tokens';
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  card: { borderRadius: radius.md, paddingVertical: 18, paddingHorizontal: 20, gap: space[3] },
  disclosure: { gap: space[2] },
  source: { borderLeftWidth: 2, paddingLeft: space[3], gap: 2 },
  hint: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 28 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: space[2] },
  // The action sits on the line of the hint, at the other end, so it costs no line of its own.
  actionsClosed: { position: 'absolute', right: 14, bottom: space[3] },
});
