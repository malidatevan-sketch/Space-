/**
 * Editable/extensible content taxonomy. Kept as plain data so new categories,
 * moods or keys can be added without touching component logic.
 */

export const CATEGORIES = [
  'Ambient',
  'Cinematic',
  'Drone',
  'Pad',
  'Texture',
  'Piano',
  'Strings',
  'Choir',
  'Nature',
  'Space',
] as const;

export type Category = (typeof CATEGORIES)[number];

export const MOODS = ['Dark', 'Warm', 'Dream', 'Tension', 'Calm'] as const;

export type Mood = (typeof MOODS)[number];

export const MUSICAL_KEYS = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B',
] as const;

export type KeyRoot = (typeof MUSICAL_KEYS)[number];
export type KeyMode = 'Major' | 'Minor';

export function formatKey(root: KeyRoot | null, mode: KeyMode | null): string {
  if (!root) return 'No key';
  return `${root} ${mode === 'Minor' ? 'Minor' : 'Major'}`;
}
