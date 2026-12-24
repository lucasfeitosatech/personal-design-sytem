import { space, tap } from '@lucasfeitosatech/design-tokens';
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  row: { minHeight: tap, flexDirection: 'row', alignItems: 'center', gap: space[3] },
  // React Native pins the iOS control to the top of its row, which left the label sitting lower.
  control: { alignSelf: 'center' },
  disabled: { opacity: 0.55 },
  labels: { flex: 1, gap: 2 },
});
