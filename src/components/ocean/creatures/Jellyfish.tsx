import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useDepth } from "@/context/DepthProvider";

const TENTACLE_COUNT = 14;
const TENTACLE_SEGS = 20;
const ORAL_ARM_COUNT = 4;

// ─── Bell profile (half-dome via LatheGeometry) ─────────────────────────────
function bellProfile(): THREE.Vector2[] {
  return [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.35, 0.02),
    new THREE.Vector2(0.55, 0.08),
    new THREE.Vector2(0.65, 0.18),
    new THREE.Vector2(0.68, 0.32),
    new THREE.Vector2(0.62, 0.48),
    new THREE.Vector2(0.48, 0.60),
    new THREE.Vector2(0.28, 0.68),
    new THREE.Vector2(0.08, 0.72),
    new THREE.Vector2(0, 0.73),
  ];
}

function SingleJellyfish({ position, scale = 1, phase = 0 }: {
  position: [number, number, number];
  scale?: number;
  phase?: number;
}) {
  const groupRef = useRef<THREE.Group>(null!);
  const bellRef = useRef<THREE.Mesh>(null!);
  const { depthRef } = useDepth();

  // Tentacle line geometries
  const tentacleGeos = useMemo(() => {
    return Array.from({ length: TENTACLE_COUNT }, () => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position",
        new THREE.BufferAttribute(new Float32Array((TENTACLE_SEGS + 1) * 3), 3));
      return geo;
    });
  }, []);

  const tentacleMat = useMemo(() => new THREE.LineBasicMaterial({
    color: new THREE.Color("#E0C8E8"),
    transparent: true,
    opacity: 0.25,
  }), []);

  const oralArmGeos = useMemo(() => {
    return Array.from({ length: ORAL_ARM_COUNT }, () => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position",
        new THREE.BufferAttribute(new Float32Array(8 * 3), 3));
      return geo;
    });
  }, []);

  const oralMat = useMemo(() => new THREE.LineBasicMaterial({
    color: new THREE.Color("#D8B8E0"),
    transparent: true,
    opacity: 0.35,
    linewidth: 1,
  }), []);

  const profile = useMemo(bellProfile, []);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    const d = depthRef.current;

    // Appear at depth 0.15+
    const vis = Math.min(1, Math.max(0, (d - 0.15) / 0.2));
    groupRef.current.visible = vis > 0.01;
    if (!groupRef.current.visible) return;

    groupRef.current.children.forEach(c => {
      if ((c as THREE.Mesh).material && "opacity" in (c as THREE.Mesh).material) {
        // handled per material
      }
    });

    // Bell pulse — expand/contract
    const pulsePhase = t * 1.8 + phase;
    const pulse = 0.92 + Math.sin(pulsePhase) * 0.08;
    if (bellRef.current) {
      bellRef.current.scale.set(pulse, 0.85 + Math.sin(pulsePhase) * 0.15, pulse);
    }

    // Gentle drift
    groupRef.current.position.y = position[1] + Math.sin(t * 0.3 + phase) * 0.5;
    groupRef.current.position.x = position[0] + Math.sin(t * 0.15 + phase * 2) * 0.8;
    groupRef.current.rotation.y = Math.sin(t * 0.1 + phase) * 0.15;

    // Update trailing tentacles
    tentacleGeos.forEach((geo, idx) => {
      const arr = geo.attributes.position.array as Float32Array;
      const angle = (Math.PI * 2 / TENTACLE_COUNT) * idx;
      const bellEdgeR = 0.58 * pulse;

      for (let s = 0; s <= TENTACLE_SEGS; s++) {
        const p = s / TENTACLE_SEGS;
        const hang = p * 3.5; // how far down they hang
        const sway = Math.sin(p * 4.0 - t * 1.5 + idx * 0.45 + phase) * p * 0.35;
        const sway2 = Math.cos(p * 3.0 - t * 1.1 + idx * 0.3 + phase) * p * 0.2;

        arr[s * 3 + 0] = Math.cos(angle) * (bellEdgeR - p * 0.1) + sway;
        arr[s * 3 + 1] = -hang;
        arr[s * 3 + 2] = Math.sin(angle) * (bellEdgeR - p * 0.1) + sway2;
      }
      geo.attributes.position.needsUpdate = true;
    });

    // Update oral arms (thicker, shorter, under bell center)
    oralArmGeos.forEach((geo, idx) => {
      const arr = geo.attributes.position.array as Float32Array;
      const angle = (Math.PI * 2 / ORAL_ARM_COUNT) * idx + Math.PI / 4;
      for (let s = 0; s < 8; s++) {
        const p = s / 7;
        const sway = Math.sin(p * 3.0 - t * 1.2 + idx * 1.5 + phase) * p * 0.2;
        arr[s * 3 + 0] = Math.cos(angle) * p * 0.3 + sway;
        arr[s * 3 + 1] = -p * 1.5;
        arr[s * 3 + 2] = Math.sin(angle) * p * 0.3;
      }
      geo.attributes.position.needsUpdate = true;
    });
  });

  return (
    <group ref={groupRef} position={position} scale={scale}>
      {/* Bell */}
      <mesh ref={bellRef} rotation={[Math.PI, 0, 0]}>
        <latheGeometry args={[profile, 24]} />
        <meshPhysicalMaterial
          color="#E8D0F0"
          transmission={0.8}
          thickness={0.5}
          roughness={0.1}
          metalness={0.0}
          transparent
          opacity={0.55}
          iridescence={0.3}
          iridescenceIOR={1.3}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Inner bell glow */}
      <mesh rotation={[Math.PI, 0, 0]} scale={[0.85, 0.85, 0.85]}>
        <latheGeometry args={[profile, 16]} />
        <meshBasicMaterial
          color="#F0D0FF"
          transparent
          opacity={0.08}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Trailing tentacles */}
      {tentacleGeos.map((geo, i) => (
        <primitive key={`t-${i}`} object={new THREE.Line(geo, tentacleMat)} />
      ))}

      {/* Oral arms */}
      {oralArmGeos.map((geo, i) => (
        <primitive key={`o-${i}`} object={new THREE.Line(geo, oralMat)} />
      ))}
    </group>
  );
}

export default function Jellyfish() {
  return (
    <>
      <SingleJellyfish position={[-4, 2, -3]} scale={0.9} phase={0} />
      <SingleJellyfish position={[5, 0, -6]} scale={1.2} phase={2.1} />
      <SingleJellyfish position={[1, -1, -8]} scale={0.7} phase={4.3} />
    </>
  );
}
