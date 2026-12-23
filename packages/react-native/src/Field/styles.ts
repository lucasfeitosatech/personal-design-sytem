import { space } from '@lucasfeitosatech/design-tokens';
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  field: {},
  label: { marginBottom: space[2] },
  // Kept inside Collapse so the 8 pt gap opens and closes smoothly with the error text.
  message: { paddingTop: space[2] },
  hint: { marginTop: space[2] },
});
