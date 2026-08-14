import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { color, radius } from '../theme/tokens';
import { Icon, IconName } from './Icon';

interface IconButtonProps {
  name: IconName;
  onPress: () => void;
  accessibilityLabel: string;
  size?: number;
  active?: boolean;
  variant?: 'default' | 'filled' | 'danger';
  disabled?: boolean;
}

export function IconButton({
  name,
  onPress,
  accessibilityLabel,
  size = 22,
  active,
  variant = 'default',
  disabled,
}: IconButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected: active, disabled }}
      hitSlop={10}
      style={({ pressed }) => [
        styles.base,
        active && styles.active,
        variant === 'filled' && styles.filled,
        variant === 'danger' && styles.danger,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Icon
        name={name}
        size={size}
        color={
          disabled
            ? color.textDisabled
            : variant === 'danger'
              ? color.danger
              : active
                ? color.accent
                : color.textPrimary
        }
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
  filled: { backgroundColor: color.surface },
  active: { backgroundColor: color.accentSoft },
  danger: { backgroundColor: color.dangerSoft },
  pressed: { backgroundColor: color.surfaceRaised },
  disabled: { opacity: 0.4 },
});
