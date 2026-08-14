import React, { useEffect, useMemo, useRef } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as KeepAwake from 'expo-keep-awake';
import { color, spacing, type } from '../../src/theme/tokens';
import { useScenesStore } from '../../src/state/useScenesStore';
import { useSetlistStore } from '../../src/state/useSetlistStore';
import { useLibraryStore } from '../../src/state/useLibraryStore';
import { usePerformanceStore } from '../../src/state/usePerformanceStore';
import { usePreferencesStore } from '../../src/state/usePreferencesStore';
import { PlayButton } from '../../src/components/PlayButton';
import { LayerRow } from '../../src/components/LayerRow';
import { Slider } from '../../src/components/Slider';
import { IconButton } from '../../src/components/IconButton';
import { Chip } from '../../src/components/Chip';
import { Panel } from '../../src/components/Panel';
import { EmptyState } from '../../src/components/EmptyState';
import { formatDuration } from '../../src/utils/format';
import { formatKey } from '../../src/utils/taxonomy';
import { Icon } from '../../src/components/Icon';

const CROSSFADE_PRESETS = [2, 4, 6, 8, 12];

export default function PerformanceScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const scenes = useScenesStore((s) => s.scenes);
  const updateScene = useScenesStore((s) => s.updateScene);
  const setMasterVolumeLocal = useScenesStore((s) => s.setMasterVolumeLocal);
  const setLayerVolumeLocal = useScenesStore((s) => s.setLayerVolumeLocal);
  const updateLayer = useScenesStore((s) => s.updateLayer);

  const setlists = useSetlistStore((s) => s.setlists);
  const activeSetlistId = useSetlistStore((s) => s.activeSetlistId);
  const setlistNext = useSetlistStore((s) => s.next);
  const setlistPrevious = useSetlistStore((s) => s.previous);

  const sounds = useLibraryStore((s) => s.sounds);
  const getSound = useLibraryStore((s) => s.getSound);

  const status = usePerformanceStore((s) => s.status);
  const activeSceneId = usePerformanceStore((s) => s.activeSceneId);
  const elapsedSeconds = usePerformanceStore((s) => s.elapsedSeconds);
  const playScene = usePerformanceStore((s) => s.playScene);
  const crossfadeTo = usePerformanceStore((s) => s.crossfadeTo);
  const stop = usePerformanceStore((s) => s.stop);
  const setMasterVolumeLive = usePerformanceStore((s) => s.setMasterVolumeLive);
  const commitMasterVolume = usePerformanceStore((s) => s.commitMasterVolume);
  const setLayerVolumeLive = usePerformanceStore((s) => s.setLayerVolumeLive);
  const commitLayerVolume = usePerformanceStore((s) => s.commitLayerVolume);
  const toggleLayerMute = usePerformanceStore((s) => s.toggleLayerMute);
  const toggleLayerSolo = usePerformanceStore((s) => s.toggleLayerSolo);

  const keepAwakePref = usePreferencesStore((s) => s.preferences.keepAwakeDuringPerformance);

  const activeSetlist = setlists.find((s) => s.id === activeSetlistId) ?? setlists[0] ?? null;
  const currentItem = activeSetlist ? activeSetlist.items[activeSetlist.currentIndex] : undefined;
  const nextItem = activeSetlist ? activeSetlist.items[activeSetlist.currentIndex + 1] : undefined;

  const stagedSceneId = activeSceneId ?? currentItem?.sceneId ?? scenes[0]?.id ?? null;
  const scene = scenes.find((s) => s.id === stagedSceneId) ?? null;
  const nextScene = nextItem ? (scenes.find((s) => s.id === nextItem.sceneId) ?? null) : null;

  const isLive = !!scene && scene.id === activeSceneId;
  const isBusy = status === 'fading-in' || status === 'fading-out' || status === 'crossfading';
  const keepAwakeActiveRef = useRef(false);

  useEffect(() => {
    if (keepAwakePref && status !== 'idle') {
      keepAwakeActiveRef.current = true;
      KeepAwake.activateKeepAwakeAsync('space-performance');
    } else if (keepAwakeActiveRef.current) {
      keepAwakeActiveRef.current = false;
      KeepAwake.deactivateKeepAwake('space-performance');
    }
  }, [keepAwakePref, status]);

  const soundsById = useMemo(() => new Map(sounds.map((s) => [s.id, s])), [sounds]);

  // Web keyboard shortcuts: Space = play/stop, arrows = previous/next scene.
  // Hardware keyboard shortcuts are only available in the web build; native
  // iOS/Android do not expose global hardware key events without a custom
  // native module, so this is intentionally scoped to Platform.OS === 'web'.
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA'].includes(target.tagName)) return;
      const busy = usePerformanceStore.getState().status !== 'idle' && usePerformanceStore.getState().status !== 'playing';
      if (e.code === 'Space') {
        e.preventDefault();
        if (busy) return;
        const st = usePerformanceStore.getState();
        if (st.status === 'idle' && scene) void playScene(scene.id);
        else if (st.status !== 'idle') void stop();
      } else if ((e.code === 'ArrowRight' || e.code === 'ArrowLeft') && activeSetlist) {
        if (busy) return;
        const idx = e.code === 'ArrowRight' ? setlistNext(activeSetlist.id) : setlistPrevious(activeSetlist.id);
        if (idx == null) return;
        const targetSceneId = activeSetlist.items[idx]?.sceneId;
        if (targetSceneId && usePerformanceStore.getState().status !== 'idle') void crossfadeTo(targetSceneId);
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [scene, activeSetlist, playScene, stop, crossfadeTo, setlistNext, setlistPrevious]);

  if (!scene) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <EmptyState
          icon="scene"
          title="No atmospheres yet"
          message="Create your first scene to start performing."
          actionLabel="Create a scene"
          onAction={() => router.push('/scene/new')}
        />
      </View>
    );
  }

  const handlePlayStop = async () => {
    if (isBusy) return;
    if (status === 'idle') {
      await playScene(scene.id);
    } else {
      await stop();
    }
  };

  const handleNext = async () => {
    if (isBusy || !activeSetlist) return;
    const idx = setlistNext(activeSetlist.id);
    if (idx == null) return;
    const targetSceneId = activeSetlist.items[idx]?.sceneId;
    if (!targetSceneId) return;
    if (status !== 'idle') await crossfadeTo(targetSceneId);
  };

  const handlePrevious = async () => {
    if (isBusy || !activeSetlist) return;
    const idx = setlistPrevious(activeSetlist.id);
    if (idx == null) return;
    const targetSceneId = activeSetlist.items[idx]?.sceneId;
    if (!targetSceneId) return;
    if (status !== 'idle') await crossfadeTo(targetSceneId);
  };

  const handleCrossfadeCycle = () => {
    const idx = CROSSFADE_PRESETS.indexOf(scene.crossfade);
    const next = CROSSFADE_PRESETS[(idx + 1) % CROSSFADE_PRESETS.length];
    updateScene(scene.id, { crossfade: next });
  };

  const masterOnChange = (v: number) => {
    if (isLive) setMasterVolumeLive(v);
    else setMasterVolumeLocal(scene.id, v);
  };
  const masterOnCommit = (v: number) => {
    if (isLive) commitMasterVolume(v);
    else updateScene(scene.id, { masterVolume: v });
  };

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

  return (
    <ScrollView
      style={[styles.container, { paddingTop: insets.top }]}
      contentContainerStyle={{ paddingBottom: spacing.huge }}
    >
      <View style={styles.header}>
        <Text style={[type.overline, { color: color.textTertiary }]}>
          {activeSetlist ? `${activeSetlist.name.toUpperCase()} · ${activeSetlist.currentIndex + 1} OF ${activeSetlist.items.length}` : 'NO SETLIST'}
        </Text>
        <IconButton name="sliders" accessibilityLabel="Open scene detail" onPress={() => router.push(`/scene/${scene.id}`)} />
      </View>

      <View style={styles.hero}>
        <Text style={[type.display, styles.sceneName]} numberOfLines={2} accessibilityRole="header">
          {scene.name}
        </Text>
        <View style={styles.metaRow}>
          <View style={styles.metaChip}>
            <Icon name="key" size={13} color={color.textSecondary} />
            <Text style={[type.label, { color: color.textSecondary }]}>{formatKey(scene.keyRoot, scene.keyMode)}</Text>
          </View>
          {status !== 'idle' ? (
            <View style={styles.metaChip}>
              <Icon name="clock" size={13} color={color.textSecondary} />
              <Text style={[type.numeric, { color: color.textSecondary }]}>{formatDuration(elapsedSeconds)}</Text>
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.transportRow}>
        <IconButton name="skip-prev" accessibilityLabel="Previous scene" onPress={handlePrevious} disabled={isBusy || !activeSetlist} size={24} />
        <PlayButton status={status} onPress={handlePlayStop} />
        <IconButton name="skip-next" accessibilityLabel="Next scene" onPress={handleNext} disabled={isBusy || !activeSetlist} size={24} />
      </View>

      {nextScene ? (
        <Panel style={styles.nextPanel}>
          <View style={{ flex: 1 }}>
            <Text style={[type.caption, { color: color.textTertiary }]}>NEXT</Text>
            <Text style={[type.bodyStrong, { color: color.textPrimary, marginTop: 2 }]}>{nextScene.name}</Text>
          </View>
          <Chip label={`Crossfade ${scene.crossfade}s`} onPress={handleCrossfadeCycle} accessibilityHint="Cycles the crossfade duration" />
        </Panel>
      ) : null}

      <View style={styles.section}>
        <Text style={[type.overline, styles.sectionLabel]}>MASTER VOLUME</Text>
        <Slider
          value={scene.masterVolume}
          onChange={masterOnChange}
          onSlidingComplete={masterOnCommit}
          accessibilityLabel="Master volume"
          formatValue={(v) => `${Math.round(v * 100)}%`}
          height={48}
        />
      </View>

      <View style={styles.section}>
        <Text style={[type.overline, styles.sectionLabel]}>LAYERS</Text>
        <Panel padded={false} style={styles.layersPanel}>
          {scene.layers.length === 0 ? (
            <View style={{ padding: spacing.lg }}>
              <Text style={[type.body, { color: color.textSecondary }]}>
                This scene has no layers yet. Add sounds from the scene editor.
              </Text>
            </View>
          ) : (
            scene.layers.map((layer, i) => (
              <View
                key={layer.id}
                style={[styles.layerWrap, i < scene.layers.length - 1 && styles.layerDivider]}
              >
                <LayerRow
                  layer={layer}
                  sound={soundsById.get(layer.soundId)}
                  isPlaying={status === 'playing' || status === 'fading-in' || status === 'crossfading'}
                  onVolumeChange={(v) => layerVolumeChange(layer.id, v)}
                  onVolumeCommit={(v) => layerVolumeCommit(layer.id, v)}
                  onToggleMute={() => layerToggleMute(layer.id)}
                  onToggleSolo={() => layerToggleSolo(layer.id)}
                />
              </View>
            ))
          )}
        </Panel>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: color.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  hero: { paddingHorizontal: spacing.lg, marginTop: spacing.md },
  sceneName: { color: color.textPrimary },
  metaRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xxs,
    backgroundColor: color.surface,
    paddingVertical: 6,
    paddingHorizontal: spacing.sm,
    borderRadius: 999,
  },
  transportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xxl,
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
  },
  nextPanel: {
    marginHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  section: { paddingHorizontal: spacing.lg, marginTop: spacing.lg },
  sectionLabel: { color: color.textTertiary, marginBottom: spacing.sm },
  layersPanel: { overflow: 'hidden' },
  layerWrap: { paddingHorizontal: spacing.md },
  layerDivider: { borderBottomWidth: 1, borderBottomColor: color.borderSubtle },
});
