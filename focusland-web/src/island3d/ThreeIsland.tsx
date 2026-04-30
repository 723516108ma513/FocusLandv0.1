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
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const backupInputRef = useRef<HTMLInputElement | null>(null);
  const [layout, setLayout] = useState<IslandLayout>(() => {
    const saved = window.localStorage.getItem('focusland-island-layout');
    if (!saved) return defaultLayout;
    try {
      return parseLayout(saved);
    } catch {
      return defaultLayout;
    }
  });
  const [selectedPrefab, setSelectedPrefab] = useState<PrefabType>('tree');
  const [selectedObjectId, setSelectedObjectId] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState('岛屿布局已同步');
  const selectedObject = useMemo(() => layout.objects.find((item) => item.id === selectedObjectId), [layout.objects, selectedObjectId]);
  const soundPlaceholders = useMemo(
    () => [
      { id: 'waves', label: '海浪环境音', status: '资源待接入' },
      { id: 'wind', label: '微风环境音', status: '资源待接入' },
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
    function handlePointerDown(event: PointerEvent) {
      if (event.target !== canvasRef.current) return;
      pointerStartRef.current = { x: event.clientX, y: event.clientY };
    }
    function handlePointerUp(event: PointerEvent) {
      if (event.target !== canvasRef.current || !pointerStartRef.current) return;
      const deltaX = Math.abs(event.clientX - pointerStartRef.current.x);
      const deltaY = Math.abs(event.clientY - pointerStartRef.current.y);
      pointerStartRef.current = null;
      if (deltaX > 6 || deltaY > 6) return;
      placeFromClientEvent(event);
    }
    wrapper.addEventListener('pointerdown', handlePointerDown);
    wrapper.addEventListener('pointerup', handlePointerUp);
    return () => {
      wrapper.removeEventListener('pointerdown', handlePointerDown);
      wrapper.removeEventListener('pointerup', handlePointerUp);
    };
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
    setSaveMessage(`已放置：${getPrefabLabel(next.type)}`);
  }

  function removeSelected() {
    if (!selectedObjectId) {
      setSaveMessage('先选择一个装扮再移除');
      return;
    }
    setLayout((current) => ({ ...current, objects: current.objects.filter((item) => item.id !== selectedObjectId) }));
    setSelectedObjectId(null);
    setSaveMessage('已移除选中装扮');
  }

  function placeSelectedAtCenter() {
    const offset = layout.objects.length % 5;
    const next = createPlacedObject(selectedPrefab, -1 + offset * 0.5, 0.5 + offset * 0.35);
    setLayout((current) => ({ ...current, objects: [...current.objects, next] }));
    setSelectedObjectId(next.id);
    setSaveMessage(`已放置：${getPrefabLabel(next.type)}`);
  }

  function saveJson() {
    const text = serializeLayout(layout);
    window.localStorage.setItem('focusland-island-layout', text);
    setSaveMessage('岛屿布局已保存');
  }

  function exportBackup() {
    const blob = new Blob([serializeLayout(layout)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'focusland-island-backup.json';
    anchor.click();
    URL.revokeObjectURL(url);
    setSaveMessage('已导出小岛备份');
  }

  async function importBackup(file?: File) {
    if (!file) return;
    try {
      const text = await file.text();
      setLayout(parseLayout(text));
      setSelectedObjectId(null);
      setSaveMessage('已导入小岛备份');
    } catch {
      setSaveMessage('导入失败：备份文件不正确');
    } finally {
      if (backupInputRef.current) backupInputRef.current.value = '';
    }
  }

  function resetLayout() {
    setLayout(defaultLayout);
    setSelectedObjectId(null);
    setSaveMessage('已恢复默认小岛');
  }

  function selectNearest() {
    const last = layout.objects.at(-1);
    if (last) setSelectedObjectId(last.id);
  }

  return (
    <section className="three-island-shell glass-card">
      <div className="three-toolbar">
        <div>
          <span className="eyebrow">3D 小岛编辑器</span>
          <strong>低多边形装扮模式</strong>
        </div>
        <button type="button" onClick={() => setLayout((current) => ({ ...current, dayNight: current.dayNight === 'day' ? 'night' : 'day' }))}>
          {layout.dayNight === 'day' ? '切到夜晚' : '切到白天'}
        </button>
      </div>

      <div className="three-canvas-wrap" ref={wrapperRef}>
        <canvas ref={canvasRef} onDoubleClick={selectNearest} />
        <div className="three-hud">
          <span>{plantedTrees}/100 树位</span>
          <span>{layout.objects.length} 个装扮</span>
          <span>{selectedObject ? `已选：${getPrefabLabel(selectedObject.type)}` : '未选中装扮'}</span>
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
        <button type="button" onClick={placeSelectedAtCenter}>放置选中</button>
        <button type="button" onClick={removeSelected}>移除选中</button>
        <button type="button" onClick={saveJson}>保存岛屿</button>
        <button type="button" onClick={resetLayout}>恢复默认</button>
      </div>

      <p className="three-status">{saveMessage}</p>

      <div className="backup-actions">
        <button type="button" onClick={exportBackup}>导出备份</button>
        <button type="button" onClick={() => backupInputRef.current?.click()}>导入备份</button>
        <input
          ref={backupInputRef}
          type="file"
          accept="application/json,.json"
          onChange={(event) => void importBackup(event.target.files?.[0])}
          aria-label="导入小岛备份"
        />
      </div>

      <div className="sound-placeholders" aria-label="环境音效占位">
        {soundPlaceholders.map((sound) => (
          <span key={sound.id}>
            {sound.label}
            <small>{sound.status}</small>
          </span>
        ))}
      </div>
    </section>
  );
}

function getPrefabLabel(type: PrefabType) {
  return prefabDefinitions.find((prefab) => prefab.type === type)?.label ?? '装扮';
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
