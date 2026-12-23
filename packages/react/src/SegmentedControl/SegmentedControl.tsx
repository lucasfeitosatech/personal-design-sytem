import type { SegmentedControlContract } from '@lucasfeitosatech/design-core';
import { useId, type CSSProperties } from 'react';
import { Text } from '../Text';
import styles from './SegmentedControl.module.css';

export type SegmentedControlProps = SegmentedControlContract;

/**
 * One of a few, all in sight, with a thumb that travels to the option taken.
 *
 * Radios underneath: the arrows move between the options and the reader says "2 de 3". Every
 * option has the same width, which is what lets the thumb move with a transform alone.
 */
export function SegmentedControl({ value, onValueChange, options, label, hideLabel = false, stretch = false, disabled = false }: SegmentedControlProps) {
  const id = useId();
  const index = options.findIndex((option) => option.value === value);
  return (
    <div className={[styles.group, stretch ? styles.stretch : ''].filter(Boolean).join(' ')}>
      <span id={`${id}-label`} className={hideLabel ? 'ds-visually-hidden' : undefined}>
        <Text size="sm" tone="secondary" weight="medium">
          {label}
        </Text>
      </span>
      <div
        role="radiogroup"
        aria-labelledby={`${id}-label`}
        aria-disabled={disabled || undefined}
        className={[styles.track, disabled ? styles.disabled : ''].filter(Boolean).join(' ')}
        style={{ '--ds-count': options.length, '--ds-index': Math.max(index, 0) } as CSSProperties}
      >
        {/* Nothing taken yet is a state: the thumb only shows when there is an option under it. */}
        {index >= 0 ? <span className={styles.thumb} aria-hidden="true" /> : null}
        {options.map((option) => (
          <label key={option.value} className={styles.option}>
            <input
              type="radio"
              name={id}
              className={styles.input}
              value={option.value}
              checked={option.value === value}
              disabled={disabled || option.disabled}
              onChange={() => onValueChange(option.value)}
            />
            <span className={styles.label}>{option.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
