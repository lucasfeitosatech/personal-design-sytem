import { describe, expect, it, vi } from 'vitest';
import { createSheetQueue, nextSheetId } from './queue';

describe('sheet queue', () => {
  it('grants immediately when idle and returns to idle on release', () => {
    const queue = createSheetQueue();
    const onGrant = vi.fn();

    expect(queue.acquire(1, onGrant)).toBe(true);
    expect(queue.active()).toBe(1);
    expect(queue.waiting()).toBe(0);
    expect(onGrant).not.toHaveBeenCalled();

    queue.release(1);
    expect(queue.active()).toBeNull();
    expect(queue.waiting()).toBe(0);
  });

  it('queues concurrent sheets in FIFO order so never two are active at once', () => {
    const queue = createSheetQueue();
    const order: string[] = [];

    expect(queue.acquire(1, () => order.push('1'))).toBe(true);
    expect(queue.acquire(2, () => order.push('2'))).toBe(false);
    expect(queue.acquire(3, () => order.push('3'))).toBe(false);

    expect(queue.active()).toBe(1);
    expect(queue.waiting()).toBe(2);

    queue.release(1);
    expect(queue.active()).toBe(2);
    expect(queue.waiting()).toBe(1);
    expect(order).toEqual(['2']);

    queue.release(2);
    expect(queue.active()).toBe(3);
    expect(queue.waiting()).toBe(0);
    expect(order).toEqual(['2', '3']);

    queue.release(3);
    expect(queue.active()).toBeNull();
  });

  it('cancels a waiting sheet cleanly without disturbing the active sheet or later waiters', () => {
    const queue = createSheetQueue();
    const grantB = vi.fn();
    const grantC = vi.fn();

    queue.acquire(1, vi.fn());
    queue.acquire(2, grantB);
    queue.acquire(3, grantC);

    queue.release(2);
    expect(queue.active()).toBe(1);
    expect(queue.waiting()).toBe(1);

    queue.release(1);
    expect(grantB).not.toHaveBeenCalled();
    expect(grantC).toHaveBeenCalledTimes(1);
    expect(queue.active()).toBe(3);
  });

  it('is idempotent on repeated acquire or release calls', () => {
    const queue = createSheetQueue();
    const first = vi.fn();
    const updated = vi.fn();

    expect(queue.acquire(1, vi.fn())).toBe(true);
    expect(queue.acquire(1, vi.fn())).toBe(true);
    expect(queue.acquire(2, first)).toBe(false);
    expect(queue.acquire(2, updated)).toBe(false);
    expect(queue.waiting()).toBe(1);

    queue.release(999);
    queue.release(1);
    expect(first).not.toHaveBeenCalled();
    expect(updated).toHaveBeenCalledTimes(1);

    queue.release(2);
    queue.release(2);
    expect(queue.active()).toBeNull();
  });

  it('handles a waiter that immediately releases inside onGrant (e.g. cancelled on promotion)', () => {
    const queue = createSheetQueue();
    const grantC = vi.fn();

    queue.acquire(1, vi.fn());
    queue.acquire(2, () => {
      queue.release(2);
    });
    queue.acquire(3, grantC);

    queue.release(1);
    expect(grantC).toHaveBeenCalledTimes(1);
    expect(queue.active()).toBe(3);
  });

  it('produces unique monotonic sheet ids', () => {
    const a = nextSheetId();
    const b = nextSheetId();
    expect(b).toBeGreaterThan(a);
  });
});
