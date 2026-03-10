import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useDepth } from "@/context/DepthProvider";

export default function SeaTurtle() {
  const groupRef = useRef<THREE.Group>(null!);
  const flippersRef = useRef<THREE.Group[]>([]);
  const { depthRef } = useDepth();

  // Flipper reference helper
  const setFlipperRef = useMemo(() => {
    return (index: number) => (el: THREE.Group | null) => {
      if (el) flippersRef.current[index] = el;
    };
  }, []);

  // Shell hexagon pattern — using EdgesGeometry on an icosahedron overlay
  const shellPatternGeo = useMemo(() => {
    const ico = new THREE.IcosahedronGeometry(0.52, 1);
    return new THREE.EdgesGeometry(ico);
  }, []);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    const d = depthRef.current;

    // Visible at depth 0.15+
    const vis = Math.min(1, Math.max(0, (d - 0.15) / 0.2));
    groupRef.current.visible = vis > 0.01;
    if (!groupRef.current.visible) return;

    // Slow curved trajectory across scene
    const speed = 0.12;
    const pathRadius = 10;
    groupRef.current.position.set(
      Math.sin(t * speed + 1.5) * pathRadius,
      Math.sin(t * 0.08) * 1.5 + 0.5,
      Math.cos(t * speed + 1.5) * pathRadius - 10
    );

    // Face movement direction
    groupRef.current.rotation.y = t * speed + 1.5 + Math.PI / 2;
    // Gentle pitch
    groupRef.current.rotation.x = Math.sin(t * 0.2) * 0.08;

    // Flipper paddling animation
    flippersRef.current.forEach((flipper, i) => {
      if (!flipper) return;
      const isFront = i < 2;
      const isLeft = i % 2 === 0;
      const flipDir = isLeft ? 1 : -1;

      if (isFront) {
        // Front flippers — sweep back and forth
        const stroke = Math.sin(t * 1.5 + (isLeft ? 0 : Math.PI)) * 0.6;
        flipper.rotation.z = stroke * flipDir;
        flipper.rotation.x = Math.sin(t * 1.5 + (isLeft ? 0 : Math.PI) + 0.3) * 0.2;
      } else {
        // Rear flippers — gentle steering
        const steer = Math.sin(t * 0.8 + (isLeft ? 0 : Math.PI * 0.5)) * 0.25;
        flipper.rotation.z = steer * flipDir;
      }
    });
  });

  return (
    <group ref={groupRef} scale={0.8}>
      {/* Shell (dome) */}
      <mesh scale={[1, 0.55, 1.15]}>
        <sphereGeometry args={[0.5, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshPhysicalMaterial
          color="#5B7744"
          roughness={0.8}
          metalness={0.05}
          clearcoat={0.15}
          clearcoatRoughness={0.6}
        />
      </mesh>

      {/* Shell pattern overlay */}
      <lineSegments
        geometry={shellPatternGeo}
        scale={[1, 0.55, 1.15]}
      >
        <lineBasicMaterial color="#3D5530" transparent opacity={0.4} />
      </lineSegments>

      {/* Plastron (belly) */}
      <mesh position={[0, -0.02, 0]} rotation={[Math.PI, 0, 0]} scale={[0.9, 0.15, 1.05]}>
        <sphereGeometry args={[0.5, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#C8B87A" roughness={0.7} />
      </mesh>

      {/* Head */}
      <group position={[0, 0.05, 0.65]}>
        <mesh>
          <sphereGeometry args={[0.13, 12, 10]} />
          <meshPhysicalMaterial
            color="#6B8E5A"
            roughness={0.65}
            clearcoat={0.2}
          />
        </mesh>
        {/* Snout */}
        <mesh position={[0, -0.02, 0.1]} rotation={[-0.3, 0, 0]}>
          <coneGeometry args={[0.06, 0.12, 8]} />
          <meshStandardMaterial color="#6B8E5A" roughness={0.6} />
        </mesh>
        {/* Eyes */}
        {([-0.08, 0.08] as const).map((x, i) => (
          <mesh key={i} position={[x, 0.04, 0.08]}>
            <sphereGeometry args={[0.025, 8, 8]} />
            <meshStandardMaterial color="#1A1A1A" roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* Front left flipper */}
      <group ref={setFlipperRef(0)} position={[0.42, -0.05, 0.25]}>
        <mesh rotation={[0, 0, -0.3]}>
          <boxGeometry args={[0.55, 0.04, 0.18]} />
          <meshPhysicalMaterial color="#5A7E4A" roughness={0.7} clearcoat={0.15} />
        </mesh>
      </group>

      {/* Front right flipper */}
      <group ref={setFlipperRef(1)} position={[-0.42, -0.05, 0.25]}>
        <mesh rotation={[0, 0, 0.3]}>
          <boxGeometry args={[0.55, 0.04, 0.18]} />
          <meshPhysicalMaterial color="#5A7E4A" roughness={0.7} clearcoat={0.15} />
        </mesh>
      </group>

      {/* Rear left flipper */}
      <group ref={setFlipperRef(2)} position={[0.3, -0.05, -0.35]}>
        <mesh rotation={[0, 0.3, -0.2]}>
          <boxGeometry args={[0.3, 0.03, 0.12]} />
          <meshStandardMaterial color="#5A7E4A" roughness={0.7} />
        </mesh>
      </group>

      {/* Rear right flipper */}
      <group ref={setFlipperRef(3)} position={[-0.3, -0.05, -0.35]}>
        <mesh rotation={[0, -0.3, 0.2]}>
          <boxGeometry args={[0.3, 0.03, 0.12]} />
          <meshStandardMaterial color="#5A7E4A" roughness={0.7} />
        </mesh>
      </group>

      {/* Tail */}
      <mesh position={[0, 0, -0.6]} rotation={[0.1, 0, 0]}>
        <coneGeometry args={[0.06, 0.25, 6]} />
        <meshStandardMaterial color="#6B8E5A" roughness={0.7} />
      </mesh>
    </group>
  );
}
