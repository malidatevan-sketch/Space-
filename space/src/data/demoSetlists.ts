import type { Setlist } from '../types/models';
import type { Scene } from '../types/models';
import { generateId } from '../utils/id';

export function createDemoSetlist(scenes: Scene[]): Setlist[] {
  if (scenes.length === 0) return [];
  const now = Date.now();
  const order = ['Midnight', 'Tension', 'Dreamscape', 'Wide Open'];
  const ordered = order
    .map((name) => scenes.find((s) => s.name === name))
    .filter((s): s is Scene => !!s);
  const items = (ordered.length > 0 ? ordered : scenes).map((scene) => ({
    id: generateId('item'),
    sceneId: scene.id,
    label: null,
  }));
  return [
    {
      id: generateId('setlist'),
      name: 'Opening Set',
      items,
      currentIndex: 0,
      createdAt: now,
      updatedAt: now,
    },
  ];
}
