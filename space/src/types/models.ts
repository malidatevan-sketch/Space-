import type { Category, KeyMode, KeyRoot, Mood } from '../utils/taxonomy';

/** Where a sound's audio actually lives. */
export type SoundFile =
  | { kind: 'bundled'; module: number } // require()'d asset id
  | { kind: 'imported'; uri: string }; // file copied into app document storage

export type SoundSource = 'demo' | 'import';

export interface Sound {
  id: string;
  name: string;
  file: SoundFile;
  /** Duration in seconds. Null until analysis completes or if analysis failed. */
  duration: number | null;
  category: Category;
  moods: Mood[];
  keyRoot: KeyRoot | null;
  keyMode: KeyMode | null;
  bpm: number | null;
  loopable: boolean;
  favorite: boolean;
  source: SoundSource;
  /** Coarse amplitude buckets (0-1) used for the lightweight waveform preview. */
  waveform: number[] | null;
  /** Set when import/analysis could not fully complete; playback is still allowed. */
  analysisWarning: string | null;
  createdAt: number;
  updatedAt: number;
}

export interface Layer {
  id: string;
  soundId: string;
  volume: number; // 0..1
  pan: number; // -1..1
  mute: boolean;
  solo: boolean;
  enabled: boolean;
}

export interface Scene {
  id: string;
  name: string;
  keyRoot: KeyRoot | null;
  keyMode: KeyMode | null;
  layers: Layer[];
  fadeIn: number; // seconds
  fadeOut: number; // seconds
  crossfade: number; // seconds, default used when transitioning into this scene
  masterVolume: number; // 0..1
  favorite: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface SetlistItem {
  id: string;
  sceneId: string;
  /** Optional override label, e.g. "Intro" vs. reusing the scene's own name. */
  label: string | null;
}

export interface Setlist {
  id: string;
  name: string;
  items: SetlistItem[];
  currentIndex: number;
  createdAt: number;
  updatedAt: number;
}

export interface Preferences {
  reducedMotion: boolean;
  hapticsEnabled: boolean;
  keepAwakeDuringPerformance: boolean;
  defaultFadeIn: number;
  defaultFadeOut: number;
  defaultCrossfade: number;
  onboardingSeen: boolean;
}

export type PerformanceStatus =
  | 'idle'
  | 'fading-in'
  | 'playing'
  | 'crossfading'
  | 'fading-out';

export const DEFAULT_PREFERENCES: Preferences = {
  reducedMotion: false,
  hapticsEnabled: true,
  keepAwakeDuringPerformance: true,
  defaultFadeIn: 3,
  defaultFadeOut: 4,
  defaultCrossfade: 5,
  onboardingSeen: false,
};
