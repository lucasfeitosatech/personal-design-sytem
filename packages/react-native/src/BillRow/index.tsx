import { BILL_ROW_MIN_HEIGHT, type BillRowContract } from '@lucasfeitosatech/design-core';
import { Animated, Pressable, useWindowDimensions, View } from 'react-native';
import { Chip } from '../Chip';
import { DayTile } from '../DayTile';
import { CheckMark, PopMark, useTurnedOn } from '../internal/CheckMark';
import { Glyph } from '../internal/Glyph';
import { usePressScale } from '../internal/usePressScale';
import { Text } from '../Text';
import { useTheme } from '../theme/ThemeProvider';
import { RING, styles } from './styles';

export type BillRowProps = BillRowContract;

/** The narrowest screen, at the default type size, where the name and the figure still share a line. */
const SIDE_BY_SIDE = 340;

/**
 * A row that is read, with one control at its end. The day leads, the name stands against the
 * figure, and what the date means opens the line under them. The control is the check itself: an
 * empty ring waits, a filled one is done.
 *
 * Without `onPressBody` the row itself is not pressable: it leads nowhere, and a row that both reads
 * and navigates makes the control beside it ambiguous. With it the body becomes a second target —
 * two buttons, each announced on its own — because one target that reads and navigates is not
 * reachable by a screen reader that wants the details without paying.
 */
export function BillRow({ name, day, status, when, meta, amount, action, muted = false, onPressBody, bodyLabel, leads = false }: BillRowProps) {
  const { palette } = useTheme();
  // Body and label together make the body a target; one without the other is a button with no name.
  const bodyIsTarget = onPressBody !== undefined && bodyLabel !== undefined;
  // The body reads what it shows: the name it was given, then day, state, details and figure.
  // `bodyLabel` already carries the bill's name, so the name is never repeated.
  const announced = [bodyLabel, day?.label, status?.label, when?.label, meta, amount].filter((part): part is string => part !== undefined && part !== '').join(', ');
  const tone = muted ? 'secondary' : 'default';
  // With larger type the figure leaves the name too little room, and it would break in the middle of the word.
  const { width, fontScale } = useWindowDimensions();
  const stacked = width < SIDE_BY_SIDE * Math.min(Math.max(fontScale, 1), 1.2);

  const body = (
    <>
      {day ? <DayTile {...day} label={bodyIsTarget ? undefined : day.label} /> : null}
      <View style={styles.main}>
        <View style={stacked ? null : styles.top}>
          <Text size="base" weight="medium" tone={tone} maxFontSizeMultiplier={1.2} style={stacked ? null : styles.name}>
            {name}
          </Text>
          <Text size="md" weight="semibold" mono tone={tone} maxFontSizeMultiplier={1.2} style={stacked ? null : styles.amount}>
            {amount}
          </Text>
        </View>
        {status || when || meta ? (
          <View style={styles.details}>
            {status ? <Chip label={status.label} tone={status.tone} /> : null}
            {when || meta ? (
              <Text size="sm" tone="tertiary" mono maxFontSizeMultiplier={1.2} style={styles.detail}>
                {when ? (
                  <Text size="sm" weight="medium" tone={when.tone ?? 'secondary'} maxFontSizeMultiplier={1.2}>
                    {when.label}
                  </Text>
                ) : null}
                {when && meta ? ' · ' : null}
                {meta}
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>
      {leads ? <Glyph name="chevronRight" size={18} color={palette.textTertiary} weight={2} /> : null}
    </>
  );

  return (
    <View style={[styles.row, { minHeight: BILL_ROW_MIN_HEIGHT }]}>
      {bodyIsTarget ? (
        <Pressable
          accessible
          accessibilityRole="button"
          accessibilityLabel={announced}
          onPress={onPressBody}
          style={({ pressed }) => [styles.body, action ? null : styles.alone, pressed ? { backgroundColor: palette.surfaceMuted } : null]}
        >
          {body}
        </Pressable>
      ) : (
        <View style={[styles.body, action ? null : styles.alone]}>{body}</View>
      )}
      {action ? <Ring {...action} /> : null}
    </View>
  );
}

function Ring({ label, onPress, icon, done = false, disabled = false, expanded }: NonNullable<BillRowContract['action']>) {
  const { palette } = useTheme();
  // A list that loads paid stays settled; only a new `done` pops and draws.
  const turnCount = useTurnedOn(done);
  const press = usePressScale(0.88);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, checked: done, expanded }}
      disabled={disabled}
      onPress={onPress}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      style={[styles.action, disabled && !done ? styles.disabled : null]}
    >
      {({ pressed }) => (
        <Animated.View style={press.style}>
          {/* The key remounts the ring on every new settlement, which replays the pop and the draw. */}
          <PopMark
            key={turnCount}
            animate={turnCount > 0}
            size={RING}
            style={[
              styles.ring,
              {
                backgroundColor: done ? palette.accent : pressed ? palette.accentSoft : 'transparent',
                borderColor: done || pressed ? palette.accent : palette.pending,
              },
            ]}
          >
            {icon ?? (done ? <CheckMark animate={turnCount > 0} color={palette.onAccent} /> : null)}
          </PopMark>
        </Animated.View>
      )}
    </Pressable>
  );
}
