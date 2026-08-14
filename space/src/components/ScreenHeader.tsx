import React, { PropsWithChildren } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { color, spacing, type } from '../theme/tokens';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
}

export function ScreenHeader({ title, subtitle, children }: PropsWithChildren<ScreenHeaderProps>) {
  return (
    <View style={styles.container}>
      <View style={{ flex: 1 }}>
        <Text style={[type.title, { color: color.textPrimary }]} accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? <Text style={[type.body, { color: color.textSecondary, marginTop: 2 }]}>{subtitle}</Text> : null}
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
});
