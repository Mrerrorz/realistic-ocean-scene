import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useDepth } from "@/context/DepthProvider";

const COUNT = 160;

interface Bubble {
  x: number;
  y: number;
  z: number;
  speed: number;
  size: number;
  phase: number;
}

export default function BubbleParticles() {
  const meshRef = useRef<THREE.InstancedMesh>(null!);
  const { depthRef } = useDepth();
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const bubbles = useMemo<Bubble[]>(() => {
    return Array.from({ length: COUNT }, () => ({
      x: (Math.random() - 0.5) * 24,
      y: Math.random() * 18 - 6,
      z: (Math.random() - 0.5) * 24,
      speed: 0.4 + Math.random() * 1.4,
      size: 0.025 + Math.random() * 0.07,
      phase: Math.random() * Math.PI * 2,
    }));
  }, []);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    const d = depthRef.current;

    (meshRef.current.material as THREE.MeshStandardMaterial).opacity =
      THREE.MathUtils.lerp(0.45, 0.05, Math.min(d * 1.8, 1));

    bubbles.forEach((b, i) => {
      b.y += b.speed * 0.004;
      if (b.y > 7) b.y = -6;

      // Gentle horizontal drift
      const drift = Math.sin(t * 0.4 + b.phase) * 0.008;
      dummy.position.set(b.x + drift * 5, b.y, b.z);
      dummy.scale.setScalar(b.size);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, COUNT]}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshStandardMaterial
        color="#b8e8f8"
        emissive="#6ab8d4"
        emissiveIntensity={0.4}
        transparent
        opacity={0.45}
        roughness={0.05}
        metalness={0.15}
        depthWrite={false}
      />
    </instancedMesh>
  );
}
