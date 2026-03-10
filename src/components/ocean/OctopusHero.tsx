import { useRef, useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useDepth } from "@/context/DepthProvider";

const TENTACLE_COUNT = 8;
const CURVE_POINTS = 12;
const TUBE_SEGMENTS = 40;
const TUBE_RADIAL = 8;
const SUCKERS_PER_TENTACLE = 5;

// ─── Mantle profile (LatheGeometry) ─────────────────────────────────────────
function buildMantleProfile(): THREE.Vector2[] {
  // Profile curve: starts narrow at bottom (neck), widens at body, tapers at top
  return [
    new THREE.Vector2(0, -0.1),      // bottom center
    new THREE.Vector2(0.28, 0),      // neck
    new THREE.Vector2(0.42, 0.15),   // widening
    new THREE.Vector2(0.52, 0.35),   // main body widest
    new THREE.Vector2(0.50, 0.55),   // body
    new THREE.Vector2(0.44, 0.75),   // upper body
    new THREE.Vector2(0.35, 0.95),   // tapering
    new THREE.Vector2(0.22, 1.12),   // near top
    new THREE.Vector2(0.10, 1.25),   // top taper
    new THREE.Vector2(0, 1.32),      // tip
  ];
}

// ─── Build tentacle curve control points ────────────────────────────────────
function buildTentacleCurve(
  angle: number,
  time: number,
  idx: number
): THREE.CatmullRomCurve3 {
  const pts: THREE.Vector3[] = [];
  for (let s = 0; s < CURVE_POINTS; s++) {
    const p = s / (CURVE_POINTS - 1);
    const spread = 0.35 + p * 1.8;

    // Progressive wave — stronger at tips
    const wave1 = Math.sin(p * 4.5 - time * 1.6 + idx * 0.785) * p * 0.65;
    const wave2 = Math.cos(p * 3.0 - time * 1.2 + idx * 0.523) * p * 0.35;

    // Curl at the tip
    const curl = p > 0.7 ? (p - 0.7) * 3.0 * Math.sin(time * 0.8 + idx * 1.2) * 0.5 : 0;

    const perp = angle + Math.PI / 2;
    const x = Math.cos(angle) * spread + Math.cos(perp) * (wave1 + curl);
    const y = -(p * p) * 2.2 + wave2 * 0.5 - 0.15;
    const z = Math.sin(angle) * spread + Math.sin(perp) * (wave1 + curl);

    pts.push(new THREE.Vector3(x, y, z));
  }
  return new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.5);
}

// ─── Single tentacle mesh (TubeGeometry rebuilt each frame) ─────────────────
function Tentacle({ index }: { index: number }) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const angle = (Math.PI * 2 / TENTACLE_COUNT) * index;

  // Taper radius function — thick at base, thin at tip
  const radiusPoints = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i <= TUBE_SEGMENTS; i++) {
      const t = i / TUBE_SEGMENTS;
      arr.push(0.065 * (1 - t * 0.75)); // 0.065 → 0.016
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const curve = buildTentacleCurve(angle, clock.getElapsedTime(), index);
    const geo = new THREE.TubeGeometry(curve, TUBE_SEGMENTS, 0.065, TUBE_RADIAL, false);

    // Apply taper by modifying positions
    const pos = geo.attributes.position;
    const normals = geo.attributes.normal;
    for (let i = 0; i < pos.count; i++) {
      const segIndex = Math.floor(i / (TUBE_RADIAL + 1));
      const taper = segIndex < radiusPoints.length ? radiusPoints[segIndex] / 0.065 : 0.25;
      // Scale position outward from curve center
      const nx = normals.getX(i);
      const ny = normals.getY(i);
      const nz = normals.getZ(i);
      const currentRadius = Math.sqrt(nx * nx + ny * ny + nz * nz);
      if (currentRadius > 0.001) {
        pos.setX(i, pos.getX(i) + nx * (taper - 1) * 0.065);
        pos.setY(i, pos.getY(i) + ny * (taper - 1) * 0.065);
        pos.setZ(i, pos.getZ(i) + nz * (taper - 1) * 0.065);
      }
    }

    pos.needsUpdate = true;
    geo.computeVertexNormals();

    // Dispose old geometry and swap in new one
    if (meshRef.current.geometry) meshRef.current.geometry.dispose();
    meshRef.current.geometry = geo;
  });

  return (
    <mesh ref={meshRef}>
      <tubeGeometry args={[
        new THREE.CatmullRomCurve3([new THREE.Vector3(0,0,0), new THREE.Vector3(0,-1,0)]),
        TUBE_SEGMENTS, 0.065, TUBE_RADIAL, false
      ]} />
      <meshPhysicalMaterial
        color="#8B4A3A"
        roughness={0.55}
        metalness={0.05}
        clearcoat={0.2}
        clearcoatRoughness={0.5}
      />
    </mesh>
  );
}

// ─── Sucker rings along tentacles ───────────────────────────────────────────
function Suckers() {
  const count = TENTACLE_COUNT * SUCKERS_PER_TENTACLE;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const meshRef = useRef<THREE.InstancedMesh>(null!);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();

    for (let i = 0; i < count; i++) {
      const armIdx = i % TENTACLE_COUNT;
      const suckerIdx = Math.floor(i / TENTACLE_COUNT);
      const angle = (Math.PI * 2 / TENTACLE_COUNT) * armIdx;

      // Place suckers at evenly-spaced positions along tentacle
      const p = (suckerIdx + 1.5) / (SUCKERS_PER_TENTACLE + 1);
      const spread = 0.35 + p * 1.8;
      const wave = Math.sin(p * 4.5 - t * 1.6 + armIdx * 0.785) * p * 0.65;
      const wave2 = Math.cos(p * 3.0 - t * 1.2 + armIdx * 0.523) * p * 0.35;
      const perp = angle + Math.PI / 2;

      dummy.position.set(
        Math.cos(angle) * spread + Math.cos(perp) * wave,
        -(p * p) * 2.2 + wave2 * 0.5 - 0.15,
        Math.sin(angle) * spread + Math.sin(perp) * wave
      );

      // Look outward from center for sucker orientation
      dummy.lookAt(0, dummy.position.y, 0);
      const scale = 0.03 * (1 - p * 0.5);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <torusGeometry args={[1, 0.35, 6, 8]} />
      <meshStandardMaterial
        color="#D9A090"
        roughness={0.7}
        metalness={0.0}
      />
    </instancedMesh>
  );
}

// ─── Skin spots overlay (mottled pattern) ───────────────────────────────────
const spotVertexShader = /* glsl */ `
  varying vec3 vPos;
  varying vec3 vNormal;
  void main() {
    vPos = position;
    vNormal = normalMatrix * normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const spotFragmentShader = /* glsl */ `
  varying vec3 vPos;
  varying vec3 vNormal;

  // Simple 3D noise hash
  float hash(vec3 p) {
    p = fract(p * vec3(443.897, 441.423, 437.195));
    p += dot(p, p.yzx + 19.19);
    return fract((p.x + p.y) * p.z);
  }

  void main() {
    // Create mottled spots
    float spots = hash(floor(vPos * 6.0));
    spots = smoothstep(0.55, 0.7, spots);

    vec3 baseColor = vec3(0.55, 0.29, 0.16);  // reddish-brown
    vec3 spotColor = vec3(0.35, 0.15, 0.08);   // darker brown spots
    vec3 color = mix(baseColor, spotColor, spots * 0.6);

    // Simple rim lighting for subsurface-scatter-like effect
    float rim = 1.0 - max(dot(normalize(vNormal), vec3(0.0, 0.0, 1.0)), 0.0);
    rim = pow(rim, 3.0) * 0.2;
    color += vec3(0.6, 0.2, 0.1) * rim;

    gl_FragColor = vec4(color, 0.88);
  }
`;

// ─── Main Octopus Hero component ────────────────────────────────────────────
export default function OctopusHero() {
  const groupRef = useRef<THREE.Group>(null!);
  const bodyRef = useRef<THREE.Mesh>(null!);
  const { depthRef } = useDepth();
  const mouse = useRef({ x: 0, y: 0 });

  const mantleProfile = useMemo(buildMantleProfile, []);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    const d = depthRef.current;

    // Fade out as user scrolls past hero
    const visibility = Math.max(0, 1 - d * 5);
    groupRef.current.visible = visibility > 0.01;
    if (!groupRef.current.visible) return;

    groupRef.current.scale.setScalar(visibility);

    // Gentle bob — slower, organic
    groupRef.current.position.y = Math.sin(t * 0.45) * 0.28 - 0.3;

    // Head slowly tracks mouse — softer
    groupRef.current.rotation.y += (mouse.current.x * 0.3 - groupRef.current.rotation.y) * 0.02;
    groupRef.current.rotation.x += (-mouse.current.y * 0.15 - groupRef.current.rotation.x) * 0.02;

    // Mantle breathing — slow, organic pulse
    if (bodyRef.current) {
      const pulse = 1 + Math.sin(t * 0.8) * 0.06;
      bodyRef.current.scale.set(pulse, pulse * 1.02, pulse);
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.3, 1.5]}>
      {/* Tentacles — TubeGeometry */}
      {Array.from({ length: TENTACLE_COUNT }, (_, i) => (
        <Tentacle key={i} index={i} />
      ))}
      <Suckers />

      {/* Mantle (body) — LatheGeometry with realistic material */}
      <mesh ref={bodyRef}>
        <latheGeometry args={[mantleProfile, 32]} />
        <meshPhysicalMaterial
          color="#8B3A2A"
          roughness={0.6}
          metalness={0.05}
          clearcoat={0.3}
          clearcoatRoughness={0.4}
          transparent
          opacity={0.92}
        />
      </mesh>

      {/* Skin spots overlay */}
      <mesh scale={[1.01, 1.01, 1.01]}>
        <latheGeometry args={[mantleProfile, 32]} />
        <shaderMaterial
          vertexShader={spotVertexShader}
          fragmentShader={spotFragmentShader}
          transparent
          depthWrite={false}
        />
      </mesh>

      {/* Eyes — realistic amber */}
      {([-0.26, 0.26] as const).map((x, i) => (
        <group key={i} position={[x, 0.4, 0.38]} scale={[1, 1, 0.85]}>
          {/* Sclera (white) */}
          <mesh>
            <sphereGeometry args={[0.12, 16, 16]} />
            <meshStandardMaterial color="#E8E0D4" roughness={0.3} metalness={0.0} />
          </mesh>
          {/* Iris */}
          <mesh position={[0, 0, 0.06]}>
            <sphereGeometry args={[0.085, 16, 16]} />
            <meshStandardMaterial
              color="#C8A030"
              emissive="#8B6914"
              emissiveIntensity={0.4}
              roughness={0.2}
              metalness={0.1}
            />
          </mesh>
          {/* Pupil — horizontal slit (typical of octopus) */}
          <mesh position={[0, 0, 0.1]} scale={[1.3, 0.5, 1]}>
            <sphereGeometry args={[0.045, 12, 12]} />
            <meshStandardMaterial color="#0A0A0A" roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Subtle warm self-illumination halo */}
      <mesh>
        <sphereGeometry args={[1.0, 16, 16]} />
        <meshBasicMaterial
          color="#5A2810"
          transparent
          opacity={0.04}
          depthWrite={false}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
