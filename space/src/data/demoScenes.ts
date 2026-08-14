import type { Scene } from '../types/models';
import { generateId } from '../utils/id';

function layer(soundId: string, volume: number) {
  return { id: generateId('layer'), soundId, volume, pan: 0, mute: false, solo: false, enabled: true };
}

export function createDemoScenes(): Scene[] {
  const now = Date.now();
  const defs: Array<Omit<Scene, 'id' | 'createdAt' | 'updatedAt'>> = [
    {
      name: 'Midnight',
      keyRoot: 'D',
      keyMode: 'Minor',
      layers: [layer('demo_deep-drone', 0.6), layer('demo_soft-pad', 0.7), layer('demo_rain-texture', 0.35)],
      fadeIn: 3,
      fadeOut: 4,
      crossfade: 5,
      masterVolume: 0.65,
      favorite: true,
    },
    {
      name: 'Tension',
      keyRoot: 'E',
      keyMode: 'Minor',
      layers: [layer('demo_cinematic-swell', 0.7), layer('demo_ash', 0.4)],
      fadeIn: 2,
      fadeOut: 3,
      crossfade: 4,
      masterVolume: 0.8,
      favorite: false,
    },
    {
      name: 'Dreamscape',
      keyRoot: 'B',
      keyMode: 'Major',
      layers: [layer('demo_halo', 0.6), layer('demo_warm-choir', 0.35), layer('demo_glass-texture', 0.3)],
      fadeIn: 4,
      fadeOut: 5,
      crossfade: 6,
      masterVolume: 0.7,
      favorite: true,
    },
    {
      name: 'Wide Open',
      keyRoot: null,
      keyMode: null,
      layers: [layer('demo_wind-drift', 0.5), layer('demo_void', 0.4)],
      fadeIn: 3,
      fadeOut: 4,
      crossfade: 5,
      masterVolume: 0.6,
      favorite: false,
    },
  ];
  return defs.map((def, i) => ({
    ...def,
    id: generateId('scene'),
    createdAt: now - (defs.length - i) * 1000,
    updatedAt: now - (defs.length - i) * 1000,
  }));
}
