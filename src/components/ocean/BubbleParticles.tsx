import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useDepth } from "@/context/DepthProvider";

const COUNT = 180;

interface SuspensionParticle {
  x: number;
  y: number;
  z: number;
  speed: number;
  size: number;
  phase: number;
}

export default function BubbleParticles() {
  const pointsRef = useRef<THREE.Points>(null!);
  const { depthRef } = useDepth();

  const particles = useMemo<SuspensionParticle[]>(() => {
    return Array.from({ length: COUNT }, () => {
      let x = (Math.random() - 0.5) * 30;
      let y = Math.random() * 20 - 7;
      let z = (Math.random() - 0.5) * 24;
      // Keep hero center cleaner for readability and realism.
      if (Math.abs(x) < 5.5 && Math.abs(z) < 6.5 && y > -1 && y < 4.5) {
        x += x >= 0 ? 4.8 : -4.8;
        z += z >= 0 ? 3.5 : -3.5;
      }
      return {
        x,
        y,
        z,
        speed: 0.04 + Math.random() * 0.16,
        size: 0.3 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
      };
    });
  }, []);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(COUNT * 3);
    const sizes = new Float32Array(COUNT);
    particles.forEach((p, i) => {
      pos[i * 3] = p.x;
      pos[i * 3 + 1] = p.y;
      pos[i * 3 + 2] = p.z;
      sizes[i] = p.size;
    });
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
    return geo;
  }, [particles]);

  useFrame(({ clock }) => {
    if (!pointsRef.current) return;
    const t = clock.getElapsedTime();
    const d = depthRef.current;
    const positions = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const mat = pointsRef.current.material as THREE.PointsMaterial;

    mat.opacity = THREE.MathUtils.lerp(0.045, 0.012, Math.min(d * 1.6, 1));
    mat.size = THREE.MathUtils.lerp(0.038, 0.024, Math.min(d * 1.2, 1));

    particles.forEach((p, i) => {
      p.y += p.speed * 0.008;
      if (p.y > 7.5) p.y = -7;
      positions.setX(i, p.x + Math.sin(t * 0.18 + p.phase) * 0.09);
      positions.setY(i, p.y);
      positions.setZ(i, p.z + Math.cos(t * 0.12 + p.phase * 0.7) * 0.07);
    });

    positions.needsUpdate = true;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        color="#e2e7df"
        transparent
        opacity={0.045}
        size={0.038}
        sizeAttenuation
        blending={THREE.NormalBlending}
        depthWrite={false}
      />
    </points>
  );
}
