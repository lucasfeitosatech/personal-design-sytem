import type { AffirmationCardContract } from '@lucasfeitosatech/design-core';
import { useId } from 'react';
import { Text } from '../Text';
import styles from './AffirmationCard.module.css';

export type AffirmationCardProps = AffirmationCardContract;

/**
 * A sentence with its origin. With `onToggle` the card is a disclosure — the sentence is the
 * button and the source is the region it controls; without it the source stays visible. The
 * excerpt is quoted and in mono because it is a quotation: the person has to be able to recognise
 * their own words in it.
 */
export function AffirmationCard({ text, source, collapsedHint, expanded = false, onToggle, actions }: AffirmationCardProps) {
  const sourceId = useId();
  const collapsible = Boolean(onToggle);
  const open = !collapsible || expanded;

  const sourceRegion = source ? (
    <div className={styles.source} id={collapsible ? sourceId : undefined}>
      <Text as="div" size="xs" tone="tertiary" mono>
        {source.label}
      </Text>
      <Text as="div" size="xs" tone="secondary" mono>
        {`“${source.excerpt}”`}
      </Text>
    </div>
  ) : null;

  if (!collapsible) {
    return (
      <div className={[styles.card, styles.plain].join(' ')}>
        <Text as="div" size="lg" weight="medium" className={styles.sentence}>
          {text}
        </Text>
        {sourceRegion}
        {actions ? <div className={styles.actions}>{actions}</div> : null}
      </div>
    );
  }

  return (
    <div className={[styles.card, open ? styles.open : styles.closed].join(' ')}>
      <button type="button" className={styles.disclosure} aria-expanded={expanded} aria-controls={open ? sourceId : undefined} onClick={onToggle}>
        <Text as="span" size="lg" weight="medium" className={styles.sentence}>
          {text}
        </Text>
        {collapsedHint ? (
          // Open, `aria-expanded` already says it: the words stay on screen only as the way to close.
          <span className={styles.hint} aria-hidden={expanded || undefined}>
            <Text as="span" size="sm" weight="medium" tone="secondary">
              {collapsedHint}
            </Text>
            <svg className={styles.chevron} width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
              <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        ) : null}
      </button>
      {open ? sourceRegion : null}
      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </div>
  );
}
