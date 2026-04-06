/**
 * FishSchool — Zones 1-2 (depth 0.08 → 0.62)
 *
 * 200 fish (1 draw call via InstancedMesh) with boids-style leader steering.
 * Drop your Tripo-generated fish GLB at: /public/models/fish.glb
 * Then switch from the placeholder cone to the GLTF geometry.
 */
import { useRef, useMemo, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useDepth } from "@/context/DepthProvider";
import { getDeviceCapabilities } from "@/lib/deviceCapabilities";

// ─── GLTF fish geometry loader ────────────────────────────────────────────────
// Uncomment once fish.glb is placed at /public/models/fish.glb
// The geometry is extracted once and used for all instances.
//
// import { useGLTF } from "@react-three/drei";
// function useFishGeometry(): THREE.BufferGeometry {
//   const { scene } = useGLTF("/models/fish.glb");
//   return useMemo(() => {
//     let geo: THREE.BufferGeometry | null = null;
//     scene.traverse((obj) => {
//       if (!geo && obj instanceof THREE.Mesh) geo = obj.geometry;
//     });
//     return geo ?? new THREE.ConeGeometry(0.09, 0.45, 5);
//   }, [scene]);
// }

const caps = getDeviceCapabilities();
const FISH_COUNT =
  caps.qualityTier === "low"    ? 30  :
  caps.qualityTier === "medium" ? 80  : 200;

interface Fish {
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  phase: number;
}

export default function FishSchool() {
  const meshRef      = useRef<THREE.InstancedMesh>(null!);
  const dummy        = useMemo(() => new THREE.Object3D(), []);
  const { depthRef } = useDepth();

  // Placeholder cone — replace with useFishGeometry() once GLB is ready
  const fishGeo = useMemo(() => {
    const geo = new THREE.ConeGeometry(0.09, 0.45, 5);
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  const fish = useMemo<Fish[]>(() =>
    Array.from({ length: FISH_COUNT }, (_, i) => ({
      x: (Math.random() - 0.5) * 22,
      y: -18 + Math.random() * -14,
      z: (Math.random() - 0.5) * 18,
      vx: (Math.random() - 0.5) * 0.05,
      vy: (Math.random() - 0.5) * 0.015,
      vz: (Math.random() - 0.5) * 0.05,
      phase: (i / FISH_COUNT) * Math.PI * 2,
    })), []);

  // Color variation: silvery-blue palette
  useEffect(() => {
    if (!meshRef.current) return;
    const color = new THREE.Color();
    for (let i = 0; i < FISH_COUNT; i++) {
      color.setHSL(0.54 + Math.random() * 0.08, 0.5 + Math.random() * 0.3, 0.45 + Math.random() * 0.25);
      meshRef.current.setColorAt(i, color);
    }
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  }, []);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    const d = depthRef.current;

    const vis = Math.min(
      Math.max(0, (d - 0.08) / 0.08),
      Math.max(0, (0.62 - d) / 0.06)
    );
    meshRef.current.visible = vis > 0.005;
    if (vis <= 0.005) return;

    // Leader traces a slow Lissajous path
    const leaderX = Math.sin(t * 0.16) * 12;
    const leaderY = -22 + Math.sin(t * 0.11) * 6;
    const leaderZ = Math.cos(t * 0.21) * 10;

    fish.forEach((f, i) => {
      const phase   = f.phase;
      f.vx += (leaderX + Math.cos(phase) * 3.5 - f.x) * 0.0028;
      f.vy += (leaderY + Math.sin(phase * 1.31) * 1.4 - f.y) * 0.0018;
      f.vz += (leaderZ + Math.sin(phase) * 3.5 - f.z) * 0.0028;

      const speed = Math.hypot(f.vx, f.vy, f.vz);
      if (speed > 0.13) { const inv = 0.13 / speed; f.vx *= inv; f.vy *= inv; f.vz *= inv; }

      f.x += f.vx; f.y += f.vy; f.z += f.vz;

      dummy.position.set(f.x, f.y, f.z);
      dummy.lookAt(f.x + f.vx, f.y + f.vy, f.z + f.vz);
      dummy.rotation.z += Math.sin(t * 4.5 + phase) * 0.14;
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[fishGeo, undefined, FISH_COUNT]} visible={false}>
      <meshStandardMaterial color="#4488bb" roughness={0.28} metalness={0.35} vertexColors />
    </instancedMesh>
  );
}
