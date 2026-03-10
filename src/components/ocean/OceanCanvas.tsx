import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

import UnderwaterAtmosphere from "./UnderwaterAtmosphere";
import WaterSurface from "./WaterSurface";
import BubbleParticles from "./BubbleParticles";
import BiolumParticles from "./BiolumParticles";
import OctopusHero from "./OctopusHero";
import PostProcessing from "./PostProcessing";
import GodRays from "./GodRays";
import Jellyfish from "./creatures/Jellyfish";
import FishSchool from "./creatures/FishSchool";
import MantaRay from "./creatures/MantaRay";
import SeaTurtle from "./creatures/SeaTurtle";
import Seahorse from "./creatures/Seahorse";
import { useDepth } from "@/context/DepthProvider";

// ─── Dynamic lighting (realistic warm surface light) ─────────────────────────
function OceanLights() {
  const sunRef  = useRef<THREE.DirectionalLight>(null!);
  const glowRef = useRef<THREE.PointLight>(null!);
  const { depthRef } = useDepth();

  useFrame(() => {
    const d = Math.max(0, Math.min(1, depthRef.current));
    if (sunRef.current)  sunRef.current.intensity  = THREE.MathUtils.lerp(1.8, 0,   Math.min(d * 2.5, 1));
    if (glowRef.current) glowRef.current.intensity = THREE.MathUtils.lerp(2.0, 0.3, d);
  });

  return (
    <>
      <ambientLight intensity={0.3} color="#2a4a5c" />
      <directionalLight ref={sunRef} position={[2, 14, 3]} intensity={1.8} color="#E8DCC0" />
      <pointLight ref={glowRef} position={[0, 8, 0]} intensity={2.0} color="#6ab8cc" distance={35} decay={2} />
      <pointLight position={[0, -8, 0]} intensity={0.15} color="#4a2080" distance={20} decay={2} />
    </>
  );
}

// ─── Scene root ──────────────────────────────────────────────────────────────
function OceanScene() {
  return (
    <>
      <UnderwaterAtmosphere />
      <OceanLights />
      <GodRays />
      <WaterSurface />
      <BubbleParticles />
      <BiolumParticles />
      <OctopusHero />
      <Jellyfish />
      <FishSchool />
      <MantaRay />
      <SeaTurtle />
      <Seahorse />
      <PostProcessing />
    </>
  );
}

// ─── Canvas wrapper ──────────────────────────────────────────────────────────
export default function OceanCanvas() {
  return (
    <Canvas
      camera={{ position: [0, 0, 8], fov: 58, near: 0.1, far: 200 }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.3;
        gl.setClearColor(new THREE.Color("#0e4d6c"), 1);
      }}
      dpr={Math.min(window.devicePixelRatio, 1.5)}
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

