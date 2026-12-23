import type { ChoiceOption } from '@lucasfeitosatech/design-core';

export type SelectPresentation = 'auto' | 'segmented' | 'list';
export type ResolvedSelectPresentation = 'segmented' | 'list';

/**
 * Longest label length per option count that still fits on one line of a 360 pt screen inside a
 * stretched `SegmentedControl`.
 */
export const SEGMENTED_MAX_CHARS: Record<2 | 3 | 4, number> = {
  2: 18,
  3: 11,
  4: 8,
};

function hasDescription(option: ChoiceOption): boolean {
  return option.description !== undefined && option.description !== null && option.description !== false && option.description !== '';
}

/**
 * Decides whether a native `Select` draws as a `SegmentedControl` or as an in-place collapsing
 * list. Explicit `segmented` and `list` always win; `auto` picks `segmented` only for 2–4 short
 * options with no descriptions and no `columns` grid requested.
 */
export function resolveSelectPresentation(
  options: readonly ChoiceOption[],
  presentation: SelectPresentation = 'auto',
  columns?: number,
): ResolvedSelectPresentation {
  if (presentation === 'segmented' || presentation === 'list') return presentation;
  if (columns !== undefined) return 'list';
  const count = options.length;
  if (count !== 2 && count !== 3 && count !== 4) return 'list';
  const limit = SEGMENTED_MAX_CHARS[count];
  for (const option of options) {
    if (hasDescription(option)) return 'list';
    if (option.label.length > limit) return 'list';
  }
  return 'segmented';
}

/**
 * Chunks items into equal-length rows for a `columns` grid, padding a partial final row with
 * `null` placeholders so every cell gets the exact same flex width.
 */
export function gridRows<T>(items: readonly T[], columns: number): Array<Array<T | null>> {
  const cols = Math.max(1, Math.floor(columns));
  const rows: Array<Array<T | null>> = [];
  for (let i = 0; i < items.length; i += cols) {
    const row: Array<T | null> = [];
    for (let j = 0; j < cols; j += 1) {
      const item = items[i + j];
      row.push(item !== undefined ? item : null);
    }
    rows.push(row);
  }
  return rows;
}
