import { radius, space, tap } from '@lucasfeitosatech/design-tokens';
import { StyleSheet } from 'react-native';

export const RING = 28;
/** How far the pressed highlight goes past the text, so the words never touch its edge. */
const BLEED = space[2];

export const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  // Roomy on purpose (operator, 04/11/2026): a list of bills is read, not crammed.
  body: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[3], paddingLeft: BLEED, paddingRight: space[1], marginLeft: -BLEED, borderRadius: radius.md },
  // With no control at the end the figure stands on the card's own margin.
  alone: { paddingRight: BLEED, marginRight: -BLEED },
  main: { flex: 1, minWidth: 0, gap: space[1] },
  // Too long to share the line, the figure takes the next one. It never breaks.
  top: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', columnGap: space[2] },
  name: { flexShrink: 1 },
  amount: { flexShrink: 0 },
  details: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 6, rowGap: space[1] },
  detail: { flexShrink: 1 },
  // The ring is the visual; the button around it keeps the touch target and hangs over the row's edge.
  action: { width: tap, height: tap, marginRight: -(tap - RING) / 2, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  ring: { borderRadius: radius.pill, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.55 },
});
