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
import { useDepth } from "@/context/DepthProvider";

const caps = getDeviceCapabilities();

// ─── Underwater Distortion + Color Grade Shader ───────────────────────────────
const UnderwaterDistortionShader = {
  uniforms: {
    tDiffuse:     { value: null as THREE.Texture | null },
    uTime:        { value: 0 },
    uStrength:    { value: 0.0018 },
    uDepth:       { value: 0 },    // 0→1 for color grading
    uCursor:      { value: new THREE.Vector2(0.5, 0.5) },
    uCursorVel:   { value: new THREE.Vector2(0, 0) },
    uCursorPulse: { value: 0 },
    uAspect:      { value: 1 },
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
    uniform float uDepth;
    uniform vec2  uCursor;
    uniform vec2  uCursorVel;
    uniform float uCursorPulse;
    uniform float uAspect;
    varying vec2  vUv;

    // ── 5-stop color grade (zone 0 = neutral, zone 4 = deep purple-mono) ─────
    vec3 applyColorGrade(vec3 c, float depth) {
      // Zone 0 (0→0.10): neutral sky — no grade
      vec3 z0 = c;

      // Zone 1 (0.10→0.30): teal lift, slight cyan push
      vec3 z1 = c * vec3(0.88, 1.04, 1.12) + vec3(0.0, 0.005, 0.012);

      // Zone 2 (0.30→0.60): crushed shadows, deepen blues
      vec3 z2 = pow(max(c * vec3(0.78, 0.88, 1.16), vec3(0.0)), vec3(1.18));

      // Zone 3 (0.60→0.85): desaturate, strong blue shift
      float lum3 = dot(c, vec3(0.299, 0.587, 0.114));
      vec3  z3   = mix(vec3(lum3 * 0.8), c * vec3(0.55, 0.75, 1.35), 0.45);

      // Zone 4 (0.85→1.00): near-monochrome with deep purple-biolum tint
      float lum4 = dot(c, vec3(0.299, 0.587, 0.114));
      vec3  z4   = mix(vec3(lum4 * 0.35), vec3(0.08, 0.03, 0.22) + c * 0.28, 0.5);

      // 5-zone piecewise blend
      float d  = clamp(depth * 5.0, 0.0, 4.0); // remap 0-1 → 0-4 zones
      vec3  lo = d < 1.0 ? mix(z0, z1, d)
               : d < 2.0 ? mix(z1, z2, d - 1.0)
               : d < 3.0 ? mix(z2, z3, d - 2.0)
               :            mix(z3, z4, d - 3.0);
      return lo;
    }

    void main() {
      vec2 uv = vUv;

      // ── Depth-scaled distortion (zero in sky, max at mid-depth) ──────────
      float distMult = smoothstep(0.06, 0.18, uDepth) * smoothstep(0.95, 0.80, uDepth);
      float str = uStrength * distMult;

      // Layered sine distortion
      uv.x += sin(uv.y * 12.0 + uTime * 0.8) * str;
      uv.y += cos(uv.x * 10.0 + uTime * 0.6) * str * 0.7;
      uv.x += sin(uv.y * 30.0 + uTime * 1.5) * str * 0.15;
      uv.y += cos(uv.x * 25.0 + uTime * 1.2) * str * 0.12;

      // ── Cursor fluid lens ─────────────────────────────────────────────────
      vec2  delta   = uv - uCursor;
      delta.x      *= uAspect;
      float dist    = length(delta);

      float cursorSpeed    = clamp(length(uCursorVel) * 24.0, 0.0, 1.0);
      float cursorInfluence = exp(-dist * 13.5);
      float pulseInfluence = clamp(uCursorPulse, 0.0, 1.0) * exp(-dist * 30.0);

      vec2 radialDir = normalize(delta + vec2(0.0001));
      vec2 swirlDir  = vec2(-radialDir.y, radialDir.x);

      float lensAmp = (0.004 + cursorSpeed * 0.006 + uCursorPulse * 0.010) * cursorInfluence;
      float ring    = sin(dist * 110.0 - uTime * 9.5) * pulseInfluence;

      uv += radialDir * lensAmp;
      uv += swirlDir * ring * 0.0025;

      // Chromatic aberration
      vec2  chroma = radialDir * cursorInfluence * (0.0006 + uCursorPulse * 0.0008);
      vec4  colR   = texture2D(tDiffuse, uv + chroma);
      vec4  colG   = texture2D(tDiffuse, uv);
      vec4  colB   = texture2D(tDiffuse, uv - chroma);
      vec3  col    = vec3(colR.r, colG.g, colB.b);

      // ── Color grading ─────────────────────────────────────────────────────
      col = applyColorGrade(col, uDepth);

      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

// ─── Vignette shader ──────────────────────────────────────────────────────────
const VignetteShader = {
  uniforms: {
    tDiffuse:  { value: null as THREE.Texture | null },
    uVignette: { value: 0 },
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
    uniform float uVignette;
    varying vec2 vUv;
    void main() {
      vec4 col  = texture2D(tDiffuse, vUv);
      vec2 cent = vUv - 0.5;
      float d   = length(cent) * 1.42;
      float vig = 1.0 - smoothstep(0.32, 1.0, d) * uVignette;
      gl_FragColor = vec4(col.rgb * vig, col.a);
    }
  `,
};

export default function PostProcessing() {
  const { gl, scene, camera, size } = useThree();
  const { depthRef } = useDepth();

  const composerRef   = useRef<EffectComposer | null>(null);
  const bloomRef      = useRef<UnrealBloomPass | null>(null);
  const distortionRef = useRef<ShaderPass | null>(null);
  const vignetteRef   = useRef<ShaderPass | null>(null);

  const cursorTarget    = useRef(new THREE.Vector2(0.5, 0.5));
  const cursorVelTarget = useRef(new THREE.Vector2(0, 0));

  const distortionStrength = caps.qualityTier === "low" ? 0.00045 : caps.qualityTier === "medium" ? 0.00065 : 0.00085;
  const baseBloomStrength  = caps.qualityTier === "low" ? 0.10    : caps.qualityTier === "medium" ? 0.16    : 0.22;
  const pixelRatioCap      = caps.qualityTier === "low" ? 1       : caps.qualityTier === "medium" ? 1.25    : 1.5;

  const composer = useMemo(() => {
    const c = new EffectComposer(gl);

    c.addPass(new RenderPass(scene, camera));

    const bloom = new UnrealBloomPass(
      new THREE.Vector2(size.width, size.height),
      baseBloomStrength,
      0.8,   // radius
      0.32   // threshold
    );
    c.addPass(bloom);
    bloomRef.current = bloom;

    const distortion = new ShaderPass(UnderwaterDistortionShader);
    distortion.uniforms.uStrength.value = distortionStrength;
    distortion.uniforms.uAspect.value   = size.width / Math.max(size.height, 1);
    c.addPass(distortion);
    distortionRef.current = distortion;

    const vignette = new ShaderPass(VignetteShader);
    c.addPass(vignette);
    vignetteRef.current = vignette;

    c.addPass(new OutputPass());
    composerRef.current = c;
    return c;
  }, [gl, scene, camera, size.width, size.height, baseBloomStrength, distortionStrength]);

  useEffect(() => {
    composer.setSize(size.width, size.height);
    composer.setPixelRatio(Math.min(window.devicePixelRatio, pixelRatioCap));
    if (distortionRef.current) {
      distortionRef.current.uniforms.uAspect.value = size.width / Math.max(size.height, 1);
    }
  }, [composer, size.width, size.height, pixelRatioCap]);

  useEffect(() => () => composer.dispose(), [composer]);

  useFrame((_, delta) => {
    const d           = depthRef.current;
    const interaction = getOceanInteractionState();

    if (distortionRef.current) {
      distortionRef.current.uniforms.uTime.value  += delta;
      distortionRef.current.uniforms.uDepth.value  = THREE.MathUtils.lerp(
        distortionRef.current.uniforms.uDepth.value, d, 0.04
      );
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

    // ── Adaptive bloom per zone ─────────────────────────────────────────────
    // Zone 0 = minimal, Zone 1-2 = moderate, Zone 3-4 = aggressive (biolum pop)
    if (bloomRef.current) {
      const targetBloom =
        d < 0.10 ? baseBloomStrength * 0.45 :
        d < 0.30 ? THREE.MathUtils.lerp(baseBloomStrength * 0.45, baseBloomStrength, (d - 0.10) / 0.20) :
        d < 0.60 ? baseBloomStrength :
        d < 0.85 ? THREE.MathUtils.lerp(baseBloomStrength, baseBloomStrength * 1.9, (d - 0.60) / 0.25) :
                   baseBloomStrength * 2.1;
      bloomRef.current.strength = THREE.MathUtils.lerp(bloomRef.current.strength, targetBloom, 0.04);
    }

    // ── Vignette ramps with depth ───────────────────────────────────────────
    if (vignetteRef.current) {
      const targetVig = Math.max(0, (d - 0.06) / 0.94) * 0.72;
      vignetteRef.current.uniforms.uVignette.value = THREE.MathUtils.lerp(
        vignetteRef.current.uniforms.uVignette.value,
        targetVig,
        0.035
      );
    }

    composer.render(delta);
  }, 1);

  return null;
}
