import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { color, spacing, type } from '../theme/tokens';
import { Sheet } from './Sheet';
import { Icon, IconName } from './Icon';

export interface ActionMenuItem {
  label: string;
  icon: IconName;
  destructive?: boolean;
  onPress: () => void;
}

interface ActionMenuSheetProps {
  visible: boolean;
  title: string;
  items: ActionMenuItem[];
  onClose: () => void;
}

export function ActionMenuSheet({ visible, title, items, onClose }: ActionMenuSheetProps) {
  return (
    <Sheet visible={visible} onClose={onClose} title={title}>
      {items.map((item) => (
        <Pressable
          key={item.label}
          onPress={() => {
            onClose();
            item.onPress();
          }}
          accessibilityRole="button"
          accessibilityLabel={item.label}
          style={styles.row}
        >
          <Icon name={item.icon} size={18} color={item.destructive ? color.danger : color.textPrimary} />
          <Text style={[type.body, { color: item.destructive ? color.danger : color.textPrimary }]}>{item.label}</Text>
        </Pressable>
      ))}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: color.borderSubtle,
  },
});
