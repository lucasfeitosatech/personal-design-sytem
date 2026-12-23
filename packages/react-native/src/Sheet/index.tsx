import { motion, radius, space, tap } from '@lucasfeitosatech/design-tokens';
import { useEffect, useRef, type ComponentRef, type ReactNode, type Ref } from 'react';
import { Animated, KeyboardAvoidingView, Modal as RNModal, Pressable, ScrollView, StyleSheet, View, type ScrollViewProps } from 'react-native';
import { Glyph } from '../internal/Glyph';
import { useReduceMotion } from '../internal/useReduceMotion';
import { useTheme } from '../theme/ThemeProvider';
import { useSheetDrag } from './useSheetDrag';

export type SheetProps = {
  open: boolean;
  /** Asked by the scrim, by the handle pulled down, by the close button and by Android's back. */
  onRequestClose: () => void;
  children: ReactNode;
  /** Actions, kept under the content and out of its scroll. */
  footer?: ReactNode;
  /**
   * Bottom inset of the device, from the app's `useSafeAreaInsets().bottom`. It is a prop and not a
   * hook call so this package does not force a safe-area dependency on every consumer.
   */
  safeBottom?: number;
  accessibilityLabel?: string;
  /** Draws a close button inside the panel. A reader is kept inside it, so it needs a way out there. */
  closeLabel?: string;
  /** `alertdialog` semantics for a destructive decision. */
  alert?: boolean;
  /** Whether the content scrolls when it is taller than the panel. Off for content that scrolls itself. */
  scroll?: boolean;
  /** For whatever the app uses to keep a focused field clear of the keypad: the scroll, its handlers… */
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>;
  scrollProps?: ScrollViewProps;
  /** …and whether the keypad is up. It covers the device's bottom inset, so none is reserved then. */
  keyboardOpen?: boolean;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/**
 * A panel from the bottom of the screen, over the scrim. The base of Select and Modal, and of any
 * panel an application composes.
 *
 * The panel slides with the platform animation; the scrim fades in on top of it, because the
 * slide alone reads as the screen going dark and back, not as something arriving. With a reduced
 * motion the panel appears without a slide and the scrim without the fade.
 *
 * It closes by its handle, pulled down, or by a tap on the scrim: the same escape, and neither needs
 * a gesture library.
 */
export function Sheet({ open, onRequestClose, children, footer, safeBottom = 0, accessibilityLabel, closeLabel, alert = false, scroll = true, scrollRef, scrollProps, keyboardOpen = false }: SheetProps) {
  const { palette } = useTheme();
  const reduced = useReduceMotion();
  const scrim = useRef(new Animated.Value(0)).current;
  const drag = useSheetDrag(open, onRequestClose);

  useEffect(() => {
    if (!open) {
      // Reset while hidden so the next open always fades from clear.
      scrim.setValue(0);
      return;
    }
    if (reduced) {
      scrim.setValue(1);
      return;
    }
    const fade = Animated.timing(scrim, { toValue: 1, duration: motion.base, useNativeDriver: true });
    fade.start();
    return () => fade.stop();
  }, [open, reduced, scrim]);

  return (
    <RNModal visible={open} transparent animationType={reduced ? 'none' : 'slide'} onRequestClose={onRequestClose} statusBarTranslucent>
      <AnimatedPressable
        style={[styles.scrim, { backgroundColor: palette.scrim, opacity: scrim }]}
        onPress={onRequestClose}
        accessibilityLabel={closeLabel ?? 'Fechar'}
      />
      {/* The modal is its own window, out of reach of the screen's keyboard handling: the panel
          rises above the keypad here, on both platforms. With edge-to-edge (Android 15+) the window
          is no longer resized for the keyboard; where it still is, the padding comes out zero. */}
      <KeyboardAvoidingView behavior="padding" style={styles.avoider} pointerEvents="box-none">
        <Animated.View
          accessibilityViewIsModal
          accessibilityRole={alert ? 'alert' : undefined}
          accessibilityLabel={accessibilityLabel}
          style={[styles.sheet, { backgroundColor: palette.surface, paddingBottom: space[5] + (keyboardOpen ? 0 : safeBottom) }, drag.style]}
        >
          <View style={styles.grip} {...drag.handlers}>
            <View style={[styles.handle, { backgroundColor: palette.border }]} />
          </View>
          {scroll ? (
            // Flex shrink caps a tall content without holding the panel to the height it once had.
            <ScrollView ref={scrollRef} keyboardShouldPersistTaps="handled" {...scrollProps} style={styles.scroll} contentContainerStyle={styles.content}>
              {children}
            </ScrollView>
          ) : (
            children
          )}
          {footer ? <View style={styles.footer}>{footer}</View> : null}
          {closeLabel ? (
            <Pressable accessibilityRole="button" accessibilityLabel={closeLabel} onPress={onRequestClose} style={styles.close}>
              {({ pressed }) => (
                <View style={[styles.closeDisc, { backgroundColor: pressed ? palette.border : palette.surfaceRaised }]}>
                  <Glyph name="close" size={16} color={palette.textSecondary} weight={2.4} />
                </View>
              )}
            </Pressable>
          ) : null}
        </Animated.View>
      </KeyboardAvoidingView>
    </RNModal>
  );
}

const styles = StyleSheet.create({
  scrim: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  avoider: { flex: 1, justifyContent: 'flex-end' },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: space[5], maxHeight: '88%' },
  /** The strip the finger takes: taller than the handle it holds, and as wide as the panel. */
  grip: { height: 44, marginHorizontal: -space[5], paddingTop: space[3], alignItems: 'center' },
  handle: { width: 40, height: 5, borderRadius: radius.pill },
  // Out to the panel's edges, so a pressed row or a focus outline is not cut by the scroll.
  scroll: { flexGrow: 0, flexShrink: 1, marginHorizontal: -space[5] },
  content: { paddingHorizontal: space[5], paddingBottom: space[1] },
  footer: { flexShrink: 0, paddingTop: space[5] },
  close: { position: 'absolute', top: 2, right: space[2], width: tap, height: tap, alignItems: 'center', justifyContent: 'center' },
  closeDisc: { width: 32, height: 32, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});
