import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';

import { colors } from '@/constants/theme';

type ScreenHeaderProps = {
  eyebrow?: string;
  title: string;
  showSettings?: boolean;
};

export function ScreenHeader({ eyebrow = 'WEDDINGVAULT', title, showSettings = true }: ScreenHeaderProps) {
  return (
    <View style={styles.row}>
      <View style={styles.titleGroup}>
        <Text style={styles.eyebrow}>{eyebrow}</Text>
        <Text style={styles.title}>{title}</Text>
      </View>
      {showSettings ? (
        <Link href="/settings" asChild>
          <Pressable
            accessibilityLabel="Open settings"
            accessibilityRole="button"
            style={({ pressed }) => [styles.settings, pressed && styles.pressed]}>
            <SymbolView
              name={{ ios: 'gearshape', android: 'settings', web: 'settings' }}
              tintColor={colors.primary}
              size={21}
            />
          </Pressable>
        </Link>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleGroup: {
    gap: 4,
  },
  eyebrow: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
  },
  title: {
    color: colors.text,
    fontSize: 25,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  settings: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
