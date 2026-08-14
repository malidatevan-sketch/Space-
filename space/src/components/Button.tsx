import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { color, radius, spacing, type } from '../theme/tokens';
import { Icon, IconName } from './Icon';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'md' | 'lg' | 'sm';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  icon?: IconName;
  iconPosition?: 'left' | 'right';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  accessibilityHint?: string;
}

export function Button({
  label,
  onPress,
  variant = 'secondary',
  size = 'md',
  icon,
  iconPosition = 'left',
  disabled,
  loading,
  fullWidth,
  accessibilityHint,
}: ButtonProps) {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled }}
      hitSlop={8}
      style={({ pressed }) => [
        styles.base,
        sizeStyles[size],
        variantStyles(variant, !!isDisabled, pressed),
        fullWidth && styles.fullWidth,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? color.textOnAccent : color.textPrimary} size="small" />
      ) : (
        <View style={styles.content}>
          {icon && iconPosition === 'left' && (
            <Icon name={icon} size={size === 'sm' ? 15 : 17} color={textColor(variant, isDisabled)} />
          )}
          <Text
            style={[
              type.label,
              styles.label,
              { color: textColor(variant, isDisabled) },
              size === 'lg' && type.bodyStrong,
            ]}
            numberOfLines={1}
          >
            {label}
          </Text>
          {icon && iconPosition === 'right' && (
            <Icon name={icon} size={size === 'sm' ? 15 : 17} color={textColor(variant, isDisabled)} />
          )}
        </View>
      )}
    </Pressable>
  );
}

function textColor(variant: Variant, disabled?: boolean) {
  if (disabled) return color.textDisabled;
  switch (variant) {
    case 'primary':
      return color.textOnAccent;
    case 'danger':
      return color.danger;
    default:
      return color.textPrimary;
  }
}

function variantStyles(variant: Variant, disabled: boolean, pressed: boolean) {
  if (disabled) {
    return { backgroundColor: variant === 'ghost' ? 'transparent' : color.surface, borderColor: color.borderSubtle };
  }
  switch (variant) {
    case 'primary':
      return { backgroundColor: pressed ? color.accentDim : color.accent, borderColor: color.accent };
    case 'secondary':
      return { backgroundColor: pressed ? color.surfaceRaised : color.surface, borderColor: color.border };
    case 'danger':
      return { backgroundColor: pressed ? color.dangerSoft : color.surface, borderColor: color.danger };
    case 'ghost':
    default:
      return { backgroundColor: pressed ? color.surface : 'transparent', borderColor: 'transparent' };
  }
}

const sizeStyles = StyleSheet.create({
  sm: { paddingVertical: spacing.xs, paddingHorizontal: spacing.sm, minHeight: 36 },
  md: { paddingVertical: spacing.sm, paddingHorizontal: spacing.md, minHeight: 44 },
  lg: { paddingVertical: spacing.md, paddingHorizontal: spacing.xl, minHeight: 56 },
});

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: { width: '100%' },
  content: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  label: { includeFontPadding: false },
});
