import { type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, space } from '@/constants/theme';

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.body}>{body}</Text>
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingVertical: space.xl,
    paddingHorizontal: space.md,
    gap: space.sm,
  },
  title: {
    color: colors.paper,
    fontSize: 20,
    fontWeight: '700',
  },
  body: {
    color: colors.mute,
    fontSize: 15,
    lineHeight: 22,
  },
  action: {
    marginTop: space.sm,
  },
});
