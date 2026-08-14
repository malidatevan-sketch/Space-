import { create } from 'zustand';
import type { PerformanceStatus } from '../types/models';
import { audioSessionManager } from '../audio/AudioSessionManager';
import { useScenesStore } from './useScenesStore';
import { useLibraryStore } from './useLibraryStore';
import { useToastStore } from './useToastStore';

interface PerformanceError {
  title: string;
  message: string;
}

interface PerformanceState {
  status: PerformanceStatus;
  activeSceneId: string | null;
  nextSceneId: string | null;
  elapsedSeconds: number;
  error: PerformanceError | null;
  initialized: boolean;
  init: () => void;
  playScene: (sceneId: string) => Promise<void>;
  crossfadeTo: (sceneId: string) => Promise<void>;
  stop: () => Promise<void>;
  setMasterVolumeLive: (value: number) => void;
  commitMasterVolume: (value: number) => Promise<void>;
  setLayerVolumeLive: (layerId: string, value: number) => void;
  commitLayerVolume: (layerId: string, value: number) => Promise<void>;
  toggleLayerMute: (layerId: string) => Promise<void>;
  toggleLayerSolo: (layerId: string) => Promise<void>;
  clearError: () => void;
}

let sceneStartedAt: number | null = null;
let timerHandle: ReturnType<typeof setInterval> | null = null;
let unsubscribeSession: (() => void) | null = null;

function soundLookup(id: string) {
  return useLibraryStore.getState().getSound(id);
}

function registerRecents(sceneId: string) {
  const scene = useScenesStore.getState().getScene(sceneId);
  if (!scene) return;
  for (const layer of scene.layers) {
    void useLibraryStore.getState().registerRecentlyUsed(layer.soundId);
  }
}

export const usePerformanceStore = create<PerformanceState>((set, get) => ({
  status: 'idle',
  activeSceneId: null,
  nextSceneId: null,
  elapsedSeconds: 0,
  error: null,
  initialized: false,

  init: () => {
    if (get().initialized) return;
    audioSessionManager.setErrorHandler((error) => {
      set({ error });
      useToastStore.getState().show({ tone: 'error', title: error.title, message: error.message });
    });
    unsubscribeSession?.();
    unsubscribeSession = audioSessionManager.subscribe((update) => {
      const prevActive = get().activeSceneId;
      if (update.activeSceneId && update.activeSceneId !== prevActive) {
        sceneStartedAt = Date.now();
        set({ elapsedSeconds: 0 });
      }
      if (!update.activeSceneId) {
        sceneStartedAt = null;
        set({ elapsedSeconds: 0 });
      }
      set({ status: update.status, activeSceneId: update.activeSceneId, nextSceneId: update.nextSceneId });
    });
    if (!timerHandle) {
      timerHandle = setInterval(() => {
        if (sceneStartedAt != null) {
          set({ elapsedSeconds: Math.floor((Date.now() - sceneStartedAt) / 1000) });
        }
      }, 1000);
    }
    set({ initialized: true });
  },

  playScene: async (sceneId) => {
    const scene = useScenesStore.getState().getScene(sceneId);
    if (!scene) return;
    registerRecents(sceneId);
    await audioSessionManager.playScene(scene, soundLookup);
  },

  crossfadeTo: async (sceneId) => {
    const scene = useScenesStore.getState().getScene(sceneId);
    if (!scene) return;
    registerRecents(sceneId);
    await audioSessionManager.crossfadeTo(scene, soundLookup);
  },

  stop: async () => {
    await audioSessionManager.stop();
  },

  setMasterVolumeLive: (value) => {
    const sceneId = get().activeSceneId;
    audioSessionManager.setMasterVolume(value);
    if (sceneId) useScenesStore.getState().setMasterVolumeLocal(sceneId, value);
  },

  commitMasterVolume: async (value) => {
    const sceneId = get().activeSceneId;
    if (!sceneId) return;
    await useScenesStore.getState().updateScene(sceneId, { masterVolume: value });
  },

  setLayerVolumeLive: (layerId, value) => {
    const sceneId = get().activeSceneId;
    if (!sceneId) return;
    useScenesStore.getState().setLayerVolumeLocal(sceneId, layerId, value);
    const scene = useScenesStore.getState().getScene(sceneId);
    if (scene) audioSessionManager.setLayerVolume(scene, layerId);
  },

  commitLayerVolume: async (layerId, value) => {
    const sceneId = get().activeSceneId;
    if (!sceneId) return;
    await useScenesStore.getState().updateLayer(sceneId, layerId, { volume: value });
  },

  toggleLayerMute: async (layerId) => {
    const sceneId = get().activeSceneId;
    if (!sceneId) return;
    const scene = useScenesStore.getState().getScene(sceneId);
    const layer = scene?.layers.find((l) => l.id === layerId);
    if (!scene || !layer) return;
    await useScenesStore.getState().updateLayer(sceneId, layerId, { mute: !layer.mute });
    const updated = useScenesStore.getState().getScene(sceneId);
    if (updated) audioSessionManager.refreshLayerStates(updated);
  },

  toggleLayerSolo: async (layerId) => {
    const sceneId = get().activeSceneId;
    if (!sceneId) return;
    const scene = useScenesStore.getState().getScene(sceneId);
    const layer = scene?.layers.find((l) => l.id === layerId);
    if (!scene || !layer) return;
    await useScenesStore.getState().updateLayer(sceneId, layerId, { solo: !layer.solo });
    const updated = useScenesStore.getState().getScene(sceneId);
    if (updated) audioSessionManager.refreshLayerStates(updated);
  },

  clearError: () => set({ error: null }),
}));
