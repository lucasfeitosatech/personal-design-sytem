import { type BillRowContract } from '@lucasfeitosatech/design-core';
import { Chip } from '../Chip';
import { DayTile } from '../DayTile';
import { CheckMark, useTurnedOn } from '../internal/CheckMark';
import { Text } from '../Text';
import styles from './BillRow.module.css';

export type BillRowProps = BillRowContract;

/**
 * A row that is read, with one control at its end. With `onPressBody` the row also opens what it is
 * about: a button lies under the whole of it, so the row is one target that still reads as text, and
 * the control stays a target of its own above it.
 *
 * The day leads, the name stands against the figure, and what remains gets a line of its own. The
 * name wraps before it is cut and the figure never breaks. The control carries the row's action by
 * its accessible label — "Marcar Internet como paga" — and fills when the action already happened.
 */
export function BillRow({ name, day, status, when, meta, amount, action, onPressBody, bodyLabel, leads = false, muted = false }: BillRowProps) {
  // `action.done` is what tells the row the bill is settled; a list that loads paid stays settled.
  const turnCount = useTurnedOn(Boolean(action?.done));
  const opens = onPressBody !== undefined && bodyLabel !== undefined;
  return (
    <div className={[styles.row, opens ? styles.opens : '', muted ? styles.muted : ''].filter(Boolean).join(' ')}>
      {opens ? <button type="button" className={styles.body} aria-label={bodyLabel} aria-haspopup={leads ? undefined : 'dialog'} data-row-body="" onClick={onPressBody} /> : null}
      {day ? <DayTile {...day} /> : null}
      <div className={styles.main}>
        <div className={styles.top}>
          <Text as="div" size="base" weight="medium" className={styles.name}>
            {name}
          </Text>
          <Text as="div" size="base" weight="semibold" mono className={styles.amount}>
            {amount}
          </Text>
        </div>
        {status || when || meta ? (
          <div className={styles.metaRow}>
            {status ? <Chip label={status.label} tone={status.tone} /> : null}
            {when ? (
              <Text as="span" size="sm" weight="medium" tone={when.tone ?? 'secondary'} className={styles.when}>
                {when.label}
              </Text>
            ) : null}
            {meta ? (
              <Text as="span" size="sm" tone="tertiary" mono className={styles.meta}>
                {meta}
              </Text>
            ) : null}
          </div>
        ) : null}
      </div>

      {action ? (
        <button
          type="button"
          className={[styles.action, action.done ? styles.done : ''].filter(Boolean).join(' ')}
          aria-label={action.label}
          title={action.label}
          aria-pressed={action.done}
          aria-expanded={action.expanded}
          // Off for a moment while the write is on its way: `disabled` would drop the focus with it.
          aria-disabled={action.disabled || undefined}
          onClick={action.disabled ? undefined : action.onPress}
        >
          <span className={styles.ring} aria-hidden="true">
            {action.icon ?? <CheckMark key={turnCount} animate={Boolean(action.done) && turnCount > 0} />}
          </span>
        </button>
      ) : null}
      {leads ? (
        <svg className={styles.chevron} width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <path d="M7 4.5L11.5 9 7 13.5" />
        </svg>
      ) : null}
    </div>
  );
}
