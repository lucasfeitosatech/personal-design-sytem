import type { RefObject } from 'react';
import { Pressable, View, type GestureResponderHandlers, type ViewInstance } from 'react-native';
import { Glyph } from '../internal/Glyph';
import { Text } from '../Text';
import { useTheme } from '../theme/ThemeProvider';
import { styles } from './styles';

export type SheetHeaderProps = {
  title?: string;
  subtitle?: string;
  closeLabel?: string;
  busy: boolean;
  hasBody: boolean;
  headingRef: RefObject<ViewInstance | null>;
  panHandlers: GestureResponderHandlers;
  onRequestClose: () => void;
};

/**
 * Unified draggable header: grab handle on top, then title/subtitle and the 44pt close button on
 * the same line. Sheets that pass no title still get the handle (and the close row when labelled).
 */
export function SheetHeader({
  title,
  subtitle,
  closeLabel,
  busy,
  hasBody,
  headingRef,
  panHandlers,
  onRequestClose,
}: SheetHeaderProps) {
  const { palette } = useTheme();
  const hasHeading = title !== undefined || subtitle !== undefined;

  return (
    <View
      style={[
        styles.header,
        hasHeading
          ? hasBody
            ? styles.headerWithBody
            : styles.headerCompactBottom
          : closeLabel
            ? styles.headerCloseOnly
            : styles.headerHandleOnly,
      ]}
      {...panHandlers}
    >
      <View style={[styles.handleRow, !hasHeading && !closeLabel ? styles.handleRowBare : null]}>
        <View style={[styles.handle, { backgroundColor: palette.border }]} />
      </View>

      {hasHeading ? (
        <View style={styles.headerRow}>
          <View ref={headingRef} collapsable={false} style={styles.heading}>
            {title ? (
              <Text size="xl" weight="bold" accessibilityRole="header">
                {title}
              </Text>
            ) : null}
            {subtitle ? (
              <Text size="sm" tone="secondary">
                {subtitle}
              </Text>
            ) : null}
          </View>
          {closeLabel ? <CloseButton label={closeLabel} busy={busy} aligned onPress={onRequestClose} /> : null}
        </View>
      ) : closeLabel ? (
        <View style={styles.closeOnlyRow}>
          <CloseButton label={closeLabel} busy={busy} onPress={onRequestClose} />
        </View>
      ) : null}
    </View>
  );
}

function CloseButton({
  label,
  busy,
  aligned = false,
  onPress,
}: {
  label: string;
  busy: boolean;
  aligned?: boolean;
  onPress: () => void;
}) {
  const { palette } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: busy, busy }}
      disabled={busy}
      onPress={onPress}
      style={[styles.close, aligned ? styles.closeAligned : null]}
    >
      {({ pressed }) => (
        <View
          style={[
            styles.closeDisc,
            { backgroundColor: !busy && pressed ? palette.border : palette.surfaceRaised },
            busy ? styles.closeBusy : null,
          ]}
        >
          <Glyph
            name="close"
            size={16}
            color={busy ? palette.textDisabled : palette.textSecondary}
            weight={2.4}
          />
        </View>
      )}
    </Pressable>
  );
}
