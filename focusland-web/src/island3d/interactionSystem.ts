import * as THREE from 'three';

const gridSize = 0.5;

export function snapToGrid(value: number) {
  return Math.round(value / gridSize) * gridSize;
}

export function getGroundPoint(
  event: PointerEvent | React.PointerEvent,
  canvas: HTMLCanvasElement,
  camera: THREE.Camera,
  _plane: THREE.Object3D,
) {
  const rect = canvas.getBoundingClientRect();
  const pointer = new THREE.Vector2(
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    -((event.clientY - rect.top) / rect.height) * 2 + 1,
  );
  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(pointer, camera);
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.5);
  const hitPoint = new THREE.Vector3();
  const hit = raycaster.ray.intersectPlane(ground, hitPoint);
  if (!hit) return null;
  return {
    x: Math.max(-3.5, Math.min(3.5, snapToGrid(hitPoint.x))),
    z: Math.max(-3.5, Math.min(3.5, snapToGrid(hitPoint.z))),
  };
}
