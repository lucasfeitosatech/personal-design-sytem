import { TAB_BAR_HEIGHT, type TabBarContract } from '@lucasfeitosatech/design-core';
import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, View } from 'react-native';
import { springTo } from '../internal/spring';
import { useReduceMotion } from '../internal/useReduceMotion';
import { Text } from '../Text';
import { useTheme } from '../theme/ThemeProvider';
import { PILL, styles } from './styles';

export type TabBarProps = TabBarContract;

const android = Platform.OS === 'android';

/**
 * The bottom tab bar: a pill behind the icon of the section on screen, and it travels to the next
 * one instead of blinking there. Sized by the platform, 60 points above the safe area on iOS and an
 * 80 dp bar on Android. It carries no badge and no counter — see the contract.
 *
 * `safeBottom` comes from the app because the system depends on no safe-area library.
 */
export function TabBar({ items, active, onChange, safeBottom = 0, action }: TabBarProps) {
  const { palette } = useTheme();
  const reduced = useReduceMotion();
  const index = items.findIndex((item) => item.key === active);
  const [width, setWidth] = useState(0);
  // Where the icons sit in the bar, measured once: the pill is behind them, not beside.
  const [iconTop, setIconTop] = useState<number | null>(null);
  const slot = items.length > 0 ? width / items.length : 0;
  const x = useRef(new Animated.Value(0)).current;
  const placed = useRef(false);

  useEffect(() => {
    if (slot === 0 || index < 0) return;
    const to = slot * index + (slot - PILL.width) / 2;
    if (!placed.current || reduced) {
      placed.current = true;
      x.setValue(to);
      return;
    }
    const travel = springTo(x, to);
    travel.start();
    return () => travel.stop();
  }, [index, slot, reduced, x]);

  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.bar,
        { height: (android ? TAB_BAR_HEIGHT.android : TAB_BAR_HEIGHT.ios) + safeBottom, paddingBottom: safeBottom },
        { backgroundColor: palette.surface, borderTopColor: palette.borderSoft },
      ]}
    >
      <View style={styles.slots} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {slot > 0 && index >= 0 && iconTop !== null ? (
          <Animated.View pointerEvents="none" style={[styles.pill, { top: iconTop, backgroundColor: palette.accentSoft, transform: [{ translateX: x }] }]} />
        ) : null}
        {items.map((item) => {
          const selected = item.key === active;
          return (
            <Pressable
              key={item.key}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={item.label}
              onPress={() => onChange(item.key)}
              style={[styles.tab, android ? styles.tabTall : null]}
            >
              {item.icon ? (
                <View style={styles.icon} onLayout={(event) => setIconTop(event.nativeEvent.layout.y)}>
                  {item.icon}
                </View>
              ) : null}
              <Text size="xs" weight={selected ? 'semibold' : 'medium'} tone={selected ? 'accent' : 'tertiary'} lines={1} maxFontSizeMultiplier={1.2} style={styles.label}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
}
