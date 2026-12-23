import { SURFACE_TONE_TOKEN, type CardContract } from '@lucasfeitosatech/design-core';
import { View, type ViewProps } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { styles } from './styles';

export type CardProps = ViewProps & CardContract;

/** A surface lighter than the ground it sits on, with no outline and no shadow: the planes do the work. */
export function Card({ tone = 'default', flush = false, style, children, ...rest }: CardProps) {
  const { palette } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: palette[SURFACE_TONE_TOKEN[tone]] }, flush ? styles.flush : null, style]} {...rest}>
      {children}
    </View>
  );
}
