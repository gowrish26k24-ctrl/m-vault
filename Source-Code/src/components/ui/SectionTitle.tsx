import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/constants/theme';

type SectionTitleProps = {
  title: string;
  detail?: string;
};

export function SectionTitle({ title, detail }: SectionTitleProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.title}>{title}</Text>
      {detail ? <Text style={styles.detail}>{detail}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    color: colors.text,
    fontSize: 17,
    fontWeight: '700',
  },
  detail: {
    color: colors.textMuted,
    fontSize: 12,
  },
});
