import { easing } from '@lucasfeitosatech/design-tokens';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Keyboard,
  Platform,
  StatusBar,
  useWindowDimensions,
  type KeyboardEvent,
  type LayoutChangeEvent,
} from 'react-native';
import {
  androidKeyboardLift,
  computeMaxSheetHeight,
  defaultTopInset,
  iosKeyboardLift,
  iosKeyboardOverlap,
  keyboardAnimationDuration,
  updateRootBaseline,
  type RootBaseline,
} from './keyboard';

export type UseSheetKeyboardOptions = {
  /** True while the modal is mounted. */
  active: boolean;
  /** True before the first visible frame so an already-focused field enters in a single move. */
  snap: boolean;
  reduced: boolean;
  safeTop?: number;
  /** The bottom margin the panel always keeps; the keyboard covers it while it is up. */
  safeBottom: number;
};

/**
 * Replaces `KeyboardAvoidingView` for the bottom sheet.
 *
 * On iOS it tracks `keyboardWillChangeFrame` using the system duration; on Android it animates
 * over 200 ms on `keyboardDidShow`/`Hide` and subtracts any window shrink already performed by
 * `adjustResize` so edge-to-edge Android 15+ and older Android devices neither jump nor double
 * count. Translation stays on the native driver while `maxSheetHeight` caps the middle scroll.
 */
export function useSheetKeyboard({ active, snap, reduced, safeTop, safeBottom }: UseSheetKeyboardOptions) {
  const window = useWindowDimensions();
  const windowHeightRef = useRef(window.height);
  windowHeightRef.current = window.height;

  const keyboardLift = useRef(new Animated.Value(0)).current;
  const [liftTarget, setLiftTarget] = useState(0);
  const [rootHeight, setRootHeight] = useState(window.height);

  const baselineRef = useRef<RootBaseline | null>(null);
  const currentRootHeightRef = useRef(window.height);
  const rawKeyboardHeightRef = useRef(0);
  const liftTargetRef = useRef(0);
  const safeBottomRef = useRef(safeBottom);
  safeBottomRef.current = safeBottom;
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;
  const snapRef = useRef(snap);
  snapRef.current = snap;
  const animRef = useRef<Animated.CompositeAnimation | null>(null);

  const applyLift = useCallback(
    (nextLift: number, duration: number) => {
      animRef.current?.stop();
      animRef.current = null;
      liftTargetRef.current = nextLift;
      setLiftTarget(nextLift);
      if (duration <= 0) {
        keyboardLift.setValue(nextLift);
        return;
      }
      const anim = Animated.timing(keyboardLift, {
        toValue: nextLift,
        duration,
        easing: Easing.bezier(...easing.out),
        useNativeDriver: true,
      });
      animRef.current = anim;
      anim.start();
    },
    [keyboardLift],
  );

  useEffect(() => {
    if (!active) {
      animRef.current?.stop();
      animRef.current = null;
      baselineRef.current = null;
      rawKeyboardHeightRef.current = 0;
      liftTargetRef.current = 0;
      keyboardLift.setValue(0);
      setLiftTarget(0);
      return;
    }

    // Seed immediately when the keyboard is already visible on open so the panel enters above it
    // in one movement rather than rising and then jumping again.
    const metrics = Keyboard.isVisible() ? Keyboard.metrics() : null;
    if (metrics && metrics.height > 0) {
      if (Platform.OS === 'ios') {
        const overlap = iosKeyboardOverlap(windowHeightRef.current, metrics.screenY);
        rawKeyboardHeightRef.current = overlap;
        applyLift(iosKeyboardLift(overlap, safeBottomRef.current), 0);
      } else {
        rawKeyboardHeightRef.current = metrics.height;
        const baselineHeight = baselineRef.current?.height ?? windowHeightRef.current;
        const currentHeight = currentRootHeightRef.current || windowHeightRef.current;
        const lift = androidKeyboardLift({ keyboardHeight: metrics.height, baselineHeight, currentHeight, safeBottom: safeBottomRef.current });
        applyLift(lift, 0);
      }
    }

    if (Platform.OS === 'ios') {
      const change = Keyboard.addListener('keyboardWillChangeFrame', (event: KeyboardEvent) => {
        const overlap = iosKeyboardOverlap(windowHeightRef.current, event.endCoordinates.screenY);
        rawKeyboardHeightRef.current = overlap;
        const duration = keyboardAnimationDuration({
          platform: 'ios',
          eventDuration: event.duration,
          reduced: reducedRef.current,
          snap: snapRef.current,
        });
        applyLift(iosKeyboardLift(overlap, safeBottomRef.current), duration);
      });
      const hidden = Keyboard.addListener('keyboardDidHide', () => {
        if (rawKeyboardHeightRef.current > 0) {
          rawKeyboardHeightRef.current = 0;
          applyLift(0, 0);
        }
      });
      return () => {
        change.remove();
        hidden.remove();
        animRef.current?.stop();
        animRef.current = null;
      };
    }

    const shown = Keyboard.addListener('keyboardDidShow', (event: KeyboardEvent) => {
      const raw = event.endCoordinates.height;
      rawKeyboardHeightRef.current = raw;
      const baselineHeight = baselineRef.current?.height ?? windowHeightRef.current;
      const currentHeight = currentRootHeightRef.current || windowHeightRef.current;
      const lift = androidKeyboardLift({ keyboardHeight: raw, baselineHeight, currentHeight, safeBottom: safeBottomRef.current });
      const duration = keyboardAnimationDuration({
        platform: 'android',
        eventDuration: 0,
        reduced: reducedRef.current,
        snap: snapRef.current,
      });
      applyLift(lift, duration);
    });
    const hidden = Keyboard.addListener('keyboardDidHide', () => {
      rawKeyboardHeightRef.current = 0;
      const duration = keyboardAnimationDuration({
        platform: 'android',
        eventDuration: 0,
        reduced: reducedRef.current,
        snap: snapRef.current,
      });
      applyLift(0, duration);
    });
    return () => {
      shown.remove();
      hidden.remove();
      animRef.current?.stop();
      animRef.current = null;
    };
  }, [active, applyLift, keyboardLift]);

  const onRootLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { width, height } = event.nativeEvent.layout;
      if (height <= 0) return;
      const nextBaseline = updateRootBaseline(baselineRef.current, { width, height });
      baselineRef.current = nextBaseline;
      currentRootHeightRef.current = height;
      setRootHeight(height);

      // If Android adjustResize shrank the dialog right after keyboardDidShow, remove the
      // now-redundant lift immediately so the panel never double-counts.
      if (Platform.OS !== 'ios' && rawKeyboardHeightRef.current > 0) {
        const lift = androidKeyboardLift({
          keyboardHeight: rawKeyboardHeightRef.current,
          baselineHeight: nextBaseline.height,
          currentHeight: height,
          safeBottom: safeBottomRef.current,
        });
        if (lift !== liftTargetRef.current) {
          applyLift(lift, 0);
        }
      }
    },
    [applyLift],
  );

  const availableRootHeight = rootHeight > 0 ? rootHeight : window.height;
  const topInset = safeTop ?? defaultTopInset(Platform.OS, StatusBar.currentHeight);
  const maxSheetHeight = computeMaxSheetHeight({ availableRootHeight, topInset, keyboardLift: liftTarget });

  return {
    keyboardLift,
    maxSheetHeight,
    onRootLayout,
    windowHeight: window.height,
  };
}
