import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createPlayerTent } from './objectFactory';

export function createIslandScene(canvas: HTMLCanvasElement) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#9bdcff');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(6.8, 6.2, 7.2);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.target.set(0, 0, 0);
  controls.minDistance = 5;
  controls.maxDistance = 15;
  controls.maxPolarAngle = Math.PI * 0.47;

  const hemi = new THREE.HemisphereLight('#ffffff', '#80c98b', 2.2);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight('#fff4d0', 2.8);
  sun.position.set(4, 8, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  scene.add(sun);

  const ocean = new THREE.Mesh(
    new THREE.CylinderGeometry(8.7, 9.4, 0.35, 48),
    new THREE.MeshLambertMaterial({ color: '#2fa8de' }),
  );
  ocean.position.y = -0.22;
  ocean.receiveShadow = true;
  scene.add(ocean);

  const sand = new THREE.Mesh(
    new THREE.CylinderGeometry(4.65, 4.95, 0.34, 18),
    new THREE.MeshLambertMaterial({ color: '#f5d28a' }),
  );
  sand.position.y = 0;
  sand.scale.set(1.1, 1, 0.92);
  sand.receiveShadow = true;
  scene.add(sand);

  const grass = new THREE.Mesh(
    new THREE.CylinderGeometry(3.92, 4.2, 0.5, 18),
    new THREE.MeshLambertMaterial({ color: '#78d66b' }),
  );
  grass.position.y = 0.18;
  grass.scale.set(1, 1, 0.82);
  grass.receiveShadow = true;
  scene.add(grass);

  const placementPlane = new THREE.Mesh(
    new THREE.CircleGeometry(3.78, 48),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }),
  );
  placementPlane.name = 'placement-plane';
  placementPlane.rotation.x = -Math.PI / 2;
  placementPlane.position.y = 0.47;
  scene.add(placementPlane);

  const tent = createPlayerTent();
  tent.position.set(0, 0.48, 0.35);
  scene.add(tent);

  addCloud(scene, -4.8, 4.2, -3.2, 1.2);
  addCloud(scene, 4.4, 4.6, -3.7, 1.35);
  addCloud(scene, -1.8, 5.1, -4.8, 0.95);

  function setDayNight(mode: 'day' | 'night') {
    if (mode === 'night') {
      scene.background = new THREE.Color('#26385f');
      hemi.intensity = 0.8;
      sun.intensity = 0.9;
      sun.color.set('#9ec5ff');
    } else {
      scene.background = new THREE.Color('#9bdcff');
      hemi.intensity = 2.2;
      sun.intensity = 2.8;
      sun.color.set('#fff4d0');
    }
  }

  return { scene, renderer, camera, controls, placementPlane, setDayNight };
}

function addCloud(scene: THREE.Scene, x: number, y: number, z: number, scale: number) {
  const material = new THREE.MeshLambertMaterial({ color: '#ffffff' });
  const group = new THREE.Group();
  const geometry = new THREE.SphereGeometry(0.35, 8, 6);
  [-0.35, 0, 0.35].forEach((offset, index) => {
    const puff = new THREE.Mesh(geometry, material);
    puff.position.set(offset, index === 1 ? 0.12 : 0, 0);
    puff.scale.setScalar(index === 1 ? 1.25 : 1);
    group.add(puff);
  });
  group.position.set(x, y, z);
  group.scale.setScalar(scale);
  scene.add(group);
}
