import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/theme';

export type Task = {
  id: string;
  title: string;
  category: string;
  due: string;
  completed: boolean;
};

type TaskRowProps = {
  task: Task;
  onToggle?: (id: string) => void;
};

export function TaskRow({ task, onToggle }: TaskRowProps) {
  const content = (
    <>
      <View style={[styles.checkbox, task.completed && styles.checkboxDone]}>
        {task.completed ? <Text style={styles.checkmark}>✓</Text> : null}
      </View>
      <View style={styles.copy}>
        <Text style={[styles.title, task.completed && styles.completed]}>{task.title}</Text>
        <Text style={styles.meta}>{task.category} · {task.due}</Text>
      </View>
    </>
  );

  if (!onToggle) {
    return <View style={styles.row}>{content}</View>;
  }

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: task.completed }}
      onPress={() => onToggle(task.id)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: {
    borderColor: colors.success,
    backgroundColor: colors.success,
  },
  checkmark: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 17,
  },
  copy: {
    flex: 1,
    gap: 4,
  },
  title: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  completed: {
    color: colors.textMuted,
    textDecorationLine: 'line-through',
  },
  meta: {
    color: colors.textMuted,
    fontSize: 11,
  },
  pressed: {
    opacity: 0.7,
  },
});
