import { space } from '@lucasfeitosatech/design-tokens';
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  section: { gap: space[4] },
  // What does not fit beside the title goes under it; the row's gap gives back what `action` takes away.
  header: { minHeight: 32, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', columnGap: space[3], rowGap: space[3], flexWrap: 'wrap' },
  heading: { flexDirection: 'row', alignItems: 'baseline', columnGap: space[2], flexWrap: 'wrap', flexShrink: 1 },
  centred: { alignItems: 'center', columnGap: space[3] },
  // A control keeps its touch target without making the title's line taller than the title.
  action: { flexDirection: 'row', alignItems: 'center', gap: space[2], marginVertical: -space[2] },
  // Open block: a hairline on top and room under it, no card of its own.
  plain: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: space[5] },
});
