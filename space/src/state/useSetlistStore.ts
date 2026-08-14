import { create } from 'zustand';
import type { Scene, Setlist, SetlistItem } from '../types/models';
import { createDemoSetlist } from '../data/demoSetlists';
import { loadJSON, saveJSON } from '../data/repository';
import { generateId } from '../utils/id';

interface SetlistState {
  setlists: Setlist[];
  activeSetlistId: string | null;
  loaded: boolean;
  storageUnavailable: boolean;
  load: (seedScenes: Scene[]) => Promise<void>;
  createSetlist: (name: string) => Promise<Setlist>;
  renameSetlist: (id: string, name: string) => Promise<void>;
  deleteSetlist: (id: string) => Promise<void>;
  duplicateSetlist: (id: string) => Promise<void>;
  setActiveSetlist: (id: string | null) => void;
  addSceneToSetlist: (setlistId: string, sceneId: string, label?: string | null) => Promise<void>;
  removeItem: (setlistId: string, itemId: string) => Promise<void>;
  reorderItems: (setlistId: string, orderedItemIds: string[]) => Promise<void>;
  renameItem: (setlistId: string, itemId: string, label: string | null) => Promise<void>;
  setCurrentIndex: (setlistId: string, index: number) => Promise<void>;
  next: (setlistId: string) => number | null;
  previous: (setlistId: string) => number | null;
  getSetlist: (id: string) => Setlist | undefined;
}

async function persist(setlists: Setlist[]) {
  return saveJSON('setlists.v1', setlists);
}

export const useSetlistStore = create<SetlistState>((set, get) => ({
  setlists: [],
  activeSetlistId: null,
  loaded: false,
  storageUnavailable: false,

  load: async (seedScenes) => {
    const { data, availability } = await loadJSON<Setlist[]>('setlists.v1');
    let setlists = data;
    if (!setlists) {
      setlists = createDemoSetlist(seedScenes);
      if (availability === 'available') await saveJSON('setlists.v1', setlists);
    }
    set({
      setlists,
      activeSetlistId: setlists[0]?.id ?? null,
      loaded: true,
      storageUnavailable: availability === 'unavailable',
    });
  },

  createSetlist: async (name) => {
    const now = Date.now();
    const setlist: Setlist = { id: generateId('setlist'), name, items: [], currentIndex: 0, createdAt: now, updatedAt: now };
    const setlists = [...get().setlists, setlist];
    set({ setlists, activeSetlistId: get().activeSetlistId ?? setlist.id });
    const availability = await persist(setlists);
    set({ storageUnavailable: availability === 'unavailable' });
    return setlist;
  },

  renameSetlist: async (id, name) => {
    const setlists = get().setlists.map((s) => (s.id === id ? { ...s, name, updatedAt: Date.now() } : s));
    set({ setlists });
    const availability = await persist(setlists);
    set({ storageUnavailable: availability === 'unavailable' });
  },

  deleteSetlist: async (id) => {
    const setlists = get().setlists.filter((s) => s.id !== id);
    const activeSetlistId = get().activeSetlistId === id ? (setlists[0]?.id ?? null) : get().activeSetlistId;
    set({ setlists, activeSetlistId });
    const availability = await persist(setlists);
    set({ storageUnavailable: availability === 'unavailable' });
  },

  duplicateSetlist: async (id) => {
    const source = get().setlists.find((s) => s.id === id);
    if (!source) return;
    const now = Date.now();
    const copy: Setlist = {
      ...source,
      id: generateId('setlist'),
      name: `${source.name} Copy`,
      items: source.items.map((i) => ({ ...i, id: generateId('item') })),
      currentIndex: 0,
      createdAt: now,
      updatedAt: now,
    };
    const setlists = [...get().setlists, copy];
    set({ setlists });
    const availability = await persist(setlists);
    set({ storageUnavailable: availability === 'unavailable' });
  },

  setActiveSetlist: (id) => set({ activeSetlistId: id }),

  addSceneToSetlist: async (setlistId, sceneId, label = null) => {
    const item: SetlistItem = { id: generateId('item'), sceneId, label };
    const setlists = get().setlists.map((s) =>
      s.id === setlistId ? { ...s, items: [...s.items, item], updatedAt: Date.now() } : s,
    );
    set({ setlists });
    const availability = await persist(setlists);
    set({ storageUnavailable: availability === 'unavailable' });
  },

  removeItem: async (setlistId, itemId) => {
    const setlists = get().setlists.map((s) => {
      if (s.id !== setlistId) return s;
      const items = s.items.filter((i) => i.id !== itemId);
      const currentIndex = Math.min(s.currentIndex, Math.max(0, items.length - 1));
      return { ...s, items, currentIndex, updatedAt: Date.now() };
    });
    set({ setlists });
    const availability = await persist(setlists);
    set({ storageUnavailable: availability === 'unavailable' });
  },

  reorderItems: async (setlistId, orderedItemIds) => {
    const setlists = get().setlists.map((s) => {
      if (s.id !== setlistId) return s;
      const byId = new Map(s.items.map((i) => [i.id, i]));
      const items = orderedItemIds.map((id) => byId.get(id)).filter((i): i is SetlistItem => !!i);
      return { ...s, items, updatedAt: Date.now() };
    });
    set({ setlists });
    const availability = await persist(setlists);
    set({ storageUnavailable: availability === 'unavailable' });
  },

  renameItem: async (setlistId, itemId, label) => {
    const setlists = get().setlists.map((s) =>
      s.id === setlistId
        ? { ...s, items: s.items.map((i) => (i.id === itemId ? { ...i, label } : i)), updatedAt: Date.now() }
        : s,
    );
    set({ setlists });
    const availability = await persist(setlists);
    set({ storageUnavailable: availability === 'unavailable' });
  },

  setCurrentIndex: async (setlistId, index) => {
    const setlists = get().setlists.map((s) => (s.id === setlistId ? { ...s, currentIndex: index } : s));
    set({ setlists });
    await persist(setlists);
  },

  next: (setlistId) => {
    const s = get().setlists.find((x) => x.id === setlistId);
    if (!s || s.items.length === 0) return null;
    const nextIndex = Math.min(s.items.length - 1, s.currentIndex + 1);
    if (nextIndex === s.currentIndex) return null;
    get().setCurrentIndex(setlistId, nextIndex);
    return nextIndex;
  },

  previous: (setlistId) => {
    const s = get().setlists.find((x) => x.id === setlistId);
    if (!s || s.items.length === 0) return null;
    const prevIndex = Math.max(0, s.currentIndex - 1);
    if (prevIndex === s.currentIndex) return null;
    get().setCurrentIndex(setlistId, prevIndex);
    return prevIndex;
  },

  getSetlist: (id) => get().setlists.find((s) => s.id === id),
}));
