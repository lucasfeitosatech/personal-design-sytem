import { useRef } from 'react';
import { PanResponder, type GestureResponderHandlers } from 'react-native';
import { VELOCITY_WINDOW_MS, dragOffset, releaseVelocity, shouldClaimDrag, shouldCloseOnRelease, type DragSample, type DragZone } from './drag';

export type DraggableValue = {
  setValue: (value: number) => void;
};

export type UseSheetDragOptions = {
  translateY: DraggableValue;
  /**
   * Where the panel is when it is still, or `null` while an animation moves it. The native driver is
   * never asked: on Android that question only leaves with the next animation, and with nothing else
   * moving the answer does not come. A moving panel is taken when it arrives, a blink later.
   */
  restingAtRef: { current: number | null };
  panelHeightRef: { current: number };
  scrollOffsetYRef: { current: number };
  busy: boolean;
  interactive: boolean;
  onContentDragChange: (dragging: boolean) => void;
  onRequestClose: (vy: number) => void;
  onSpringBack: (vy: number) => void;
};

/**
 * Wires `PanResponder` for both drag surfaces of a sheet without a gesture library:
 * - the header responds to downward drags and resisted upward pulls without stealing taps from the
 *   close button;
 * - the content body claims downward drags only when its scroll sits at the top, leaving normal
 *   vertical scrolling, taps and horizontal gestures untouched.
 */
export function useSheetDrag({
  translateY,
  restingAtRef,
  panelHeightRef,
  scrollOffsetYRef,
  busy,
  interactive,
  onContentDragChange,
  onRequestClose,
  onSpringBack,
}: UseSheetDragOptions): { headerHandlers: GestureResponderHandlers; contentHandlers: GestureResponderHandlers } {
  const latest = useRef({ busy, interactive, onContentDragChange, onRequestClose, onSpringBack });
  latest.current = { busy, interactive, onContentDragChange, onRequestClose, onSpringBack };

  const dragStart = useRef(0);
  const samples = useRef<DragSample[]>([]);
  const lastOffset = useRef(0);
  const moved = useRef(false);
  const activeZone = useRef<DragZone | null>(null);

  const ready = () => !latest.current.busy && latest.current.interactive && restingAtRef.current !== null;

  const createResponder = (zone: DragZone) =>
    PanResponder.create({
      // Bubble-only on the header so child Pressables (the close button) win taps on start while
      // empty header areas still respond to drags from the first pixel.
      onStartShouldSetPanResponder: () =>
        zone === 'header' && ready(),
      onStartShouldSetPanResponderCapture: () => false,
      onMoveShouldSetPanResponder: (_event, gesture) =>
        zone === 'header' &&
        shouldClaimDrag({
          dx: gesture.dx,
          dy: gesture.dy,
          zone,
          scrollOffsetY: 0,
          busy: latest.current.busy,
          interactive: ready(),
        }),
      onMoveShouldSetPanResponderCapture: (_event, gesture) =>
        shouldClaimDrag({
          dx: gesture.dx,
          dy: gesture.dy,
          zone,
          scrollOffsetY: zone === 'content' ? scrollOffsetYRef.current : 0,
          busy: latest.current.busy,
          interactive: ready(),
        }),
      // Once the sheet owns a drag, do not hand it back to the ScrollView mid-gesture.
      onPanResponderTerminationRequest: () => zone === 'header' && !moved.current,
      onShouldBlockNativeResponder: () => true,
      onPanResponderGrant: () => {
        activeZone.current = zone;
        dragStart.current = restingAtRef.current ?? 0;
        lastOffset.current = dragStart.current;
        samples.current = [];
        moved.current = zone === 'content';
        if (zone === 'content') {
          latest.current.onContentDragChange(true);
        }
      },
      onPanResponderMove: (_event, gesture) => {
        if (latest.current.busy) return;
        if (!moved.current) {
          if (Math.abs(gesture.dy) < 1) return;
          moved.current = true;
        }
        const at = Date.now();
        samples.current = [...samples.current.filter((sample) => at - sample.at <= VELOCITY_WINDOW_MS), { at, dy: gesture.dy }];
        const next = dragOffset(dragStart.current + gesture.dy);
        lastOffset.current = next;
        restingAtRef.current = next;
        translateY.setValue(next);
      },
      onPanResponderRelease: () => {
        const vy = releaseVelocity(samples.current, Date.now());
        const wasContent = activeZone.current === 'content';
        const didMove = moved.current;
        activeZone.current = null;
        moved.current = false;
        if (wasContent) latest.current.onContentDragChange(false);

        if (!didMove) {
          if (dragStart.current !== 0) latest.current.onSpringBack(0);
          return;
        }
        if (
          shouldCloseOnRelease({
            offsetY: lastOffset.current,
            vy,
            panelHeight: panelHeightRef.current,
            busy: latest.current.busy,
          })
        ) {
          latest.current.onRequestClose(vy);
        } else {
          latest.current.onSpringBack(vy);
        }
      },
      onPanResponderTerminate: () => {
        const wasContent = activeZone.current === 'content';
        const didMove = moved.current;
        activeZone.current = null;
        moved.current = false;
        if (wasContent) latest.current.onContentDragChange(false);
        if (didMove || dragStart.current !== 0) {
          latest.current.onSpringBack(0);
        }
      },
    });

  const headerResponder = useRef(createResponder('header')).current;
  const contentResponder = useRef(createResponder('content')).current;

  return {
    headerHandlers: headerResponder.panHandlers,
    contentHandlers: contentResponder.panHandlers,
  };
}
