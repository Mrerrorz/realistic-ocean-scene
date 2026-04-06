/**
 * ScubaDiver — Zones 1-3 (depth 0.08 → 0.88)
 *
 * Follows 3.5 units below the camera with gentle drift.
 * Drop your Tripo-generated diver GLB at: /public/models/diver.glb
 * Then uncomment the <DiverModel /> block below.
 */
import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useDepth } from "@/context/DepthProvider";

// ─── GLTF diver model placeholder ────────────────────────────────────────────
// Uncomment once diver.glb is placed at /public/models/diver.glb
//
// import { useGLTF, useAnimations } from "@react-three/drei";
// function DiverModel({ opacity }: { opacity: number }) {
//   const { scene, animations } = useGLTF("/models/diver.glb");
//   const { actions } = useAnimations(animations, scene);
//   useEffect(() => {
//     // Play first available animation (swim cycle)
//     const first = Object.values(actions)[0];
//     first?.reset().play();
//     // Apply opacity to all meshes
//     scene.traverse((obj) => {
//       if (obj instanceof THREE.Mesh) {
//         obj.material.transparent = true;
//         obj.material.opacity     = opacity;
//       }
//     });
//   }, [actions, scene, opacity]);
//   return (
//     <primitive
//       object={scene}
//       scale={0.4}
//       rotation={[0, Math.PI, 0]} // face forward (toward camera)
//     />
//   );
// }

export default function ScubaDiver() {
  const groupRef     = useRef<THREE.Group>(null!);
  const { depthRef } = useDepth();
  const { camera }   = useThree();
  const opacityRef   = useRef(0);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const d = depthRef.current;

    // Fade: in at 0.08→0.14, out at 0.82→0.88
    const fadeIn  = Math.max(0, Math.min(1, (d - 0.08) / 0.06));
    const fadeOut = Math.max(0, Math.min(1, (0.88 - d) / 0.06));
    opacityRef.current = fadeIn * fadeOut;

    if (!groupRef.current) return;
    groupRef.current.visible = opacityRef.current > 0.005;

    // Hover just below and slightly in front of camera
    const tx = camera.position.x + Math.sin(t * 0.32) * 1.2;
    const ty = camera.position.y - 4.0 + Math.sin(t * 0.55) * 0.3;
    const tz = camera.position.z - 1.5;
    groupRef.current.position.lerp(new THREE.Vector3(tx, ty, tz), 0.06);

    // Gentle pitch + roll
    groupRef.current.rotation.x = -0.18 + Math.sin(t * 0.5) * 0.04;
    groupRef.current.rotation.z =  Math.sin(t * 2.1) * 0.07;
  });

  return (
    <group ref={groupRef}>
      {/* TODO: Replace with <DiverModel opacity={opacityRef.current} /> */}
    </group>
  );
}
