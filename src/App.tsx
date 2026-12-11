import { useCallback, useMemo, useState } from 'react';
import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import TreeViewport from './components/TreeViewport';
import { DEFAULT_TREE_PARAMETERS, type TreeParameters } from './engine/tree/types';

export default function App() {
  const [params, setParams] = useState<TreeParameters>(DEFAULT_TREE_PARAMETERS);
  const [scene, setScene] = useState<THREE.Scene | null>(null);
  const [tree, setTree] = useState<THREE.Group | null>(null);
  const [exporting, setExporting] = useState(false);
  const [status, setStatus] = useState('Procedural engine ready · Oak prototype');

  const update = useCallback((key: keyof TreeParameters, value: number) => {
    setParams((current) => ({ ...current, [key]: value }));
  }, []);

  const onReady = useCallback((nextScene: THREE.Scene, nextTree: THREE.Group) => {
    setScene(nextScene);
    setTree(nextTree);
  }, []);

  const stats = useMemo(() => {
    if (!tree) return { meshes: 0, triangles: 0 };
    let meshes = 0;
    let triangles = 0;
    tree.traverse((object) => {
      if (object instanceof THREE.Mesh || object instanceof THREE.InstancedMesh) {
        meshes += 1;
        const geometry = object.geometry;
        const count = geometry.index?.count ?? geometry.getAttribute('position').count;
        const instances = object instanceof THREE.InstancedMesh ? object.count : 1;
        triangles += Math.floor(count / 3) * instances;
      }
    });
    return { meshes, triangles };
  }, [tree]);

  const exportGlb = async () => {
    if (!scene || !tree || exporting) return;
    setExporting(true);
    setStatus('Preparing GLB export…');
    try {
      const exportScene = new THREE.Scene();
      const clone = tree.clone(true);
      exportScene.add(clone);
      const exporter = new GLTFExporter();
      const result = await exporter.parseAsync(exportScene, { binary: true });
      const blob = new Blob([result as ArrayBuffer], { type: 'model/gltf-binary' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `forgemesh-oak-${params.seed}.glb`;
      anchor.click();
      URL.revokeObjectURL(url);
      setStatus('GLB exported · Check the downloaded file');
    } catch (error) {
      console.error(error);
      setStatus(`Export failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setExporting(false);
    }
  };

  const randomizeSeed = () => update('seed', Math.floor(Math.random() * 900000) + 100000);

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">F</div>
          <div>
            <div className="brand-name">ForgeMesh <span>AI</span></div>
            <div className="brand-subtitle">PROCEDURAL ASSET WORKSHOP</div>
          </div>
        </div>
        <div className="topbar-right">
          <span className="status-dot" />
          <span>LOCAL ENGINE</span>
          <span className="version">MVP 0.1</span>
        </div>
      </header>

      <section className="workspace">
        <aside className="sidebar">
          <div className="panel-heading">
            <span className="eyebrow">ASSET LIBRARY</span>
            <span className="count">01 / 05</span>
          </div>
          <button className="species-card active" type="button">
            <span className="species-icon">♣</span>
            <span><strong>Oak tree</strong><small>Broadleaf · Deciduous</small></span>
            <span className="active-indicator" />
          </button>
          <div className="locked-species">
            {['Pine', 'Birch', 'Willow', 'Maple'].map((name) => (
              <div className="species-locked" key={name}><span className="lock">◌</span>{name}<small>Planned</small></div>
            ))}
          </div>
          <div className="sidebar-note">
            <span className="eyebrow">GENERATOR</span>
            <p>Deterministic procedural geometry. Change the seed to create a new tree while keeping the same design rules.</p>
          </div>
        </aside>

        <section className="center-stage">
          <div className="viewport-toolbar">
            <div><span className="eyebrow">3D VIEWPORT</span><strong>Oak · Preview</strong></div>
            <div className="viewport-hints"><span>DRAG · ORBIT</span><span>SCROLL · ZOOM</span></div>
          </div>
          <TreeViewport params={params} onReady={onReady} />
          <div className="viewport-footer">
            <span>Y-UP · METERS</span>
            <span>SEED {params.seed}</span>
            <span>REAL-TIME PREVIEW</span>
          </div>
        </section>

        <aside className="inspector">
          <div className="panel-heading"><span className="eyebrow">INSPECTOR</span><span className="live-tag">LIVE</span></div>
          <div className="section-title">Tree parameters</div>
          <Control label="Height" value={params.height} min={4} max={12} step={0.25} suffix="m" onChange={(v) => update('height', v)} />
          <Control label="Trunk thickness" value={params.trunkThickness} min={0.18} max={0.8} step={0.01} suffix="" onChange={(v) => update('trunkThickness', v)} />
          <Control label="Branch spread" value={params.branchSpread} min={0.45} max={1.15} step={0.01} suffix="" onChange={(v) => update('branchSpread', v)} />
          <Control label="Foliage density" value={params.foliageDensity} min={0.25} max={1} step={0.01} suffix="" onChange={(v) => update('foliageDensity', v)} />
          <div className="seed-row">
            <div><span className="eyebrow">VARIATION SEED</span><strong>{params.seed}</strong></div>
            <button className="secondary-button" type="button" onClick={randomizeSeed}>Randomize</button>
          </div>
          <div className="ai-panel">
            <div className="ai-heading"><span className="ai-spark">✳</span><strong>AI Assistant</strong><span className="soon">NEXT PHASE</span></div>
            <p>Natural-language editing will be connected after the geometry contract is stable.</p>
            <textarea disabled placeholder="Example: Make the crown wider and less symmetrical…" />
          </div>
          <div className="export-panel">
            <div className="section-title">Asset statistics</div>
            <div className="stat-grid">
              <div><strong>{stats.meshes}</strong><small>Mesh batches</small></div>
              <div><strong>{stats.triangles.toLocaleString()}</strong><small>Triangle estimate</small></div>
            </div>
            <button className="export-button" type="button" onClick={exportGlb} disabled={!tree || exporting}>
              {exporting ? 'EXPORTING…' : '↓  EXPORT GLB'}
            </button>
          </div>
        </aside>
      </section>
      <footer className="bottom-bar"><span>{status}</span><span>AI PROVIDER: NOT CONNECTED</span></footer>
    </main>
  );
}

function Control(props: {
  label: string; value: number; min: number; max: number; step: number; suffix: string;
  onChange: (value: number) => void;
}) {
  const formatted = props.suffix === 'm' ? props.value.toFixed(2) : props.value.toFixed(2);
  return (
    <label className="control">
      <span className="control-head"><span>{props.label}</span><strong>{formatted}{props.suffix}</strong></span>
      <input type="range" min={props.min} max={props.max} step={props.step} value={props.value}
        onChange={(event) => props.onChange(Number(event.target.value))} />
    </label>
  );
}