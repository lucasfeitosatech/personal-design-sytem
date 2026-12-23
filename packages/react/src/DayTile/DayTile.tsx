import type { DayTileContract } from '@lucasfeitosatech/design-core';
import styles from './DayTile.module.css';

export type DayTileProps = DayTileContract;

/** A date as a small block: the day large, one short word under it. It leads a row as an icon would. */
export function DayTile({ day, caption, tone = 'neutral', label }: DayTileProps) {
  return (
    <span className={[styles.tile, styles[`tone-${tone}`]].join(' ')} role={label ? 'img' : undefined} aria-label={label}>
      <span className={styles.day}>{day}</span>
      <span className={styles.caption}>{caption}</span>
    </span>
  );
}
