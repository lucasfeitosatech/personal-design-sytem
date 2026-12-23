import { radius } from '@lucasfeitosatech/design-tokens';
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  card: { borderRadius: radius.lg, padding: 20 },
  flush: { padding: 0, overflow: 'hidden' },
});
