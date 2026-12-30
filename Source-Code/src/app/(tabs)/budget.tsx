import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { Panel } from '@/components/ui/Panel';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { colors, spacing } from '@/constants/theme';
import { budgetLines } from '@/features/budget/data/budget';
import { formatCurrency } from '@/lib/format';

const totalBudget = budgetLines.reduce((total, line) => total + line.planned, 0);
const spent = budgetLines.reduce((total, line) => total + line.spent, 0);

export default function BudgetScreen() {
  return (
    <Screen>
      <ScreenHeader title="Budget" />
      <View style={styles.hero}>
        <Text style={styles.label}>TOTAL SPENT</Text>
        <Text style={styles.spent}>{formatCurrency(spent)}</Text>
        <Text style={styles.remaining}>{formatCurrency(totalBudget - spent)} remaining of {formatCurrency(totalBudget)}</Text>
        <ProgressBar value={(spent / totalBudget) * 100} color="#F0C8C1" />
      </View>
      <View style={styles.section}>
        <SectionTitle title="By category" detail="Demo plan" />
        <Panel>
          {budgetLines.map((line) => (
            <View key={line.id} style={styles.category}>
              <View style={styles.categoryHeading}>
                <Text style={styles.categoryName}>{line.category}</Text>
                <Text style={styles.amount}>
                  {formatCurrency(line.spent)} <Text style={styles.planned}>/ {formatCurrency(line.planned)}</Text>
                </Text>
              </View>
              <ProgressBar value={(line.spent / line.planned) * 100} />
            </View>
          ))}
        </Panel>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() => Alert.alert('Add an expense', 'Expense tracking will be connected to your wedding workspace.')}
        style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}>
        <Text style={styles.addText}>＋  Add an expense</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    minHeight: 186,
    borderRadius: 24,
    backgroundColor: colors.primary,
    padding: spacing.lg,
    justifyContent: 'center',
    gap: spacing.md,
  },
  label: {
    color: '#F2DDE1',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.7,
  },
  spent: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '700',
    letterSpacing: -1,
  },
  remaining: {
    color: '#F4E8E9',
    fontSize: 12,
  },
  section: {
    gap: spacing.sm,
  },
  category: {
    gap: 10,
    paddingVertical: 5,
  },
  categoryHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  categoryName: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
  },
  amount: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '600',
  },
  planned: {
    color: colors.textMuted,
    fontWeight: '400',
  },
  addButton: {
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.7,
  },
});
