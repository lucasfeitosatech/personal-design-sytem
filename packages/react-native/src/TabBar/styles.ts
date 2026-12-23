import { radius, space } from '@lucasfeitosatech/design-tokens';
import { StyleSheet } from 'react-native';

export const PILL = { width: 64, height: 32 } as const;

export const styles = StyleSheet.create({
  bar: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth },
  slots: { flex: 1, flexDirection: 'row' },
  action: { justifyContent: 'center', paddingLeft: space[2], paddingRight: space[4] },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  tabTall: { gap: space[1] },
  icon: { ...PILL, alignItems: 'center', justifyContent: 'center' },
  pill: { position: 'absolute', left: 0, top: 0, ...PILL, borderRadius: radius.pill },
  label: { lineHeight: 16 },
});
