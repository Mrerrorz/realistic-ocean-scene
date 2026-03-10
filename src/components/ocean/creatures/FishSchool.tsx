import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useDepth } from "@/context/DepthProvider";

const FISH_COUNT = 20;
const FISH_SCALE = 0.18;

// ─── Build fish geometry (elongated diamond + tail fin) ─────────────────────
function buildFishGeometry(): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();

  // 6-vertex fish body (diamond) + 3-vertex tail
  const vertices = new Float32Array([
    // Body — nose, top, right, bottom, left, tail-base
     1.0,  0.0,  0.0,    // 0: nose
     0.2,  0.25, 0.0,    // 1: top
     0.2,  0.0,  0.15,   // 2: right side
     0.2, -0.2,  0.0,    // 3: bottom
     0.2,  0.0, -0.15,   // 4: left side
    -0.5,  0.0,  0.0,    // 5: tail base
    // Tail fin
    -0.9,  0.2,  0.0,    // 6: tail top
    -0.9, -0.15, 0.0,    // 7: tail bottom
  ]);

  const indices = [
    // Body triangles (nose to body)
    0, 1, 2,
    0, 2, 3,
    0, 3, 4,
    0, 4, 1,
    // Body to tail base
    5, 2, 1,
    5, 3, 2,
    5, 4, 3,
    5, 1, 4,
    // Tail fin
    5, 6, 7,
  ];

  geo.setAttribute("position", new THREE.BufferAttribute(vertices, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export default function FishSchool() {
  const meshRef = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const { depthRef } = useDepth();

  // Each fish has position, velocity, and random offset
  const fishData = useMemo(() => {
    return Array.from({ length: FISH_COUNT }, (_, i) => ({
      pos: new THREE.Vector3(
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 4 + 2,
        (Math.random() - 0.5) * 8 - 4
      ),
      vel: new THREE.Vector3(
        (Math.random() - 0.5) * 0.02,
        (Math.random() - 0.5) * 0.005,
        (Math.random() - 0.5) * 0.02
      ),
      phase: Math.random() * Math.PI * 2,
      wiggleSpeed: 5 + Math.random() * 3,
      scale: FISH_SCALE * (0.8 + Math.random() * 0.4),
    }));
  }, []);

  const fishGeo = useMemo(buildFishGeometry, []);

  // Leader path
  const leaderTarget = useRef(new THREE.Vector3(3, 1, -4));

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    const d = depthRef.current;

    // Fish visible throughout but fade at deep depths
    const vis = Math.max(0, 1 - d * 1.8);
    meshRef.current.visible = vis > 0.01;
    if (!meshRef.current.visible) return;

    // Leader follows a Lissajous-like path
    leaderTarget.current.set(
      Math.sin(t * 0.2) * 6,
      Math.sin(t * 0.15) * 2 + 1.5,
      Math.cos(t * 0.18) * 5 - 4
    );

    const center = new THREE.Vector3();
    const avgVel = new THREE.Vector3();

    // First pass — compute center of mass
    fishData.forEach(f => center.add(f.pos));
    center.divideScalar(FISH_COUNT);

    fishData.forEach(f => avgVel.add(f.vel));
    avgVel.divideScalar(FISH_COUNT);

    // Second pass — simplified boids
    fishData.forEach((fish, i) => {
      const separation = new THREE.Vector3();
      let sepCount = 0;

      fishData.forEach((other, j) => {
        if (i === j) return;
        const dist = fish.pos.distanceTo(other.pos);
        if (dist < 1.2) {
          separation.add(
            new THREE.Vector3().subVectors(fish.pos, other.pos).divideScalar(dist)
          );
          sepCount++;
        }
      });

      if (sepCount > 0) separation.divideScalar(sepCount);

      // Cohesion — toward center
      const cohesion = new THREE.Vector3().subVectors(center, fish.pos).multiplyScalar(0.002);

      // Alignment — match average velocity
      const alignment = avgVel.clone().sub(fish.vel).multiplyScalar(0.05);

      // Leader attraction (stronger for nearby fish)
      const leaderPull = new THREE.Vector3()
        .subVectors(leaderTarget.current, fish.pos)
        .multiplyScalar(0.003);

      // Apply forces
      fish.vel.add(separation.multiplyScalar(0.008));
      fish.vel.add(cohesion);
      fish.vel.add(alignment);
      fish.vel.add(leaderPull);

      // Clamp speed
      const speed = fish.vel.length();
      if (speed > 0.06) fish.vel.multiplyScalar(0.06 / speed);
      if (speed < 0.01) fish.vel.multiplyScalar(0.01 / speed);

      fish.pos.add(fish.vel);

      // Tail wiggle rotation
      const wiggle = Math.sin(t * fish.wiggleSpeed + fish.phase) * 0.15;

      // Face velocity direction
      dummy.position.copy(fish.pos);
      const lookTarget = fish.pos.clone().add(fish.vel.clone().normalize());
      dummy.lookAt(lookTarget);
      dummy.rotateY(wiggle); // tail wiggle

      dummy.scale.setScalar(fish.scale * vis);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[fishGeo, undefined, FISH_COUNT]}>
      <meshStandardMaterial
        color="#C0C8D0"
        metalness={0.35}
        roughness={0.3}
        side={THREE.DoubleSide}
      />
    </instancedMesh>
  );
}
