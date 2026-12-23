/**
 * Module-level FIFO queue ensuring at most one native modal sheet is presented at a time.
 *
 * UIKit refuses to present a second `UIViewController` while another modal is still on screen or
 * dismissing; queueing here turns `setSheet(null); confirm.ask()` into a clean handoff without
 * timers or caller coordination.
 */

type Waiter = {
  id: number;
  onGrant: () => void;
};

export type SheetQueue = {
  /**
   * Claims the screen when idle and returns `true`. Otherwise appends to the FIFO waiting list and
   * returns `false`; `onGrant` runs once every sheet ahead has released.
   */
  acquire: (id: number, onGrant: () => void) => boolean;
  /**
   * Releases the active slot (promoting the next waiter) or cancels a queued waiter. Idempotent.
   */
  release: (id: number) => void;
  /** Currently active sheet id, or `null` when idle. */
  active: () => number | null;
  /** Number of sheets waiting behind the active one. */
  waiting: () => number;
};

export function createSheetQueue(): SheetQueue {
  let activeId: number | null = null;
  const waiters: Waiter[] = [];

  const acquire = (id: number, onGrant: () => void): boolean => {
    if (activeId === null || activeId === id) {
      activeId = id;
      return true;
    }
    const existing = waiters.find((entry) => entry.id === id);
    if (existing) {
      existing.onGrant = onGrant;
      return false;
    }
    waiters.push({ id, onGrant });
    return false;
  };

  const release = (id: number): void => {
    if (activeId === id) {
      activeId = null;
      const next = waiters.shift();
      if (next) {
        activeId = next.id;
        next.onGrant();
      }
      return;
    }
    const index = waiters.findIndex((entry) => entry.id === id);
    if (index >= 0) waiters.splice(index, 1);
  };

  return {
    acquire,
    release,
    active: () => activeId,
    waiting: () => waiters.length,
  };
}

let nextId = 1;

export function nextSheetId(): number {
  const id = nextId;
  nextId += 1;
  return id;
}

export const sheetQueue = createSheetQueue();
