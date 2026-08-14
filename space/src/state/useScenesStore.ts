import { create } from 'zustand';
import type { Layer, Scene } from '../types/models';
import { createDemoScenes } from '../data/demoScenes';
import { loadJSON, saveJSON } from '../data/repository';
import { generateId } from '../utils/id';

interface ScenesState {
  scenes: Scene[];
  loaded: boolean;
  loadWarning: string | null;
  storageUnavailable: boolean;
  load: () => Promise<void>;
  createScene: (partial?: Partial<Scene>) => Promise<Scene>;
  updateScene: (id: string, patch: Partial<Scene>) => Promise<void>;
  deleteScene: (id: string) => Promise<void>;
  duplicateScene: (id: string) => Promise<Scene | null>;
  toggleFavorite: (id: string) => Promise<void>;
  reorderScenes: (orderedIds: string[]) => Promise<void>;
  addLayer: (sceneId: string, soundId: string) => Promise<void>;
  removeLayer: (sceneId: string, layerId: string) => Promise<void>;
  updateLayer: (sceneId: string, layerId: string, patch: Partial<Layer>) => Promise<void>;
  /** In-memory only update for smooth dragging; call updateScene/updateLayer on release to persist. */
  setLayerVolumeLocal: (sceneId: string, layerId: string, volume: number) => void;
  setMasterVolumeLocal: (sceneId: string, volume: number) => void;
  getScene: (id: string) => Scene | undefined;
}

async function persist(scenes: Scene[]) {
  return saveJSON('scenes.v1', scenes);
}

export const useScenesStore = create<ScenesState>((set, get) => ({
  scenes: [],
  loaded: false,
  loadWarning: null,
  storageUnavailable: false,

  load: async () => {
    const { data, corrupted, availability } = await loadJSON<Scene[]>('scenes.v1');
    let scenes = data;
    let loadWarning: string | null = null;
    if (!scenes) {
      scenes = createDemoScenes();
      if (corrupted) loadWarning = 'Your scenes could not be read and were reset to the starter scenes.';
      if (availability === 'available') await saveJSON('scenes.v1', scenes);
    }
    set({ scenes, loaded: true, loadWarning, storageUnavailable: availability === 'unavailable' });
  },

  createScene: async (partial) => {
    const now = Date.now();
    const scene: Scene = {
      id: generateId('scene'),
      name: partial?.name ?? 'New Scene',
      keyRoot: partial?.keyRoot ?? null,
      keyMode: partial?.keyMode ?? null,
      layers: partial?.layers ?? [],
      fadeIn: partial?.fadeIn ?? 3,
      fadeOut: partial?.fadeOut ?? 4,
      crossfade: partial?.crossfade ?? 5,
      masterVolume: partial?.masterVolume ?? 0.8,
      favorite: false,
      createdAt: now,
      updatedAt: now,
    };
    const scenes = [...get().scenes, scene];
    set({ scenes });
    const availability = await persist(scenes);
    set({ storageUnavailable: availability === 'unavailable' });
    return scene;
  },

  updateScene: async (id, patch) => {
    const scenes = get().scenes.map((s) => (s.id === id ? { ...s, ...patch, updatedAt: Date.now() } : s));
    set({ scenes });
    const availability = await persist(scenes);
    set({ storageUnavailable: availability === 'unavailable' });
  },

  deleteScene: async (id) => {
    const scenes = get().scenes.filter((s) => s.id !== id);
    set({ scenes });
    const availability = await persist(scenes);
    set({ storageUnavailable: availability === 'unavailable' });
  },

  duplicateScene: async (id) => {
    const source = get().scenes.find((s) => s.id === id);
    if (!source) return null;
    const now = Date.now();
    const copy: Scene = {
      ...source,
      id: generateId('scene'),
      name: `${source.name} Copy`,
      layers: source.layers.map((l) => ({ ...l, id: generateId('layer') })),
      favorite: false,
      createdAt: now,
      updatedAt: now,
    };
    const scenes = [...get().scenes, copy];
    set({ scenes });
    const availability = await persist(scenes);
    set({ storageUnavailable: availability === 'unavailable' });
    return copy;
  },

  toggleFavorite: async (id) => {
    const scenes = get().scenes.map((s) => (s.id === id ? { ...s, favorite: !s.favorite, updatedAt: Date.now() } : s));
    set({ scenes });
    const availability = await persist(scenes);
    set({ storageUnavailable: availability === 'unavailable' });
  },

  reorderScenes: async (orderedIds) => {
    const byId = new Map(get().scenes.map((s) => [s.id, s]));
    const scenes = orderedIds.map((id) => byId.get(id)).filter((s): s is Scene => !!s);
    set({ scenes });
    const availability = await persist(scenes);
    set({ storageUnavailable: availability === 'unavailable' });
  },

  addLayer: async (sceneId, soundId) => {
    const scenes = get().scenes.map((s) => {
      if (s.id !== sceneId) return s;
      const newLayer: Layer = {
        id: generateId('layer'),
        soundId,
        volume: 0.7,
        pan: 0,
        mute: false,
        solo: false,
        enabled: true,
      };
      return { ...s, layers: [...s.layers, newLayer], updatedAt: Date.now() };
    });
    set({ scenes });
    const availability = await persist(scenes);
    set({ storageUnavailable: availability === 'unavailable' });
  },

  removeLayer: async (sceneId, layerId) => {
    const scenes = get().scenes.map((s) =>
      s.id === sceneId ? { ...s, layers: s.layers.filter((l) => l.id !== layerId), updatedAt: Date.now() } : s,
    );
    set({ scenes });
    const availability = await persist(scenes);
    set({ storageUnavailable: availability === 'unavailable' });
  },

  updateLayer: async (sceneId, layerId, patch) => {
    const scenes = get().scenes.map((s) =>
      s.id === sceneId
        ? { ...s, layers: s.layers.map((l) => (l.id === layerId ? { ...l, ...patch } : l)), updatedAt: Date.now() }
        : s,
    );
    set({ scenes });
    const availability = await persist(scenes);
    set({ storageUnavailable: availability === 'unavailable' });
  },

  setLayerVolumeLocal: (sceneId, layerId, volume) => {
    const scenes = get().scenes.map((s) =>
      s.id === sceneId
        ? { ...s, layers: s.layers.map((l) => (l.id === layerId ? { ...l, volume } : l)) }
        : s,
    );
    set({ scenes });
  },

  setMasterVolumeLocal: (sceneId, volume) => {
    const scenes = get().scenes.map((s) => (s.id === sceneId ? { ...s, masterVolume: volume } : s));
    set({ scenes });
  },

  getScene: (id) => get().scenes.find((s) => s.id === id),
}));
