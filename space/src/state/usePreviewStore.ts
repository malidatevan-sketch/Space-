import { create } from 'zustand';
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import type { Sound } from '../types/models';

interface PreviewState {
  playingId: string | null;
  play: (sound: Sound) => void;
  stop: () => void;
}

let player: AudioPlayer | null = null;

function source(sound: Sound) {
  return sound.file.kind === 'bundled' ? sound.file.module : { uri: sound.file.uri };
}

export const usePreviewStore = create<PreviewState>((set, get) => ({
  playingId: null,

  play: (sound) => {
    if (player) {
      try {
        player.pause();
        player.remove();
      } catch {
        // ignore
      }
      player = null;
    }
    if (get().playingId === sound.id) {
      set({ playingId: null });
      return;
    }
    try {
      player = createAudioPlayer(source(sound));
      player.loop = false;
      player.volume = 0.9;
      player.play();
      set({ playingId: sound.id });
      player.addListener('playbackStatusUpdate', (status) => {
        if (status.didJustFinish) {
          set({ playingId: null });
        }
      });
    } catch {
      set({ playingId: null });
    }
  },

  stop: () => {
    if (player) {
      try {
        player.pause();
        player.remove();
      } catch {
        // ignore
      }
      player = null;
    }
    set({ playingId: null });
  },
}));
