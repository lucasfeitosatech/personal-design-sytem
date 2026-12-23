/**
 * Pure lifecycle machine for a bottom sheet.
 *
 * Separating the modal's native dismissal (`dismissing`) from the panel's slide-out (`exiting`)
 * lets iOS wait for UIKit's `onDismiss` before releasing the queue or firing `onClosed`, and stops
 * a reopen during dismissal from calling `presentViewController` while the previous dismissal is
 * still in flight.
 */

export type SheetPhase =
  | 'idle'
  | 'queued'
  | 'measuring'
  | 'entering'
  | 'open'
  | 'exiting'
  | 'dismissing';

export type SheetState = {
  phase: SheetPhase;
  /** True from the moment the sheet takes the active slot until `onClosed` has fired. */
  opened: boolean;
  /** A reopen arrived while waiting for native dismissal; re-enter once `DISMISSED` lands. */
  reopenPending: boolean;
};

export type SheetEvent =
  | { type: 'OPEN'; granted: boolean; reduced: boolean }
  | { type: 'GRANTED' }
  | { type: 'MEASURED'; reduced: boolean }
  | { type: 'ENTERED' }
  | { type: 'CLOSE'; reduced: boolean; waitForNativeDismiss: boolean }
  | { type: 'EXITED'; waitForNativeDismiss: boolean }
  | { type: 'DISMISSED' };

export type SheetTransition = {
  state: SheetState;
  emitOpened: boolean;
  emitClosed: boolean;
  releaseQueue: boolean;
  reopen: boolean;
};

export const INITIAL_SHEET_STATE: SheetState = {
  phase: 'idle',
  opened: false,
  reopenPending: false,
};

function stay(state: SheetState): SheetTransition {
  return { state, emitOpened: false, emitClosed: false, releaseQueue: false, reopen: false };
}

function finishClosed(state: SheetState, reopen: boolean): SheetTransition {
  return {
    state: INITIAL_SHEET_STATE,
    emitOpened: false,
    emitClosed: state.opened,
    releaseQueue: true,
    reopen,
  };
}

export function transitionSheet(state: SheetState, event: SheetEvent): SheetTransition {
  switch (event.type) {
    case 'OPEN': {
      if (state.phase === 'idle') {
        const next: SheetState = event.granted
          ? { phase: 'measuring', opened: true, reopenPending: false }
          : { phase: 'queued', opened: false, reopenPending: false };
        return { state: next, emitOpened: false, emitClosed: false, releaseQueue: false, reopen: false };
      }
      if (state.phase === 'exiting') {
        const next: SheetState = {
          phase: event.reduced ? 'open' : 'entering',
          opened: state.opened,
          reopenPending: false,
        };
        return { state: next, emitOpened: false, emitClosed: false, releaseQueue: false, reopen: false };
      }
      if (state.phase === 'dismissing') {
        if (state.reopenPending) return stay(state);
        return {
          state: { ...state, reopenPending: true },
          emitOpened: false,
          emitClosed: false,
          releaseQueue: false,
          reopen: false,
        };
      }
      return stay(state);
    }

    case 'GRANTED': {
      if (state.phase !== 'queued') return stay(state);
      return {
        state: { phase: 'measuring', opened: true, reopenPending: false },
        emitOpened: false,
        emitClosed: false,
        releaseQueue: false,
        reopen: false,
      };
    }

    case 'MEASURED': {
      if (state.phase !== 'measuring') return stay(state);
      if (event.reduced) {
        return {
          state: { phase: 'open', opened: true, reopenPending: false },
          emitOpened: true,
          emitClosed: false,
          releaseQueue: false,
          reopen: false,
        };
      }
      return {
        state: { phase: 'entering', opened: true, reopenPending: false },
        emitOpened: false,
        emitClosed: false,
        releaseQueue: false,
        reopen: false,
      };
    }

    case 'ENTERED': {
      if (state.phase !== 'entering') return stay(state);
      return {
        state: { phase: 'open', opened: true, reopenPending: false },
        emitOpened: true,
        emitClosed: false,
        releaseQueue: false,
        reopen: false,
      };
    }

    case 'CLOSE': {
      if (state.phase === 'idle' || state.phase === 'exiting') return stay(state);
      if (state.phase === 'queued') {
        return {
          state: INITIAL_SHEET_STATE,
          emitOpened: false,
          emitClosed: false,
          releaseQueue: true,
          reopen: false,
        };
      }
      if (state.phase === 'dismissing') {
        if (!state.reopenPending) return stay(state);
        return {
          state: { ...state, reopenPending: false },
          emitOpened: false,
          emitClosed: false,
          releaseQueue: false,
          reopen: false,
        };
      }
      // Cancelled before the first visible frame, or reduced motion: skip the slide-out.
      if (state.phase === 'measuring' || event.reduced) {
        if (event.waitForNativeDismiss) {
          return {
            state: { phase: 'dismissing', opened: state.opened, reopenPending: false },
            emitOpened: false,
            emitClosed: false,
            releaseQueue: false,
            reopen: false,
          };
        }
        return finishClosed(state, false);
      }
      return {
        state: { phase: 'exiting', opened: state.opened, reopenPending: false },
        emitOpened: false,
        emitClosed: false,
        releaseQueue: false,
        reopen: false,
      };
    }

    case 'EXITED': {
      if (state.phase !== 'exiting') return stay(state);
      if (event.waitForNativeDismiss) {
        return {
          state: { phase: 'dismissing', opened: state.opened, reopenPending: false },
          emitOpened: false,
          emitClosed: false,
          releaseQueue: false,
          reopen: false,
        };
      }
      return finishClosed(state, false);
    }

    case 'DISMISSED': {
      if (state.phase !== 'dismissing') return stay(state);
      return finishClosed(state, state.reopenPending);
    }
  }
}

/** Whether `<RNModal>` must stay mounted (kept mounted through `dismissing` so iOS `onDismiss` can fire). */
export function isModalMounted(phase: SheetPhase): boolean {
  return phase !== 'idle' && phase !== 'queued';
}

/** Value passed to `<RNModal visible={...}>`: turns false only when dismissal begins. */
export function isModalVisible(phase: SheetPhase): boolean {
  return phase === 'measuring' || phase === 'entering' || phase === 'open' || phase === 'exiting';
}

/**
 * Whether the user can drag or tap the scrim/controls. Measuring counts: the panel is off the screen,
 * so nothing can be touched by mistake, and Android's back pressed on that frame is not swallowed.
 */
export function isSheetInteractive(phase: SheetPhase): boolean {
  return phase === 'measuring' || phase === 'entering' || phase === 'open';
}
