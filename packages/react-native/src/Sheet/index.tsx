import { easing, space } from '@lucasfeitosatech/design-tokens';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
  type Ref,
  type RefObject,
} from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Modal as RNModal,
  Platform,
  Pressable,
  ScrollView,
  View,
  type LayoutChangeEvent,
  type ScrollEvent,
  type ScrollViewInstance,
  type ScrollViewProps,
  type ViewInstance,
} from 'react-native';
import { useReduceMotion } from '../internal/useReduceMotion';
import { useTheme } from '../theme/ThemeProvider';
import { ENTER_SPRING, exitDurationMs, springVelocity } from './drag';
import {
  INITIAL_SHEET_STATE,
  isModalMounted,
  isModalVisible,
  isSheetInteractive,
  transitionSheet,
  type SheetEvent,
  type SheetState,
} from './phase';
import { nextSheetId, sheetQueue } from './queue';
import { SheetHeader } from './SheetHeader';
import { styles } from './styles';
import { useSheetDrag } from './useSheetDrag';
import { useSheetKeyboard } from './useSheetKeyboard';

export type SheetFocusTarget = { focus: () => void };

export type SheetProps = {
  open: boolean;
  /** Asked by the scrim, by dragging down, by the close button, by Android's back and by the escape gesture. */
  onRequestClose: () => void;
  /** Fires once per opening after the exit ends and the native modal has dismissed. */
  onClosed?: () => void;
  /** Fires once per opening after the panel settles at rest. */
  onOpened?: () => void;
  /** Focused once the panel has arrived, avoiding the double movement of `autoFocus`. */
  initialFocusRef?: RefObject<SheetFocusTarget | null>;
  /** Header title, placed on the same line as the close button below the handle. */
  title?: string;
  /** Secondary line under `title`, inside the draggable header. */
  subtitle?: string;
  children: ReactNode;
  /** Actions, pinned under the content and out of its scroll. */
  footer?: ReactNode;
  /**
   * Bottom inset of the device, from the app's `useSafeAreaInsets().bottom`. It is a prop and not a
   * hook call so this package does not force a safe-area dependency on every consumer.
   */
  safeBottom?: number;
  /** Top inset of the device, from `useSafeAreaInsets().top`. Keeps tall sheets clear of the status bar. */
  safeTop?: number;
  accessibilityLabel?: string;
  /** Draws a close button in the header. A reader is kept inside the panel, so it needs a way out there. */
  closeLabel?: string;
  /** `alertdialog` semantics for a destructive decision. */
  alert?: boolean;
  /** While true, scrim, drag, back, escape and close button do not close the sheet. */
  busy?: boolean;
  /** Whether the content scrolls when it is taller than the panel. Off for content that scrolls itself. */
  scroll?: boolean;
  /** For whatever the app uses to keep a focused field clear of the keypad: the scroll and its handlers. */
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>;
  scrollProps?: ScrollViewProps;
  /**
   * @deprecated The sheet tracks the keyboard itself and drops `safeBottom` automatically while it
   * is up. Kept accepted so existing callers keep compiling; it has no effect.
   */
  keyboardOpen?: boolean;
};

type SheetSnapshot = {
  children: ReactNode;
  footer: ReactNode;
  title: string | undefined;
  subtitle: string | undefined;
  accessibilityLabel: string | undefined;
  closeLabel: string | undefined;
  alert: boolean;
  scroll: boolean;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Marks a subtree rendered inside an open Sheet so nested Sheets warn in `__DEV__`. */
const SheetNestingContext = createContext(false);

/**
 * A panel from the bottom of the screen, over the scrim. The base of Select and Modal, and of any
 * panel an application composes.
 *
 * One `Animated.Value` (`translateY`) moves the panel and drives scrim opacity in lockstep on the
 * native driver, with `animationType="none"` so the scrim stays still while the panel rises. The
 * last open content stays mounted through exit, and a module-level queue ensures two sheets never
 * fight over the native modal presenter.
 */
export function Sheet({
  open,
  onRequestClose,
  onClosed,
  onOpened,
  initialFocusRef,
  title,
  subtitle,
  children,
  footer,
  safeBottom = 0,
  safeTop,
  accessibilityLabel,
  closeLabel,
  alert = false,
  busy = false,
  scroll = true,
  scrollRef,
  scrollProps,
}: SheetProps) {
  const { palette } = useTheme();
  const reduced = useReduceMotion();
  const nested = useContext(SheetNestingContext);

  const idRef = useRef<number>(0);
  if (idRef.current === 0) idRef.current = nextSheetId();

  const [state, setState] = useState<SheetState>(INITIAL_SHEET_STATE);
  const stateRef = useRef<SheetState>(INITIAL_SHEET_STATE);
  const [sessionSeq, setSessionSeq] = useState(0);
  const [measuredHeight, setMeasuredHeight] = useState<number | null>(null);
  const [scrollable, setScrollable] = useState(true);
  const [draggingContent, setDraggingContent] = useState(false);
  const [dragReleaseSeq, setDragReleaseSeq] = useState(0);

  const openRef = useRef(open);
  openRef.current = open;
  const busyRef = useRef(busy);
  busyRef.current = busy;
  const reducedRef = useRef(reduced);
  reducedRef.current = reduced;
  const onRequestCloseRef = useRef(onRequestClose);
  onRequestCloseRef.current = onRequestClose;
  const onClosedRef = useRef(onClosed);
  onClosedRef.current = onClosed;
  const onOpenedRef = useRef(onOpened);
  onOpenedRef.current = onOpened;
  const initialFocusRefLatest = useRef(initialFocusRef);
  initialFocusRefLatest.current = initialFocusRef;
  const scrollPropsRef = useRef(scrollProps);
  scrollPropsRef.current = scrollProps;

  const modalMounted = isModalMounted(state.phase);
  const modalVisible = isModalVisible(state.phase);
  const interactive = isSheetInteractive(state.phase);

  const keyboard = useSheetKeyboard({
    active: modalMounted,
    snap: state.phase === 'measuring',
    reduced,
    safeTop,
    safeBottom,
  });

  // Strictly larger than any 90%-capped sheet so the measuring frame stays offscreen with zero
  // scrim opacity before `onLayout` reports the panel's true height.
  const offscreen = Math.max(keyboard.windowHeight, 1200) + 100;
  const offscreenRef = useRef(offscreen);
  offscreenRef.current = offscreen;

  const translateY = useRef(new Animated.Value(offscreen)).current;
  const panelHeightRef = useRef(0);
  const scrollOffsetYRef = useRef(0);
  const scrollMetricsRef = useRef({ viewport: 0, content: 0 });
  const needsStartAtHeightRef = useRef(true);
  const modalShownRef = useRef(false);
  const openedNotifiedRef = useRef(false);
  const exitVelocityRef = useRef(0);
  /** Where the panel is when it is still; `null` while it moves. The one record of its position in JS. */
  const restingAtRef = useRef<number | null>(null);
  const animGenRef = useRef(0);
  const springBackAnimRef = useRef<Animated.CompositeAnimation | null>(null);

  const panelRef = useRef<ViewInstance>(null);
  const headingRef = useRef<ViewInstance>(null);

  const liveSnapshot: SheetSnapshot = {
    children,
    footer,
    title,
    subtitle,
    accessibilityLabel,
    closeLabel,
    alert,
    scroll,
  };
  const snapshotRef = useRef<SheetSnapshot | null>(open ? liveSnapshot : null);
  useLayoutEffect(() => {
    if (open) snapshotRef.current = liveSnapshot;
  });
  const shown = open ? liveSnapshot : (snapshotRef.current ?? liveSnapshot);

  useEffect(() => {
    if (__DEV__ && open && nested) {
      console.warn(
        'Sheet: a Sheet opened inside another open Sheet will wait forever in the queue. ' +
          'Close the outer Sheet first or render the second Sheet as a sibling.',
      );
    }
  }, [open, nested]);

  const notifyOpened = useCallback(() => {
    const focusTarget = initialFocusRefLatest.current?.current;
    if (focusTarget) {
      focusTarget.focus();
    } else {
      const accessibleTarget = headingRef.current ?? panelRef.current;
      if (accessibleTarget && typeof AccessibilityInfo.sendAccessibilityEvent === 'function') {
        AccessibilityInfo.sendAccessibilityEvent(accessibleTarget, 'focus');
      }
    }
    onOpenedRef.current?.();
  }, []);

  const apply = useCallback(
    (event: SheetEvent) => {
      const prev = stateRef.current;
      const result = transitionSheet(prev, event);
      if (
        result.state === prev &&
        !result.emitOpened &&
        !result.emitClosed &&
        !result.releaseQueue
      ) {
        return result;
      }

      if (result.state.phase === 'measuring' && prev.phase !== 'measuring') {
        // Place offscreen before the modal mounts so there is no flash at rest on the first frame.
        animGenRef.current += 1;
        translateY.setValue(offscreenRef.current);
        panelHeightRef.current = 0;
        scrollOffsetYRef.current = 0;
        scrollMetricsRef.current = { viewport: 0, content: 0 };
        needsStartAtHeightRef.current = true;
        modalShownRef.current = false;
        openedNotifiedRef.current = false;
        exitVelocityRef.current = 0;
        setMeasuredHeight(null);
        setScrollable(true);
        setDraggingContent(false);
      }

      if (prev.phase === 'exiting' && result.state.phase === 'open') {
        // Reopened while leaving under reduced motion: land immediately at rest.
        animGenRef.current += 1;
        springBackAnimRef.current?.stop();
        translateY.setValue(0);
      }

      stateRef.current = result.state;
      setState(result.state);

      if (result.releaseQueue) {
        sheetQueue.release(idRef.current);
      }
      if (result.emitClosed) {
        if (!openRef.current) snapshotRef.current = null;
        modalShownRef.current = false;
        openedNotifiedRef.current = false;
        setSessionSeq((seq) => seq + 1);
        onClosedRef.current?.();
      }
      if (result.emitOpened && !openedNotifiedRef.current) {
        openedNotifiedRef.current = true;
        notifyOpened();
      }
      return result;
    },
    [notifyOpened, translateY],
  );

  // Queue ownership lives in one effect keyed on `(wantsSlot, sessionSeq)` so StrictMode remounts
  // re-acquire cleanly, cancellations while queued release immediately, and unmounts in any state
  // always free the queue.
  const wantsSlot = open || state.phase !== 'idle';
  useEffect(() => {
    if (!wantsSlot) return;
    const id = idRef.current;
    const granted = sheetQueue.acquire(id, () => {
      apply({ type: 'GRANTED' });
    });
    if (stateRef.current.phase === 'idle') {
      apply({ type: 'OPEN', granted, reduced: reducedRef.current });
    } else if (granted && stateRef.current.phase === 'queued') {
      apply({ type: 'GRANTED' });
    }
    return () => {
      sheetQueue.release(id);
    };
  }, [wantsSlot, sessionSeq, apply]);

  // On iOS, only wait for `RNModal.onDismiss` when `onShow` confirmed UIKit actually presented the
  // controller; otherwise (detached screen, blocked presenter, <1-frame cancel) release directly so
  // the queue cannot deadlock waiting for an event UIKit will never fire.
  const shouldWaitForNativeDismiss = useCallback(
    () => (Platform.OS === 'ios' ? modalShownRef.current : true),
    [],
  );

  useEffect(() => {
    const phase = stateRef.current.phase;
    if (open) {
      if (phase === 'exiting' || phase === 'dismissing') {
        apply({ type: 'OPEN', granted: true, reduced: reducedRef.current });
      }
    } else if (phase !== 'idle') {
      apply({
        type: 'CLOSE',
        reduced: reducedRef.current,
        waitForNativeDismiss: shouldWaitForNativeDismiss(),
      });
    }
  }, [open, apply, shouldWaitForNativeDismiss]);

  // Enter animation: starts after Render commits `inputRange: [0, measuredHeight]`.
  useEffect(() => {
    if (state.phase !== 'entering') return;
    const gen = ++animGenRef.current;

    if (reduced) {
      needsStartAtHeightRef.current = false;
      translateY.setValue(0);
      restingAtRef.current = 0;
      apply({ type: 'ENTERED' });
      return;
    }

    if (needsStartAtHeightRef.current) {
      needsStartAtHeightRef.current = false;
      translateY.setValue(Math.max(1, panelHeightRef.current));
    }

    restingAtRef.current = null;
    const anim = Animated.spring(translateY, {
      toValue: 0,
      ...ENTER_SPRING,
      useNativeDriver: true,
    });
    anim.start(({ finished }) => {
      if (finished && gen === animGenRef.current) {
        restingAtRef.current = 0;
        apply({ type: 'ENTERED' });
      }
    });
    return () => {
      animGenRef.current += 1;
      anim.stop();
    };
  }, [state.phase, reduced, translateY, apply]);

  // Exit animation: the driver starts it from wherever the panel is, so only its length needs the
  // position, and an entrance cut short simply takes the full time.
  useEffect(() => {
    if (state.phase !== 'exiting') return;
    const gen = ++animGenRef.current;
    const height = Math.max(1, panelHeightRef.current);

    if (reduced) {
      exitVelocityRef.current = 0;
      translateY.setValue(height);
      apply({ type: 'EXITED', waitForNativeDismiss: shouldWaitForNativeDismiss() });
      return;
    }

    const vy = exitVelocityRef.current;
    exitVelocityRef.current = 0;
    const duration = exitDurationMs({ currentOffset: restingAtRef.current ?? 0, panelHeight: height, vy });
    restingAtRef.current = null;
    if (duration <= 0) {
      translateY.setValue(height);
      apply({ type: 'EXITED', waitForNativeDismiss: shouldWaitForNativeDismiss() });
      return;
    }
    const anim = Animated.timing(translateY, {
      toValue: height,
      duration,
      easing: Easing.bezier(...easing.out),
      useNativeDriver: true,
    });
    anim.start(({ finished }) => {
      if (finished && gen === animGenRef.current) {
        apply({ type: 'EXITED', waitForNativeDismiss: shouldWaitForNativeDismiss() });
      }
    });
    return () => {
      animGenRef.current += 1;
      anim.stop();
    };
  }, [state.phase, reduced, translateY, apply, shouldWaitForNativeDismiss]);

  // Android RN Modal has no `onDismiss` callback; `<RNModal visible={false}>` hides the Dialog on
  // this commit, so finalizing post-commit fires `onClosed` strictly after it is hidden, no timer.
  useEffect(() => {
    if (state.phase !== 'dismissing' || Platform.OS === 'ios') return;
    apply({ type: 'DISMISSED' });
  }, [state.phase, apply]);

  const springBack = useCallback(
    (vy: number) => {
      const gen = ++animGenRef.current;
      springBackAnimRef.current?.stop();
      springBackAnimRef.current = null;
      if (reducedRef.current) {
        translateY.setValue(0);
        restingAtRef.current = 0;
        if (stateRef.current.phase === 'entering') apply({ type: 'ENTERED' });
        return;
      }
      const anim = Animated.spring(translateY, {
        toValue: 0,
        ...ENTER_SPRING,
        velocity: springVelocity(vy),
        useNativeDriver: true,
      });
      springBackAnimRef.current = anim;
      restingAtRef.current = null;
      anim.start(({ finished }) => {
        if (finished && gen === animGenRef.current) restingAtRef.current = 0;
        if (finished && gen === animGenRef.current && stateRef.current.phase === 'entering') {
          apply({ type: 'ENTERED' });
        }
      });
    },
    [translateY, apply],
  );

  useEffect(
    () => () => {
      animGenRef.current += 1;
      springBackAnimRef.current?.stop();
    },
    [],
  );

  // If a drag past the threshold asked `onRequestClose` and the owner kept `open` true, this
  // post-commit effect sees `open` still true on the very next commit and springs back (no timer).
  useEffect(() => {
    if (dragReleaseSeq === 0) return;
    if (openRef.current && isSheetInteractive(stateRef.current.phase)) {
      exitVelocityRef.current = 0;
      springBack(0);
    }
  }, [dragReleaseSeq, springBack]);

  const requestClose = useCallback(() => {
    if (busyRef.current || !isSheetInteractive(stateRef.current.phase)) return;
    onRequestCloseRef.current();
  }, []);

  const handleDragClose = useCallback((vy: number) => {
    if (busyRef.current || !isSheetInteractive(stateRef.current.phase)) return;
    exitVelocityRef.current = vy;
    onRequestCloseRef.current();
    setDragReleaseSeq((seq) => seq + 1);
  }, []);

  const handleAccessibilityEscape = useCallback(() => {
    if (busyRef.current) return false;
    requestClose();
    return true;
  }, [requestClose]);

  const handleModalShow = useCallback(() => {
    modalShownRef.current = true;
  }, []);

  const handleModalDismiss = useCallback(() => {
    if (Platform.OS === 'ios') {
      apply({ type: 'DISMISSED' });
    }
  }, [apply]);

  const handlePanelLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const nextHeight = Math.ceil(event.nativeEvent.layout.height);
      if (nextHeight <= 0) return;
      panelHeightRef.current = nextHeight;
      setMeasuredHeight((prev) => (prev === nextHeight ? prev : nextHeight));
      if (stateRef.current.phase === 'measuring') {
        if (reducedRef.current) {
          needsStartAtHeightRef.current = false;
          translateY.setValue(0);
        }
        apply({ type: 'MEASURED', reduced: reducedRef.current });
      }
    },
    [apply, translateY],
  );

  const updateScrollable = useCallback(() => {
    const { viewport, content } = scrollMetricsRef.current;
    if (viewport > 0 && content > 0) {
      setScrollable(content > viewport + 1);
    }
  }, []);

  const handleScroll = useCallback((event: ScrollEvent) => {
    scrollOffsetYRef.current = event.nativeEvent.contentOffset.y;
    scrollPropsRef.current?.onScroll?.(event);
  }, []);

  const handleScrollLayout = useCallback(
    (event: LayoutChangeEvent) => {
      scrollMetricsRef.current.viewport = event.nativeEvent.layout.height;
      updateScrollable();
      scrollPropsRef.current?.onLayout?.(event);
    },
    [updateScrollable],
  );

  const handleContentSizeChange = useCallback(
    (width: number, height: number) => {
      scrollMetricsRef.current.content = height;
      updateScrollable();
      scrollPropsRef.current?.onContentSizeChange?.(width, height);
    },
    [updateScrollable],
  );

  const assignScrollRef = useCallback(
    (node: ScrollViewInstance | null) => {
      if (typeof scrollRef === 'function') {
        scrollRef(node);
      } else if (scrollRef) {
        scrollRef.current = node;
      }
    },
    [scrollRef],
  );

  const drag = useSheetDrag({
    translateY,
    restingAtRef,
    panelHeightRef,
    scrollOffsetYRef,
    busy,
    interactive,
    onContentDragChange: setDraggingContent,
    onRequestClose: handleDragClose,
    onSpringBack: springBack,
  });

  const interpolationRange = Math.max(1, measuredHeight ?? offscreen);
  const scrimOpacity = useMemo(
    () =>
      translateY.interpolate({
        inputRange: [0, interpolationRange],
        outputRange: [1, 0],
        extrapolate: 'clamp',
      }),
    [translateY, interpolationRange],
  );
  const keyboardTranslateY = useMemo(
    () => Animated.multiply(keyboard.keyboardLift, -1),
    [keyboard.keyboardLift],
  );

  if (!modalMounted) return null;

  const hasBody =
    shown.children !== null && shown.children !== undefined && typeof shown.children !== 'boolean';
  const bottomPadding = space[5] + Math.max(0, safeBottom);
  const effectiveScrollEnabled = (scrollProps?.scrollEnabled ?? true) && scrollable && !draggingContent;

  return (
    <RNModal
      visible={modalVisible}
      transparent
      animationType="none"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={requestClose}
      onShow={handleModalShow}
      onDismiss={handleModalDismiss}
    >
      <View
        style={styles.root}
        onLayout={keyboard.onRootLayout}
        onAccessibilityEscape={handleAccessibilityEscape}
        pointerEvents={interactive ? 'box-none' : 'none'}
      >
        <AnimatedPressable
          style={[styles.scrim, { backgroundColor: palette.scrim, opacity: scrimOpacity }]}
          onPress={requestClose}
          disabled={busy || !interactive}
          // With a close button in the header the reader already has its way out: one, not two.
          accessible={!shown.closeLabel}
          accessibilityElementsHidden={Boolean(shown.closeLabel)}
          importantForAccessibility={shown.closeLabel ? 'no-hide-descendants' : 'auto'}
          accessibilityRole="button"
          accessibilityLabel="Fechar"
          accessibilityState={{ disabled: busy }}
        />

        <Animated.View
          style={[styles.avoider, { transform: [{ translateY: keyboardTranslateY }] }]}
          pointerEvents="box-none"
        >
          <Animated.View
            ref={panelRef}
            onLayout={handlePanelLayout}
            accessibilityViewIsModal
            importantForAccessibility="yes"
            accessibilityRole={shown.alert ? 'alert' : undefined}
            accessibilityLabel={shown.accessibilityLabel ?? shown.title}
            onAccessibilityEscape={handleAccessibilityEscape}
            style={[
              styles.sheet,
              {
                backgroundColor: palette.surface,
                paddingBottom: bottomPadding,
                maxHeight: keyboard.maxSheetHeight > 0 ? keyboard.maxSheetHeight : undefined,
                transform: [{ translateY }],
              },
            ]}
          >
            <SheetNestingContext.Provider value={true}>
              <SheetHeader
                title={shown.title}
                subtitle={shown.subtitle}
                closeLabel={shown.closeLabel}
                busy={busy}
                hasBody={hasBody}
                headingRef={headingRef}
                panHandlers={drag.headerHandlers}
                onRequestClose={requestClose}
              />

              {hasBody ? (
                <View style={styles.body} {...drag.contentHandlers}>
                  {shown.scroll ? (
                    <ScrollView
                      ref={assignScrollRef}
                      keyboardShouldPersistTaps="handled"
                      bounces={false}
                      overScrollMode="never"
                      {...scrollProps}
                      scrollEnabled={effectiveScrollEnabled}
                      scrollEventThrottle={scrollProps?.scrollEventThrottle ?? 16}
                      onScroll={handleScroll}
                      onLayout={handleScrollLayout}
                      onContentSizeChange={handleContentSizeChange}
                      style={[styles.scroll, scrollProps?.style]}
                      contentContainerStyle={[styles.content, scrollProps?.contentContainerStyle]}
                    >
                      {shown.children}
                    </ScrollView>
                  ) : (
                    <View style={styles.plainBody}>{shown.children}</View>
                  )}
                </View>
              ) : null}

              {shown.footer ? <View style={styles.footer}>{shown.footer}</View> : null}

              {/* The panel goes on below the screen: when it rises ahead of the keyboard, or is pulled up, there is panel under it and not the page. */}
              <View
                pointerEvents="none"
                style={[styles.skirt, { backgroundColor: palette.surface, height: keyboard.windowHeight, bottom: -keyboard.windowHeight }]}
              />
            </SheetNestingContext.Provider>
          </Animated.View>
        </Animated.View>
      </View>
    </RNModal>
  );
}
