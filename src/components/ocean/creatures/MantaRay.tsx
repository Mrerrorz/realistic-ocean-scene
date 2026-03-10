import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useDepth } from "@/context/DepthProvider";

// ─── Build manta ray geometry ───────────────────────────────────────────────
function buildMantaGeometry(): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  const rows = 9;      // Cross-sections from nose to tail
  const cols = 11;     // Points across wingspan

  const positions: number[] = [];
  const indices: number[] = [];

  // Body profile — width at each row
  const widthProfile = [0.1, 0.8, 1.5, 2.2, 2.5, 2.2, 1.5, 0.7, 0.15];
  const lengthPositions = [-2.5, -1.8, -1.0, -0.2, 0.3, 0.8, 1.4, 2.0, 2.8];
  const heightProfile = [0.0, 0.05, 0.08, 0.1, 0.1, 0.08, 0.05, 0.02, 0.0];

  for (let r = 0; r < rows; r++) {
    const w = widthProfile[r];
    const z = lengthPositions[r];
    const hBase = heightProfile[r];

    for (let c = 0; c < cols; c++) {
      const t = c / (cols - 1); // 0 to 1 left to right
      const x = (t - 0.5) * 2 * w;
      // Slight wing curve — higher at tips
      const wingCurve = Math.pow(Math.abs(t - 0.5) * 2, 2) * 0.15;
      const y = hBase - wingCurve;

      positions.push(x, y, z);
    }
  }

  // Build triangle indices
  for (let r = 0; r < rows - 1; r++) {
    for (let c = 0; c < cols - 1; c++) {
      const i = r * cols + c;
      // Two triangles per quad
      indices.push(i, i + cols, i + 1);
      indices.push(i + 1, i + cols, i + cols + 1);
    }
  }

  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(positions), 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export default function MantaRay() {
  const groupRef = useRef<THREE.Group>(null!);
  const meshRef = useRef<THREE.Mesh>(null!);
  const { depthRef } = useDepth();

  const mantaGeo = useMemo(buildMantaGeometry, []);

  // Store base positions for wing flap animation
  const basePositions = useMemo(() => {
    const pos = mantaGeo.attributes.position;
    return new Float32Array(pos.array);
  }, [mantaGeo]);

  useFrame(({ clock }) => {
    if (!groupRef.current || !meshRef.current) return;
    const t = clock.getElapsedTime();
    const d = depthRef.current;

    // Visible at depth 0.3+
    const vis = Math.min(1, Math.max(0, (d - 0.3) / 0.25));
    groupRef.current.visible = vis > 0.01;
    if (!groupRef.current.visible) return;

    // Slow orbit path in background
    const orbitRadius = 18;
    const orbitSpeed = 0.08;
    groupRef.current.position.set(
      Math.sin(t * orbitSpeed) * orbitRadius,
      -4 + Math.sin(t * 0.12) * 1.5,
      Math.cos(t * orbitSpeed) * orbitRadius - 25
    );

    // Face movement direction
    const facing = t * orbitSpeed + Math.PI / 2;
    groupRef.current.rotation.y = facing;
    // Gentle roll
    groupRef.current.rotation.z = Math.sin(t * 0.15) * 0.05;

    // Wing flap animation — modify vertex positions
    const positions = meshRef.current.geometry.attributes.position;
    const cols = 11;
    const rows = 9;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const baseX = basePositions[i * 3];
        const baseY = basePositions[i * 3 + 1];

        // Wing tips flap more than center
        const lateralT = Math.abs((c / (cols - 1)) - 0.5) * 2; // 0 at center, 1 at tips
        const flapAmount = Math.pow(lateralT, 1.5) * 0.6;
        const flap = Math.sin(t * 1.2 + lateralT * 0.5) * flapAmount;

        positions.setX(i, baseX);
        positions.setY(i, baseY + flap);
      }
    }
    positions.needsUpdate = true;
    meshRef.current.geometry.computeVertexNormals();
  });

  return (
    <group ref={groupRef} scale={1.8}>
      <mesh ref={meshRef} geometry={mantaGeo}>
        <meshStandardMaterial
          color="#2A3A4A"
          roughness={0.7}
          metalness={0.1}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Lighter underside */}
      <mesh geometry={mantaGeo} scale={[1, -0.3, 1]}>
        <meshStandardMaterial
          color="#7899AA"
          roughness={0.6}
          metalness={0.05}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  );
}
