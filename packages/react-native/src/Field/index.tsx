import type { FieldContract } from '@lucasfeitosatech/design-core';
import { useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { Collapse } from '../Collapse';
import { Text } from '../Text';
import { styles } from './styles';

const ERROR_DURATION = 200;

/** What the control needs to be reachable and described, in native terms. */
export type FieldControlProps = {
  accessibilityLabel: string;
  accessibilityHint: string | undefined;
  'aria-invalid': true | undefined;
  editable: boolean;
};

export type FieldProps = Omit<FieldContract, 'children'> & {
  children: (control: FieldControlProps) => ReactNode;
};

/**
 * Label, hint and error around a control. There is no `htmlFor` on a device: the control carries
 * the label itself, so the visible label is decorative and hidden from the reader to avoid a
 * double announcement.
 *
 * The error opens below the control via `Collapse` and keeps the hint hidden until its exit ends,
 * so the hint never stacks under a closing error.
 */
export function Field({ label, hideLabel = false, hint, error, required, disabled, children }: FieldProps) {
  const hasError = Boolean(error);
  const [errorMounted, setErrorMounted] = useState(hasError);
  if (hasError && !errorMounted) {
    setErrorMounted(true);
  }

  return (
    <View style={styles.field}>
      {!hideLabel ? (
        <Text
          size="sm"
          tone="secondary"
          weight="medium"
          style={styles.label}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {label}
          {required ? ' *' : ''}
        </Text>
      ) : null}
      {children({
        accessibilityLabel: required ? `${label}, obrigatório` : label,
        accessibilityHint: error ?? hint,
        'aria-invalid': error ? true : undefined,
        editable: !disabled,
      })}
      <Collapse open={hasError} duration={ERROR_DURATION} onClosed={() => setErrorMounted(false)}>
        {error ? (
          <View style={styles.message}>
            <Text size="xs" tone="danger" accessibilityLiveRegion="polite">
              {error}
            </Text>
          </View>
        ) : null}
      </Collapse>
      {!hasError && !errorMounted && hint ? (
        <Text
          size="xs"
          tone="tertiary"
          style={styles.hint}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          {hint}
        </Text>
      ) : null}
    </View>
  );
}
