import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

import UnderwaterAtmosphere from "./UnderwaterAtmosphere";
import WaterSurface from "./WaterSurface";
import BubbleParticles from "./BubbleParticles";
import BiolumParticles from "./BiolumParticles";
import PostProcessing from "./PostProcessing";
import { useDepth } from "@/context/DepthProvider";
import { getDeviceCapabilities } from "@/lib/deviceCapabilities";

// ─── Dynamic lighting (realistic warm surface light) ─────────────────────────
function OceanLights() {
  const sunRef  = useRef<THREE.DirectionalLight>(null!);
  const glowRef = useRef<THREE.PointLight>(null!);
  const { depthRef } = useDepth();

  useFrame(() => {
    const d = Math.max(0, Math.min(1, depthRef.current));
    if (sunRef.current) sunRef.current.intensity = THREE.MathUtils.lerp(1.25, 0, Math.min(d * 2.2, 1));
    if (glowRef.current) glowRef.current.intensity = THREE.MathUtils.lerp(0.55, 0.12, d);
  });

  return (
    <>
      <ambientLight intensity={0.2} color="#314754" />
      <directionalLight ref={sunRef} position={[2, 14, 3]} intensity={1.25} color="#d8d1bf" />
      <pointLight ref={glowRef} position={[0, 8, 0]} intensity={0.55} color="#8eaab6" distance={30} decay={2} />
      <pointLight position={[0, -8, 0]} intensity={0.08} color="#1f3a45" distance={20} decay={2} />
    </>
  );
}

// ─── Scene root ──────────────────────────────────────────────────────────────
function OceanScene() {
  return (
    <>
      <UnderwaterAtmosphere />
      <OceanLights />
      <WaterSurface />
      <BubbleParticles />
      <BiolumParticles />
      <PostProcessing />
    </>
  );
}

// ─── Canvas wrapper ──────────────────────────────────────────────────────────
export default function OceanCanvas() {
  const caps = getDeviceCapabilities();
  const dprCap = caps.qualityTier === "low" ? 1 : caps.qualityTier === "medium" ? 1.25 : 1.5;

  return (
    <Canvas
      camera={{ position: [0, 0, 8], fov: 58, near: 0.1, far: 200 }}
      gl={{
        antialias: caps.qualityTier !== "low",
        alpha: false,
        powerPreference: caps.qualityTier === "low" ? "default" : "high-performance",
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.0;
        gl.setClearColor(new THREE.Color("#1a4a5e"), 1);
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

