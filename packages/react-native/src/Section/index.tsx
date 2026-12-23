import type { SectionContract } from '@lucasfeitosatech/design-core';
import { View, type ViewProps } from 'react-native';
import { Card } from '../Card';
import { Text } from '../Text';
import { useTheme } from '../theme/ThemeProvider';
import { styles } from './styles';

export type SectionProps = Omit<ViewProps, 'children'> & SectionContract;

/** A titled block. Sentence case heading, its count beside it, one quiet action (D-18). */
export function Section({ title, meta, action, variant = 'card', style, children, ...rest }: SectionProps) {
  const { palette } = useTheme();
  // A figure is set as text on the title's line; anything drawn (a ring, a chip) is centred on it.
  const written = typeof meta === 'string' || typeof meta === 'number';
  const header = (
    <View style={styles.header}>
      <View style={[styles.heading, written ? null : styles.centred]}>
        <Text size="lg" weight="semibold" accessibilityRole="header">
          {title}
        </Text>
        {written ? (
          <Text size="sm" tone="tertiary" mono>
            {meta}
          </Text>
        ) : (
          meta ?? null
        )}
      </View>
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
  if (variant === 'plain') {
    return (
      <View style={[styles.section, styles.plain, { borderTopColor: palette.border }, style]} {...rest}>
        {header}
        {children}
      </View>
    );
  }
  return (
    <Card style={[styles.section, style]} {...rest}>
      {header}
      {children}
    </Card>
  );
}
