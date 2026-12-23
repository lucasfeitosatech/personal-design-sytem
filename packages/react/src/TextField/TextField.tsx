import type { FieldContract, TextFieldContract } from '@lucasfeitosatech/design-core';
import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { Field } from '../Field';
import styles from './TextField.module.css';

export type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'size' | 'value' | 'readOnly' | 'prefix'> &
  Omit<FieldContract, 'children'> &
  TextFieldContract & {
    /** Static text inside the frame, before the value. */
    prefix?: ReactNode;
    /** Control inside the frame, after the value: a unit, a clear button, a reveal toggle. */
    suffix?: ReactNode;
  };

/**
 * Single-line text entry with a floating label.
 *
 * The float is CSS only, driven by `:focus` and `:not(:placeholder-shown)`, so it also catches
 * autofill, which a JavaScript `onChange` never sees. That is why the placeholder defaults to a
 * single space: an empty placeholder would make the input look filled from the first paint.
 */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, hideLabel = false, hint, error, required, disabled, size = 'md', secret = false, mode, mono = false, align = 'left', readOnly, prefix, suffix, className, value, onChange, onValueChange, placeholder = ' ', ...rest },
  ref,
) {
  return (
    <Field label={label} hideLabel hint={hint} error={error} required={required} disabled={disabled}>
      {(control) => (
        <div
          className={[styles.frame, styles[size], error ? styles.invalid : '', disabled ? styles.disabled : '', prefix ? styles.hasPrefix : '', hideLabel ? styles.bare : '', className ?? '']
            .filter(Boolean)
            .join(' ')}
        >
          {prefix ? (
            <span className={styles.affix} aria-hidden="true">
              {prefix}
            </span>
          ) : null}
          <input
            ref={ref}
            className={[styles.input, mono ? styles.mono : '', align === 'right' ? styles.right : ''].filter(Boolean).join(' ')}
            type={secret ? 'password' : 'text'}
            inputMode={mode}
            readOnly={readOnly}
            value={value}
            placeholder={placeholder}
            onChange={(event) => {
              onChange?.(event);
              onValueChange?.(event.target.value);
            }}
            {...control}
            {...rest}
          />
          {/* What is seen; the field's own label is what names the control. */}
          {hideLabel ? null : (
            <span className={styles.label} aria-hidden="true">
              {label}
              {required ? ' *' : ''}
            </span>
          )}
          {suffix ? <span className={styles.affix}>{suffix}</span> : null}
          {/* Draws the border. The legend cuts the notch the floating label sits in. */}
          <fieldset className={styles.outline} aria-hidden="true">
            {hideLabel ? null : (
              <legend className={styles.legend}>
                <span>
                  {label}
                  {required ? ' *' : ''}
                </span>
              </legend>
            )}
          </fieldset>
        </div>
      )}
    </Field>
  );
});
