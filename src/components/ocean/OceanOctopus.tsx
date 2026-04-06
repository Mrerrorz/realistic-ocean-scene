/**
 * OceanOctopus — Zone 4 (depth 0.85 → 1.00)
 *
 * Loads the real octopus GLB from /public/models/octopus.glb.
 * Auto-scales via bounding box so:
 *   - Body/mantle fills the ContactCTA section area (upper viewport)
 *   - Tentacles extend downward into the footer (lower viewport)
 * Non-rigged: animated via group transforms (float, rotate, tentacle swing).
 */
import { useRef, useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { useDepth } from "@/context/DepthProvider";

// Preload so it's ready when user nears Zone 4
useGLTF.preload("/models/octopus.glb");

// ─── World position ───────────────────────────────────────────────────────────
// Camera in Zone 4 (depth 0.85→1.0): Y ≈ -72 to -75, Z ≈ 5
// LookAt target: [0, -79 to -81, -7 to -8] — always pointing at the octopus
// Octopus at Y=-80, Z=-8: always 5-8 units below camera, 13 units forward
const OCTOPUS_WORLD_POS = new THREE.Vector3(0, -80, -8);
const TARGET_HEIGHT_UNITS = 34; // world units tall after scaling

function OctopusModel() {
  const { scene } = useGLTF("/models/octopus.glb");
  const groupRef         = useRef<THREE.Group>(null!);
  const { depthRef }     = useDepth();
  const revealScale      = useRef(0.01);
  const currentOpacity   = useRef(0);

  // Clone scene so we don't mutate the shared GLTF cache
  const clonedScene = useMemo(() => scene.clone(true), [scene]);

  // ── Auto-scale & center once on mount ─────────────────────────────────────
  useEffect(() => {
    const box    = new THREE.Box3().setFromObject(clonedScene);
    const size   = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    const maxDim = Math.max(size.x, size.y, size.z);
    const scale  = TARGET_HEIGHT_UNITS / maxDim;

    // Center the geometry at origin within the group
    clonedScene.position.set(
      -center.x * scale,
      -center.y * scale,
      -center.z * scale
    );
    clonedScene.scale.setScalar(scale);

    // Enable transparent rendering on all meshes so fade-in works
    clonedScene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        // Clone materials so we don't affect the cache
        if (Array.isArray(obj.material)) {
          obj.material = obj.material.map((m) => {
            const cloned = m.clone();
            cloned.transparent = true;
            return cloned;
          });
        } else {
          obj.material = obj.material.clone();
          obj.material.transparent = true;
        }
      }
    });
  }, [clonedScene]);

  // ── Per-frame animation ────────────────────────────────────────────────────
  useFrame(({ clock }) => {
    const t   = clock.getElapsedTime();
    const d   = depthRef.current;

    // Visibility: fade in 0.78 → 0.88
    const vis = Math.max(0, Math.min(1, (d - 0.78) / 0.10));
    currentOpacity.current = vis;

    if (!groupRef.current) return;
    groupRef.current.visible = vis > 0.005;

    // Scale-up reveal: tiny → full size as octopus emerges
    revealScale.current = THREE.MathUtils.lerp(revealScale.current, vis, 0.035);
    groupRef.current.scale.setScalar(revealScale.current);

    // Slow Y-axis rotation (since not rigged, this gives life)
    groupRef.current.rotation.y = t * 0.06 + Math.sin(t * 0.15) * 0.3;

    // Gentle vertical float
    groupRef.current.position.y = OCTOPUS_WORLD_POS.y + Math.sin(t * 0.4) * 0.8;

    // Very subtle tilt sway
    groupRef.current.rotation.z = Math.sin(t * 0.22) * 0.05;
    groupRef.current.rotation.x = Math.sin(t * 0.18) * 0.04;

    // Apply opacity to all mesh materials
    clonedScene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m: THREE.Material) => {
          (m as THREE.MeshStandardMaterial).opacity = vis;
        });
      }
    });
  });

  return (
    <group
      ref={groupRef}
      position={[OCTOPUS_WORLD_POS.x, OCTOPUS_WORLD_POS.y, OCTOPUS_WORLD_POS.z]}
      visible={false}
    >
      <primitive object={clonedScene} />
    </group>
  );
}

// ─── Reveal lights ─────────────────────────────────────────────────────────────
function OctopusLights() {
  const purpleLightRef = useRef<THREE.PointLight>(null!);
  const cyanLightRef   = useRef<THREE.PointLight>(null!);
  const rimLightRef    = useRef<THREE.PointLight>(null!);
  const { depthRef }   = useDepth();

  useFrame(({ clock }) => {
    const t   = clock.getElapsedTime();
    const d   = depthRef.current;
    const vis = Math.max(0, Math.min(1, (d - 0.78) / 0.10));

    if (purpleLightRef.current) {
      purpleLightRef.current.intensity = vis * 14 * (1 + Math.sin(t * 0.8) * 0.12);
    }
    if (cyanLightRef.current) {
      cyanLightRef.current.intensity = vis * 6 * (1 + Math.sin(t * 1.1 + 1) * 0.1);
    }
    if (rimLightRef.current) {
      rimLightRef.current.intensity = vis * 4;
    }
  });

  return (
    <>
      {/* Main fill light from below — neutral so original texture shows */}
      <pointLight
        ref={purpleLightRef}
        position={[0, -88, -8]}
        intensity={0}
        distance={90}
        decay={1.6}
        color="#ffffff"
      />
      {/* Front key light */}
      <pointLight
        ref={cyanLightRef}
        position={[3, -76, -2]}
        intensity={0}
        distance={55}
        decay={2}
        color="#ffe8d0"
      />
      {/* Soft rim from side */}
      <pointLight
        ref={rimLightRef}
        position={[-7, -78, -14]}
        intensity={0}
        distance={40}
        decay={2}
        color="#ffffff"
      />
    </>
  );
}

export default function OceanOctopus() {
  return (
    <>
      <OctopusLights />
      {/* OctopusModel is inside the lazy Suspense in OceanCanvas — no extra boundary needed */}
      <OctopusModel />
    </>
  );
}
