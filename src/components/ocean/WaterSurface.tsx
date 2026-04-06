import { useRef, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useDepth } from "@/context/DepthProvider";
import { getOceanInteractionState, stepOceanInteraction } from "@/lib/oceanInteraction";

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform vec2 uCursor;
  uniform vec2 uCursorVel;
  uniform float uCursorPulse;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying float vHeight;

  // ── Gerstner wave helper ─────────────────────────────────────────────────
  vec3 gerstner(vec3 pos, float Q, float A, float wl, vec2 D, float phase) {
    float w  = 6.28318 / wl;
    float s  = sqrt(9.81 / w);
    float t  = w * dot(D, pos.xz) - s * phase * uTime;
    float c  = cos(t);
    float sn = sin(t);
    return vec3(Q * A * D.x * c, A * sn, Q * A * D.y * c);
  }

  void main() {
    vUv = uv;
    vec3 pos = position;

    // 4 Gerstner wave components
    vec3 w1 = gerstner(pos, 0.3,  0.35, 12.0, normalize(vec2( 1.0,  0.6)),  1.0);
    vec3 w2 = gerstner(pos, 0.25, 0.22,  8.0, normalize(vec2(-0.7,  1.0)),  1.3);
    vec3 w3 = gerstner(pos, 0.2,  0.15,  5.5, normalize(vec2( 0.4, -0.9)),  0.8);
    vec3 w4 = gerstner(pos, 0.15, 0.10,  3.2, normalize(vec2(-1.0,  0.3)),  1.6);

    float cursorDist    = distance(vUv, uCursor);
    float cursorInfluence = exp(-cursorDist * 18.0);
    float velMag        = clamp(length(uCursorVel) * 18.0, 0.0, 1.0);
    float interaction   = max(velMag, clamp(uCursorPulse, 0.0, 1.0));
    vec2  cursorDir     = normalize(uCursorVel + vec2(0.0001));
    float localPhase    = dot(vUv - uCursor, cursorDir) * 26.0 - uTime * 6.5;
    float localWave     = sin(localPhase) * cursorInfluence * interaction * 0.12;

    pos += w1 + w2 + w3 + w4;
    pos.y += localWave;
    vHeight = pos.y - position.y;

    // Compute normal via finite differences
    float e = 0.08;
    vec3 pX = position + vec3(e, 0.0, 0.0)
            + gerstner(position + vec3(e,0,0), 0.3,  0.35, 12.0, normalize(vec2( 1.0, 0.6)),  1.0)
            + gerstner(position + vec3(e,0,0), 0.25, 0.22,  8.0, normalize(vec2(-0.7, 1.0)),  1.3)
            + gerstner(position + vec3(e,0,0), 0.2,  0.15,  5.5, normalize(vec2( 0.4,-0.9)),  0.8)
            + gerstner(position + vec3(e,0,0), 0.15, 0.10,  3.2, normalize(vec2(-1.0, 0.3)),  1.6);
    vec3 pZ = position + vec3(0.0, 0.0, e)
            + gerstner(position + vec3(0,0,e), 0.3,  0.35, 12.0, normalize(vec2( 1.0, 0.6)),  1.0)
            + gerstner(position + vec3(0,0,e), 0.25, 0.22,  8.0, normalize(vec2(-0.7, 1.0)),  1.3)
            + gerstner(position + vec3(0,0,e), 0.2,  0.15,  5.5, normalize(vec2( 0.4,-0.9)),  0.8)
            + gerstner(position + vec3(0,0,e), 0.15, 0.10,  3.2, normalize(vec2(-1.0, 0.3)),  1.6);
    vec3 T = pX - pos;
    vec3 B = pZ - pos;
    vNormal = normalize(cross(B, T));

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uDepth;
  uniform float uCameraY;
  uniform vec2  uCursor;
  uniform float uCursorPulse;
  varying vec2  vUv;
  varying vec3  vNormal;
  varying float vHeight;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 345.45));
    p += dot(p, p + 34.345);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 m = mat2(0.8, -0.6, 0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = m * p * 2.0 + vec2(13.2, 7.4);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    bool aboveSurface = uCameraY > 0.5;

    // ── Caustic field ─────────────────────────────────────────────────────
    vec2 flow    = vec2(uTime * 0.08, -uTime * 0.06);
    float n1     = fbm(vUv * 7.0 + flow);
    float n2     = fbm(vUv.yx * 6.2 + vec2(-flow.y, flow.x) * 1.2);
    float caustic = smoothstep(0.66, 0.94, (n1 * 0.65 + n2 * 0.35)) * 0.09;

    // ── Fresnel edge ──────────────────────────────────────────────────────
    float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 1.0, 0.0))), 2.0) * 0.08;

    // ── Foam on crests ────────────────────────────────────────────────────
    float foam = smoothstep(0.42, 0.68, vHeight) * 0.03;

    vec3 deepColor    = vec3(0.03, 0.10, 0.16);
    vec3 shallowColor = vec3(0.07, 0.22, 0.30);
    vec3 foamColor    = vec3(0.58, 0.68, 0.72);
    vec3 crestColor   = vec3(0.24, 0.43, 0.48);

    float cursorDist = distance(vUv, uCursor);
    float cursorGlow = exp(-cursorDist * 14.0) * clamp(uCursorPulse, 0.0, 1.0) * 0.09;

    vec3 color;
    float alpha;

    if (aboveSurface) {
      // ── Reflective surface (looking from above) ───────────────────────
      // Stronger sky-blue reflection, lighter appearance
      vec3 skyReflect = vec3(0.35, 0.62, 0.78);
      color  = mix(shallowColor, skyReflect, fresnel * 0.55 + caustic * 0.3);
      color  = mix(color, foamColor, foam * 1.5);
      color += vec3(0.018, 0.04, 0.05) * cursorGlow;
      alpha  = mix(0.72, 0.38, clamp(uDepth * 4.0, 0.0, 1.0));
    } else {
      // ── Refractive surface (looking from below) ───────────────────────
      color  = mix(deepColor, shallowColor, caustic + fresnel * 0.08);
      color  = mix(color, crestColor, fresnel * 0.12);
      color  = mix(color, foamColor, foam);
      color += vec3(0.018, 0.04, 0.05) * cursorGlow;
      alpha  = mix(0.46, 0.09, clamp(uDepth * 3.5, 0.0, 1.0));
    }

    gl_FragColor = vec4(color, alpha);
  }
`;

export default function WaterSurface() {
  const meshRef  = useRef<THREE.Mesh>(null!);
  const { depthRef } = useDepth();
  const { camera } = useThree();
  const cursorTarget    = useRef(new THREE.Vector2(0.5, 0.5));
  const cursorVelTarget = useRef(new THREE.Vector2(0, 0));

  const uniforms = useMemo(
    () => ({
      uTime:        { value: 0 },
      uDepth:       { value: 0 },
      uCameraY:     { value: 10 },
      uCursor:      { value: new THREE.Vector2(0.5, 0.5) },
      uCursorVel:   { value: new THREE.Vector2(0, 0) },
      uCursorPulse: { value: 0 },
    }),
    []
  );

  useFrame(({ clock }, delta) => {
    stepOceanInteraction(delta);
    const interaction = getOceanInteractionState();

    uniforms.uTime.value    = clock.getElapsedTime();
    uniforms.uDepth.value   = depthRef.current;
    uniforms.uCameraY.value = camera.position.y;

    cursorTarget.current.set(interaction.x, interaction.y);
    cursorVelTarget.current.set(interaction.vx, interaction.vy);
    uniforms.uCursor.value.lerp(cursorTarget.current, 0.12);
    uniforms.uCursorVel.value.lerp(cursorVelTarget.current, 0.2);
    uniforms.uCursorPulse.value = interaction.pulse;

    // Water surface stays at world Y=0 — camera crosses through it
    // (No more position.y animation — camera rig handles depth)
  });

  return (
    <mesh
      ref={meshRef}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0, 0]}
    >
      {/* 100×100 is plenty — camera far is 400 but fog handles the rest */}
      <planeGeometry args={[120, 120, 96, 96]} />
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}
