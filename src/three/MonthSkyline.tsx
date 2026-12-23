import { Canvas, ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { ScenePalette } from './palette';

export interface SkylineCell {
  date: string;
  total: number;
  done: number;
  inMonth: boolean;
  today: boolean;
}

interface MonthSkylineProps {
  cells: SkylineCell[];
  selected: string | null;
  hovered: string | null;
  onSelect: (date: string) => void;
  onHover: (date: string | null) => void;
  animate: boolean;
  palette: ScenePalette;
}

const GAP = 1.16;
const at = (i: number) => [((i % 7) - 3) * GAP, (Math.floor(i / 7) - 2.5) * GAP] as const;

function heightOf(c: SkylineCell, lifted: boolean): number {
  const base = c.total === 0 ? 0.06 : 0.22 + Math.min(c.total, 8) * 0.2;
  return base + (lifted ? 0.25 : 0);
}

function colorOf(c: SkylineCell, p: ScenePalette, out: THREE.Color, lifted: boolean): THREE.Color {
  if (c.total === 0) out.set(c.inMonth ? p.idle : p.idleOut);
  else if (c.done === c.total) out.set(p.accent);
  else if (c.done === 0) out.set(p.week).lerp(new THREE.Color(p.idle), 0.45);
  else out.set(p.week).lerp(new THREE.Color(p.accent), c.done / c.total);
  if (!c.inMonth) out.lerp(new THREE.Color(p.idleOut), 0.6);
  if (lifted) out.lerp(new THREE.Color('#ffffff'), 0.25);
  return out;
}

function Columns({ cells, selected, hovered, onSelect, onHover, animate, palette }: MonthSkylineProps) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const heights = useRef<number[]>(cells.map(() => 0.05));
  const { invalidate } = useThree();
  const geometry = useMemo(() => new THREE.BoxGeometry(0.94, 1, 0.94).translate(0, 0.5, 0), []);
  const tmp = useMemo(() => ({ m: new THREE.Matrix4(), c: new THREE.Color() }), []);

  const paint = () => {
    const m = mesh.current;
    if (!m) return;
    cells.forEach((c, i) => {
      const [x, z] = at(i);
      tmp.m.makeScale(1, heights.current[i], 1).setPosition(x, 0, z);
      m.setMatrixAt(i, tmp.m);
      m.setColorAt(i, colorOf(c, palette, tmp.c, c.date === selected || c.date === hovered));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  };

  useEffect(() => {
    if (!animate) heights.current = cells.map((c) => heightOf(c, c.date === selected || c.date === hovered));
    paint();
    invalidate();
  });

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, delta) => {
    let moving = false;
    cells.forEach((c, i) => {
      const target = heightOf(c, c.date === selected || c.date === hovered);
      const next = THREE.MathUtils.damp(heights.current[i], target, 7, delta);
      if (Math.abs(next - target) > 0.001) moving = true;
      heights.current[i] = next;
    });
    if (moving) paint();
  });

  const idOf = (e: ThreeEvent<PointerEvent | MouseEvent>) => (e.instanceId === undefined ? null : cells[e.instanceId]?.date ?? null);

  return (
    <instancedMesh
      ref={mesh}
      args={[geometry, undefined, cells.length]}
      onPointerMove={(e) => {
        e.stopPropagation();
        onHover(idOf(e));
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        onHover(null);
        document.body.style.cursor = '';
      }}
      onClick={(e) => {
        e.stopPropagation();
        const d = idOf(e);
        if (d) onSelect(d);
      }}
    >
      <meshStandardMaterial roughness={0.38} metalness={0.12} />
    </instancedMesh>
  );
}

function TodayBeacon({ index, height, color }: { index: number; height: number; color: string }) {
  const ring = useRef<THREE.Mesh>(null);
  const [x, z] = at(index);
  useFrame((state) => {
    if (!ring.current) return;
    const t = state.clock.elapsedTime;
    ring.current.position.y = height + 0.45 + Math.sin(t * 2) * 0.08;
    ring.current.rotation.z = t * 0.8;
  });
  return (
    <mesh ref={ring} position={[x, height + 0.45, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <torusGeometry args={[0.32, 0.035, 12, 48]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
}

function Sway({ children }: { children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    if (!g.current) return;
    const target = Math.sin(state.clock.elapsedTime * 0.25) * 0.1 + state.pointer.x * 0.18;
    g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, target, 2, delta);
  });
  return <group ref={g}>{children}</group>;
}

export default function MonthSkyline(props: MonthSkylineProps) {
  const todayIndex = props.cells.findIndex((c) => c.today);
  const todayCell = props.cells[todayIndex];
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 10.5, 7.4], fov: 36 }}
      frameloop={props.animate ? 'always' : 'demand'}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      onCreated={({ camera }) => camera.lookAt(0, 0, 0.4)}
    >
      <ambientLight intensity={0.75} />
      <directionalLight position={[4, 9, 5]} intensity={1.6} />
      <pointLight position={[-6, 3, -4]} intensity={18} color={props.palette.week} />
      <Sway>
        <Columns {...props} />
        {todayCell && <TodayBeacon index={todayIndex} height={heightOf(todayCell, false)} color={props.palette.accent} />}
      </Sway>
    </Canvas>
  );
}
