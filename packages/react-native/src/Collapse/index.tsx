import { easing, motion } from '@lucasfeitosatech/design-tokens';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import { useReduceMotion } from '../internal/useReduceMotion';
import {
  collapseDuration,
  isCollapseInteractive,
  isCollapseMounted,
  nextCollapsePhase,
  type CollapsePhase,
} from './collapseMath';

export type CollapseProps = {
  open: boolean;
  /** Duration of a full open or close in ms. Defaults to 220 (`motion.base`). */
  duration?: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  /** Called once after a close finishes and the children unmount. */
  onClosed?: () => void;
};

/**
 * Vertical disclosure that measures its content and animates height (JS driver) and opacity in
 * place. While animating, the inner wrapper is laid out out-of-flow so it keeps its natural height
 * inside the clipped outer box; at rest while open the outer height returns to `auto`, so content
 * that grows later is never clipped.
 *
 * Keeps the last children rendered while `open` was true mounted until the exit finishes, then
 * unmounts and calls `onClosed` once. Interruptible in both directions from its current position.
 */
export function Collapse({ open, duration = motion.base, style, children, onClosed }: CollapseProps) {
  const reduced = useReduceMotion();
  const [phase, setPhase] = useState<CollapsePhase>(() => (open ? 'open' : 'closed'));
  const phaseRef = useRef<CollapsePhase>(phase);
  phaseRef.current = phase;

  const contentHeightRef = useRef<number | null>(null);
  const [targetHeight, setTargetHeight] = useState<number | null>(null);
  const targetHeightRef = useRef<number | null>(null);
  targetHeightRef.current = targetHeight;

  const animHeight = useRef(new Animated.Value(0)).current;
  const animOpacity = useRef(new Animated.Value(open ? 1 : 0)).current;
  const currentHeightRef = useRef(0);

  const lastChildrenRef = useRef<ReactNode>(open ? children : null);
  const onClosedRef = useRef(onClosed);
  onClosedRef.current = onClosed;
  // Armed when opened, cleared once fired so `onClosed` never runs on mount or twice per close.
  const closedNotifiedRef = useRef(!open);
  // Invalidates completion callbacks from animations stopped by interruption or unmount.
  const generationRef = useRef(0);

  const notifyClosed = () => {
    if (closedNotifiedRef.current) return;
    closedNotifiedRef.current = true;
    onClosedRef.current?.();
  };

  useEffect(() => {
    const id = animHeight.addListener(({ value }) => {
      currentHeightRef.current = value;
    });
    return () => animHeight.removeListener(id);
  }, [animHeight]);

  useLayoutEffect(() => {
    if (open) {
      lastChildrenRef.current = children;
    }
  }, [open, children]);

  useLayoutEffect(() => {
    if (open) {
      closedNotifiedRef.current = false;
    }

    const measured = contentHeightRef.current;
    const next = nextCollapsePhase(phase, open, reduced, measured);

    if (next !== phase) {
      if (next === 'measuring') {
        animHeight.setValue(0);
        currentHeightRef.current = 0;
        animOpacity.setValue(0);
      } else if (next === 'closing' && phase === 'open') {
        const startHeight = measured ?? 0;
        animHeight.setValue(startHeight);
        currentHeightRef.current = startHeight;
        animOpacity.setValue(1);
      } else if (next === 'open') {
        const endHeight = measured ?? 0;
        animHeight.setValue(endHeight);
        currentHeightRef.current = endHeight;
        animOpacity.setValue(1);
      } else if (next === 'closed') {
        animHeight.setValue(0);
        currentHeightRef.current = 0;
        animOpacity.setValue(0);
        contentHeightRef.current = null;
        lastChildrenRef.current = null;
        setTargetHeight(null);
        notifyClosed();
      }
      setPhase(next);
      return;
    }

    if (phase === 'opening') {
      const target = targetHeight ?? measured ?? 0;
      const ms = collapseDuration(currentHeightRef.current, target, target, duration);
      if (ms <= 0) {
        animHeight.setValue(target);
        currentHeightRef.current = target;
        animOpacity.setValue(1);
        setPhase('open');
        return;
      }
      const gen = generationRef.current;
      const curve = Easing.bezier(...easing.out);
      const run = Animated.parallel([
        Animated.timing(animHeight, { toValue: target, duration: ms, easing: curve, useNativeDriver: false }),
        Animated.timing(animOpacity, { toValue: 1, duration: ms, easing: curve, useNativeDriver: false }),
      ]);
      run.start(({ finished }) => {
        if (!finished || gen !== generationRef.current) return;
        setPhase('open');
      });
      return () => {
        generationRef.current += 1;
        run.stop();
      };
    }

    if (phase === 'closing') {
      const full = measured ?? currentHeightRef.current;
      const ms = collapseDuration(currentHeightRef.current, 0, full, duration);
      if (ms <= 0) {
        animHeight.setValue(0);
        currentHeightRef.current = 0;
        animOpacity.setValue(0);
        contentHeightRef.current = null;
        lastChildrenRef.current = null;
        setTargetHeight(null);
        setPhase('closed');
        notifyClosed();
        return;
      }
      const gen = generationRef.current;
      const curve = Easing.bezier(...easing.out);
      const run = Animated.parallel([
        Animated.timing(animHeight, { toValue: 0, duration: ms, easing: curve, useNativeDriver: false }),
        Animated.timing(animOpacity, { toValue: 0, duration: ms, easing: curve, useNativeDriver: false }),
      ]);
      run.start(({ finished }) => {
        if (!finished || gen !== generationRef.current) return;
        contentHeightRef.current = null;
        currentHeightRef.current = 0;
        lastChildrenRef.current = null;
        setTargetHeight(null);
        setPhase('closed');
        notifyClosed();
      });
      return () => {
        generationRef.current += 1;
        run.stop();
      };
    }

    return undefined;
  }, [open, phase, targetHeight, duration, reduced, animHeight, animOpacity]);

  const onContentLayout = (event: LayoutChangeEvent) => {
    const nextHeight = event.nativeEvent.layout.height;
    const prevTarget = targetHeightRef.current ?? contentHeightRef.current;
    contentHeightRef.current = nextHeight;
    const currentPhase = phaseRef.current;
    if (currentPhase === 'measuring') {
      setTargetHeight(nextHeight);
    } else if (currentPhase === 'opening') {
      if (prevTarget === null || Math.abs(nextHeight - prevTarget) >= 0.5) {
        setTargetHeight(nextHeight);
      }
    }
  };

  if (!isCollapseMounted(phase, open)) return null;

  const isAnimating = phase !== 'open';
  const interactive = isCollapseInteractive(phase, open);
  const renderedChildren = open ? children : lastChildrenRef.current;

  return (
    <Animated.View
      pointerEvents={interactive ? 'auto' : 'none'}
      accessibilityElementsHidden={!interactive}
      importantForAccessibility={interactive ? 'auto' : 'no-hide-descendants'}
      style={isAnimating ? [styles.clip, { height: animHeight, opacity: animOpacity }] : undefined}
    >
      <View collapsable={false} onLayout={onContentLayout} style={isAnimating ? styles.measuring : undefined}>
        <View style={style}>{renderedChildren}</View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
  // Out of flow while animating so the content lays out at its full intrinsic height even when the
  // outer clipped container is at height 0.
  measuring: { position: 'absolute', left: 0, right: 0, top: 0 },
});
