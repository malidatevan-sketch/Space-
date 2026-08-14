import React, { useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, spacing } from '../../src/theme/tokens';
import { useSetlistStore } from '../../src/state/useSetlistStore';
import { useScenesStore } from '../../src/state/useScenesStore';
import { usePerformanceStore } from '../../src/state/usePerformanceStore';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { Chip } from '../../src/components/Chip';
import { IconButton } from '../../src/components/IconButton';
import { SetlistItemRow } from '../../src/components/SetlistItemRow';
import { ScenePickerSheet } from '../../src/components/ScenePickerSheet';
import { PromptDialog } from '../../src/components/PromptDialog';
import { ActionMenuSheet } from '../../src/components/ActionMenuSheet';
import { EmptyState } from '../../src/components/EmptyState';

export default function SetlistScreen() {
  const insets = useSafeAreaInsets();

  const setlists = useSetlistStore((s) => s.setlists);
  const activeSetlistId = useSetlistStore((s) => s.activeSetlistId);
  const setActiveSetlist = useSetlistStore((s) => s.setActiveSetlist);
  const createSetlist = useSetlistStore((s) => s.createSetlist);
  const renameSetlist = useSetlistStore((s) => s.renameSetlist);
  const deleteSetlist = useSetlistStore((s) => s.deleteSetlist);
  const duplicateSetlist = useSetlistStore((s) => s.duplicateSetlist);
  const addSceneToSetlist = useSetlistStore((s) => s.addSceneToSetlist);
  const removeItem = useSetlistStore((s) => s.removeItem);
  const reorderItems = useSetlistStore((s) => s.reorderItems);
  const renameItem = useSetlistStore((s) => s.renameItem);
  const setCurrentIndex = useSetlistStore((s) => s.setCurrentIndex);

  const scenes = useScenesStore((s) => s.scenes);
  const status = usePerformanceStore((s) => s.status);
  const playScene = usePerformanceStore((s) => s.playScene);
  const crossfadeTo = usePerformanceStore((s) => s.crossfadeTo);

  const [scenePickerOpen, setScenePickerOpen] = useState(false);
  const [newSetlistOpen, setNewSetlistOpen] = useState(false);
  const [renameSetlistOpen, setRenameSetlistOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [renameItemId, setRenameItemId] = useState<string | null>(null);

  const activeSetlist = setlists.find((s) => s.id === activeSetlistId) ?? setlists[0] ?? null;

  const handleLaunch = async (index: number, sceneId: string) => {
    if (!activeSetlist) return;
    await setCurrentIndex(activeSetlist.id, index);
    if (status !== 'idle') await crossfadeTo(sceneId);
    else await playScene(sceneId);
  };

  const handleMove = (index: number, direction: -1 | 1) => {
    if (!activeSetlist) return;
    const items = [...activeSetlist.items];
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    [items[index], items[target]] = [items[target], items[index]];
    reorderItems(activeSetlist.id, items.map((i) => i.id));
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScreenHeader title="Setlist" subtitle={activeSetlist ? `${activeSetlist.items.length} scenes` : 'No setlist selected'}>
        <View style={styles.headerActions}>
          <IconButton name="plus" accessibilityLabel="Add scene to setlist" onPress={() => setScenePickerOpen(true)} disabled={!activeSetlist} />
          <IconButton name="more" accessibilityLabel="Setlist options" onPress={() => setMenuOpen(true)} disabled={!activeSetlist} />
        </View>
      </ScreenHeader>

      <View style={styles.switcherRow}>
        <FlatList
          horizontal
          data={setlists}
          keyExtractor={(s) => s.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipList}
          renderItem={({ item }) => (
            <Chip label={item.name} selected={activeSetlist?.id === item.id} onPress={() => setActiveSetlist(item.id)} />
          )}
          ListFooterComponent={<Chip label="+ New Setlist" onPress={() => setNewSetlistOpen(true)} />}
        />
      </View>

      {!activeSetlist || activeSetlist.items.length === 0 ? (
        <EmptyState
          icon="list"
          title={activeSetlist ? 'Setlist is empty' : 'No setlist yet'}
          message="Add scenes in the order you want to perform them."
          actionLabel={activeSetlist ? 'Add a scene' : 'Create a setlist'}
          onAction={() => (activeSetlist ? setScenePickerOpen(true) : setNewSetlistOpen(true))}
        />
      ) : (
        <FlatList
          data={activeSetlist.items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item, index }) => {
            const scene = scenes.find((s) => s.id === item.sceneId);
            return (
              <SetlistItemRow
                position={index + 1}
                label={item.label ?? scene?.name ?? 'Missing scene'}
                scene={scene}
                isCurrent={index === activeSetlist.currentIndex}
                isNext={index === activeSetlist.currentIndex + 1}
                canMoveUp={index > 0}
                canMoveDown={index < activeSetlist.items.length - 1}
                onLaunch={() => handleLaunch(index, item.sceneId)}
                onMoveUp={() => handleMove(index, -1)}
                onMoveDown={() => handleMove(index, 1)}
                onRename={() => setRenameItemId(item.id)}
                onRemove={() => removeItem(activeSetlist.id, item.id)}
              />
            );
          }}
          ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        />
      )}

      <ScenePickerSheet
        visible={scenePickerOpen}
        onClose={() => setScenePickerOpen(false)}
        onSelect={(scene) => activeSetlist && addSceneToSetlist(activeSetlist.id, scene.id)}
      />

      <PromptDialog
        visible={newSetlistOpen}
        title="New setlist"
        placeholder="e.g. Friday Night Set"
        onCancel={() => setNewSetlistOpen(false)}
        onConfirm={async (name) => {
          const setlist = await createSetlist(name);
          setActiveSetlist(setlist.id);
          setNewSetlistOpen(false);
        }}
      />

      <PromptDialog
        visible={renameSetlistOpen}
        title="Rename setlist"
        initialValue={activeSetlist?.name}
        onCancel={() => setRenameSetlistOpen(false)}
        onConfirm={async (name) => {
          if (activeSetlist) await renameSetlist(activeSetlist.id, name);
          setRenameSetlistOpen(false);
        }}
      />

      <PromptDialog
        visible={!!renameItemId}
        title="Rename item"
        initialValue={
          activeSetlist?.items.find((i) => i.id === renameItemId)?.label ??
          scenes.find((s) => s.id === activeSetlist?.items.find((i) => i.id === renameItemId)?.sceneId)?.name
        }
        onCancel={() => setRenameItemId(null)}
        onConfirm={async (label) => {
          if (activeSetlist && renameItemId) await renameItem(activeSetlist.id, renameItemId, label);
          setRenameItemId(null);
        }}
      />

      <ActionMenuSheet
        visible={menuOpen}
        title={activeSetlist?.name ?? ''}
        onClose={() => setMenuOpen(false)}
        items={[
          { label: 'Rename setlist', icon: 'edit', onPress: () => setRenameSetlistOpen(true) },
          {
            label: 'Duplicate setlist',
            icon: 'copy',
            onPress: () => activeSetlist && duplicateSetlist(activeSetlist.id),
          },
          {
            label: 'Delete setlist',
            icon: 'trash',
            destructive: true,
            onPress: () => activeSetlist && deleteSetlist(activeSetlist.id),
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: color.bg },
  headerActions: { flexDirection: 'row' },
  switcherRow: { marginBottom: spacing.sm },
  chipList: { paddingHorizontal: spacing.lg, gap: spacing.xs, flexDirection: 'row', alignItems: 'center' },
  list: { padding: spacing.lg, paddingTop: spacing.xs },
});
