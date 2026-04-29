import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import * as THREE from 'three';
import type { createIslandScene } from './sceneSetup';
import { createPrefab, prefabDefinitions } from './objectFactory';
import { createPlacedObject, defaultLayout, parseLayout, serializeLayout } from './islandState';
import { getGroundPoint } from './interactionSystem';
import type { IslandLayout, PrefabType } from './types';

type Props = {
  plantedTrees: number;
};

export function ThreeIsland({ plantedTrees }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sceneApi = useRef<ReturnType<typeof createIslandScene> | null>(null);
  const objectLayer = useRef(new THREE.Group());
  const npcRef = useRef<THREE.Group | null>(null);
  const selectedPrefabRef = useRef<PrefabType>('tree');
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [layout, setLayout] = useState<IslandLayout>(() => {
    const saved = window.localStorage.getItem('focusland-island-layout');
    return saved ? parseLayout(saved) : defaultLayout;
  });
  const [selectedPrefab, setSelectedPrefab] = useState<PrefabType>('tree');
  const [selectedObjectId, setSelectedObjectId] = useState<string | null>(null);
  const [jsonDraft, setJsonDraft] = useState(() => serializeLayout(layout));
  const selectedObject = useMemo(() => layout.objects.find((item) => item.id === selectedObjectId), [layout.objects, selectedObjectId]);
  const soundPlaceholders = useMemo(
    () => [
      { id: 'waves', label: 'Waves loop', file: 'assets/audio/waves-loop.mp3' },
      { id: 'wind', label: 'Soft wind', file: 'assets/audio/wind-soft.mp3' },
    ],
    [],
  );

  useEffect(() => {
    selectedPrefabRef.current = selectedPrefab;
  }, [selectedPrefab]);

  useEffect(() => {
    let frame = 0;
    let disposed = false;

    async function mount() {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const mountedCanvas = canvas;
      const { createIslandScene } = await import('./sceneSetup');
      const api = createIslandScene(mountedCanvas);
      sceneApi.current = api;
      api.scene.add(objectLayer.current);
      npcRef.current = createNpc();
      api.scene.add(npcRef.current);

      function resize() {
        const parent = mountedCanvas.parentElement;
        if (!parent) return;
        const width = parent.clientWidth;
        const height = Math.max(360, parent.clientHeight);
        api.camera.aspect = width / height;
        api.camera.updateProjectionMatrix();
        api.renderer.setSize(width, height, false);
      }

      function animate(time: number) {
        if (disposed) return;
        resize();
        api.updateEnvironment(time);
        api.controls.update();
        objectLayer.current.children.forEach((object, index) => {
          if (object.userData.sway) {
            object.rotation.z = Math.sin(time * 0.0015 + index) * 0.025;
            object.position.y = 0.5 + Math.sin(time * 0.002 + index) * 0.012;
          }
        });
        if (npcRef.current) {
          npcRef.current.position.y = 0.58 + Math.sin(time * 0.004) * 0.05;
          npcRef.current.rotation.y = Math.sin(time * 0.0015) * 0.28;
        }
        api.renderer.render(api.scene, api.camera);
        frame = requestAnimationFrame(animate);
      }

      resize();
      animate(0);
    }

    mount();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      sceneApi.current?.renderer.dispose();
    };
  }, []);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    function handlePointer(event: PointerEvent) {
      placeFromClientEvent(event);
    }
    wrapper.addEventListener('pointerdown', handlePointer, { capture: true });
    return () => wrapper.removeEventListener('pointerdown', handlePointer, { capture: true });
  }, []);

  useEffect(() => {
    const layer = objectLayer.current;
    layer.clear();
    layout.objects.forEach((item) => {
      const object = createPrefab(item.type);
      object.position.set(item.x, 0.5, item.z);
      object.rotation.y = item.rotation;
      object.userData.id = item.id;
      object.userData.type = item.type;
      if (item.id === selectedObjectId) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.48, 0.025, 6, 24),
          new THREE.MeshBasicMaterial({ color: '#0877ff' }),
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.05;
        object.add(ring);
      }
      layer.add(object);
    });
    sceneApi.current?.setDayNight(layout.dayNight);
    setJsonDraft(serializeLayout(layout));
    window.localStorage.setItem('focusland-island-layout', serializeLayout(layout));
  }, [layout, selectedObjectId]);

  function placeFromClientEvent(event: PointerEvent | ReactPointerEvent) {
    const api = sceneApi.current;
    const canvas = canvasRef.current;
    if (!api || !canvas) return;
    const point = getGroundPoint(event, canvas, api.camera, api.placementPlane) ?? { x: 0, z: 0 };
    const next = createPlacedObject(selectedPrefabRef.current, point.x, point.z);
    setLayout((current) => ({ ...current, objects: [...current.objects, next] }));
    setSelectedObjectId(next.id);
  }

  function removeSelected() {
    if (!selectedObjectId) return;
    setLayout((current) => ({ ...current, objects: current.objects.filter((item) => item.id !== selectedObjectId) }));
    setSelectedObjectId(null);
  }

  function placeSelectedAtCenter() {
    const offset = layout.objects.length % 5;
    const next = createPlacedObject(selectedPrefab, -1 + offset * 0.5, 0.5 + offset * 0.35);
    setLayout((current) => ({ ...current, objects: [...current.objects, next] }));
    setSelectedObjectId(next.id);
  }

  function saveJson() {
    const text = serializeLayout(layout);
    setJsonDraft(text);
    window.localStorage.setItem('focusland-island-layout', text);
  }

  function loadJson() {
    setLayout(parseLayout(jsonDraft));
    setSelectedObjectId(null);
  }

  function selectNearest() {
    const last = layout.objects.at(-1);
    if (last) setSelectedObjectId(last.id);
  }

  return (
    <section className="three-island-shell glass-card">
      <div className="three-toolbar">
        <div>
          <span className="eyebrow">3D island editor</span>
          <strong>Low-poly decoration mode</strong>
        </div>
        <button type="button" onClick={() => setLayout((current) => ({ ...current, dayNight: current.dayNight === 'day' ? 'night' : 'day' }))}>
          {layout.dayNight === 'day' ? 'Night' : 'Day'}
        </button>
      </div>

      <div className="three-canvas-wrap" ref={wrapperRef}>
        <canvas ref={canvasRef} onDoubleClick={selectNearest} />
        <div className="three-hud">
          <span>{plantedTrees}/100 trees</span>
          <span>{layout.objects.length} objects</span>
          <span>{selectedObject ? selectedObject.type : 'no selection'}</span>
        </div>
      </div>

      <div className="prefab-bar">
        {prefabDefinitions.map((prefab) => (
          <button
            className={selectedPrefab === prefab.type ? 'active' : ''}
            type="button"
            onClick={() => setSelectedPrefab(prefab.type)}
            key={prefab.type}
          >
            <i style={{ background: prefab.color }} />
            {prefab.label}
          </button>
        ))}
      </div>

      <div className="three-actions">
        <button type="button" onClick={placeSelectedAtCenter}>Place selected</button>
        <button type="button" onClick={removeSelected} disabled={!selectedObjectId}>Remove selected</button>
        <button type="button" onClick={saveJson}>Save JSON</button>
        <button type="button" onClick={loadJson}>Load JSON</button>
      </div>

      <div className="sound-placeholders" aria-label="Environmental sound placeholders">
        {soundPlaceholders.map((sound) => (
          <span key={sound.id}>
            {sound.label}
            <small>{sound.file}</small>
          </span>
        ))}
      </div>

      <textarea
        className="layout-json"
        value={jsonDraft}
        onChange={(event) => setJsonDraft(event.target.value)}
        spellCheck={false}
        aria-label="Island layout JSON"
      />
    </section>
  );
}

function createNpc() {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshLambertMaterial({ color: '#ffd2a1' }));
  body.scale.set(1, 1.2, 1);
  body.position.y = 0.88;
  const shirt = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.35, 8), new THREE.MeshLambertMaterial({ color: '#4cb6dd' }));
  shirt.position.y = 0.55;
  group.add(body, shirt);
  group.position.set(1.7, 0.5, 1.2);
  group.name = 'idle-npc';
  return group;
}
