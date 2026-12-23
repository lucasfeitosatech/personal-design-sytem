import type { AIActionContract, AIPanelContract } from '@lucasfeitosatech/design-core';
import { Skeleton } from '../Skeleton';
import { Spinner } from '../Spinner';
import { Text } from '../Text';
import styles from './AIPanel.module.css';

export type AIPanelProps = AIPanelContract;
export type AIActionProps = AIActionContract;

/**
 * The quiet control that asks for a generation: a spark and a word, in the accent, never
 * filled. It keeps the 44 pt target through padding rather than through a background, so it does
 * not read as a button competing with the section's own. `loading` blocks interaction and
 * announces busy, like any other control in the system.
 */
export function AIAction({ label, onPress, loading = false, disabled = false }: AIActionProps) {
  return (
    <button type="button" className={styles.action} disabled={disabled || loading} aria-busy={loading || undefined} onClick={onPress}>
      <svg className={styles.spark} width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
        <path d="M7 1.5c.5 3.6 1.9 5 5.5 5.5-3.6.5-5 1.9-5.5 5.5C6.5 8.9 5.1 7.5 1.5 7 5.1 6.5 6.5 5.1 7 1.5z" fill="currentColor" />
        <path d="M12.5 10.5c.2 1.5.8 2.1 2.3 2.3-1.5.2-2.1.8-2.3 2.3-.2-1.5-.8-2.1-2.3-2.3 1.5-.2 2.1-.8 2.3-2.3z" fill="currentColor" />
      </svg>
      <Text size="sm" weight="semibold" tone="accent">
        {label}
      </Text>
    </button>
  );
}

/**
 * Generated text, in the three shapes it can take. `unavailable` is drawn dashed and says so in
 * words: a provider that is not answering is a state of this panel and never an error on the
 * screen around it, which keeps writing possible while the model is down.
 */
export function AIPanel({ state = 'ready', title, meta, busyLabel = 'Gerando…', children }: AIPanelProps) {
  if (state === 'loading') {
    return (
      <div className={styles.panel} aria-busy="true">
        <span className={styles.busy}>
          <Spinner label={busyLabel} size="sm" />
          {/* The spinner already announces it; hearing the same sentence twice is not more informative. */}
          <Text as="span" size="sm" tone="secondary" aria-hidden="true">
            {busyLabel}
          </Text>
        </span>
        <Skeleton width="90%" height={8} />
        <Skeleton width="70%" height={8} />
      </div>
    );
  }

  if (state === 'unavailable') {
    return (
      <div className={[styles.panel, styles.dashed].join(' ')} role="alert">
        <span className={styles.busy}>
          <span className={styles.exclaim} aria-hidden="true">
            !
          </span>
          <Text as="span" size="sm" tone="secondary">
            {children}
          </Text>
        </span>
      </div>
    );
  }

  return (
    <div className={styles.panel}>
      {title || meta ? (
        <div className={styles.header}>
          <Text as="span" size="xs" tone="tertiary">
            {title}
          </Text>
          {meta ? (
            <Text as="span" size="xs" tone="tertiary" mono>
              {meta}
            </Text>
          ) : null}
        </div>
      ) : null}
      {typeof children === 'string' ? (
        <Text as="div" size="base" tone="secondary">
          {children}
        </Text>
      ) : (
        children
      )}
    </div>
  );
}
