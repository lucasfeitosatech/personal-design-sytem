import { radius, space, tap } from '@lucasfeitosatech/design-tokens';
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  root: { flex: 1 },
  scrim: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  avoider: { flex: 1, justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  header: { flexShrink: 0, paddingHorizontal: space[5] },
  headerWithBody: { paddingBottom: space[5] },
  headerCompactBottom: { paddingBottom: 0 },
  headerCloseOnly: { paddingBottom: space[2] },
  headerHandleOnly: { paddingBottom: space[4] },
  handleRow: { alignItems: 'center', paddingTop: space[3], paddingBottom: space[3] },
  handleRowBare: { paddingBottom: 0, minHeight: 24 },
  handle: { width: 40, height: 5, borderRadius: radius.pill },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: space[3] },
  heading: { flex: 1, minWidth: 0, gap: space[1] },
  closeOnlyRow: { flexDirection: 'row', justifyContent: 'flex-end' },
  // 44pt target; -6 right aligns the 32pt disc to the 24pt content edge, and -7 top centres it on the title's first line.
  close: {
    flexShrink: 0,
    width: tap,
    height: tap,
    marginRight: -6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeAligned: { marginTop: -7 },
  closeDisc: { width: 32, height: 32, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  closeBusy: { opacity: 0.5 },
  body: { flexGrow: 0, flexShrink: 1, minHeight: 0 },
  scroll: { flexGrow: 0, flexShrink: 1 },
  content: { paddingHorizontal: space[5], gap: space[5], paddingBottom: space[1] },
  plainBody: { paddingHorizontal: space[5], gap: space[5] },
  footer: { flexShrink: 0, paddingHorizontal: space[5], paddingTop: space[5] },
  skirt: { position: 'absolute', left: 0, right: 0 },
});
