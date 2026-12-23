import type { AffirmationCardContract } from '@lucasfeitosatech/design-core';
import { motion } from '@lucasfeitosatech/design-tokens';
import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { Glyph } from '../internal/Glyph';
import { useReduceMotion } from '../internal/useReduceMotion';
import { Reveal } from '../Reveal';
import { Text } from '../Text';
import { useTheme } from '../theme/ThemeProvider';
import { styles } from './styles';

export type AffirmationCardProps = AffirmationCardContract;

/**
 * A sentence with its origin. With `onToggle` the card is a disclosure and the source is what the
 * disclosure reveals; without it the source stays visible. The excerpt is quoted because it is a
 * quotation: the person has to be able to recognise their own words in it.
 */
export function AffirmationCard({ text, source, collapsedHint, expanded = false, onToggle, actions }: AffirmationCardProps) {
  const { palette } = useTheme();
  const collapsible = Boolean(onToggle);
  const open = !collapsible || expanded;
  const closedWithHint = collapsible && !expanded && Boolean(collapsedHint);

  const excerpt = source ? (
    <View style={[styles.source, { borderLeftColor: palette.accent }]}>
      <Text size="xs" tone="tertiary" mono maxFontSizeMultiplier={1.2}>
        {source.label}
      </Text>
      <Text size="sm" tone="secondary" maxFontSizeMultiplier={1.2}>
        {`“${source.excerpt}”`}
      </Text>
    </View>
  ) : null;

  const body = (
    <>
      <Text size="lg" weight="medium" maxFontSizeMultiplier={1.2}>
        {text}
      </Text>
      {open && excerpt ? collapsible ? <Reveal>{excerpt}</Reveal> : excerpt : null}
      {collapsible && collapsedHint ? (
        <View style={styles.hint}>
          <Text size="sm" tone="tertiary" maxFontSizeMultiplier={1.2}>
            {collapsedHint}
          </Text>
          <Turning open={expanded}>
            <Glyph name="chevronDown" size={16} color={palette.textTertiary} />
          </Turning>
        </View>
      ) : null}
    </>
  );

  return (
    <View style={[styles.card, { backgroundColor: palette.accentTint }]}>
      {collapsible ? (
        <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={onToggle} style={styles.disclosure}>
          {body}
        </Pressable>
      ) : (
        body
      )}
      {actions ? <View style={[styles.actions, closedWithHint ? styles.actionsClosed : null]}>{actions}</View> : null}
    </View>
  );
}

function Turning({ open, children }: { open: boolean; children: ReactNode }) {
  const reduced = useReduceMotion();
  const turn = useRef(new Animated.Value(open ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) {
      turn.setValue(open ? 1 : 0);
      return;
    }
    const move = Animated.timing(turn, { toValue: open ? 1 : 0, duration: motion.base, useNativeDriver: true });
    move.start();
    return () => move.stop();
  }, [open, reduced, turn]);
  return <Animated.View style={{ transform: [{ rotate: turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }) }] }}>{children}</Animated.View>;
}
