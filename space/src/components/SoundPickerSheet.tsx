import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { color, radius, spacing, type } from '../theme/tokens';
import { Sheet } from './Sheet';
import { Icon } from './Icon';
import { WaveformPreview } from './WaveformPreview';
import { formatKey } from '../utils/taxonomy';
import { useLibraryStore } from '../state/useLibraryStore';
import type { Sound } from '../types/models';

interface SoundPickerSheetProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (sound: Sound) => void;
  excludeIds?: string[];
}

export function SoundPickerSheet({ visible, onClose, onSelect, excludeIds = [] }: SoundPickerSheetProps) {
  const sounds = useLibraryStore((s) => s.sounds);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const excluded = new Set(excludeIds);
    let list = sounds.filter((s) => !excluded.has(s.id));
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter((s) => s.name.toLowerCase().includes(q));
    }
    return list;
  }, [sounds, query, excludeIds]);

  return (
    <Sheet visible={visible} onClose={onClose} title="Add Sound">
      <View style={styles.searchRow}>
        <Icon name="search" size={16} color={color.textTertiary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search sounds"
          placeholderTextColor={color.textTertiary}
          style={styles.searchInput}
          accessibilityLabel="Search sounds"
        />
      </View>
      <FlatList
        data={filtered}
        keyExtractor={(s) => s.id}
        style={{ maxHeight: 420 }}
        renderItem={({ item }) => (
          <Pressable
            onPress={() => {
              onSelect(item);
              onClose();
            }}
            style={styles.row}
            accessibilityRole="button"
            accessibilityLabel={`Add ${item.name}`}
          >
            <View style={{ flex: 1 }}>
              <Text style={[type.bodyStrong, { color: color.textPrimary }]} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={[type.caption, { color: color.textTertiary, marginTop: 1 }]}>
                {item.category}
                {item.keyRoot ? ` · ${formatKey(item.keyRoot, item.keyMode)}` : ''}
              </Text>
            </View>
            <View style={{ width: 60 }}>
              <WaveformPreview waveform={item.waveform} height={18} />
            </View>
            <Icon name="plus" size={16} color={color.accent} />
          </Pressable>
        )}
        ListEmptyComponent={
          <Text style={[type.body, { color: color.textSecondary, padding: spacing.md }]}>No sounds match your search.</Text>
        }
      />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: color.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: color.border,
    paddingHorizontal: spacing.sm,
    height: 40,
    marginBottom: spacing.sm,
  },
  searchInput: { flex: 1, color: color.textPrimary, fontSize: 15 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: color.borderSubtle,
  },
});
