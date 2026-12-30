import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing } from '@/constants/theme';

type MetricCardProps = {
  label: string;
  value: string;
  note: string;
  tone?: 'rose' | 'sage';
};

export function MetricCard({ label, value, note, tone = 'rose' }: MetricCardProps) {
  return (
    <View style={[styles.card, tone === 'sage' && styles.sage]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.note}>{note}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 112,
    padding: spacing.md,
    borderRadius: 18,
    backgroundColor: colors.primarySoft,
    justifyContent: 'space-between',
  },
  sage: {
    backgroundColor: colors.successSoft,
  },
  label: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  value: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  note: {
    color: colors.textMuted,
    fontSize: 11,
  },
});
