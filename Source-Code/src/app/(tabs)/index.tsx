import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { MetricCard } from '@/components/ui/MetricCard';
import { Panel } from '@/components/ui/Panel';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { TaskRow } from '@/components/ui/TaskRow';
import { colors, spacing } from '@/constants/theme';
import { initialTasks } from '@/features/planning/data/tasks';
import { daysUntil, formatCurrency } from '@/lib/format';

const weddingDate = new Date(2027, 9, 16);
const totalBudget = 30_000;
const spent = 17_850;
const completedTasks = initialTasks.filter((task) => task.completed).length;
const totalTasks = initialTasks.length;

export default function HomeScreen() {
  return (
    <Screen>
      <ScreenHeader title="Your wedding" />
      <View style={styles.hero}>
        <View style={styles.heroText}>
          <Text style={styles.heroEyebrow}>YOUR CELEBRATION</Text>
          <Text style={styles.couple}>Maya & Jordan</Text>
          <Text style={styles.date}>Saturday, October 16, 2027</Text>
        </View>
        <View style={styles.countdown}>
          <Text style={styles.days}>{daysUntil(weddingDate)}</Text>
          <Text style={styles.daysLabel}>DAYS TO GO</Text>
        </View>
      </View>

      <Panel>
        <View style={styles.progressHeader}>
          <SectionTitle title="Planning progress" />
          <Text style={styles.progressPercent}>{Math.round((completedTasks / totalTasks) * 100)}%</Text>
        </View>
        <ProgressBar value={(completedTasks / totalTasks) * 100} />
        <Text style={styles.muted}>{completedTasks} of {totalTasks} checklist items complete</Text>
      </Panel>

      <View style={styles.metrics}>
        <MetricCard label="Guest responses" value="86 / 120" note="72% have replied" />
        <MetricCard
          label="Budget used"
          value={formatCurrency(spent)}
          note={`${formatCurrency(totalBudget - spent)} remaining`}
          tone="sage"
        />
      </View>

      <View style={styles.section}>
        <SectionTitle title="Coming up" detail="Your next steps" />
        <Panel>
          {initialTasks.slice(0, 3).map((task) => <TaskRow key={task.id} task={task} />)}
          <Link href="/planning" asChild>
            <Pressable style={({ pressed }) => [styles.linkButton, pressed && styles.pressed]}>
              <Text style={styles.linkText}>View planning checklist</Text>
              <Text style={styles.arrow}>›</Text>
            </Pressable>
          </Link>
        </Panel>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    minHeight: 178,
    borderRadius: 24,
    padding: spacing.lg,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  heroText: {
    flex: 1,
    gap: 8,
  },
  heroEyebrow: {
    color: '#F2DDE1',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.8,
  },
  couple: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: '700',
    letterSpacing: -0.7,
  },
  date: {
    color: '#F4E8E9',
    fontSize: 12,
  },
  countdown: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: '#FFFFFF1F',
    borderWidth: 1,
    borderColor: '#FFFFFF4D',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  days: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '700',
  },
  daysLabel: {
    color: '#F2DDE1',
    fontSize: 7,
    fontWeight: '700',
    letterSpacing: 1,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressPercent: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '700',
  },
  muted: {
    color: colors.textMuted,
    fontSize: 12,
  },
  metrics: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  section: {
    gap: spacing.sm,
  },
  linkButton: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  linkText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  arrow: {
    color: colors.primary,
    fontSize: 24,
    lineHeight: 24,
  },
  pressed: {
    opacity: 0.65,
  },
});
