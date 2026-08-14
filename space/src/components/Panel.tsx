import React, { PropsWithChildren } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { color, radius, spacing } from '../theme/tokens';

interface PanelProps {
  style?: ViewStyle;
  padded?: boolean;
}

export function Panel({ children, style, padded = true }: PropsWithChildren<PanelProps>) {
  return <View style={[styles.panel, padded && styles.padded, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: color.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: color.borderSubtle,
  },
  padded: { padding: spacing.md },
});
