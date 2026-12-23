import type { ModalContract } from '@lucasfeitosatech/design-core';
import { space } from '@lucasfeitosatech/design-tokens';
import { StyleSheet, View } from 'react-native';
import { Button } from '../Button';
import { Sheet } from '../Sheet';
import { Text } from '../Text';

export type ModalProps = ModalContract & {
  /** Bottom inset, passed through to the sheet. */
  safeBottom?: number;
  /** Top inset, passed through to the sheet. */
  safeTop?: number;
  /** Draws a close button on the title line. */
  closeLabel?: string;
  /** Fires once per opening after the exit ends and the native modal has dismissed. */
  onClosed?: () => void;
  /** Blocks dismissal gestures while true. Defaults to `primaryAction.loading`. */
  busy?: boolean;
};

/**
 * A decision, as a bottom sheet.
 *
 * The actions are stacked full width with the primary above the secondary, because a thumb reaches
 * the bottom of the screen and not a row of small buttons at the top right. Tapping the scrim is
 * the same as the secondary action, which is the phone's equivalent of Escape.
 */
export function Modal({
  open,
  title,
  body,
  primaryAction,
  secondaryAction,
  onClose,
  alert = false,
  safeBottom,
  safeTop,
  closeLabel,
  onClosed,
  busy,
}: ModalProps) {
  const isBusy = busy ?? Boolean(primaryAction.loading);
  const secondaryDisabled = secondaryAction?.disabled ?? isBusy;

  return (
    <Sheet
      open={open}
      onRequestClose={onClose}
      onClosed={onClosed}
      title={title}
      closeLabel={closeLabel}
      busy={isBusy}
      safeBottom={safeBottom}
      safeTop={safeTop}
      accessibilityLabel={title}
      alert={alert}
      footer={
        <View style={styles.actions}>
          <Button
            variant={primaryAction.variant ?? (alert ? 'danger' : 'primary')}
            loading={primaryAction.loading}
            disabled={primaryAction.disabled}
            onPress={primaryAction.disabled ? undefined : primaryAction.onPress}
            block
          >
            {primaryAction.label}
          </Button>
          {secondaryAction ? (
            <Button
              variant="ghost"
              loading={secondaryAction.loading}
              disabled={secondaryDisabled}
              onPress={secondaryDisabled ? undefined : secondaryAction.onPress ?? onClose}
              block
            >
              {secondaryAction.label}
            </Button>
          ) : null}
        </View>
      }
    >
      {body ? (
        typeof body === 'string' ? (
          <Text size="base" tone="secondary">
            {body}
          </Text>
        ) : (
          body
        )
      ) : null}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  actions: { gap: space[2] },
});
