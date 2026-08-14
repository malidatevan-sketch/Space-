import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, radius, spacing, type } from '../../src/theme/tokens';
import { useLibraryStore } from '../../src/state/useLibraryStore';
import { useScenesStore } from '../../src/state/useScenesStore';
import { usePreviewStore } from '../../src/state/usePreviewStore';
import { useToastStore } from '../../src/state/useToastStore';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { SoundCard } from '../../src/components/SoundCard';
import { Chip } from '../../src/components/Chip';
import { Icon } from '../../src/components/Icon';
import { IconButton } from '../../src/components/IconButton';
import { EmptyState } from '../../src/components/EmptyState';
import { Sheet } from '../../src/components/Sheet';
import { Button } from '../../src/components/Button';
import { CATEGORIES, MOODS, type Category, type Mood } from '../../src/utils/taxonomy';
import type { Sound } from '../../src/types/models';

type QuickFilter = 'all' | 'favorites' | 'recent' | 'imported';

export default function BrowseScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const sounds = useLibraryStore((s) => s.sounds);
  const recentIds = useLibraryStore((s) => s.recentIds);
  const toggleFavorite = useLibraryStore((s) => s.toggleFavorite);

  const scenes = useScenesStore((s) => s.scenes);
  const createScene = useScenesStore((s) => s.createScene);
  const addLayer = useScenesStore((s) => s.addLayer);

  const previewingId = usePreviewStore((s) => s.playingId);
  const preview = usePreviewStore((s) => s.play);

  const showToast = useToastStore((s) => s.show);

  const [query, setQuery] = useState('');
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');
  const [category, setCategory] = useState<Category | null>(null);
  const [mood, setMood] = useState<Mood | null>(null);
  const [pickerSound, setPickerSound] = useState<Sound | null>(null);

  const filtered = useMemo(() => {
    let list = sounds;
    if (quickFilter === 'favorites') list = list.filter((s) => s.favorite);
    if (quickFilter === 'imported') list = list.filter((s) => s.source === 'import');
    if (quickFilter === 'recent') {
      const order = new Map(recentIds.map((id, i) => [id, i]));
      list = list.filter((s) => order.has(s.id)).sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
    }
    if (category) list = list.filter((s) => s.category === category);
    if (mood) list = list.filter((s) => s.moods.includes(mood));
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter((s) => s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q));
    }
    return list;
  }, [sounds, quickFilter, category, mood, query, recentIds]);

  const handleAddToNewScene = async () => {
    if (!pickerSound) return;
    const scene = await createScene({
      name: pickerSound.name,
      layers: [{ id: `layer_${Date.now()}`, soundId: pickerSound.id, volume: 0.75, pan: 0, mute: false, solo: false, enabled: true }],
    });
    setPickerSound(null);
    router.push(`/scene/${scene.id}`);
  };

  const handleAddToScene = async (sceneId: string) => {
    if (!pickerSound) return;
    await addLayer(sceneId, pickerSound.id);
    showToast({ tone: 'info', title: 'Added to scene', message: `${pickerSound.name} added.` });
    setPickerSound(null);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScreenHeader title="Browse" subtitle={`${sounds.length} sounds in your library`} />

      <View style={styles.searchRow}>
        <Icon name="search" size={17} color={color.textTertiary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search sounds"
          placeholderTextColor={color.textTertiary}
          style={styles.searchInput}
          accessibilityLabel="Search sounds"
          returnKeyType="search"
        />
        {query.length > 0 ? <IconButton name="close" accessibilityLabel="Clear search" onPress={() => setQuery('')} size={16} /> : null}
      </View>

      <View style={styles.filterRow}>
        <FlatList
          horizontal
          data={['all', 'favorites', 'recent', 'imported'] as QuickFilter[]}
          keyExtractor={(f) => f}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipList}
          renderItem={({ item }) => (
            <Chip
              label={item === 'all' ? 'All' : item === 'favorites' ? 'Favorites' : item === 'recent' ? 'Recent' : 'My Sounds'}
              selected={quickFilter === item}
              onPress={() => setQuickFilter(item)}
            />
          )}
        />
      </View>
      <View style={styles.filterRow}>
        <FlatList
          horizontal
          data={CATEGORIES as unknown as string[]}
          keyExtractor={(c) => c}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipList}
          renderItem={({ item }) => (
            <Chip label={item} selected={category === item} onPress={() => setCategory(category === item ? null : (item as Category))} />
          )}
        />
      </View>
      <View style={styles.filterRow}>
        <FlatList
          horizontal
          data={MOODS as unknown as string[]}
          keyExtractor={(m) => m}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipList}
          renderItem={({ item }) => (
            <Chip label={item} selected={mood === item} onPress={() => setMood(mood === item ? null : (item as Mood))} />
          )}
        />
      </View>

      {filtered.length === 0 ? (
        <EmptyState
          icon="search"
          title="No sounds found"
          message={
            quickFilter === 'imported'
              ? 'Import your own audio to see it here.'
              : 'Try a different search term or clear your filters.'
          }
          actionLabel={quickFilter === 'imported' ? 'Import audio' : undefined}
          onAction={quickFilter === 'imported' ? () => router.push('/import') : undefined}
        />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(s) => s.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <SoundCard
              sound={item}
              isPreviewing={previewingId === item.id}
              onPreview={() => preview(item)}
              onToggleFavorite={() => toggleFavorite(item.id)}
              onPress={() => setPickerSound(item)}
            />
          )}
          ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        />
      )}

      <Sheet visible={!!pickerSound} onClose={() => setPickerSound(null)} title="Add to Scene" subtitle={pickerSound?.name}>
        <Button label="Create new scene with this sound" onPress={handleAddToNewScene} variant="primary" icon="plus" fullWidth />
        {scenes.length > 0 ? (
          <>
            <Text style={[type.overline, styles.sheetLabel]}>OR ADD TO AN EXISTING SCENE</Text>
            {scenes.map((scene) => (
              <Pressable key={scene.id} onPress={() => handleAddToScene(scene.id)} style={styles.sceneRow}>
                <Text style={[type.body, { color: color.textPrimary }]}>{scene.name}</Text>
                <Icon name="plus" size={16} color={color.textSecondary} />
              </Pressable>
            ))}
          </>
        ) : null}
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: color.bg },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    backgroundColor: color.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: color.border,
    paddingHorizontal: spacing.sm,
    height: 44,
  },
  searchInput: { flex: 1, color: color.textPrimary, fontSize: 16 },
  filterRow: { marginTop: spacing.sm },
  chipList: { paddingHorizontal: spacing.lg, gap: spacing.xs, flexDirection: 'row' },
  list: { padding: spacing.lg, paddingTop: spacing.md },
  sheetLabel: { color: color.textTertiary, marginTop: spacing.lg, marginBottom: spacing.sm },
  sceneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: color.borderSubtle,
  },
});
