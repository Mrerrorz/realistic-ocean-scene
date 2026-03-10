import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useDepth } from "@/context/DepthProvider";

// ─── Seahorse body profile (S-curve via LatheGeometry) ──────────────────────
function buildSeahorseProfile(): THREE.Vector2[] {
  // S-curve from curled tail (bottom) to head (top)
  return [
    new THREE.Vector2(0, 0),         // tail tip (center)
    new THREE.Vector2(0.02, 0.05),
    new THREE.Vector2(0.04, 0.15),   // start of curl
    new THREE.Vector2(0.06, 0.30),
    new THREE.Vector2(0.08, 0.45),   // mid body — thickening
    new THREE.Vector2(0.10, 0.60),
    new THREE.Vector2(0.11, 0.75),   // belly area — widest
    new THREE.Vector2(0.10, 0.90),
    new THREE.Vector2(0.08, 1.05),   // chest
    new THREE.Vector2(0.07, 1.15),   // neck
    new THREE.Vector2(0.08, 1.25),   // head starts
    new THREE.Vector2(0.09, 1.35),   // head widest
    new THREE.Vector2(0.07, 1.42),
    new THREE.Vector2(0.04, 1.48),   // crown
    new THREE.Vector2(0, 1.50),      // top
  ];
}

function SingleSeahorse({ position, scale = 0.35, phase = 0, mirror = false }: {
  position: [number, number, number];
  scale?: number;
  phase?: number;
  mirror?: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null!);
  const dorsalRef = useRef<THREE.Mesh>(null!);
  const tailRef = useRef<THREE.Group>(null!);
  const { depthRef } = useDepth();

  const profile = useMemo(buildSeahorseProfile, []);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    const d = depthRef.current;

    // Visible at surface (depth 0-0.35)
    const vis = Math.max(0, 1 - d * 3);
    groupRef.current.visible = vis > 0.01;
    if (!groupRef.current.visible) return;

    // Gentle bobbing — slow, upright
    groupRef.current.position.y = position[1] + Math.sin(t * 0.5 + phase) * 0.3;
    groupRef.current.position.x = position[0] + Math.sin(t * 0.2 + phase * 2) * 0.2;

    // Slight sway
    groupRef.current.rotation.z = Math.sin(t * 0.4 + phase) * 0.08;
    groupRef.current.rotation.y = (mirror ? Math.PI : 0) + Math.sin(t * 0.15 + phase) * 0.1;

    // Dorsal fin flutter — rapid small oscillation
    if (dorsalRef.current) {
      dorsalRef.current.rotation.y = Math.sin(t * 12 + phase) * 0.15;
      dorsalRef.current.scale.x = 0.8 + Math.sin(t * 15 + phase) * 0.2;
    }

    // Tail curl animation
    if (tailRef.current) {
      tailRef.current.rotation.x = -0.8 + Math.sin(t * 0.6 + phase) * 0.3;
    }
  });

  return (
    <group ref={groupRef} position={position} scale={scale}>
      {/* Main body */}
      <mesh>
        <latheGeometry args={[profile, 12]} />
        <meshPhysicalMaterial
          color="#D4A050"
          roughness={0.5}
          metalness={0.1}
          clearcoat={0.2}
          clearcoatRoughness={0.5}
        />
      </mesh>

      {/* Ridge bumps along body (spine-like protrusions) */}
      {[0.45, 0.6, 0.75, 0.9, 1.05].map((y, i) => (
        <mesh key={i} position={[0.09, y, 0]} scale={[0.5, 0.5, 0.5]}>
          <sphereGeometry args={[0.035, 6, 6]} />
          <meshStandardMaterial color="#B8882A" roughness={0.6} />
        </mesh>
      ))}

      {/* Snout */}
      <group position={[0.05, 1.38, 0.06]} rotation={[0.2, 0, -0.4]}>
        <mesh>
          <cylinderGeometry args={[0.012, 0.02, 0.18, 6]} />
          <meshStandardMaterial color="#C49040" roughness={0.5} />
        </mesh>
      </group>

      {/* Eye */}
      <mesh position={[0.06, 1.34, 0.04]}>
        <sphereGeometry args={[0.02, 8, 8]} />
        <meshStandardMaterial color="#1A1A1A" roughness={0.9} />
      </mesh>

      {/* Dorsal fin */}
      <mesh ref={dorsalRef} position={[-0.08, 0.85, 0]} rotation={[0, 0, 0.2]}>
        <planeGeometry args={[0.12, 0.25]} />
        <meshStandardMaterial
          color="#E8C060"
          transparent
          opacity={0.7}
          side={THREE.DoubleSide}
          roughness={0.4}
        />
      </mesh>

      {/* Curled tail section */}
      <group ref={tailRef} position={[0, 0.08, 0]}>
        {/* Tail curve segments */}
        {[0, 1, 2, 3].map((seg) => {
          const angle = seg * 0.4;
          const r = 0.12 - seg * 0.02;
          return (
            <mesh
              key={seg}
              position={[
                Math.sin(angle) * r,
                -seg * 0.05 - 0.02,
                Math.cos(angle) * r * 0.3,
              ]}
            >
              <sphereGeometry args={[0.025 - seg * 0.004, 6, 6]} />
              <meshStandardMaterial color="#C49040" roughness={0.5} />
            </mesh>
          );
        })}
      </group>

      {/* Crown (small spines on top of head) */}
      {[0, 1, 2].map((i) => (
        <mesh key={`crown-${i}`} position={[
          -0.02 + i * 0.025,
          1.48 + i * 0.01,
          0
        ]}>
          <coneGeometry args={[0.008, 0.04, 4]} />
          <meshStandardMaterial color="#B8882A" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

export default function Seahorse() {
  return (
    <>
      <SingleSeahorse position={[5, 1.5, 2]} scale={0.35} phase={0} />
      <SingleSeahorse position={[-4.5, 0.8, 3]} scale={0.3} phase={2.5} mirror />
    </>
  );
}
