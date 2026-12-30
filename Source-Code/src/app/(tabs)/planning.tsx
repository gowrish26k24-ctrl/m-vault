import { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { Panel } from '@/components/ui/Panel';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { TaskRow } from '@/components/ui/TaskRow';
import { colors, spacing } from '@/constants/theme';
import { initialTasks } from '@/features/planning/data/tasks';

export default function PlanningScreen() {
  const [tasks, setTasks] = useState(initialTasks);
  const completedCount = useMemo(() => tasks.filter((task) => task.completed).length, [tasks]);

  function toggleTask(id: string) {
    setTasks((current) =>
      current.map((task) => task.id === id ? { ...task, completed: !task.completed } : task),
    );
  }

  return (
    <Screen>
      <ScreenHeader title="Planning" />
      <Panel>
        <View style={styles.progressHeader}>
          <View style={styles.progressCopy}>
            <Text style={styles.progressTitle}>A little at a time</Text>
            <Text style={styles.detail}>{completedCount} of {tasks.length} featured tasks complete</Text>
          </View>
          <Text style={styles.progressValue}>{Math.round((completedCount / tasks.length) * 100)}%</Text>
        </View>
        <ProgressBar value={(completedCount / tasks.length) * 100} />
      </Panel>
      <View style={styles.section}>
        <SectionTitle title="Your checklist" detail="Tap a task to update it" />
        <Panel>
          {tasks.map((task) => <TaskRow key={task.id} task={task} onToggle={toggleTask} />)}
        </Panel>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() => Alert.alert('Add a task', 'Task creation will be connected to your wedding workspace.')}
        style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}>
        <Text style={styles.addIcon}>＋</Text>
        <Text style={styles.addText}>Add a planning task</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  progressCopy: {
    gap: 5,
  },
  progressTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
  },
  detail: {
    color: colors.textMuted,
    fontSize: 12,
  },
  progressValue: {
    color: colors.primary,
    fontSize: 17,
    fontWeight: '700',
  },
  section: {
    gap: spacing.sm,
  },
  addButton: {
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: colors.primarySoft,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  addIcon: {
    color: colors.primary,
    fontSize: 20,
    fontWeight: '600',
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
