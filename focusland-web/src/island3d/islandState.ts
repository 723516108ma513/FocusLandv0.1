import type { IslandLayout, PlacedObject, PrefabType } from './types';

export const defaultIslandObjects: PlacedObject[] = [
  { id: 'tent-locked', type: 'campfire', x: 0, z: 1.8, rotation: 0 },
  { id: 'mailbox-start', type: 'mailbox', x: -2.6, z: 2.1, rotation: 0 },
  { id: 'house-start', type: 'house', x: 2.4, z: -2.2, rotation: -0.2 },
  { id: 'tree-a', type: 'tree', x: -3.6, z: -2.7, rotation: 0.1 },
  { id: 'tree-b', type: 'tree', x: -2.8, z: -3.3, rotation: -0.4 },
  { id: 'flower-a', type: 'flower', x: -3.2, z: 0.2, rotation: 0 },
  { id: 'crop-a', type: 'crop', x: -2.2, z: 0.4, rotation: 0 },
  { id: 'fence-a', type: 'fence', x: -2.6, z: -0.6, rotation: 0 },
  { id: 'table-a', type: 'table', x: 2.4, z: 1.6, rotation: 0.3 },
];

export const defaultLayout: IslandLayout = {
  version: 1,
  dayNight: 'day',
  objects: defaultIslandObjects,
};

export function createPlacedObject(type: PrefabType, x: number, z: number): PlacedObject {
  return {
    id: `${type}-${Date.now()}-${Math.round(Math.random() * 9999)}`,
    type,
    x,
    z,
    rotation: 0,
  };
}

export function serializeLayout(layout: IslandLayout) {
  return JSON.stringify(layout, null, 2);
}

export function parseLayout(raw: string): IslandLayout {
  const data = JSON.parse(raw) as IslandLayout;
  if (data.version !== 1 || !Array.isArray(data.objects)) {
    throw new Error('Invalid FocusLand island layout');
  }
  return {
    version: 1,
    dayNight: data.dayNight === 'night' ? 'night' : 'day',
    objects: data.objects,
  };
}
