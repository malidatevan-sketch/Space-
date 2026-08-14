import type { Sound } from '../types/models';
import manifest from '../../assets/audio/demo/manifest.json';

type ManifestEntry = { duration: number; waveform: number[] };
const audioManifest = manifest as Record<string, ManifestEntry>;

interface DemoSoundDef {
  key: keyof typeof audioManifest;
  name: string;
  module: number;
  category: Sound['category'];
  moods: Sound['moods'];
  keyRoot: Sound['keyRoot'];
  keyMode: Sound['keyMode'];
}

// require() calls must be static/literal for Metro to resolve them as assets.
const DEMO_SOUND_DEFS: DemoSoundDef[] = [
  {
    key: 'deep-drone',
    name: 'Deep Drone',
    module: require('../../assets/audio/demo/deep-drone.wav'),
    category: 'Drone',
    moods: ['Dark', 'Tension'],
    keyRoot: 'A',
    keyMode: 'Minor',
  },
  {
    key: 'soft-pad',
    name: 'Soft Pad',
    module: require('../../assets/audio/demo/soft-pad.wav'),
    category: 'Pad',
    moods: ['Warm', 'Calm'],
    keyRoot: 'D',
    keyMode: 'Minor',
  },
  {
    key: 'rain-texture',
    name: 'Rain Texture',
    module: require('../../assets/audio/demo/rain-texture.wav'),
    category: 'Nature',
    moods: ['Calm'],
    keyRoot: null,
    keyMode: null,
  },
  {
    key: 'glass-texture',
    name: 'Glass Texture',
    module: require('../../assets/audio/demo/glass-texture.wav'),
    category: 'Texture',
    moods: ['Dream'],
    keyRoot: 'C',
    keyMode: 'Major',
  },
  {
    key: 'cinematic-swell',
    name: 'Cinematic Swell',
    module: require('../../assets/audio/demo/cinematic-swell.wav'),
    category: 'Cinematic',
    moods: ['Tension'],
    keyRoot: 'E',
    keyMode: 'Minor',
  },
  {
    key: 'warm-choir',
    name: 'Warm Choir',
    module: require('../../assets/audio/demo/warm-choir.wav'),
    category: 'Choir',
    moods: ['Warm', 'Dream'],
    keyRoot: 'G',
    keyMode: 'Major',
  },
  {
    key: 'distant-strings',
    name: 'Distant Strings',
    module: require('../../assets/audio/demo/distant-strings.wav'),
    category: 'Strings',
    moods: ['Dark'],
    keyRoot: 'C',
    keyMode: 'Minor',
  },
  {
    key: 'night-piano',
    name: 'Night Piano',
    module: require('../../assets/audio/demo/night-piano.wav'),
    category: 'Piano',
    moods: ['Calm', 'Dream'],
    keyRoot: 'F',
    keyMode: 'Major',
  },
  {
    key: 'wind-drift',
    name: 'Wind Drift',
    module: require('../../assets/audio/demo/wind-drift.wav'),
    category: 'Nature',
    moods: ['Calm'],
    keyRoot: null,
    keyMode: null,
  },
  {
    key: 'void',
    name: 'Void',
    module: require('../../assets/audio/demo/void.wav'),
    category: 'Space',
    moods: ['Dark', 'Tension'],
    keyRoot: null,
    keyMode: null,
  },
  {
    key: 'halo',
    name: 'Halo',
    module: require('../../assets/audio/demo/halo.wav'),
    category: 'Ambient',
    moods: ['Dream'],
    keyRoot: 'B',
    keyMode: 'Major',
  },
  {
    key: 'ash',
    name: 'Ash',
    module: require('../../assets/audio/demo/ash.wav'),
    category: 'Cinematic',
    moods: ['Tension', 'Dark'],
    keyRoot: 'C#',
    keyMode: 'Minor',
  },
];

export function createDemoLibrary(): Sound[] {
  const now = Date.now();
  return DEMO_SOUND_DEFS.map((def, index) => {
    const meta = audioManifest[def.key as string];
    return {
      id: `demo_${def.key}`,
      name: def.name,
      file: { kind: 'bundled', module: def.module },
      duration: meta?.duration ?? null,
      category: def.category,
      moods: def.moods,
      keyRoot: def.keyRoot,
      keyMode: def.keyMode,
      bpm: null,
      loopable: true,
      favorite: false,
      source: 'demo',
      waveform: meta?.waveform ?? null,
      analysisWarning: null,
      createdAt: now - (DEMO_SOUND_DEFS.length - index) * 1000,
      updatedAt: now - (DEMO_SOUND_DEFS.length - index) * 1000,
    } satisfies Sound;
  });
}
