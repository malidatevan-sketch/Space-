import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, radius, spacing, type } from '../theme/tokens';
import { useToastStore } from '../state/useToastStore';
import { Icon } from './Icon';

const toneColor: Record<string, string> = {
  error: color.danger,
  warning: color.warning,
  info: color.accent,
};

export function ToastHost() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);
  const insets = useSafeAreaInsets();

  if (toasts.length === 0) return null;

  return (
    <View style={[styles.container, { top: insets.top + spacing.sm }]} pointerEvents="box-none">
      {toasts.map((toast) => (
        <Pressable
          key={toast.id}
          onPress={() => dismiss(toast.id)}
          style={styles.toast}
          accessibilityRole="alert"
          accessibilityLabel={`${toast.title}. ${toast.message ?? ''}`}
        >
          <Icon name="warning" size={16} color={toneColor[toast.tone]} />
          <View style={{ flex: 1 }}>
            <Text style={[type.label, { color: color.textPrimary }]}>{toast.title}</Text>
            {toast.message ? <Text style={[type.caption, { color: color.textSecondary, marginTop: 2 }]}>{toast.message}</Text> : null}
          </View>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { position: 'absolute', left: spacing.md, right: spacing.md, gap: spacing.xs, zIndex: 100 },
  toast: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: color.bgElevated,
    borderWidth: 1,
    borderColor: color.border,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: 'flex-start',
    shadowColor: '#000',
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
});
