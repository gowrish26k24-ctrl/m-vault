import { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { Panel } from '@/components/ui/Panel';
import { SectionTitle } from '@/components/ui/SectionTitle';
import { colors, spacing } from '@/constants/theme';
import { demoGuests, type Guest } from '@/features/guests/data/guests';

function statusStyle(status: Guest['rsvp']) {
  if (status === 'Accepted') return styles.accepted;
  if (status === 'Declined') return styles.declined;
  return styles.pending;
}

export default function GuestsScreen() {
  const [query, setQuery] = useState('');
  const visibleGuests = useMemo(
    () => demoGuests.filter((guest) => guest.name.toLowerCase().includes(query.trim().toLowerCase())),
    [query],
  );

  return (
    <Screen>
      <ScreenHeader title="Guest list" />
      <View style={styles.summary}>
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>120</Text>
          <Text style={styles.summaryLabel}>INVITED</Text>
        </View>
        <View style={styles.separator} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>86</Text>
          <Text style={styles.summaryLabel}>ACCEPTED</Text>
        </View>
        <View style={styles.separator} />
        <View style={styles.summaryItem}>
          <Text style={styles.summaryValue}>28</Text>
          <Text style={styles.summaryLabel}>PENDING</Text>
        </View>
      </View>
      <TextInput
        accessibilityLabel="Search guests"
        onChangeText={setQuery}
        placeholder="Search your guests"
        placeholderTextColor={colors.textMuted}
        style={styles.search}
        value={query}
      />
      <View style={styles.section}>
        <SectionTitle title="Guests" detail={`${visibleGuests.length} shown`} />
        <Panel>
          {visibleGuests.map((guest) => (
            <View key={guest.id} style={styles.guestRow}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{guest.name.split(' ').map((part) => part[0]).join('')}</Text>
              </View>
              <View style={styles.guestCopy}>
                <Text style={styles.guestName}>{guest.name}</Text>
                <Text style={styles.group}>{guest.group}</Text>
              </View>
              <View style={[styles.badge, statusStyle(guest.rsvp)]}>
                <Text style={styles.badgeText}>{guest.rsvp}</Text>
              </View>
            </View>
          ))}
          {visibleGuests.length === 0 ? <Text style={styles.empty}>No guests match that search.</Text> : null}
        </Panel>
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={() => Alert.alert('Invite guests', 'Guest invitations will be connected to your wedding workspace.')}
        style={({ pressed }) => [styles.inviteButton, pressed && styles.pressed]}>
        <Text style={styles.inviteText}>＋  Add a guest</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: {
    minHeight: 92,
    borderRadius: 20,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
    paddingVertical: spacing.md,
  },
  summaryItem: {
    alignItems: 'center',
    gap: 5,
  },
  summaryValue: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
  },
  summaryLabel: {
    color: '#F2DDE1',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  separator: {
    width: 1,
    height: 36,
    backgroundColor: '#FFFFFF40',
  },
  search: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    color: colors.text,
    paddingHorizontal: spacing.md,
    fontSize: 14,
  },
  section: {
    gap: spacing.sm,
  },
  guestRow: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  guestCopy: {
    flex: 1,
    gap: 4,
  },
  guestName: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '600',
  },
  group: {
    color: colors.textMuted,
    fontSize: 11,
  },
  badge: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 10,
  },
  accepted: {
    backgroundColor: colors.successSoft,
  },
  pending: {
    backgroundColor: colors.warningSoft,
  },
  declined: {
    backgroundColor: colors.surfaceMuted,
  },
  badgeText: {
    color: colors.textMuted,
    fontSize: 9,
    fontWeight: '700',
  },
  empty: {
    color: colors.textMuted,
    paddingVertical: spacing.md,
    fontSize: 13,
  },
  inviteButton: {
    minHeight: 52,
    borderRadius: 16,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inviteText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.7,
  },
});
