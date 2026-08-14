import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, spacing } from '../../src/theme/tokens';
import { useScenesStore } from '../../src/state/useScenesStore';
import { useLibraryStore } from '../../src/state/useLibraryStore';
import { useSetlistStore } from '../../src/state/useSetlistStore';
import { usePerformanceStore } from '../../src/state/usePerformanceStore';
import { useToastStore } from '../../src/state/useToastStore';
import { ScreenHeader } from '../../src/components/ScreenHeader';
import { SceneCard } from '../../src/components/SceneCard';
import { IconButton } from '../../src/components/IconButton';
import { EmptyState } from '../../src/components/EmptyState';
import { ActionMenuSheet } from '../../src/components/ActionMenuSheet';
import { ConfirmDialog } from '../../src/components/ConfirmDialog';
import { PromptDialog } from '../../src/components/PromptDialog';
import type { Scene } from '../../src/types/models';

export default function ScenesScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const scenes = useScenesStore((s) => s.scenes);
  const deleteScene = useScenesStore((s) => s.deleteScene);
  const duplicateScene = useScenesStore((s) => s.duplicateScene);
  const toggleFavorite = useScenesStore((s) => s.toggleFavorite);
  const updateScene = useScenesStore((s) => s.updateScene);

  const sounds = useLibraryStore((s) => s.sounds);
  const soundsById = useMemo(() => new Map(sounds.map((s) => [s.id, s])), [sounds]);

  const activeSetlistId = useSetlistStore((s) => s.activeSetlistId);
  const addSceneToSetlist = useSetlistStore((s) => s.addSceneToSetlist);

  const status = usePerformanceStore((s) => s.status);
  const activeSceneId = usePerformanceStore((s) => s.activeSceneId);
  const playScene = usePerformanceStore((s) => s.playScene);
  const crossfadeTo = usePerformanceStore((s) => s.crossfadeTo);

  const showToast = useToastStore((s) => s.show);

  const [menuScene, setMenuScene] = useState<Scene | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Scene | null>(null);
  const [renameTarget, setRenameTarget] = useState<Scene | null>(null);

  const handlePlay = async (scene: Scene) => {
    if (status !== 'idle') await crossfadeTo(scene.id);
    else await playScene(scene.id);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScreenHeader title="Scenes" subtitle={`${scenes.length} saved atmosphere${scenes.length === 1 ? '' : 's'}`}>
        <IconButton name="plus" accessibilityLabel="Create new scene" onPress={() => router.push('/scene/new')} variant="filled" />
      </ScreenHeader>

      {scenes.length === 0 ? (
        <EmptyState
          icon="scene"
          title="No scenes yet"
          message="A scene is a saved atmosphere: layered sounds, key, fade and volume, ready to recall instantly."
          actionLabel="Create your first scene"
          onAction={() => router.push('/scene/new')}
        />
      ) : (
        <FlatList
          data={scenes}
          keyExtractor={(s) => s.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <SceneCard
              scene={item}
              soundsById={soundsById}
              isActive={activeSceneId === item.id}
              onPress={() => router.push(`/scene/${item.id}`)}
              onPlay={() => handlePlay(item)}
              onToggleFavorite={() => toggleFavorite(item.id)}
              onMore={() => setMenuScene(item)}
            />
          )}
          ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
        />
      )}

      <ActionMenuSheet
        visible={!!menuScene}
        title={menuScene?.name ?? ''}
        onClose={() => setMenuScene(null)}
        items={[
          { label: 'Edit scene', icon: 'edit', onPress: () => menuScene && router.push(`/scene/${menuScene.id}`) },
          { label: 'Rename', icon: 'edit', onPress: () => menuScene && setRenameTarget(menuScene) },
          {
            label: 'Duplicate',
            icon: 'copy',
            onPress: async () => {
              if (!menuScene) return;
              const copy = await duplicateScene(menuScene.id);
              if (copy) showToast({ tone: 'info', title: 'Scene duplicated', message: copy.name });
            },
          },
          {
            label: 'Add to active setlist',
            icon: 'list',
            onPress: async () => {
              if (!menuScene) return;
              if (!activeSetlistId) {
                showToast({ tone: 'warning', title: 'No setlist selected', message: 'Create a setlist first.' });
                return;
              }
              await addSceneToSetlist(activeSetlistId, menuScene.id);
              showToast({ tone: 'info', title: 'Added to setlist' });
            },
          },
          { label: 'Delete', icon: 'trash', destructive: true, onPress: () => menuScene && setDeleteTarget(menuScene) },
        ]}
      />

      <ConfirmDialog
        visible={!!deleteTarget}
        title={`Delete "${deleteTarget?.name}"?`}
        message="This scene will be removed from your library and any setlists that reference it."
        confirmLabel="Delete"
        destructive
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (deleteTarget) await deleteScene(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />

      <PromptDialog
        visible={!!renameTarget}
        title="Rename scene"
        initialValue={renameTarget?.name}
        onCancel={() => setRenameTarget(null)}
        onConfirm={async (value) => {
          if (renameTarget) await updateScene(renameTarget.id, { name: value });
          setRenameTarget(null);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: color.bg },
  list: { padding: spacing.lg, paddingTop: spacing.sm },
});
