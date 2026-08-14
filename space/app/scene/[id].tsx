import React, { useEffect, useMemo, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, spacing, type } from '../../src/theme/tokens';
import { useScenesStore } from '../../src/state/useScenesStore';
import { useLibraryStore } from '../../src/state/useLibraryStore';
import { usePerformanceStore } from '../../src/state/usePerformanceStore';
import { IconButton } from '../../src/components/IconButton';
import { KeyPicker } from '../../src/components/KeyPicker';
import { Stepper } from '../../src/components/Stepper';
import { Slider } from '../../src/components/Slider';
import { LayerRow } from '../../src/components/LayerRow';
import { Panel } from '../../src/components/Panel';
import { Button } from '../../src/components/Button';
import { SoundPickerSheet } from '../../src/components/SoundPickerSheet';
import { ConfirmDialog } from '../../src/components/ConfirmDialog';

export default function SceneEditorScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const scenes = useScenesStore((s) => s.scenes);
  const createScene = useScenesStore((s) => s.createScene);
  const updateScene = useScenesStore((s) => s.updateScene);
  const deleteScene = useScenesStore((s) => s.deleteScene);
  const toggleFavorite = useScenesStore((s) => s.toggleFavorite);
  const addLayer = useScenesStore((s) => s.addLayer);
  const removeLayer = useScenesStore((s) => s.removeLayer);
  const updateLayer = useScenesStore((s) => s.updateLayer);
  const setLayerVolumeLocal = useScenesStore((s) => s.setLayerVolumeLocal);
  const setMasterVolumeLocal = useScenesStore((s) => s.setMasterVolumeLocal);

  const sounds = useLibraryStore((s) => s.sounds);
  const soundsById = useMemo(() => new Map(sounds.map((s) => [s.id, s])), [sounds]);

  const activeSceneId = usePerformanceStore((s) => s.activeSceneId);
  const status = usePerformanceStore((s) => s.status);
  const playScene = usePerformanceStore((s) => s.playScene);
  const crossfadeTo = usePerformanceStore((s) => s.crossfadeTo);
  const stop = usePerformanceStore((s) => s.stop);
  const setLayerVolumeLive = usePerformanceStore((s) => s.setLayerVolumeLive);
  const commitLayerVolume = usePerformanceStore((s) => s.commitLayerVolume);
  const toggleLayerMute = usePerformanceStore((s) => s.toggleLayerMute);
  const toggleLayerSolo = usePerformanceStore((s) => s.toggleLayerSolo);

  const [resolvedId, setResolvedId] = useState<string | null>(id === 'new' ? null : id ?? null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const createdRef = useRef(false);

  useEffect(() => {
    if (id === 'new' && !createdRef.current) {
      createdRef.current = true;
      createScene().then((scene) => {
        setResolvedId(scene.id);
        router.setParams({ id: scene.id });
      });
    } else if (id && id !== 'new') {
      setResolvedId(id);
    }
  }, [id, createScene, router]);

  const scene = scenes.find((s) => s.id === resolvedId) ?? null;
  const [nameDraft, setNameDraft] = useState(scene?.name ?? '');
  useEffect(() => {
    setNameDraft(scene?.name ?? '');
  }, [scene?.id]);

  if (!scene) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <IconButton name="chevron-left" accessibilityLabel="Close" onPress={() => router.back()} />
        </View>
      </View>
    );
  }

  const isLive = scene.id === activeSceneId;
  const isBusy = status === 'fading-in' || status === 'fading-out' || status === 'crossfading';
  const existingSoundIds = scene.layers.map((l) => l.soundId);

  const layerVolumeChange = (layerId: string, v: number) => {
    if (isLive) setLayerVolumeLive(layerId, v);
    else setLayerVolumeLocal(scene.id, layerId, v);
  };
  const layerVolumeCommit = (layerId: string, v: number) => {
    if (isLive) commitLayerVolume(layerId, v);
    else updateLayer(scene.id, layerId, { volume: v });
  };
  const layerToggleMute = (layerId: string) => {
    if (isLive) toggleLayerMute(layerId);
    else {
      const layer = scene.layers.find((l) => l.id === layerId);
      if (layer) updateLayer(scene.id, layerId, { mute: !layer.mute });
    }
  };
  const layerToggleSolo = (layerId: string) => {
    if (isLive) toggleLayerSolo(layerId);
    else {
      const layer = scene.layers.find((l) => l.id === layerId);
      if (layer) updateLayer(scene.id, layerId, { solo: !layer.solo });
    }
  };

  const handlePlayToggle = async () => {
    if (isBusy) return;
    if (isLive) await stop();
    else if (status !== 'idle') await crossfadeTo(scene.id);
    else await playScene(scene.id);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <IconButton name="chevron-left" accessibilityLabel="Close" onPress={() => router.back()} />
          <Text style={[type.overline, { color: color.textTertiary }]}>{id === 'new' ? 'NEW SCENE' : 'EDIT SCENE'}</Text>
          <View style={styles.headerActions}>
            <IconButton
              name={scene.favorite ? 'star' : 'star-outline'}
              accessibilityLabel={scene.favorite ? 'Remove from favorites' : 'Add to favorites'}
              onPress={() => toggleFavorite(scene.id)}
              active={scene.favorite}
            />
            <IconButton name="trash" accessibilityLabel="Delete scene" onPress={() => setDeleteOpen(true)} />
          </View>
        </View>

        <ScrollView contentContainerStyle={{ paddingBottom: spacing.huge }}>
          <View style={styles.section}>
            <TextInput
              value={nameDraft}
              onChangeText={setNameDraft}
              onEndEditing={() => nameDraft.trim() && updateScene(scene.id, { name: nameDraft.trim() })}
              style={[type.title, styles.nameInput]}
              placeholder="Scene name"
              placeholderTextColor={color.textTertiary}
              accessibilityLabel="Scene name"
            />
            <View style={styles.playRow}>
              <IconButton
                name={isLive && status !== 'idle' ? 'stop' : 'play'}
                accessibilityLabel={isLive && status !== 'idle' ? 'Stop' : 'Play this scene'}
                onPress={handlePlayToggle}
                variant="filled"
                disabled={isBusy && !isLive}
              />
              <Text style={[type.label, { color: color.textSecondary }]}>
                {isLive ? (status === 'playing' ? 'Playing' : status) : 'Preview this scene'}
              </Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={[type.overline, styles.sectionLabel]}>KEY</Text>
            <KeyPicker
              keyRoot={scene.keyRoot}
              keyMode={scene.keyMode}
              onChange={(root, mode) => updateScene(scene.id, { keyRoot: root, keyMode: mode })}
            />
          </View>

          <View style={styles.section}>
            <Text style={[type.overline, styles.sectionLabel]}>MASTER VOLUME</Text>
            <Slider
              value={scene.masterVolume}
              onChange={(v) => setMasterVolumeLocal(scene.id, v)}
              onSlidingComplete={(v) => updateScene(scene.id, { masterVolume: v })}
              accessibilityLabel="Master volume"
              formatValue={(v) => `${Math.round(v * 100)}%`}
            />
          </View>

          <View style={styles.section}>
            <Text style={[type.overline, styles.sectionLabel]}>TIMING</Text>
            <Panel>
              <Stepper label="Fade in" value={scene.fadeIn} onChange={(v) => updateScene(scene.id, { fadeIn: v })} max={20} />
              <Stepper label="Fade out" value={scene.fadeOut} onChange={(v) => updateScene(scene.id, { fadeOut: v })} max={20} />
              <Stepper label="Crossfade" value={scene.crossfade} onChange={(v) => updateScene(scene.id, { crossfade: v })} max={20} />
            </Panel>
          </View>

          <View style={styles.section}>
            <View style={styles.layersHeader}>
              <Text style={[type.overline, styles.sectionLabel]}>LAYERS</Text>
              <Button label="Add Sound" icon="plus" size="sm" onPress={() => setPickerOpen(true)} />
            </View>
            {scene.layers.length === 0 ? (
              <Panel>
                <Text style={[type.body, { color: color.textSecondary }]}>
                  No layers yet. Add a sound to start building this atmosphere.
                </Text>
              </Panel>
            ) : (
              <Panel padded={false} style={{ overflow: 'hidden' }}>
                {scene.layers.map((layer, i) => (
                  <View key={layer.id} style={[styles.layerWrap, i < scene.layers.length - 1 && styles.layerDivider]}>
                    <LayerRow
                      layer={layer}
                      sound={soundsById.get(layer.soundId)}
                      isPlaying={isLive && (status === 'playing' || status === 'fading-in' || status === 'crossfading')}
                      onVolumeChange={(v) => layerVolumeChange(layer.id, v)}
                      onVolumeCommit={(v) => layerVolumeCommit(layer.id, v)}
                      onToggleMute={() => layerToggleMute(layer.id)}
                      onToggleSolo={() => layerToggleSolo(layer.id)}
                      onRemove={() => removeLayer(scene.id, layer.id)}
                    />
                  </View>
                ))}
              </Panel>
            )}
          </View>
        </ScrollView>
      </View>

      <SoundPickerSheet
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(sound) => addLayer(scene.id, sound.id)}
        excludeIds={existingSoundIds}
      />

      <ConfirmDialog
        visible={deleteOpen}
        title={`Delete "${scene.name}"?`}
        message="This scene will be removed from your library and any setlists that reference it."
        confirmLabel="Delete"
        destructive
        onCancel={() => setDeleteOpen(false)}
        onConfirm={async () => {
          await deleteScene(scene.id);
          setDeleteOpen(false);
          router.back();
        }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: color.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
  },
  headerActions: { flexDirection: 'row' },
  section: { paddingHorizontal: spacing.lg, marginTop: spacing.lg },
  sectionLabel: { color: color.textTertiary, marginBottom: spacing.sm },
  nameInput: { color: color.textPrimary, padding: 0 },
  playRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm },
  layersHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  layerWrap: { paddingHorizontal: spacing.md },
  layerDivider: { borderBottomWidth: 1, borderBottomColor: color.borderSubtle },
});
