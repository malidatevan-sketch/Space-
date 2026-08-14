import { create } from 'zustand';
import { DEFAULT_PREFERENCES, type Preferences } from '../types/models';
import { loadJSON, saveJSON } from '../data/repository';

interface PreferencesState {
  preferences: Preferences;
  loaded: boolean;
  storageUnavailable: boolean;
  load: () => Promise<void>;
  update: (patch: Partial<Preferences>) => Promise<void>;
}

export const usePreferencesStore = create<PreferencesState>((set, get) => ({
  preferences: DEFAULT_PREFERENCES,
  loaded: false,
  storageUnavailable: false,

  load: async () => {
    const { data, availability } = await loadJSON<Preferences>('preferences.v1');
    set({
      preferences: data ? { ...DEFAULT_PREFERENCES, ...data } : DEFAULT_PREFERENCES,
      loaded: true,
      storageUnavailable: availability === 'unavailable',
    });
  },

  update: async (patch) => {
    const next = { ...get().preferences, ...patch };
    set({ preferences: next });
    const availability = await saveJSON('preferences.v1', next);
    set({ storageUnavailable: availability === 'unavailable' });
  },
}));
