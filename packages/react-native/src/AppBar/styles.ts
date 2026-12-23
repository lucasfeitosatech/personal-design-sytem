import { radius, space, tap } from '@lucasfeitosatech/design-tokens';
import { StyleSheet } from 'react-native';

/** The disc behind the back mark; the button around it keeps the touch target. */
const DISC = 38;

export const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space[1], paddingHorizontal: space[4] - (tap - DISC) / 2 },
  side: { minWidth: tap, flexDirection: 'row', alignItems: 'center' },
  control: { width: tap, height: tap, alignItems: 'center', justifyContent: 'center' },
  disc: { width: DISC, height: DISC, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  middle: { flex: 1, minWidth: 0 },
  title: { textAlign: 'center' },
  word: { minHeight: tap, justifyContent: 'center', paddingHorizontal: space[2] },
  large: { paddingHorizontal: space[4], paddingTop: space[1], paddingBottom: space[2], gap: space[1] },
  subtitle: { paddingHorizontal: space[4], paddingBottom: space[2] },
});
