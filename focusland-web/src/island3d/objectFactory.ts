import * as THREE from 'three';
import type { PrefabDefinition, PrefabType } from './types';

const trunkGeometry = new THREE.CylinderGeometry(0.08, 0.12, 0.55, 6);
const coneGeometry = new THREE.ConeGeometry(0.42, 0.85, 7);
const sphereGeometry = new THREE.SphereGeometry(0.18, 8, 6);
const boxGeometry = new THREE.BoxGeometry(1, 1, 1);
const cylinderGeometry = new THREE.CylinderGeometry(0.28, 0.28, 0.18, 10);

const materials = {
  grass: new THREE.MeshLambertMaterial({ color: '#78d66b' }),
  sand: new THREE.MeshLambertMaterial({ color: '#f5d28a' }),
  wood: new THREE.MeshLambertMaterial({ color: '#9b6a3d' }),
  darkWood: new THREE.MeshLambertMaterial({ color: '#6c4429' }),
  leaf: new THREE.MeshLambertMaterial({ color: '#2f9b57' }),
  leafDark: new THREE.MeshLambertMaterial({ color: '#237545' }),
  flower: new THREE.MeshLambertMaterial({ color: '#ffd84f' }),
  crop: new THREE.MeshLambertMaterial({ color: '#f49b38' }),
  red: new THREE.MeshLambertMaterial({ color: '#ef4f4c' }),
  blue: new THREE.MeshLambertMaterial({ color: '#2f85c9' }),
  yellow: new THREE.MeshLambertMaterial({ color: '#ffe157' }),
  cream: new THREE.MeshLambertMaterial({ color: '#fff1c8' }),
  stone: new THREE.MeshLambertMaterial({ color: '#7b8a8d' }),
};

export const prefabDefinitions: PrefabDefinition[] = [
  { type: 'tree', label: 'Tree', color: '#2f9b57' },
  { type: 'flower', label: 'Flowers', color: '#ffd84f' },
  { type: 'crop', label: 'Crops', color: '#f49b38' },
  { type: 'fence', label: 'Fence', color: '#9b6a3d' },
  { type: 'table', label: 'Table', color: '#b98552' },
  { type: 'campfire', label: 'Campfire', color: '#ff9b35' },
  { type: 'mailbox', label: 'Mailbox', color: '#ef4f4c' },
  { type: 'house', label: 'House', color: '#2f85c9' },
];

function makeMesh(geometry: THREE.BufferGeometry, material: THREE.Material, position: [number, number, number], scale: [number, number, number] = [1, 1, 1]) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.scale.set(...scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function createPrefab(type: PrefabType) {
  const group = new THREE.Group();
  group.name = `prefab:${type}`;

  if (type === 'tree') {
    group.add(makeMesh(trunkGeometry, materials.darkWood, [0, 0.28, 0]));
    group.add(makeMesh(coneGeometry, materials.leaf, [0, 0.95, 0]));
    group.add(makeMesh(coneGeometry, materials.leafDark, [0, 1.32, 0], [0.72, 0.72, 0.72]));
  }

  if (type === 'flower') {
    for (let x = -1; x <= 1; x += 1) {
      for (let z = -1; z <= 1; z += 1) {
        group.add(makeMesh(sphereGeometry, x === 0 && z === 0 ? materials.red : materials.flower, [x * 0.18, 0.17, z * 0.18], [0.72, 0.72, 0.72]));
      }
    }
  }

  if (type === 'crop') {
    for (let i = 0; i < 4; i += 1) {
      group.add(makeMesh(sphereGeometry, materials.crop, [(i - 1.5) * 0.18, 0.18, 0], [0.8, 0.6, 0.8]));
      group.add(makeMesh(coneGeometry, materials.leaf, [(i - 1.5) * 0.18, 0.38, -0.05], [0.18, 0.2, 0.18]));
    }
  }

  if (type === 'fence') {
    group.add(makeMesh(boxGeometry, materials.wood, [0, 0.28, 0], [1.1, 0.12, 0.12]));
    group.add(makeMesh(boxGeometry, materials.wood, [-0.44, 0.22, 0], [0.12, 0.45, 0.12]));
    group.add(makeMesh(boxGeometry, materials.wood, [0.44, 0.22, 0], [0.12, 0.45, 0.12]));
  }

  if (type === 'table') {
    group.add(makeMesh(cylinderGeometry, materials.wood, [0, 0.38, 0], [1.15, 1, 1.15]));
    group.add(makeMesh(boxGeometry, materials.darkWood, [0, 0.18, 0], [0.16, 0.38, 0.16]));
    group.add(makeMesh(cylinderGeometry, materials.cream, [0.22, 0.52, 0.08], [0.35, 0.5, 0.35]));
  }

  if (type === 'campfire') {
    group.add(makeMesh(cylinderGeometry, materials.stone, [0, 0.08, 0], [1.2, 0.45, 1.2]));
    group.add(makeMesh(coneGeometry, materials.crop, [0, 0.35, 0], [0.55, 0.7, 0.55]));
    group.add(makeMesh(coneGeometry, materials.yellow, [0, 0.48, 0], [0.32, 0.55, 0.32]));
  }

  if (type === 'mailbox') {
    group.add(makeMesh(boxGeometry, materials.darkWood, [0, 0.28, 0], [0.12, 0.55, 0.12]));
    group.add(makeMesh(boxGeometry, materials.red, [0, 0.65, 0], [0.48, 0.32, 0.34]));
    group.add(makeMesh(boxGeometry, materials.cream, [0.16, 0.67, 0.18], [0.08, 0.08, 0.04]));
  }

  if (type === 'house') {
    group.add(makeMesh(boxGeometry, materials.blue, [0, 0.55, 0], [0.95, 0.8, 0.78]));
    const roof = makeMesh(coneGeometry, materials.stone, [0, 1.1, 0], [1, 0.42, 0.8]);
    roof.rotation.y = Math.PI / 4;
    group.add(roof);
    group.add(makeMesh(boxGeometry, materials.cream, [0, 0.42, 0.4], [0.22, 0.42, 0.04]));
  }

  return group;
}

export function createPlayerTent() {
  const tent = new THREE.Group();
  const canvas = makeMesh(new THREE.ConeGeometry(1.05, 1.25, 4), materials.yellow, [0, 0.62, 0], [1.2, 1, 1.2]);
  canvas.rotation.y = Math.PI / 4;
  tent.add(canvas);
  tent.add(makeMesh(boxGeometry, materials.darkWood, [0, 0.35, 0.64], [0.22, 0.46, 0.04]));
  tent.name = 'player-tent';
  return tent;
}
