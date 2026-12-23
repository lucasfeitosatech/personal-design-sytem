import { LIST_ROW_MIN_HEIGHT, type ListRowContract } from '@lucasfeitosatech/design-core';
import { Children, isValidElement, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { Glyph } from '../internal/Glyph';
import { Text } from '../Text';
import { useTheme } from '../theme/ThemeProvider';
import { styles } from './styles';

export type ListRowProps = ListRowContract & {
  /**
   * Replaces the composed announcement. Pass it when the row carries non-textual state the
   * composition cannot read — a `trailing` with a `Chip` is the common case.
   */
  accessibilityLabel?: string;
  /** The row opens something under itself instead of leading away: the chevron points down, and up once it is open. */
  expanded?: boolean;
};

/**
 * A row that leads somewhere: injected icon, label, mono meta, chevron. The whole row is the target,
 * which is why the minimum height is above the 44 pt rule and not equal to it.
 */
export function ListRow({ label, icon, meta, detail, trailing, onPress, disabled = false, accessibilityLabel, expanded }: ListRowProps) {
  const { palette } = useTheme();
  // The row announces what it shows: label, detail and a textual meta — string or number, never a
  // node stringified. Anything else the row renders but cannot read stays out of the name; that
  // content is what the explicit `accessibilityLabel` exists for.
  const announced = [label, typeof detail === 'string' ? detail : null, typeof meta === 'string' || typeof meta === 'number' ? String(meta) : null].filter(
    (part): part is string => part !== null && part !== '',
  );
  const announce = accessibilityLabel ?? (announced.length > 1 ? announced.join(', ') : undefined);

  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityState={{ disabled, expanded }}
      accessibilityLabel={announce}
      disabled={disabled || !onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.row, { minHeight: LIST_ROW_MIN_HEIGHT }, pressed ? { backgroundColor: palette.surfaceMuted } : null, disabled ? styles.disabled : null]}
    >
      {icon ? <View style={[styles.icon, { backgroundColor: palette.accentSoft }]}>{icon}</View> : null}
      <View style={styles.main}>
        <Text maxFontSizeMultiplier={1.2}>
          {label}
        </Text>
        {detail ? (
          <Text size="sm" tone="tertiary" maxFontSizeMultiplier={1.2}>
            {detail}
          </Text>
        ) : null}
      </View>
      {meta !== undefined && meta !== null ? (
        <Text size="sm" tone="secondary" mono maxFontSizeMultiplier={1.2}>
          {meta}
        </Text>
      ) : null}
      {trailing === 'chevron' || (trailing === undefined && onPress) ? (
        <View style={expanded === undefined ? null : expanded ? styles.up : styles.down}>
          <Glyph name="chevronRight" size={18} color={palette.textTertiary} />
        </View>
      ) : trailing === 'none' ? null : (
        trailing
      )}
    </Pressable>
  );
}

/**
 * The list the rows sit in: it draws the hairline between them, so no row has to know whether it is
 * the first one. Rows inside a flush Card, as every screen of the product uses them.
 */
export function List({ children }: { children?: ReactNode }) {
  const { palette } = useTheme();
  const rows = Children.toArray(children).filter(isValidElement);
  return (
    <View>
      {rows.map((row, index) => (
        <View key={row.key ?? index} style={index === 0 ? null : [styles.separated, { borderTopColor: palette.borderSoft }]}>
          {row}
        </View>
      ))}
    </View>
  );
}
