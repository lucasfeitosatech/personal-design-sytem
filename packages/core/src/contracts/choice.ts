import type { ReactNode } from 'react';

export type ChoiceOption = {
  value: string;
  label: string;
  description?: ReactNode;
  disabled?: boolean;
};

/**
 * One choice out of a few. The whole group carries the label and the error, not each option:
 * a screen reader announces "group label, option 2 of 3", which only works if the group owns it.
 */
export type RadioGroupContract = {
  value?: string;
  onValueChange: (value: string) => void;
  options: readonly ChoiceOption[];
  label: string;
  hideLabel?: boolean;
  hint?: string;
  error?: string;
  disabled?: boolean;
  /** Lays the options in a row where they fit. Wraps on a narrow screen either way. */
  inline?: boolean;
};

export type SegmentedOption = { value: string; label: string; disabled?: boolean };

/**
 * One of a few, side by side and all in sight: a view (Mês · Ano) or a short property (Fixo ·
 * Variável). Past four options, or with labels that do not fit a phone in one line, it is a
 * RadioGroup or a Select.
 */
export type SegmentedControlContract = {
  value: string;
  onValueChange: (value: string) => void;
  options: readonly SegmentedOption[];
  /** The group's name. Drawn above it unless `hideLabel`, announced either way. */
  label: string;
  hideLabel?: boolean;
  /** Takes the whole width, every option with the same share. Otherwise it is as wide as it needs. */
  stretch?: boolean;
  disabled?: boolean;
};

/** Height of the control in points: the touch target, with the thumb inset by the track around it. */
export const SEGMENTED_HEIGHT = 44;
