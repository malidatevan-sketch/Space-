import React from 'react';
import { FlatList, Pressable, StyleSheet, Text } from 'react-native';
import { color, spacing, type } from '../theme/tokens';
import { Sheet } from './Sheet';
import { Icon } from './Icon';
import { formatKey } from '../utils/taxonomy';
import { useScenesStore } from '../state/useScenesStore';
import type { Scene } from '../types/models';

interface ScenePickerSheetProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (scene: Scene) => void;
}

export function ScenePickerSheet({ visible, onClose, onSelect }: ScenePickerSheetProps) {
  const scenes = useScenesStore((s) => s.scenes);

  return (
    <Sheet visible={visible} onClose={onClose} title="Add Scene to Setlist">
      <FlatList
        data={scenes}
        keyExtractor={(s) => s.id}
        style={{ maxHeight: 460 }}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => {
              onSelect(item);
              onClose();
            }}
            style={styles.row}
            accessibilityRole="button"
            accessibilityLabel={`Add ${item.name} to setlist`}
          >
            <Text style={{ flex: 1, ...type.bodyStrong, color: color.textPrimary }} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={[type.caption, { color: color.textTertiary }]}>{formatKey(item.keyRoot, item.keyMode)}</Text>
            <Icon name="plus" size={16} color={color.accent} />
          </Pressable>
        )}
        ListEmptyComponent={
          <Text style={[type.body, { color: color.textSecondary, padding: spacing.md }]}>
            No scenes yet. Create one from the Scenes tab first.
          </Text>
        }
      />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: color.borderSubtle,
  },
});
