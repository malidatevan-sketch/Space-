import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { color, radius, spacing, type } from '../theme/tokens';
import { Icon } from './Icon';
import { Button } from './Button';

interface ErrorBannerProps {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  onDismiss?: () => void;
}

/** Professional, non-technical error surface used app-wide. */
export function ErrorBanner({ title, message, actionLabel, onAction, onDismiss }: ErrorBannerProps) {
  return (
    <View style={styles.container} accessibilityRole="alert">
      <View style={styles.iconWrap}>
        <Icon name="warning" size={18} color={color.danger} />
      </View>
      <View style={styles.textWrap}>
        <Text style={[type.bodyStrong, styles.title]}>{title}</Text>
        <Text style={[type.label, styles.message]}>{message}</Text>
        {actionLabel && onAction ? (
          <View style={styles.actionRow}>
            <Button label={actionLabel} onPress={onAction} variant="secondary" size="sm" />
            {onDismiss ? <Button label="Dismiss" onPress={onDismiss} variant="ghost" size="sm" /> : null}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: color.dangerSoft,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: 'rgba(232, 105, 122, 0.35)',
    padding: spacing.md,
  },
  iconWrap: { paddingTop: 2 },
  textWrap: { flex: 1 },
  title: { color: color.textPrimary },
  message: { color: color.textSecondary, marginTop: 2 },
  actionRow: { flexDirection: 'row', gap: spacing.xs, marginTop: spacing.sm },
});
