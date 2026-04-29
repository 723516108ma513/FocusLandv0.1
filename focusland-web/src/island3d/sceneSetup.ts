import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { createPlayerTent } from './objectFactory';

export function createIslandScene(canvas: HTMLCanvasElement) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#9bdcff');
  scene.fog = new THREE.Fog('#9bdcff', 12, 28);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(6.9, 6.1, 7.6);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.target.set(0, 0, 0);
  controls.minDistance = 5;
  controls.maxDistance = 15;
  controls.maxPolarAngle = Math.PI * 0.47;

  const hemi = new THREE.HemisphereLight('#dff5ff', '#7fbf86', 2.05);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight('#ffdca4', 3.1);
  sun.position.set(4.8, 8.5, 5.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -7;
  sun.shadow.camera.right = 7;
  sun.shadow.camera.top = 7;
  sun.shadow.camera.bottom = -7;
  scene.add(sun);

  const sky = createGradientDisc(26, '#bfefff', '#78c9ff');
  sky.position.set(0, 4, -12);
  sky.rotation.x = Math.PI / 2;
  scene.add(sky);

  // Lightweight shader water keeps the low-poly scene cheap while adding living motion and a shallow-to-deep gradient.
  const waterMaterial = new THREE.ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      shallow: { value: new THREE.Color('#54d7d8') },
      deep: { value: new THREE.Color('#1578bc') },
    },
    vertexShader: `
      uniform float time;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        vUv = uv;
        vec3 p = position;
        float wave = sin((p.x + time * 0.8) * 2.1) * 0.045 + cos((p.y - time * 0.55) * 2.6) * 0.035;
        p.z += wave;
        vWave = wave;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 shallow;
      uniform vec3 deep;
      varying vec2 vUv;
      varying float vWave;
      void main() {
        float d = distance(vUv, vec2(0.5));
        vec3 color = mix(shallow, deep, smoothstep(0.12, 0.55, d));
        color += vWave * 0.65;
        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });
  const ocean = new THREE.Mesh(new THREE.CircleGeometry(9.5, 56), waterMaterial);
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = -0.06;
  ocean.receiveShadow = true;
  scene.add(ocean);

  const foam = new THREE.Mesh(
    new THREE.RingGeometry(4.5, 5.05, 48),
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.56, side: THREE.DoubleSide }),
  );
  foam.rotation.x = -Math.PI / 2;
  foam.position.y = 0.04;
  foam.scale.set(1.12, 0.94, 1);
  scene.add(foam);

  const sand = new THREE.Mesh(
    createColoredDisc(4.95, 18, ['#f7dc9a', '#efc77f', '#fff0ba']),
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }),
  );
  sand.rotation.x = -Math.PI / 2;
  sand.position.y = 0.18;
  sand.scale.set(1.1, 1, 0.92);
  sand.receiveShadow = true;
  scene.add(sand);

  // The island top uses vertex colors and small vertex offsets to avoid flat green terrain without using textures.
  const grass = new THREE.Mesh(
    createBumpyIslandTop(),
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 }),
  );
  grass.rotation.x = -Math.PI / 2;
  grass.position.y = 0.48;
  grass.scale.set(1, 1, 0.82);
  grass.receiveShadow = true;
  scene.add(grass);

  addTerrainPatches(scene);
  addCampDetails(scene);
  addNaturalScatter(scene);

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

  const cloudGroups = [
    addCloud(scene, -4.8, 4.2, -3.2, 1.2),
    addCloud(scene, 4.4, 4.6, -3.7, 1.35),
    addCloud(scene, -1.8, 5.1, -4.8, 0.95),
  ];

  function setDayNight(mode: 'day' | 'night') {
    if (mode === 'night') {
      scene.background = new THREE.Color('#26385f');
      scene.fog = new THREE.Fog('#26385f', 10, 24);
      hemi.intensity = 0.75;
      sun.intensity = 1.05;
      sun.color.set('#9ec5ff');
      renderer.toneMappingExposure = 0.88;
    } else {
      scene.background = new THREE.Color('#9bdcff');
      scene.fog = new THREE.Fog('#9bdcff', 12, 28);
      hemi.intensity = 2.05;
      sun.intensity = 3.1;
      sun.color.set('#ffdca4');
      renderer.toneMappingExposure = 1.08;
    }
  }

  function updateEnvironment(time: number) {
    waterMaterial.uniforms.time.value = time * 0.001;
    foam.rotation.z = Math.sin(time * 0.00035) * 0.025;
    cloudGroups.forEach((cloud, index) => {
      cloud.position.x += 0.0016 * (index + 1);
      if (cloud.position.x > 6.5) cloud.position.x = -6.5;
    });
  }

  return { scene, renderer, camera, controls, placementPlane, setDayNight, updateEnvironment };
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
  return group;
}

function createGradientDisc(radius: number, inner: string, outer: string) {
  const geometry = new THREE.CircleGeometry(radius, 48);
  const colors: number[] = [];
  const innerColor = new THREE.Color(inner);
  const outerColor = new THREE.Color(outer);
  const position = geometry.getAttribute('position');
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i);
    const y = position.getY(i);
    const mixed = innerColor.clone().lerp(outerColor, Math.min(1, Math.sqrt(x * x + y * y) / radius));
    colors.push(mixed.r, mixed.g, mixed.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, depthWrite: false }));
}

function createColoredDisc(radius: number, segments: number, palette: string[]) {
  const geometry = new THREE.CircleGeometry(radius, segments);
  const colors: number[] = [];
  const position = geometry.getAttribute('position');
  for (let i = 0; i < position.count; i += 1) {
    const color = new THREE.Color(palette[i % palette.length]);
    colors.push(color.r, color.g, color.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  return geometry;
}

function createBumpyIslandTop() {
  const geometry = new THREE.CircleGeometry(4.05, 24);
  const colors: number[] = [];
  const position = geometry.getAttribute('position') as THREE.BufferAttribute;
  const palette = ['#6fce60', '#7fe070', '#58bc59', '#8dea75', '#66c968'];
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i);
    const y = position.getY(i);
    const height = Math.sin(x * 1.7) * 0.06 + Math.cos(y * 1.35) * 0.05;
    position.setZ(i, height);
    const color = new THREE.Color(palette[i % palette.length]);
    colors.push(color.r, color.g, color.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function addTerrainPatches(scene: THREE.Scene) {
  const patchMaterial = new THREE.MeshLambertMaterial({ color: '#5faf56', transparent: true, opacity: 0.55 });
  [
    [-1.7, 0.52, -1.2, 1.1, 0.55],
    [1.4, 0.52, 0.9, 0.9, 0.44],
    [-0.25, 0.52, 2.2, 0.7, 0.35],
  ].forEach(([x, y, z, sx, sz]) => {
    const patch = new THREE.Mesh(new THREE.CircleGeometry(1, 8), patchMaterial);
    patch.rotation.x = -Math.PI / 2;
    patch.position.set(x, y, z);
    patch.scale.set(sx, sz, 1);
    scene.add(patch);
  });
}

function addCampDetails(scene: THREE.Scene) {
  const dirt = new THREE.Mesh(
    new THREE.CircleGeometry(1.25, 10),
    new THREE.MeshLambertMaterial({ color: '#c8a167', transparent: true, opacity: 0.62 }),
  );
  dirt.rotation.x = -Math.PI / 2;
  dirt.position.set(0, 0.53, 0.42);
  dirt.scale.set(1.2, 0.74, 1);
  scene.add(dirt);

  const woodMaterial = new THREE.MeshLambertMaterial({ color: '#8a5a32' });
  [-0.25, 0, 0.25].forEach((offset) => {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.55, 6), woodMaterial);
    log.rotation.z = Math.PI / 2;
    log.position.set(1.05 + offset, 0.58, 0.95);
    log.castShadow = true;
    scene.add(log);
  });

  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.28, 8), new THREE.MeshLambertMaterial({ color: '#ffd75a' }));
  lantern.position.set(-0.9, 0.72, 0.85);
  lantern.castShadow = true;
  scene.add(lantern);
}

function addNaturalScatter(scene: THREE.Scene) {
  const stoneGeometry = new THREE.DodecahedronGeometry(0.12, 0);
  const grassGeometry = new THREE.ConeGeometry(0.08, 0.28, 5);
  const stoneMaterial = new THREE.MeshLambertMaterial({ color: '#8ba09a' });
  const grassMaterial = new THREE.MeshLambertMaterial({ color: '#3fa85e' });
  const flowerMaterial = new THREE.MeshLambertMaterial({ color: '#fff06a' });

  // Hand-placed scatter keeps the composition organic: camp is dense, beach/open edges remain readable.
  const points = [
    [-3.1, 0.6, 1.7], [-2.6, 0.57, 2.4], [2.9, 0.55, -0.6], [3.2, 0.55, 1.3],
    [-1.4, 0.58, -2.4], [0.9, 0.58, -2.7], [2.1, 0.55, 2.1], [-3.3, 0.55, -0.8],
  ];
  points.forEach(([x, y, z], index) => {
    const mesh = new THREE.Mesh(index % 3 === 0 ? stoneGeometry : grassGeometry, index % 3 === 0 ? stoneMaterial : grassMaterial);
    mesh.position.set(x, y, z);
    mesh.rotation.y = index * 0.8;
    mesh.scale.setScalar(0.8 + (index % 4) * 0.12);
    mesh.castShadow = true;
    scene.add(mesh);
  });

  for (let i = 0; i < 12; i += 1) {
    const flower = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 4), flowerMaterial);
    flower.position.set(-2.8 + (i % 4) * 0.28, 0.62, -0.1 + Math.floor(i / 4) * 0.22);
    flower.castShadow = true;
    scene.add(flower);
  }
}
