import { StyleSheet, View } from 'react-native';

import { colors } from '@/constants/theme';

export function ProgressBar({ value, color = colors.primary }: { value: number; color?: string }) {
  const boundedValue = Math.min(100, Math.max(0, value));

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: boundedValue }}
      style={styles.track}>
      <View style={[styles.fill, { width: `${boundedValue}%`, backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 8,
    borderRadius: 8,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 8,
  },
});
