import { describe, expect, it } from 'vitest';
import {
  CLOSE_DISTANCE_MAX,
  CLOSE_DISTANCE_MIN,
  DRAG_SLOP,
  ENTER_SPRING,
  EXIT_DURATION_MS,
  MIN_EXIT_DURATION_MS,
  UPWARD_LIMIT,
  closeThreshold,
  dragOffset,
  exitDurationMs,
  releaseVelocity,
  shouldClaimDrag,
  shouldCloseOnRelease,
  springVelocity,
} from './drag';

describe('sheet drag rules', () => {
  it('claims vertical drags from the header in both directions once past slop', () => {
    expect(shouldClaimDrag({ dx: 0, dy: DRAG_SLOP - 1, zone: 'header', scrollOffsetY: 0, busy: false, interactive: true })).toBe(false);
    expect(shouldClaimDrag({ dx: 0, dy: DRAG_SLOP, zone: 'header', scrollOffsetY: 0, busy: false, interactive: true })).toBe(true);
    expect(shouldClaimDrag({ dx: 0, dy: -DRAG_SLOP, zone: 'header', scrollOffsetY: 0, busy: false, interactive: true })).toBe(true);
  });

  it('claims content drags only when scrolled to the top and pulling down', () => {
    expect(shouldClaimDrag({ dx: 0, dy: 12, zone: 'content', scrollOffsetY: 0, busy: false, interactive: true })).toBe(true);
    expect(shouldClaimDrag({ dx: 0, dy: 12, zone: 'content', scrollOffsetY: 0.5, busy: false, interactive: true })).toBe(true);
    // Scrolled away from the top: let ScrollView scroll back up.
    expect(shouldClaimDrag({ dx: 0, dy: 12, zone: 'content', scrollOffsetY: 20, busy: false, interactive: true })).toBe(false);
    // Moving upward in content: let ScrollView scroll down through items.
    expect(shouldClaimDrag({ dx: 0, dy: -12, zone: 'content', scrollOffsetY: 0, busy: false, interactive: true })).toBe(false);
  });

  it('rejects taps and horizontal gestures in both zones', () => {
    expect(shouldClaimDrag({ dx: 2, dy: 3, zone: 'header', scrollOffsetY: 0, busy: false, interactive: true })).toBe(false);
    expect(shouldClaimDrag({ dx: 20, dy: 10, zone: 'header', scrollOffsetY: 0, busy: false, interactive: true })).toBe(false);
    expect(shouldClaimDrag({ dx: 20, dy: 10, zone: 'content', scrollOffsetY: 0, busy: false, interactive: true })).toBe(false);
    expect(shouldClaimDrag({ dx: 12, dy: 12, zone: 'content', scrollOffsetY: 0, busy: false, interactive: true })).toBe(false);
  });

  it('never claims drag while busy or non-interactive', () => {
    expect(shouldClaimDrag({ dx: 0, dy: 30, zone: 'header', scrollOffsetY: 0, busy: true, interactive: true })).toBe(false);
    expect(shouldClaimDrag({ dx: 0, dy: 30, zone: 'content', scrollOffsetY: 0, busy: true, interactive: true })).toBe(false);
    expect(shouldClaimDrag({ dx: 0, dy: 30, zone: 'header', scrollOffsetY: 0, busy: false, interactive: false })).toBe(false);
  });

  it('tracks downward drag 1:1 and resists upward drag asymptotically below UPWARD_LIMIT', () => {
    expect(dragOffset(0)).toBe(0);
    expect(dragOffset(45)).toBe(45);

    const small = dragOffset(-20);
    const medium = dragOffset(-80);
    const huge = dragOffset(-2000);
    expect(small).toBeLessThan(0);
    expect(small).toBeGreaterThan(-20);
    expect(medium).toBeLessThan(small);
    expect(huge).toBeLessThan(medium);
    expect(huge).toBeGreaterThan(-UPWARD_LIMIT);
  });

  it('scales the close distance threshold with panel height within min/max bounds', () => {
    expect(closeThreshold(100)).toBe(CLOSE_DISTANCE_MIN);
    expect(closeThreshold(240)).toBeCloseTo(84);
    expect(closeThreshold(500)).toBe(CLOSE_DISTANCE_MAX);
  });

  it('decides close on release from distance, downward velocity, upward reversal and busy', () => {
    // Past distance threshold.
    expect(shouldCloseOnRelease({ offsetY: 120, vy: 0.1, panelHeight: 400, busy: false })).toBe(true);
    // Below distance threshold, slow release.
    expect(shouldCloseOnRelease({ offsetY: 60, vy: 0.2, panelHeight: 400, busy: false })).toBe(false);
    // Fast downward flick past minimum travel.
    expect(shouldCloseOnRelease({ offsetY: 20, vy: 0.9, panelHeight: 400, busy: false })).toBe(true);
    // Reversal: user flicked sharply upward after dragging past threshold.
    expect(shouldCloseOnRelease({ offsetY: 140, vy: -0.5, panelHeight: 400, busy: false })).toBe(false);
    // Busy never closes.
    expect(shouldCloseOnRelease({ offsetY: 200, vy: 2.0, panelHeight: 400, busy: true })).toBe(false);
  });

  it('computes 200 ms exit from rest and shortens it for interruptions and downward flicks', () => {
    expect(exitDurationMs({ currentOffset: 0, panelHeight: 400 })).toBe(EXIT_DURATION_MS);
    expect(exitDurationMs({ currentOffset: 200, panelHeight: 400 })).toBe(MIN_EXIT_DURATION_MS);
    expect(exitDurationMs({ currentOffset: 400, panelHeight: 400 })).toBe(0);
    // Fast downward fling carries finger velocity into a shorter exit, bounded below by MIN_EXIT_DURATION_MS.
    expect(exitDurationMs({ currentOffset: 120, panelHeight: 400, vy: 3.5 })).toBe(MIN_EXIT_DURATION_MS);
    expect(exitDurationMs({ currentOffset: 120, panelHeight: 400, vy: 20 })).toBe(MIN_EXIT_DURATION_MS);
    // Slow velocity never stretches the exit past the proportional duration.
    expect(exitDurationMs({ currentOffset: 100, panelHeight: 400, vy: 0.1 })).toBe(150);
  });

  it('uses an enter spring with no overshoot (critically/over-damped + clamped)', () => {
    const zeta = ENTER_SPRING.damping / (2 * Math.sqrt(ENTER_SPRING.mass * ENTER_SPRING.stiffness));
    expect(zeta).toBeGreaterThanOrEqual(1);
    expect(ENTER_SPRING.overshootClamping).toBe(true);
  });

  it('reads the finger over the last moments, and as still when it stopped before leaving', () => {
    const moving = [{ at: 0, dy: 0 }, { at: 40, dy: 40 }, { at: 80, dy: 80 }];
    expect(releaseVelocity(moving, 80)).toBe(1);
    expect(releaseVelocity(moving, 400)).toBe(0);
    expect(releaseVelocity([{ at: 0, dy: 30 }], 1)).toBe(0);
    expect(releaseVelocity([], 1)).toBe(0);
  });

  it('converts PanResponder velocity to spring units and clamps extremes', () => {
    expect(springVelocity(0.5)).toBe(500);
    expect(springVelocity(-1.2)).toBe(-1200);
    expect(springVelocity(10)).toBe(4000);
    expect(springVelocity(-10)).toBe(-4000);
  });
});
