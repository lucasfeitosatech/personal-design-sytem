import { formatPeriod, periodDigits, type PeriodInputContract } from '@lucasfeitosatech/design-core';
import { forwardRef, type ComponentRef } from 'react';
import { type TextInput } from 'react-native';
import { TextField, type TextFieldProps } from '../TextField';

export type PeriodInputProps = PeriodInputContract & {
  onFocus?: TextFieldProps['onFocus'];
  onBlur?: TextFieldProps['onBlur'];
  /** @deprecated Kept accepted so existing callers keep compiling; it has no effect. */
  surfaceBehind?: string;
};

/** Month and year in the Brazilian order, on the number pad. */
export const PeriodInput = forwardRef<ComponentRef<typeof TextInput>, PeriodInputProps>(function PeriodInput(
  { value = '', onValueChange, placeholder = 'MM/AAAA', ...rest },
  ref,
) {
  return (
    <TextField
      ref={ref}
      {...rest}
      mono
      mode="numeric"
      maxLength={7}
      placeholder={placeholder}
      value={formatPeriod(value)}
      onValueChange={(next) => onValueChange?.(periodDigits(next))}
    />
  );
});
