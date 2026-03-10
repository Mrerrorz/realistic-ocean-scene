import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useDepth } from "@/context/DepthProvider";

const RAY_COUNT = 6;

export default function GodRays() {
  const groupRef = useRef<THREE.Group>(null!);
  const { depthRef } = useDepth();

  const rays = useMemo(() => {
    return Array.from({ length: RAY_COUNT }, (_, i) => ({
      xOffset: (i - RAY_COUNT / 2) * 3.5 + (Math.random() - 0.5) * 2,
      zOffset: -5 + (Math.random() - 0.5) * 8,
      rotZ: -0.15 + (i / RAY_COUNT) * 0.3,
      width: 1.2 + Math.random() * 1.0,
      height: 28 + Math.random() * 8,
      baseOpacity: 0.035 + Math.random() * 0.025,
      phaseOffset: Math.random() * Math.PI * 2,
      speed: 0.15 + Math.random() * 0.1,
    }));
  }, []);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    const d = depthRef.current;

    // God rays fade away as we descend
    const fade = Math.max(0, 1 - d * 2.5);
    groupRef.current.visible = fade > 0.01;
    if (!groupRef.current.visible) return;

    groupRef.current.children.forEach((child, i) => {
      const ray = rays[i];
      const mesh = child as THREE.Mesh;
      const mat = mesh.material as THREE.MeshBasicMaterial;

      // Slow shimmer
      const shimmer = 0.7 + Math.sin(t * ray.speed + ray.phaseOffset) * 0.3;
      mat.opacity = ray.baseOpacity * shimmer * fade;

      // Gentle sway
      mesh.rotation.z = ray.rotZ + Math.sin(t * 0.2 + ray.phaseOffset) * 0.02;
    });
  });

  return (
    <group ref={groupRef} position={[0, 12, 0]}>
      {rays.map((ray, i) => (
        <mesh
          key={i}
          position={[ray.xOffset, 0, ray.zOffset]}
          rotation={[0, 0, ray.rotZ]}
        >
          <planeGeometry args={[ray.width, ray.height]} />
          <meshBasicMaterial
            color="#7ec8e8"
            transparent
            opacity={ray.baseOpacity}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}
