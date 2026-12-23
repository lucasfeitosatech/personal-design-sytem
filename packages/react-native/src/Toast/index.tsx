import { toastTimeout, type ToastContract } from '@lucasfeitosatech/design-core';
import { easing, motion, radius, space, tap } from '@lucasfeitosatech/design-tokens';
import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import { Glyph } from '../internal/Glyph';
import { springTo } from '../internal/spring';
import { useReduceMotion } from '../internal/useReduceMotion';
import { Text } from '../Text';
import { useTheme } from '../theme/ThemeProvider';

export type ToastProps = ToastContract;

/** How far below its place the toast starts. */
const ENTER_FROM = 24;

/**
 * A short confirmation above the tab bar.
 *
 * It springs up into place while it fades in, and leaves falling 8 pt: the toast is mounted when it
 * is shown, and the application keeps it mounted through `leaving` so the out plays before
 * `onExited` lets it unmount. There is no hover on a device, so the pause the web toast gets does
 * not exist here; the timings are the same otherwise. An error never dismisses itself.
 */
export function Toast({ message, tone = 'default', actionLabel, actionDisabled = false, onAction, onDismiss, dismissLabel = 'Fechar', leaving = false, onExited }: ToastProps) {
  const { palette } = useTheme();
  const reduced = useReduceMotion();
  const timeout = toastTimeout(tone, Boolean(actionLabel));
  const dismiss = useRef(onDismiss);
  dismiss.current = onDismiss;
  const exited = useRef(onExited);
  exited.current = onExited;
  // A stop() fires its callback with finished false, and a replaced run must not fire onExited:
  // the generation token invalidates the callback of any execution cancelled by a cleanup.
  const generation = useRef(0);
  // The out can end as a fade or land directly under reduced motion, and either way the app
  // unmounts on the signal: it is called once per toast, not once per effect run.
  const exitedOnce = useRef(false);
  const fireExited = () => {
    if (exitedOnce.current) return;
    exitedOnce.current = true;
    exited.current?.();
  };

  // The values start in the off state so a toast that mounts mid-screen never paints settled for
  // a frame before it moves.
  const opacity = useRef(new Animated.Value(0)).current;
  const offset = useRef(new Animated.Value(ENTER_FROM)).current;

  useEffect(() => {
    if (timeout === null) return;
    const timer = setTimeout(() => dismiss.current?.(), timeout);
    return () => clearTimeout(timer);
  }, [timeout]);

  useEffect(() => {
    if (reduced) {
      // No displacement, no fade: the final state paints directly.
      offset.setValue(0);
      opacity.setValue(1);
      return;
    }
    const curve = Easing.bezier(...easing.out);
    const enter = Animated.parallel([Animated.timing(opacity, { toValue: 1, duration: motion.fast, easing: curve, useNativeDriver: true }), springTo(offset, 0)]);
    enter.start();
    return () => enter.stop();
  }, [reduced, opacity, offset]);

  useEffect(() => {
    if (!leaving) return;
    const gen = generation.current;
    const onExit = (result: { finished: boolean }) => {
      if (result.finished && gen === generation.current) fireExited();
    };
    if (reduced) {
      // No fade: the toast vanishes and the app is told once.
      opacity.setValue(0);
      fireExited();
      return () => {
        generation.current += 1;
      };
    }
    const curve = Easing.bezier(...easing.out);
    const leave = Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: motion.fast, easing: curve, useNativeDriver: true }),
      Animated.timing(offset, { toValue: 8, duration: motion.fast, easing: curve, useNativeDriver: true }),
    ]);
    leave.start(onExit);
    return () => {
      generation.current += 1;
      leave.stop();
    };
  }, [leaving, reduced, opacity, offset]);

  const isError = tone === 'error';
  const ink = isError ? palette.onOverdue : palette.bg;
  const hasAction = Boolean(actionLabel) && (Boolean(onAction) || actionDisabled);
  const scale = offset.interpolate({ inputRange: [0, ENTER_FROM], outputRange: [1, 0.96], extrapolate: 'clamp' });
  return (
    <Animated.View
      accessibilityLiveRegion={isError ? 'assertive' : 'polite'}
      style={[styles.toast, { backgroundColor: isError ? palette.overdue : palette.text, opacity, transform: [{ translateY: offset }, { scale }] }]}
    >
      <Text size="md" weight="medium" style={[styles.message, { color: ink }]}>
        {message}
      </Text>
      {hasAction || onDismiss ? (
        <View style={styles.controls}>
          {hasAction ? (
            <Pressable
              onPress={actionDisabled ? undefined : onAction}
              accessibilityRole="button"
              accessibilityState={{ disabled: actionDisabled }}
              disabled={actionDisabled}
              hitSlop={6}
              style={({ pressed }) => [styles.action, { borderColor: ink, opacity: actionDisabled ? 0.55 : pressed ? 0.7 : 1 }]}
            >
              <Text size="md" weight="semibold" style={{ color: ink }}>
                {actionLabel}
              </Text>
            </Pressable>
          ) : null}
          {onDismiss ? (
            <Pressable onPress={onDismiss} accessibilityRole="button" accessibilityLabel={dismissLabel} style={styles.close}>
              <Glyph name="close" size={18} color={ink} />
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </Animated.View>
  );
}

/**
 * Anchors the toasts above the tab bar and the home indicator. Both measurements are the
 * application's to know, so they arrive as props rather than a safe-area dependency here.
 */
export function ToastRegion({ children, tabBar = 0, safeBottom = 0 }: { children: ReactNode; tabBar?: number; safeBottom?: number }) {
  return <View pointerEvents="box-none" style={[styles.region, { bottom: tabBar + safeBottom + space[2] }]}>{children}</View>;
}

const styles = StyleSheet.create({
  region: { position: 'absolute', left: space[4], right: space[4], gap: space[2] },
  toast: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', minHeight: 56, gap: space[2], paddingVertical: space[2], paddingLeft: 18, paddingRight: space[2], borderRadius: radius.md },
  // The message takes what the controls leave; when larger type leaves too little, they go under it.
  message: { flexGrow: 1, flexShrink: 1, flexBasis: 150 },
  controls: { flexDirection: 'row', alignItems: 'center', marginLeft: 'auto' },
  action: { minHeight: 36, justifyContent: 'center', paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1 },
  close: { width: tap, height: tap, alignItems: 'center', justifyContent: 'center' },
});
