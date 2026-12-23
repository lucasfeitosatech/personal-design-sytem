export type CollapsePhase = 'closed' | 'measuring' | 'opening' | 'open' | 'closing';

/**
 * Pure state transition for `Collapse`.
 * - Opening from closed enters `measuring` first so height animates from 0 to the real content height.
 * - Reduced motion jumps straight to `open` or `closed`.
 * - Interrupting mid-open or mid-close reverses directly between `opening` and `closing`.
 */
export function nextCollapsePhase(
  phase: CollapsePhase,
  open: boolean,
  reduced: boolean,
  measuredHeight: number | null,
): CollapsePhase {
  if (open) {
    if (reduced) return 'open';
    if (phase === 'open') return 'open';
    if (measuredHeight === null) return 'measuring';
    if (measuredHeight <= 0) return 'open';
    return 'opening';
  }

  if (phase === 'closed') return 'closed';
  if (reduced) return 'closed';
  if (phase === 'measuring') return 'closed';
  if (measuredHeight === null || measuredHeight <= 0) return 'closed';
  return 'closing';
}

/**
 * Scales the animation duration to the remaining distance so mid-flight interruptions feel
 * proportional rather than sluggish.
 */
export function collapseDuration(fromHeight: number, toHeight: number, fullHeight: number, baseDuration: number): number {
  if (baseDuration <= 0 || fullHeight <= 0) return 0;
  const distance = Math.abs(toHeight - fromHeight);
  if (distance <= 0) return 0;
  const fraction = Math.min(1, distance / fullHeight);
  return Math.round(baseDuration * fraction);
}

/** Mounted while open, or while still playing its closing animation. */
export function isCollapseMounted(phase: CollapsePhase, open: boolean): boolean {
  return open || phase !== 'closed';
}

/** Hidden from touch and assistive technology while closed, closing, or still unmeasured. */
export function isCollapseInteractive(phase: CollapsePhase, open: boolean): boolean {
  return open && (phase === 'opening' || phase === 'open');
}
