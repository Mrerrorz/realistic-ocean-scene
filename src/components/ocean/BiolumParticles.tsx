import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useDepth } from "@/context/DepthProvider";

const COUNT = 420;

const COLORS = [
  new THREE.Color("#00d4ff"), // teal
  new THREE.Color("#00fff0"), // cyan
  new THREE.Color("#7b2fff"), // purple
  new THREE.Color("#00ff88"), // green
  new THREE.Color("#60a0ff"), // blue
];

export default function BiolumParticles() {
  const pointsRef = useRef<THREE.Points>(null!);
  const { depthRef } = useDepth();

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(COUNT * 3);
    const col = new Float32Array(COUNT * 3);
    const sizes = new Float32Array(COUNT);
    const phases = new Float32Array(COUNT);

    for (let i = 0; i < COUNT; i++) {
      pos[i * 3 + 0] = (Math.random() - 0.5) * 32;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 22;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 20;

      const c = COLORS[Math.floor(Math.random() * COLORS.length)];
      col[i * 3 + 0] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;

      sizes[i]  = 0.04 + Math.random() * 0.1;
      phases[i] = Math.random() * Math.PI * 2;
    }

    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color",    new THREE.BufferAttribute(col, 3));
    g.setAttribute("aSize",    new THREE.BufferAttribute(sizes, 1));
    g.setAttribute("aPhase",   new THREE.BufferAttribute(phases, 1));
    return g;
  }, []);

  useFrame(({ clock }) => {
    if (!pointsRef.current) return;
    const d   = depthRef.current;
    const mat = pointsRef.current.material as THREE.PointsMaterial;

    // Fade in as we descend past depth 0.25
    const visibility = Math.max(0, (d - 0.25) / 0.35);
    mat.opacity = Math.min(visibility * 0.9, 0.9);

    // Pulse size
    const pulse = Math.sin(clock.getElapsedTime() * 1.8) * 0.015 + 0.05;
    mat.size = pulse;
  });

  return (
    <points ref={pointsRef} geometry={geo}>
      <pointsMaterial
        size={0.05}
        vertexColors
        transparent
        opacity={0}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}
