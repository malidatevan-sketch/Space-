import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Link, Stack } from 'expo-router';
import { color, spacing, type } from '../src/theme/tokens';
import { Button } from '../src/components/Button';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={styles.container}>
        <Text style={[type.headline, { color: color.textPrimary }]}>This screen doesn't exist</Text>
        <Text style={[type.body, { color: color.textSecondary, marginTop: spacing.xs, textAlign: 'center' }]}>
          Let's get you back to the performance view.
        </Text>
        <Link href="/" asChild style={{ marginTop: spacing.lg }}>
          <Button label="Go to Space" onPress={() => {}} variant="primary" />
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: color.bg, alignItems: 'center', justifyContent: 'center', padding: spacing.xl },
});
