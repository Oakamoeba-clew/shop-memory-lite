import { Link, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { colors, space } from '@/constants/theme';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Missing', headerShown: false }} />
      <View style={styles.container}>
        <Text style={styles.title}>That screen is not in Shop Memory Lite.</Text>
        <Link href="/" style={styles.link}>
          <Text style={styles.linkText}>Back to Talk</Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.lg,
    gap: space.md,
  },
  title: {
    color: colors.paper,
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  link: {
    paddingVertical: 12,
  },
  linkText: {
    color: colors.brassSoft,
    fontSize: 16,
    fontWeight: '700',
  },
});
