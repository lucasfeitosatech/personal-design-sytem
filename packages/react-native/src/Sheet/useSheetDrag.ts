import { useEffect, useRef } from 'react';
import { Animated, PanResponder } from 'react-native';
import { springTo } from '../internal/spring';

/** How far down, or how fast, lets go of the panel. Short of both it springs back. */
const CLOSE_AT = 110;
const CLOSE_SPEED = 0.7;
/** Time enough for the owner to take the panel away; still there after it, the owner said no. */
const ANSWER_MS = 80;

/**
 * Pulls a panel down with a finger, with the core's `PanResponder` — no gesture library. The
 * handlers go on the strip that holds the handle, so a drag inside the content still scrolls it.
 * Past the threshold the owner is asked to close, and the platform's own slide finishes the move
 * from where the finger left it. An owner that keeps the panel (a save in flight) gets it back up.
 */
export function useSheetDrag(open: boolean, onClose: () => void) {
  const offset = useRef(new Animated.Value(0)).current;
  const latest = useRef({ open, onClose });
  latest.current = { open, onClose };

  useEffect(() => {
    if (open) offset.setValue(0);
  }, [open, offset]);

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_event, gesture) => gesture.dy > 4 && gesture.dy > Math.abs(gesture.dx),
      onPanResponderMove: (_event, gesture) => offset.setValue(Math.max(0, gesture.dy)),
      onPanResponderRelease: (_event, gesture) => {
        const back = () => springTo(offset, 0).start();
        if (gesture.dy <= CLOSE_AT && !(gesture.dy > 12 && gesture.vy > CLOSE_SPEED)) {
          back();
          return;
        }
        latest.current.onClose();
        setTimeout(() => {
          if (latest.current.open) back();
        }, ANSWER_MS);
      },
      onPanResponderTerminate: () => springTo(offset, 0).start(),
    }),
  ).current;

  return { handlers: responder.panHandlers, style: { transform: [{ translateY: offset }] } };
}
