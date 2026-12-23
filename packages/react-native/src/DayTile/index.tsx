import { DAY_TILE_SIZE, DAY_TILE_TONE_TOKEN, type DayTileContract } from '@lucasfeitosatech/design-core';
import { StyleSheet, View } from 'react-native';
import { Text } from '../Text';
import { useTheme } from '../theme/ThemeProvider';

export type DayTileProps = DayTileContract;

/** A date as a small block: the day large, one short word under it. It leads a row as an icon would. */
export function DayTile({ day, caption, tone = 'neutral', label }: DayTileProps) {
  const { palette } = useTheme();
  const token = DAY_TILE_TONE_TOKEN[tone];
  return (
    <View
      accessible={label !== undefined}
      accessibilityRole={label ? 'image' : undefined}
      accessibilityLabel={label}
      accessibilityElementsHidden={label === undefined}
      importantForAccessibility={label === undefined ? 'no-hide-descendants' : 'yes'}
      style={[styles.tile, { backgroundColor: palette[token.background] }]}
    >
      {/* The tile keeps its size, so its type grows only as far as the block allows. */}
      <Text size="lg" weight="bold" mono maxFontSizeMultiplier={1.1} style={[styles.day, { color: palette[token.text] }]}>
        {day}
      </Text>
      <Text size="xs" weight="medium" maxFontSizeMultiplier={1.1} style={[styles.caption, { color: palette[token.caption] }]}>
        {caption}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { flexShrink: 0, width: DAY_TILE_SIZE, height: DAY_TILE_SIZE, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  day: { fontSize: 18, lineHeight: 21 },
  caption: { fontSize: 12, lineHeight: 14 },
});
