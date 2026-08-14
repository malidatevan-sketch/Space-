import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { color, spacing, type } from '../theme/tokens';
import { IconButton } from './IconButton';

interface StepperProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
}

export function Stepper({ label, value, onChange, min = 0, max = 30, step = 1, unit = 's' }: StepperProps) {
  return (
    <View style={styles.row}>
      <Text style={[type.label, { color: color.textSecondary }]}>{label}</Text>
      <View style={styles.controls}>
        <IconButton
          name="minus"
          accessibilityLabel={`Decrease ${label}`}
          onPress={() => onChange(Math.max(min, +(value - step).toFixed(2)))}
          variant="filled"
          size={15}
          disabled={value <= min}
        />
        <Text style={[type.numeric, styles.value]}>
          {value}
          {unit}
        </Text>
        <IconButton
          name="plus"
          accessibilityLabel={`Increase ${label}`}
          onPress={() => onChange(Math.min(max, +(value + step).toFixed(2)))}
          variant="filled"
          size={15}
          disabled={value >= max}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing.xs },
  controls: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  value: { color: color.textPrimary, minWidth: 42, textAlign: 'center' },
});
