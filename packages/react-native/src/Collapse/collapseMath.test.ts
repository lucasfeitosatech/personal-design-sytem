import { describe, expect, it } from 'vitest';
import { collapseDuration, isCollapseInteractive, isCollapseMounted, nextCollapsePhase } from './collapseMath';

describe('nextCollapsePhase', () => {
  it('measures first when opening from closed without reduced motion', () => {
    expect(nextCollapsePhase('closed', true, false, null)).toBe('measuring');
    expect(nextCollapsePhase('measuring', true, false, null)).toBe('measuring');
    expect(nextCollapsePhase('measuring', true, false, 64)).toBe('opening');
  });

  it('opens immediately when measured content has zero height', () => {
    expect(nextCollapsePhase('measuring', true, false, 0)).toBe('open');
  });

  it('stays open at rest once open', () => {
    expect(nextCollapsePhase('open', true, false, 64)).toBe('open');
    expect(nextCollapsePhase('open', true, false, null)).toBe('open');
  });

  it('closes smoothly from open when height is known, or straight to closed when unknown', () => {
    expect(nextCollapsePhase('open', false, false, 64)).toBe('closing');
    expect(nextCollapsePhase('open', false, false, null)).toBe('closed');
    expect(nextCollapsePhase('open', false, false, 0)).toBe('closed');
  });

  it('interrupts in both directions from where it is', () => {
    expect(nextCollapsePhase('opening', false, false, 64)).toBe('closing');
    expect(nextCollapsePhase('closing', true, false, 64)).toBe('opening');
    expect(nextCollapsePhase('measuring', false, false, null)).toBe('closed');
  });

  it('snaps directly to the final state under reduced motion', () => {
    expect(nextCollapsePhase('closed', true, true, null)).toBe('open');
    expect(nextCollapsePhase('closing', true, true, 64)).toBe('open');
    expect(nextCollapsePhase('open', false, true, 64)).toBe('closed');
    expect(nextCollapsePhase('opening', false, true, 64)).toBe('closed');
    expect(nextCollapsePhase('closed', false, true, null)).toBe('closed');
  });
});

describe('collapseDuration', () => {
  it('uses the full duration for a full open or close', () => {
    expect(collapseDuration(0, 100, 100, 220)).toBe(220);
    expect(collapseDuration(100, 0, 100, 220)).toBe(220);
  });

  it('scales proportionally when interrupted mid-flight', () => {
    expect(collapseDuration(40, 0, 100, 220)).toBe(88);
    expect(collapseDuration(40, 100, 100, 220)).toBe(132);
  });

  it('clamps to baseDuration and returns 0 for degenerate ranges', () => {
    expect(collapseDuration(0, 150, 100, 220)).toBe(220);
    expect(collapseDuration(50, 50, 100, 220)).toBe(0);
    expect(collapseDuration(0, 100, 0, 220)).toBe(0);
    expect(collapseDuration(0, 100, 100, 0)).toBe(0);
  });
});

describe('visibility and mount predicates', () => {
  it('keeps children mounted while closing and unmounts once closed', () => {
    expect(isCollapseMounted('closed', false)).toBe(false);
    expect(isCollapseMounted('closing', false)).toBe(true);
    expect(isCollapseMounted('open', false)).toBe(true);
    expect(isCollapseMounted('closed', true)).toBe(true);
  });

  it('hides content from touch and screen readers while closed, closing or measuring', () => {
    expect(isCollapseInteractive('closed', false)).toBe(false);
    expect(isCollapseInteractive('closing', false)).toBe(false);
    expect(isCollapseInteractive('open', false)).toBe(false);
    expect(isCollapseInteractive('measuring', true)).toBe(false);
    expect(isCollapseInteractive('opening', true)).toBe(true);
    expect(isCollapseInteractive('open', true)).toBe(true);
  });
});
