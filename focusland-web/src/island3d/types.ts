export type PrefabType =
  | 'tree'
  | 'flower'
  | 'crop'
  | 'fence'
  | 'table'
  | 'campfire'
  | 'mailbox'
  | 'house';

export type PlacedObject = {
  id: string;
  type: PrefabType;
  x: number;
  z: number;
  rotation: number;
};

export type IslandLayout = {
  version: 1;
  objects: PlacedObject[];
  dayNight: 'day' | 'night';
};

export type PrefabDefinition = {
  type: PrefabType;
  label: string;
  color: string;
};
