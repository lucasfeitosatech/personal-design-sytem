import { radius, space, tap } from '@lucasfeitosatech/design-tokens';
import { StyleSheet } from 'react-native';

/** What a step takes of the strip's own width. */
const STEP = 32;

export const styles = StyleSheet.create({
  strip: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
  daysScroll: { flexGrow: 1, flexShrink: 1 },
  // The cells keep the touch target: seven cells of 44 pt scroll when the week does not fit,
  // instead of shrinking to a target a finger cannot hit.
  days: { gap: 2 },
  day: { width: tap, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 4, height: 4, borderRadius: radius.pill },
  // A full target, whose extra room goes into the page's margin instead of taking it from the days.
  step: { width: tap, height: tap, alignItems: 'center', justifyContent: 'center' },
  first: { marginLeft: STEP - tap },
  last: { marginRight: STEP - tap },
  disabled: { opacity: 0.4 },
});
