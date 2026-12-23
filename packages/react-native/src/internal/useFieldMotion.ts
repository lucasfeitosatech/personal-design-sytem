import { easing } from '@lucasfeitosatech/design-tokens';
import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import { FIELD_FOCUS_DURATION, FIELD_LABEL_DURATION } from './fieldFrame';
import { useReduceMotion } from './useReduceMotion';

/**
 * Shared native-driver animation values for a field frame: `labelProgress` drives the label's
 * translateY/scale lift (180 ms), and `focusProgress` drives the 2 pt focus outline and light
 * accent wash overlays (150 ms). Both interrupt cleanly and snap under reduced motion.
 */
export function useFieldMotion(lifted: boolean, focused: boolean) {
  const reduced = useReduceMotion();
  const labelProgress = useRef(new Animated.Value(lifted ? 1 : 0)).current;
  const focusProgress = useRef(new Animated.Value(focused ? 1 : 0)).current;

  useEffect(() => {
    const target = lifted ? 1 : 0;
    if (reduced) {
      labelProgress.setValue(target);
      return;
    }
    const move = Animated.timing(labelProgress, {
      toValue: target,
      duration: FIELD_LABEL_DURATION,
      easing: Easing.bezier(...easing.out),
      useNativeDriver: true,
    });
    move.start();
    return () => move.stop();
  }, [lifted, reduced, labelProgress]);

  useEffect(() => {
    const target = focused ? 1 : 0;
    if (reduced) {
      focusProgress.setValue(target);
      return;
    }
    const fade = Animated.timing(focusProgress, {
      toValue: target,
      duration: FIELD_FOCUS_DURATION,
      easing: Easing.bezier(...easing.out),
      useNativeDriver: true,
    });
    fade.start();
    return () => fade.stop();
  }, [focused, reduced, focusProgress]);

  return { labelProgress, focusProgress };
}
