import { Suspense, lazy, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

import UnderwaterAtmosphere from "./UnderwaterAtmosphere";
import WaterSurface from "./WaterSurface";
import BubbleParticles from "./BubbleParticles";
import BiolumParticles from "./BiolumParticles";
import PostProcessing from "./PostProcessing";
import { useDepth } from "@/context/DepthProvider";
import { getDeviceCapabilities } from "@/lib/deviceCapabilities";

// ─── Lazy-loaded 3D scenes (deferred to avoid blocking initial paint) ─────────
const IslandScene  = lazy(() => import("./IslandScene"));
const GodRays      = lazy(() => import("./GodRays"));
const ScubaDiver   = lazy(() => import("./ScubaDiver"));
const FishSchool   = lazy(() => import("./FishSchool"));
const OceanOctopus = lazy(() => import("./OceanOctopus"));
const OceanFloor   = lazy(() => import("./OceanFloor"));

// ─── Camera waypoints [scrollDepth, worldY] ──────────────────────────────────
const CAM_STOPS: [number, number][] = [
  [0.00, +10],
  [0.10, +1],
  [0.30, -20],
  [0.60, -45],
  [0.85, -72],
  [1.00, -75], // Stay shallow — camera looks DOWN at octopus rather than plunging through it
];

function evalCamY(depth: number): number {
  for (let i = 0; i < CAM_STOPS.length - 1; i++) {
    const [d0, y0] = CAM_STOPS[i];
    const [d1, y1] = CAM_STOPS[i + 1];
    if (depth <= d1) {
      const t = (depth - d0) / (d1 - d0);
      return y0 + (y1 - y0) * Math.max(0, Math.min(1, t));
    }
  }
  return CAM_STOPS[CAM_STOPS.length - 1][1];
}

// ─── Camera look-at targets per zone ─────────────────────────────────────────
// Zone 0: looking out at the ocean horizon from the island
// Zone 1-4: looking downward-forward as we dive deeper
const LOOKAT_STOPS: [number, THREE.Vector3][] = [
  [0.00, new THREE.Vector3(0,  2, -30)], // island: look at horizon
  [0.08, new THREE.Vector3(0,  0, -20)], // just at surface
  [0.20, new THREE.Vector3(0, -8, -18)], // Zone 1: looking down-forward
  [0.50, new THREE.Vector3(0, -38, -14)], // Zone 2: looking deeper
  [0.75, new THREE.Vector3(0, -65, -10)], // Zone 3: looking far below
  [0.85, new THREE.Vector3(0, -79, -8)],  // Zone 4 entry: pointing at octopus
  [1.00, new THREE.Vector3(0, -81, -7)],  // Zone 4: locked on octopus
];

function evalLookAt(depth: number): THREE.Vector3 {
  for (let i = 0; i < LOOKAT_STOPS.length - 1; i++) {
    const [d0, v0] = LOOKAT_STOPS[i];
    const [d1, v1] = LOOKAT_STOPS[i + 1];
    if (depth <= d1) {
      const t = Math.max(0, Math.min(1, (depth - d0) / (d1 - d0)));
      return v0.clone().lerp(v1, t);
    }
  }
  return LOOKAT_STOPS[LOOKAT_STOPS.length - 1][1].clone();
}

// ─── Camera rig — drives camera down through the ocean as user scrolls ────────
function CameraRig() {
  const { camera } = useThree();
  const { depthRef } = useDepth();
  const targetY      = useRef(10);
  const targetFov    = useRef(58);
  const lookAtTarget = useRef(new THREE.Vector3(0, 2, -30));
  const currentLookAt = useRef(new THREE.Vector3(0, 2, -30));

  useFrame((_, delta) => {
    const d = Math.max(0, Math.min(1, depthRef.current));
    const newY      = evalCamY(d);
    const newFov    = THREE.MathUtils.lerp(58, 52, d);
    const newLookAt = evalLookAt(d);

    // Smooth lerp — heavier underwater (feels like drag)
    const lerpSpeed = d < 0.10 ? 2.8 : 2.0;
    targetY.current  = THREE.MathUtils.lerp(targetY.current, newY, delta * lerpSpeed);
    camera.position.y = targetY.current;

    // Keep camera centered so octopus stays in frame
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, 0, delta * 2.0);

    // Camera Z position — stay slightly back for island view, move forward when diving
    camera.position.z = THREE.MathUtils.lerp(
      camera.position.z,
      THREE.MathUtils.lerp(8, 5, Math.min(d / 0.3, 1)),
      delta * 1.5
    );

    // Smooth look-at interpolation
    lookAtTarget.current.lerp(newLookAt, delta * 2.0);
    currentLookAt.current.lerp(lookAtTarget.current, delta * 3.0);
    camera.lookAt(currentLookAt.current);

    if (camera instanceof THREE.PerspectiveCamera) {
      targetFov.current = THREE.MathUtils.lerp(targetFov.current, newFov, delta * 1.5);
      camera.fov = targetFov.current;
      camera.updateProjectionMatrix();
    }
  }, -1); // Priority -1 = before scene render

  return null;
}

// ─── Dynamic lighting (zone-aware) ───────────────────────────────────────────
function OceanLights() {
  const sunRef        = useRef<THREE.DirectionalLight>(null!);
  const glowRef       = useRef<THREE.PointLight>(null!);
  const abyssLightRef = useRef<THREE.PointLight>(null!);
  const { depthRef }  = useDepth();

  useFrame(() => {
    const d = Math.max(0, Math.min(1, depthRef.current));
    // Sun fades as camera descends below surface
    if (sunRef.current)        sunRef.current.intensity        = THREE.MathUtils.lerp(2.5, 0, Math.min(d * 3.0, 1));
    if (glowRef.current)       glowRef.current.intensity       = THREE.MathUtils.lerp(0.55, 0.08, d);
    // Abyssal glow brightens in Zone 3-4
    if (abyssLightRef.current) abyssLightRef.current.intensity = THREE.MathUtils.lerp(0, 0.35, Math.max(0, (d - 0.6) / 0.4));
  });

  return (
    <>
      <ambientLight intensity={0.25} color="#314754" />
      <directionalLight
        ref={sunRef}
        position={[3, 20, 5]}
        intensity={2.5}
        color="#ffe8c0"
        castShadow={false}
      />
      <pointLight ref={glowRef} position={[0, 4, 0]} intensity={0.55} color="#8eaab6" distance={40} decay={2} />
      <pointLight ref={abyssLightRef} position={[0, -80, 0]} intensity={0} color="#aaaacc" distance={60} decay={2} />
    </>
  );
}

// ─── Scene root ──────────────────────────────────────────────────────────────
function OceanScene() {
  return (
    <>
      <CameraRig />
      <UnderwaterAtmosphere />
      <OceanLights />
      <WaterSurface />
      <BubbleParticles />
      <BiolumParticles />
      {/* Lazy-loaded scenes — won't block initial paint */}
      <Suspense fallback={null}>
        <IslandScene />
        <GodRays />
        <ScubaDiver />
        <FishSchool />
        <OceanOctopus />
        <OceanFloor />
      </Suspense>
      <PostProcessing />
    </>
  );
}

// ─── Canvas wrapper ──────────────────────────────────────────────────────────
export default function OceanCanvas() {
  const caps   = getDeviceCapabilities();
  const dprCap = caps.qualityTier === "low" ? 1 : caps.qualityTier === "medium" ? 1.25 : 1.5;

  return (
    <Canvas
      camera={{ position: [0, 10, 8], fov: 58, near: 0.1, far: 400, rotation: [-0.3, 0, 0] }}
      gl={{
        antialias: caps.qualityTier !== "low",
        alpha: false,
        powerPreference: caps.qualityTier === "low" ? "default" : "high-performance",
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        // Start sky-blue; UnderwaterAtmosphere will take over immediately
        gl.setClearColor(new THREE.Color("#78c8e8"), 1);
      }}
      dpr={Math.min(window.devicePixelRatio, dprCap)}
      frameloop="always"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        zIndex: 0,
        pointerEvents: "none",
      }}
    >
      <Suspense fallback={null}>
        <OceanScene />
      </Suspense>
    </Canvas>
  );
}
