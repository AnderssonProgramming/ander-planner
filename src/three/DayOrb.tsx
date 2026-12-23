import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { ScenePalette } from './palette';

export interface OrbTask {
  id: string;
  done: boolean;
  high: boolean;
}

interface DayOrbProps {
  tasks: OrbTask[];
  /** 0–1: how full of light the orb is. */
  progress: number;
  animate: boolean;
  palette: ScenePalette;
}

const vertex = /* glsl */ `
  varying vec3 vPos;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vPos = position;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

// A glass orb that fills with liquid light as the day's tasks get done.
const fragment = /* glsl */ `
  uniform float uTime;
  uniform float uFill;
  uniform vec3 uAccent;
  uniform vec3 uSoft;
  uniform vec3 uDeep;
  uniform vec3 uGlass;
  varying vec3 vPos;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float fres = pow(1.0 - abs(dot(vNormal, vView)), 2.2);
    float level = mix(-1.05, 1.05, uFill)
      + sin(vPos.x * 5.0 + uTime * 1.8) * 0.045
      + sin(vPos.z * 4.0 - uTime * 1.3) * 0.035;
    float liquid = smoothstep(level + 0.02, level - 0.02, vPos.y);
    float surface = smoothstep(0.06, 0.0, abs(vPos.y - level)) * step(0.001, uFill) * step(uFill, 0.999);
    vec3 liq = mix(uDeep, uAccent, smoothstep(-1.0, 1.0, vPos.y)) + uSoft * fres * 0.6;
    vec3 glass = mix(uGlass, uAccent, fres * 0.85);
    vec3 col = mix(glass, liq, liquid) + uSoft * surface * 0.9;
    float alpha = clamp(max(fres * 0.95, liquid * 0.92) + 0.06 + surface, 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;

function Orb({ progress, animate, palette, total }: { progress: number; animate: boolean; palette: ScenePalette; total: number }) {
  const mesh = useRef<THREE.Mesh>(null);
  const { invalidate } = useThree();
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uFill: { value: progress },
          uAccent: { value: new THREE.Color() },
          uSoft: { value: new THREE.Color() },
          uDeep: { value: new THREE.Color() },
          uGlass: { value: new THREE.Color() },
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    material.uniforms.uAccent.value.set(palette.accent);
    material.uniforms.uSoft.value.set(palette.accentSoft);
    material.uniforms.uDeep.value.set(palette.deep);
    material.uniforms.uGlass.value.set(palette.glass);
    if (!animate) material.uniforms.uFill.value = progress;
    invalidate();
  }, [material, palette, progress, animate, invalidate]);

  useEffect(() => () => material.dispose(), [material]);

  useFrame((state, delta) => {
    const u = material.uniforms;
    u.uTime.value = state.clock.elapsedTime;
    u.uFill.value = THREE.MathUtils.damp(u.uFill.value, progress, 3, delta);
    if (mesh.current) {
      const complete = total > 0 && progress >= 1;
      const pulse = complete ? 1 + Math.sin(state.clock.elapsedTime * 2.4) * 0.025 : 1;
      mesh.current.scale.setScalar(pulse);
      mesh.current.rotation.y += delta * 0.15;
    }
  });

  return (
    <mesh ref={mesh} material={material}>
      <icosahedronGeometry args={[1, 24]} />
    </mesh>
  );
}

function Satellites({ tasks, palette }: { tasks: OrbTask[]; palette: ScenePalette }) {
  const group = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.22;
  });
  const radius = 1.75;
  return (
    <group rotation={[0.42, 0, -0.18]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius, 0.004, 8, 160]} />
        <meshBasicMaterial color={palette.star} transparent opacity={0.22} />
      </mesh>
      <group ref={group}>
        {tasks.map((t, i) => {
          const a = (i / Math.max(tasks.length, 1)) * Math.PI * 2;
          const size = t.high ? 0.105 : 0.075;
          return (
            <group key={t.id} position={[Math.cos(a) * radius, 0, Math.sin(a) * radius]}>
              <mesh>
                <sphereGeometry args={[size, 20, 20]} />
                <meshBasicMaterial color={t.done ? palette.accent : palette.star} transparent opacity={t.done ? 1 : 0.35} />
              </mesh>
              {t.done && (
                <mesh>
                  <sphereGeometry args={[size * 2.2, 16, 16]} />
                  <meshBasicMaterial color={palette.accent} transparent opacity={0.16} blending={THREE.AdditiveBlending} depthWrite={false} />
                </mesh>
              )}
            </group>
          );
        })}
      </group>
    </group>
  );
}

function Stars({ color }: { color: string }) {
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const n = 420;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      // Deterministic spread so the sky doesn't change between renders.
      const u = ((i * 0.618034) % 1) * 2 - 1;
      const phi = i * 2.399963;
      const r = 6 + ((i * 7919) % 100) / 12;
      const s = Math.sqrt(1 - u * u);
      pos.set([Math.cos(phi) * s * r, u * r, Math.sin(phi) * s * r - 4], i * 3);
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <points geometry={geometry}>
      <pointsMaterial color={color} size={0.035} sizeAttenuation transparent opacity={0.55} depthWrite={false} />
    </points>
  );
}

/** Follows the pointer a little, so the scene feels alive without being busy. */
function Rig({ children }: { children: React.ReactNode }) {
  const g = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    if (!g.current) return;
    g.current.rotation.y = THREE.MathUtils.damp(g.current.rotation.y, state.pointer.x * 0.35, 2.5, delta);
    g.current.rotation.x = THREE.MathUtils.damp(g.current.rotation.x, -state.pointer.y * 0.2, 2.5, delta);
  });
  return <group ref={g}>{children}</group>;
}

export default function DayOrb({ tasks, progress, animate, palette }: DayOrbProps) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, 0.35, 5.4], fov: 36 }}
      frameloop={animate ? 'always' : 'demand'}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
    >
      <Stars color={palette.star} />
      <Rig>
        <Orb progress={progress} animate={animate} palette={palette} total={tasks.length} />
        <Satellites tasks={tasks} palette={palette} />
      </Rig>
    </Canvas>
  );
}
