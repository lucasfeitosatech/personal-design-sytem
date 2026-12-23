import { createContext, type ComponentRef } from 'react';
import type { View } from 'react-native';

export type BringIntoViewOptions = {
  /** Room left under the view, for what may cover the foot of the screen. */
  clear?: number;
  /** `false` while the view itself is growing: the page then follows it instead of chasing it. */
  animated?: boolean;
};

/**
 * Scrolls the page just enough for a view of it to be seen, its top never lost.
 *
 * The screen that owns the scroll provides it; a control that opens in place (the options of a
 * `Select`) asks for it, so what it opens is not left under the fold. Without a provider nothing
 * scrolls.
 */
export const BringIntoView = createContext<(view: ComponentRef<typeof View>, options?: BringIntoViewOptions) => void>(
  () => undefined,
);
