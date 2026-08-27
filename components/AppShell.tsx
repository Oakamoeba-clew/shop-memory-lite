import { type ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/constants/theme';

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <View style={styles.root}>
      <View style={styles.phone}>
        <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
          {children}
        </SafeAreaView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    minHeight: 0,
    height: '100%',
    backgroundColor: colors.ink,
    alignItems: 'center',
  },
  phone: {
    flex: 1,
    minHeight: 0,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 430 : undefined,
    backgroundColor: colors.ink,
    overflow: 'hidden',
    ...(Platform.OS === 'web'
      ? {
          borderLeftWidth: 1,
          borderRightWidth: 1,
          borderColor: colors.line,
        }
      : null),
  },
  safe: {
    flex: 1,
    minHeight: 0,
    backgroundColor: colors.ink,
  },
});
