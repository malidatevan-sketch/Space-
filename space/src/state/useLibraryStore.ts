import { create } from 'zustand';
import type { Sound } from '../types/models';
import { createDemoLibrary } from '../data/demoLibrary';
import { loadJSON, saveJSON } from '../data/repository';

interface LibraryState {
  sounds: Sound[];
  recentIds: string[];
  loaded: boolean;
  loadWarning: string | null;
  storageUnavailable: boolean;
  load: () => Promise<void>;
  addImportedSound: (sound: Sound) => Promise<void>;
  updateSound: (id: string, patch: Partial<Sound>) => Promise<void>;
  removeSound: (id: string) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
  registerRecentlyUsed: (id: string) => Promise<void>;
  getSound: (id: string) => Sound | undefined;
}

async function persist(sounds: Sound[], recentIds: string[]) {
  const [a, b] = await Promise.all([
    saveJSON('library.sounds.v1', sounds),
    saveJSON('library.recents.v1', recentIds),
  ]);
  return a === 'unavailable' || b === 'unavailable';
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
  sounds: [],
  recentIds: [],
  loaded: false,
  loadWarning: null,
  storageUnavailable: false,

  load: async () => {
    const [soundsResult, recentsResult] = await Promise.all([
      loadJSON<Sound[]>('library.sounds.v1'),
      loadJSON<string[]>('library.recents.v1'),
    ]);

    let sounds = soundsResult.data;
    let loadWarning: string | null = null;
    if (!sounds) {
      sounds = createDemoLibrary();
      if (soundsResult.corrupted) {
        loadWarning = 'Your sound library could not be read and was reset to the built-in demo library.';
      }
      if (soundsResult.availability === 'available') {
        await saveJSON('library.sounds.v1', sounds);
      }
    }

    set({
      sounds,
      recentIds: recentsResult.data ?? [],
      loaded: true,
      loadWarning,
      storageUnavailable: soundsResult.availability === 'unavailable',
    });
  },

  addImportedSound: async (sound) => {
    const sounds = [...get().sounds, sound];
    set({ sounds });
    const unavailable = await persist(sounds, get().recentIds);
    set({ storageUnavailable: unavailable });
  },

  updateSound: async (id, patch) => {
    const sounds = get().sounds.map((s) => (s.id === id ? { ...s, ...patch, updatedAt: Date.now() } : s));
    set({ sounds });
    const unavailable = await persist(sounds, get().recentIds);
    set({ storageUnavailable: unavailable });
  },

  removeSound: async (id) => {
    const sounds = get().sounds.filter((s) => s.id !== id);
    const recentIds = get().recentIds.filter((r) => r !== id);
    set({ sounds, recentIds });
    const unavailable = await persist(sounds, recentIds);
    set({ storageUnavailable: unavailable });
  },

  toggleFavorite: async (id) => {
    const sounds = get().sounds.map((s) => (s.id === id ? { ...s, favorite: !s.favorite, updatedAt: Date.now() } : s));
    set({ sounds });
    const unavailable = await persist(sounds, get().recentIds);
    set({ storageUnavailable: unavailable });
  },

  registerRecentlyUsed: async (id) => {
    const recentIds = [id, ...get().recentIds.filter((r) => r !== id)].slice(0, 12);
    set({ recentIds });
    const unavailable = await persist(get().sounds, recentIds);
    set({ storageUnavailable: unavailable });
  },

  getSound: (id) => get().sounds.find((s) => s.id === id),
}));
