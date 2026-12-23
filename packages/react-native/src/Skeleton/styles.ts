import { radius, space } from '@lucasfeitosatech/design-tokens';
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  line: { borderRadius: radius.sm },
  block: { borderRadius: radius.sm },
  card: { borderRadius: radius.lg },
  group: { gap: space[3] },
  groupCard: { borderRadius: radius.lg, padding: 20 },
});
