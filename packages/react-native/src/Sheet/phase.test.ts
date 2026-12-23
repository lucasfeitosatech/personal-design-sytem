import { describe, expect, it } from 'vitest';
import {
  INITIAL_SHEET_STATE,
  isModalMounted,
  isModalVisible,
  isSheetInteractive,
  transitionSheet,
  type SheetEvent,
  type SheetState,
  type SheetTransition,
} from './phase';

function run(events: readonly SheetEvent[], start: SheetState = INITIAL_SHEET_STATE) {
  let state = start;
  let openedCount = 0;
  let closedCount = 0;
  let releaseCount = 0;
  const transitions: SheetTransition[] = [];

  for (const event of events) {
    const result = transitionSheet(state, event);
    state = result.state;
    if (result.emitOpened) openedCount += 1;
    if (result.emitClosed) closedCount += 1;
    if (result.releaseQueue) releaseCount += 1;
    transitions.push(result);
  }

  return { state, openedCount, closedCount, releaseCount, transitions };
}

describe('sheet phase state machine', () => {
  it('completes a normal open and close cycle and fires onClosed once after native dismissal', () => {
    const { state, openedCount, closedCount, releaseCount, transitions } = run([
      { type: 'OPEN', granted: true, reduced: false },
      { type: 'MEASURED', reduced: false },
      { type: 'ENTERED' },
      { type: 'CLOSE', reduced: false, waitForNativeDismiss: true },
      { type: 'EXITED', waitForNativeDismiss: true },
      { type: 'DISMISSED' },
    ]);

    expect(transitions.map((t) => t.state.phase)).toEqual([
      'measuring',
      'entering',
      'open',
      'exiting',
      'dismissing',
      'idle',
    ]);
    expect(state).toEqual(INITIAL_SHEET_STATE);
    expect(openedCount).toBe(1);
    expect(closedCount).toBe(1);
    expect(releaseCount).toBe(1);
    // onClosed and queue release only happen on DISMISSED, not EXITED.
    expect(transitions[4]?.emitClosed).toBe(false);
    expect(transitions[4]?.releaseQueue).toBe(false);
    expect(transitions[5]?.emitClosed).toBe(true);
    expect(transitions[5]?.releaseQueue).toBe(true);
  });

  it('skips entering and exiting animations under reduced motion and still fires onOpened and onClosed once', () => {
    const { state, openedCount, closedCount, transitions } = run([
      { type: 'OPEN', granted: true, reduced: true },
      { type: 'MEASURED', reduced: true },
      { type: 'CLOSE', reduced: true, waitForNativeDismiss: true },
      { type: 'DISMISSED' },
    ]);

    expect(transitions.map((t) => t.state.phase)).toEqual(['measuring', 'open', 'dismissing', 'idle']);
    expect(state).toEqual(INITIAL_SHEET_STATE);
    expect(openedCount).toBe(1);
    expect(closedCount).toBe(1);
  });

  it('closes straight to idle when native dismissal is not needed (e.g. iOS modal never showed)', () => {
    const { state, closedCount, releaseCount, transitions } = run([
      { type: 'OPEN', granted: true, reduced: false },
      { type: 'MEASURED', reduced: false },
      { type: 'ENTERED' },
      { type: 'CLOSE', reduced: false, waitForNativeDismiss: false },
      { type: 'EXITED', waitForNativeDismiss: false },
    ]);

    expect(transitions.map((t) => t.state.phase)).toEqual(['measuring', 'entering', 'open', 'exiting', 'idle']);
    expect(state).toEqual(INITIAL_SHEET_STATE);
    expect(closedCount).toBe(1);
    expect(releaseCount).toBe(1);
  });

  it('waits in queued until granted, and releases without firing onClosed if cancelled while waiting', () => {
    const cancelled = run([
      { type: 'OPEN', granted: false, reduced: false },
      { type: 'CLOSE', reduced: false, waitForNativeDismiss: true },
    ]);

    expect(cancelled.transitions.map((t) => t.state.phase)).toEqual(['queued', 'idle']);
    expect(cancelled.openedCount).toBe(0);
    expect(cancelled.closedCount).toBe(0);
    expect(cancelled.releaseCount).toBe(1);

    const granted = run([
      { type: 'OPEN', granted: false, reduced: false },
      { type: 'GRANTED' },
      { type: 'MEASURED', reduced: false },
      { type: 'ENTERED' },
    ]);

    expect(granted.transitions.map((t) => t.state.phase)).toEqual(['queued', 'measuring', 'entering', 'open']);
    expect(granted.openedCount).toBe(1);
  });

  it('handles close while measuring without running an exit animation', () => {
    const iosShown = run([
      { type: 'OPEN', granted: true, reduced: false },
      { type: 'CLOSE', reduced: false, waitForNativeDismiss: true },
      { type: 'DISMISSED' },
    ]);
    expect(iosShown.transitions.map((t) => t.state.phase)).toEqual(['measuring', 'dismissing', 'idle']);
    expect(iosShown.closedCount).toBe(1);

    const neverShown = run([
      { type: 'OPEN', granted: true, reduced: false },
      { type: 'CLOSE', reduced: false, waitForNativeDismiss: false },
    ]);
    expect(neverShown.transitions.map((t) => t.state.phase)).toEqual(['measuring', 'idle']);
    expect(neverShown.closedCount).toBe(1);
    expect(neverShown.releaseCount).toBe(1);
  });

  it('supports close while entering (interruption) and finishes cleanly', () => {
    const { state, openedCount, closedCount, transitions } = run([
      { type: 'OPEN', granted: true, reduced: false },
      { type: 'MEASURED', reduced: false },
      { type: 'CLOSE', reduced: false, waitForNativeDismiss: true },
      { type: 'EXITED', waitForNativeDismiss: true },
      { type: 'DISMISSED' },
    ]);

    expect(transitions.map((t) => t.state.phase)).toEqual([
      'measuring',
      'entering',
      'exiting',
      'dismissing',
      'idle',
    ]);
    expect(state).toEqual(INITIAL_SHEET_STATE);
    expect(openedCount).toBe(0);
    expect(closedCount).toBe(1);
  });

  it('supports reopen while exiting without firing onClosed', () => {
    const { state, closedCount, transitions } = run([
      { type: 'OPEN', granted: true, reduced: false },
      { type: 'MEASURED', reduced: false },
      { type: 'ENTERED' },
      { type: 'CLOSE', reduced: false, waitForNativeDismiss: true },
      { type: 'OPEN', granted: true, reduced: false },
      { type: 'ENTERED' },
    ]);

    expect(transitions.map((t) => t.state.phase)).toEqual([
      'measuring',
      'entering',
      'open',
      'exiting',
      'entering',
      'open',
    ]);
    expect(state.phase).toBe('open');
    expect(closedCount).toBe(0);
  });

  it('jumps straight to open when reopening while exiting under reduced motion', () => {
    const { state, closedCount } = run([
      { type: 'OPEN', granted: true, reduced: false },
      { type: 'MEASURED', reduced: false },
      { type: 'ENTERED' },
      { type: 'CLOSE', reduced: false, waitForNativeDismiss: true },
      { type: 'OPEN', granted: true, reduced: true },
    ]);

    expect(state.phase).toBe('open');
    expect(closedCount).toBe(0);
  });

  it('defers reopen during dismissing until native dismissal lands, then signals reopen', () => {
    const { state, closedCount, releaseCount, transitions } = run([
      { type: 'OPEN', granted: true, reduced: false },
      { type: 'MEASURED', reduced: false },
      { type: 'ENTERED' },
      { type: 'CLOSE', reduced: false, waitForNativeDismiss: true },
      { type: 'EXITED', waitForNativeDismiss: true },
      { type: 'OPEN', granted: true, reduced: false },
      { type: 'DISMISSED' },
    ]);

    expect(transitions[5]?.state.phase).toBe('dismissing');
    expect(transitions[5]?.state.reopenPending).toBe(true);
    expect(state).toEqual(INITIAL_SHEET_STATE);
    expect(closedCount).toBe(1);
    expect(releaseCount).toBe(1);
    expect(transitions[6]?.reopen).toBe(true);
  });

  it('cancels a pending reopen if closed again during dismissing', () => {
    const { transitions } = run([
      { type: 'OPEN', granted: true, reduced: false },
      { type: 'MEASURED', reduced: false },
      { type: 'CLOSE', reduced: true, waitForNativeDismiss: true },
      { type: 'OPEN', granted: true, reduced: false },
      { type: 'CLOSE', reduced: false, waitForNativeDismiss: true },
      { type: 'DISMISSED' },
    ]);

    expect(transitions[5]?.reopen).toBe(false);
    expect(transitions[5]?.emitClosed).toBe(true);
  });

  it('ignores duplicate DISMISSED events so onClosed never fires twice', () => {
    const { closedCount, releaseCount } = run([
      { type: 'OPEN', granted: true, reduced: false },
      { type: 'MEASURED', reduced: false },
      { type: 'CLOSE', reduced: true, waitForNativeDismiss: true },
      { type: 'DISMISSED' },
      { type: 'DISMISSED' },
    ]);

    expect(closedCount).toBe(1);
    expect(releaseCount).toBe(1);
  });

  it('derives modal mount, visible and interactive flags from phase', () => {
    expect(isModalMounted('idle')).toBe(false);
    expect(isModalMounted('queued')).toBe(false);
    expect(isModalMounted('measuring')).toBe(true);
    expect(isModalMounted('dismissing')).toBe(true);

    expect(isModalVisible('measuring')).toBe(true);
    expect(isModalVisible('exiting')).toBe(true);
    expect(isModalVisible('dismissing')).toBe(false);

    expect(isSheetInteractive('measuring')).toBe(true);
    expect(isSheetInteractive('entering')).toBe(true);
    expect(isSheetInteractive('open')).toBe(true);
    expect(isSheetInteractive('exiting')).toBe(false);
    expect(isSheetInteractive('dismissing')).toBe(false);
  });
});
