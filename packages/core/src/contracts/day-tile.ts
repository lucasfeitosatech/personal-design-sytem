/**
 * A date as a small block: the day large, a caption under it (the weekday, the month). It leads a
 * row the way an icon would, except that it says something: a list of rows reads as a calendar.
 *
 * The tone repeats what the row already says in words ("venceu há 7 dias"); it is never the only
 * carrier of a state (D-03).
 */
export const DAY_TILE_TONES = ['neutral', 'accent', 'warning', 'danger', 'muted'] as const;
export type DayTileTone = (typeof DAY_TILE_TONES)[number];

/** The one place a day tile tone touches palette keys. */
export const DAY_TILE_TONE_TOKEN = {
  neutral: { background: 'surfaceRaised', text: 'text', caption: 'textTertiary' },
  accent: { background: 'accentSoft', text: 'accent', caption: 'accent' },
  warning: { background: 'dueSoonSoft', text: 'dueSoon', caption: 'dueSoon' },
  danger: { background: 'overdueSoft', text: 'overdue', caption: 'overdue' },
  muted: { background: 'surfaceMuted', text: 'textTertiary', caption: 'textTertiary' },
} as const satisfies Record<DayTileTone, { background: string; text: string; caption: string }>;

export type DayTileContract = {
  /** "15". */
  day: string;
  /** "ter", "dez": one short word. */
  caption: string;
  tone?: DayTileTone;
  /** Announced instead of the two fragments: "terça-feira, 15 de dezembro". */
  label?: string;
};

/** Side of the tile in points; the caption fits under the day at the largest text the row allows. */
export const DAY_TILE_SIZE = 46;
