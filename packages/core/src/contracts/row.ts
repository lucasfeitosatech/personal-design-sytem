import type { ReactNode } from 'react';
import type { ChipTone } from './chip';
import type { DayTileContract } from './day-tile';
import type { TextTone } from './text';

/**
 * A row that carries a name, a state, a date and a figure, with one action on the right. The row is
 * read and the control at its end is a target of its own; with `onPressBody` the rest of the row is
 * a second one, which opens what the row is about. The figures are tabular so a column of them
 * lines up.
 */

export type BillRowStatus = {
  label: string;
  tone: ChipTone;
};

export type BillRowAction = {
  /** Announced, and it names the row: "Marcar Internet como paga". */
  label: string;
  onPress: () => void;
  icon?: ReactNode;
  /** The action already happened; the control shows it and stays available for the way back. */
  done?: boolean;
  disabled?: boolean;
  /** The action opens something under its own row: whether it is open now, for a screen reader. */
  expanded?: boolean;
};

export type BillRowContract = {
  name: string;
  /** The day the row falls on, leading it. With the tile the date never repeats in `meta`. */
  day?: DayTileContract;
  /**
   * A chip under the name. Leave it out when the list already says it — a row under "Atrasadas"
   * does not need to say "Atrasada" again.
   */
  status?: BillRowStatus;
  /** What the date means now ("venceu há 7 dias"), first on the line under the name. */
  when?: { label: string; tone?: TextTone };
  /** Metadata after it: the category, the way it is paid. */
  meta?: string;
  /** The figure, right-aligned in mono. Formatted by the application; the system counts nothing. */
  amount: string;
  action?: BillRowAction;
  /** The body (day, name, details, figure) opens somewhere. Needs `bodyLabel`: a target has a name. */
  onPressBody?: () => void;
  /** Announces the body as a button, naming the row: "Abrir detalhes de Internet". */
  bodyLabel?: string;
  /** The body leads to another screen: a chevron closes the row. */
  leads?: boolean;
  /** The row is settled: the name and the figure read quieter, the row stays legible. */
  muted?: boolean;
};

/** Minimum row height in points: two lines of content beside a day tile and a 44 pt control. */
export const BILL_ROW_MIN_HEIGHT = 68;
