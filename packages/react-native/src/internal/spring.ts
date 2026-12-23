import { Animated } from 'react-native';

/**
 * The native translation of `--ds-ease-spring`. React Native has no CSS `linear(...)` timing, so a
 * movement that settles is a real spring. `travel` carries something across the screen (a thumb, a
 * pill, a panel); `touch` answers a finger.
 */
export const SPRINGS = {
  travel: { damping: 22, stiffness: 240, mass: 0.9 },
  touch: { damping: 18, stiffness: 320, mass: 0.6 },
} as const;

export function springTo(value: Animated.Value, toValue: number, kind: keyof typeof SPRINGS = 'travel'): Animated.CompositeAnimation {
  return Animated.spring(value, { toValue, ...SPRINGS[kind], useNativeDriver: true });
}
