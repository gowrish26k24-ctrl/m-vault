import { useState } from 'react';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { Panel } from '@/components/ui/Panel';
import { colors, spacing } from '@/constants/theme';

export default function SettingsScreen() {
  const [remindersEnabled, setRemindersEnabled] = useState(true);

  return (
    <Screen>
      <ScreenHeader title="Settings" showSettings={false} />
      <Panel>
        <View style={styles.profile}>
          <View style={styles.avatar}><Text style={styles.avatarText}>MJ</Text></View>
          <View style={styles.profileCopy}>
            <Text style={styles.name}>Maya Jordan</Text>
            <Text style={styles.email}>Wedding workspace owner</Text>
          </View>
        </View>
      </Panel>
      <Panel>
        <Text style={styles.sectionTitle}>PREFERENCES</Text>
        <View style={styles.preference}>
          <View style={styles.preferenceCopy}>
            <Text style={styles.label}>Planning reminders</Text>
            <Text style={styles.detail}>A gentle nudge for upcoming tasks</Text>
          </View>
          <Switch
            accessibilityLabel="Planning reminders"
            onValueChange={setRemindersEnabled}
            trackColor={{ false: colors.border, true: colors.primary }}
            value={remindersEnabled}
          />
        </View>
      </Panel>
      <Panel>
        <Text style={styles.sectionTitle}>WEDDING WORKSPACE</Text>
        <SettingRow label="Wedding details" detail="Names, date and location" />
        <SettingRow label="Collaborators" detail="Manage planner access" />
        <SettingRow label="Privacy & data" detail="Your information stays private" />
      </Panel>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.back()}
        style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
        <Text style={styles.backText}>Back to your wedding</Text>
      </Pressable>
      <Text style={styles.footer}>WeddingVault · Preview build</Text>
    </Screen>
  );
}

function SettingRow({ label, detail }: { label: string; detail: string }) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.preferenceCopy}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.detail}>{detail}</Text>
      </View>
      <Text style={styles.chevron}>›</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.primary,
    fontWeight: '700',
  },
  profileCopy: {
    flex: 1,
    gap: 5,
  },
  name: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  email: {
    color: colors.textMuted,
    fontSize: 12,
  },
  sectionTitle: {
    color: colors.textMuted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.3,
  },
  preference: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  preferenceCopy: {
    flex: 1,
    gap: 4,
  },
  label: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
  },
  detail: {
    color: colors.textMuted,
    fontSize: 11,
  },
  settingRow: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 12,
  },
  chevron: {
    color: colors.textMuted,
    fontSize: 22,
  },
  backButton: {
    minHeight: 50,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  footer: {
    alignSelf: 'center',
    color: colors.textMuted,
    fontSize: 11,
  },
  pressed: {
    opacity: 0.7,
  },
});
