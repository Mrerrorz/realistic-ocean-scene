import { useRef, useEffect, useMemo } from "react";
import { useThree, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { getDeviceCapabilities } from "@/lib/deviceCapabilities";
import { getOceanInteractionState } from "@/lib/oceanInteraction";

// ─── Underwater Distortion Shader ────────────────────────────────────────────
const UnderwaterDistortionShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uTime: { value: 0 },
    uStrength: { value: 0.0018 },
    uCursor: { value: new THREE.Vector2(0.5, 0.5) },
    uCursorVel: { value: new THREE.Vector2(0, 0) },
    uCursorPulse: { value: 0 },
    uAspect: { value: 1 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uStrength;
    uniform vec2 uCursor;
    uniform vec2 uCursorVel;
    uniform float uCursorPulse;
    uniform float uAspect;
    varying vec2 vUv;

    void main() {
      vec2 uv = vUv;

      // Layered sine distortion — simulates looking through water
      uv.x += sin(uv.y * 12.0 + uTime * 0.8) * uStrength;
      uv.y += cos(uv.x * 10.0 + uTime * 0.6) * uStrength * 0.7;

      // Secondary high-frequency ripple
      uv.x += sin(uv.y * 30.0 + uTime * 1.5) * uStrength * 0.15;
      uv.y += cos(uv.x * 25.0 + uTime * 1.2) * uStrength * 0.12;

      // Cursor-centered fluid lens (lusion-style interaction)
      vec2 delta = uv - uCursor;
      delta.x *= uAspect;
      float dist = length(delta);

      float cursorSpeed = clamp(length(uCursorVel) * 24.0, 0.0, 1.0);
      float cursorInfluence = exp(-dist * 13.5);
      float pulseInfluence = clamp(uCursorPulse, 0.0, 1.0) * exp(-dist * 30.0);

      vec2 radialDir = normalize(delta + vec2(0.0001));
      vec2 swirlDir = vec2(-radialDir.y, radialDir.x);

      float lensAmp = (0.004 + cursorSpeed * 0.006 + uCursorPulse * 0.010) * cursorInfluence;
      float ring = sin(dist * 110.0 - uTime * 9.5) * pulseInfluence;

      uv += radialDir * lensAmp;
      uv += swirlDir * ring * 0.0025;

      // Mild chromatic split near interaction center for glass-like refraction
      vec2 chroma = radialDir * cursorInfluence * (0.0006 + uCursorPulse * 0.0008);
      vec4 colR = texture2D(tDiffuse, uv + chroma);
      vec4 colG = texture2D(tDiffuse, uv);
      vec4 colB = texture2D(tDiffuse, uv - chroma);

      gl_FragColor = vec4(colR.r, colG.g, colB.b, 1.0);
    }
  `,
};

export default function PostProcessing() {
  const { gl, scene, camera, size } = useThree();
  const caps = getDeviceCapabilities();
  const composerRef = useRef<EffectComposer | null>(null);
  const distortionRef = useRef<ShaderPass | null>(null);
  const cursorTarget = useRef(new THREE.Vector2(0.5, 0.5));
  const cursorVelTarget = useRef(new THREE.Vector2(0, 0));
  const distortionStrength = caps.qualityTier === "low" ? 0.00045 : caps.qualityTier === "medium" ? 0.00065 : 0.00085;
  const bloomStrength = caps.qualityTier === "low" ? 0.12 : caps.qualityTier === "medium" ? 0.18 : 0.24;
  const pixelRatioCap = caps.qualityTier === "low" ? 1 : caps.qualityTier === "medium" ? 1.25 : 1.5;

  const composer = useMemo(() => {
    const c = new EffectComposer(gl);

    const renderPass = new RenderPass(scene, camera);
    c.addPass(renderPass);

    const bloom = new UnrealBloomPass(
      new THREE.Vector2(size.width, size.height),
      bloomStrength,   // strength — subtle glow
      0.8,    // radius
      0.35    // threshold
    );
    c.addPass(bloom);

    const distortion = new ShaderPass(UnderwaterDistortionShader);
    distortion.uniforms.uStrength.value = distortionStrength;
    distortion.uniforms.uAspect.value = size.width / Math.max(size.height, 1);
    c.addPass(distortion);
    distortionRef.current = distortion;

    const output = new OutputPass();
    c.addPass(output);

    composerRef.current = c;
    return c;
  }, [gl, scene, camera, size.width, size.height, bloomStrength, distortionStrength]);

  // Handle resize
  useEffect(() => {
    composer.setSize(size.width, size.height);
    composer.setPixelRatio(Math.min(window.devicePixelRatio, pixelRatioCap));
    if (distortionRef.current) {
      distortionRef.current.uniforms.uAspect.value = size.width / Math.max(size.height, 1);
    }
  }, [composer, size.width, size.height, pixelRatioCap]);

  // Cleanup
  useEffect(() => {
    return () => {
      composer.dispose();
    };
  }, [composer]);

  // Render via composer at priority 1 — disables R3F's default render
  useFrame((_, delta) => {
    if (distortionRef.current) {
      const interaction = getOceanInteractionState();
      distortionRef.current.uniforms.uTime.value += delta;
      cursorTarget.current.set(interaction.x, interaction.y);
      cursorVelTarget.current.set(interaction.vx, interaction.vy);
      distortionRef.current.uniforms.uCursor.value.lerp(cursorTarget.current, 0.14);
      distortionRef.current.uniforms.uCursorVel.value.lerp(cursorVelTarget.current, 0.18);
      distortionRef.current.uniforms.uCursorPulse.value = THREE.MathUtils.lerp(
        distortionRef.current.uniforms.uCursorPulse.value,
        interaction.pulse,
        0.25
      );
    }
    composer.render(delta);
  }, 1);

  return null;
}
