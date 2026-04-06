/**
 * IslandScene — Zone 0 (depth 0 → 0.11)
 *
 * Sky dome shader + GLTF island asset placeholder.
 * Drop your Tripo-generated island GLB at:  /public/models/island.glb
 * Then uncomment the <IslandModel /> block below.
 */
import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useDepth } from "@/context/DepthProvider";

// ─── Sky dome ─────────────────────────────────────────────────────────────────
const skyVertex = /* glsl */ `
  varying vec3 vWorldDir;
  void main() {
    vWorldDir = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const skyFragment = /* glsl */ `
  uniform float uTime;
  uniform float uFade;
  varying vec3 vWorldDir;

  void main() {
    vec3 dir = normalize(vWorldDir);
    float t  = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);

    vec3 zenith  = vec3(0.16, 0.38, 0.76);
    vec3 mid     = vec3(0.42, 0.70, 0.90);
    vec3 horizon = vec3(0.80, 0.92, 0.98);
    vec3 sky;
    if (t > 0.5)      sky = mix(mid, zenith, (t - 0.5) * 2.0);
    else if (t > 0.1) sky = mix(horizon, mid, (t - 0.1) / 0.4);
    else              sky = horizon;

    // Sun disk
    vec3 sunDir = normalize(vec3(0.5, 0.55, -0.65));
    float sun   = pow(max(0.0, dot(dir, sunDir)), 320.0);
    sky += vec3(1.0, 0.94, 0.75) * sun * 2.8;
    float halo  = pow(max(0.0, dot(dir, sunDir)), 12.0) * 0.12;
    sky += vec3(1.0, 0.88, 0.65) * halo;

    gl_FragColor = vec4(sky, uFade);
  }
`;

// ─── GLTF island model placeholder ───────────────────────────────────────────
// Uncomment once island.glb is placed at /public/models/island.glb
//
// import { useGLTF } from "@react-three/drei";
// function IslandModel({ fade }: { fade: number }) {
//   const { scene } = useGLTF("/models/island.glb");
//   useEffect(() => {
//     scene.traverse((obj) => {
//       if (obj instanceof THREE.Mesh) {
//         obj.material.transparent = true;
//         obj.material.opacity     = fade;
//       }
//     });
//   }, [scene, fade]);
//   // Position: far back so it sits on the horizon, low so it's below camera
//   return <primitive object={scene} position={[0, -6, -80]} scale={12} />;
// }

export default function IslandScene() {
  const groupRef     = useRef<THREE.Group>(null!);
  const { depthRef } = useDepth();

  const skyUniforms = useMemo(() => ({
    uTime: { value: 0 },
    uFade: { value: 1 },
  }), []);

  useFrame(({ clock }) => {
    const d   = depthRef.current;
    const vis = Math.max(0, 1 - d / 0.11);
    if (groupRef.current) groupRef.current.visible = vis > 0.005;
    skyUniforms.uTime.value = clock.getElapsedTime();
    skyUniforms.uFade.value = vis;
  });

  return (
    <group ref={groupRef}>
      {/* Sky dome */}
      <mesh>
        <sphereGeometry args={[180, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
        <shaderMaterial
          vertexShader={skyVertex}
          fragmentShader={skyFragment}
          uniforms={skyUniforms}
          transparent
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* TODO: Uncomment <IslandModel /> once island.glb is ready */}
    </group>
  );
}
