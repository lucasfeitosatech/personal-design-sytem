import type { EmptyStateContract } from '@lucasfeitosatech/design-core';
import { View } from 'react-native';
import { Text } from '../Text';
import { useTheme } from '../theme/ThemeProvider';
import { styles } from './styles';

export type EmptyStateProps = EmptyStateContract;

/** Nothing to show, or something failed. Always offers one way out. */
export function EmptyState({ title, body, tone = 'default', actions }: EmptyStateProps) {
  const { palette } = useTheme();
  const isError = tone === 'error';
  return (
    <View
      accessibilityLiveRegion={isError ? 'polite' : 'none'}
      style={[styles.empty, { backgroundColor: isError ? palette.overdueSoft : palette.surface }]}
    >
      <Text size="lg" weight="semibold" tone={isError ? 'danger' : 'default'}>
        {title}
      </Text>
      {body ? (
        <Text size="base" tone="secondary">
          {body}
        </Text>
      ) : null}
      {actions ? <View style={styles.actions}>{actions}</View> : null}
    </View>
  );
}
