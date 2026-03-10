import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useDepth } from "@/context/DepthProvider";

const vertexShader = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying float vHeight;

  // ── Gerstner wave helper ─────────────────────────────────────────────────
  // Returns displacement (xyz) for a single Gerstner wave component
  vec3 gerstner(vec3 pos, float Q, float A, float wl, vec2 D, float phase) {
    float w  = 6.28318 / wl;        // angular frequency
    float s  = sqrt(9.81 / w);      // phase speed (deep-water dispersion)
    float t  = w * dot(D, pos.xz) - s * phase * uTime;
    float c  = cos(t);
    float sn = sin(t);
    return vec3(Q * A * D.x * c, A * sn, Q * A * D.y * c);
  }

  void main() {
    vUv = uv;
    vec3 pos = position;

    // 4 Gerstner wave components — different direction, amplitude, wavelength
    //                  Q    A     wl      direction         phase
    vec3 w1 = gerstner(pos, 0.3, 0.35, 12.0, normalize(vec2(1.0, 0.6)),  1.0);
    vec3 w2 = gerstner(pos, 0.25, 0.22,  8.0, normalize(vec2(-0.7, 1.0)), 1.3);
    vec3 w3 = gerstner(pos, 0.2, 0.15,  5.5, normalize(vec2(0.4, -0.9)), 0.8);
    vec3 w4 = gerstner(pos, 0.15, 0.10,  3.2, normalize(vec2(-1.0, 0.3)), 1.6);

    pos += w1 + w2 + w3 + w4;
    vHeight = pos.y - position.y;

    // Compute normal via offset tangent cross-product (finite differences)
    float e = 0.08;
    vec3 pX = position + vec3(e, 0.0, 0.0)
            + gerstner(position + vec3(e,0,0), 0.3, 0.35, 12.0, normalize(vec2(1.0,0.6)), 1.0)
            + gerstner(position + vec3(e,0,0), 0.25, 0.22, 8.0, normalize(vec2(-0.7,1.0)), 1.3)
            + gerstner(position + vec3(e,0,0), 0.2, 0.15, 5.5, normalize(vec2(0.4,-0.9)), 0.8)
            + gerstner(position + vec3(e,0,0), 0.15, 0.10, 3.2, normalize(vec2(-1.0,0.3)), 1.6);
    vec3 pZ = position + vec3(0.0, 0.0, e)
            + gerstner(position + vec3(0,0,e), 0.3, 0.35, 12.0, normalize(vec2(1.0,0.6)), 1.0)
            + gerstner(position + vec3(0,0,e), 0.25, 0.22, 8.0, normalize(vec2(-0.7,1.0)), 1.3)
            + gerstner(position + vec3(0,0,e), 0.2, 0.15, 5.5, normalize(vec2(0.4,-0.9)), 0.8)
            + gerstner(position + vec3(0,0,e), 0.15, 0.10, 3.2, normalize(vec2(-1.0,0.3)), 1.6);
    vec3 T = pX - pos;
    vec3 B = pZ - pos;
    vNormal = normalize(cross(B, T));

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uTime;
  uniform float uDepth;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying float vHeight;

  void main() {
    // ── Caustic shimmer (multi-frequency) ─────────────────────────────────
    float c1 = sin(vUv.x * 28.0 + uTime * 2.2) * sin(vUv.y * 28.0 + uTime * 1.7);
    float c2 = sin(vUv.x * 45.0 - uTime * 1.5) * sin(vUv.y * 38.0 + uTime * 2.0);
    float caustic = pow(max(c1, 0.0), 3.0) * 0.3 + pow(max(c2, 0.0), 4.0) * 0.15;

    // ── Fresnel edge highlight ────────────────────────────────────────────
    float fresnel = pow(1.0 - abs(dot(vNormal, vec3(0.0, 1.0, 0.0))), 2.5) * 0.55;

    // ── Foam on wave crests ───────────────────────────────────────────────
    float foam = smoothstep(0.25, 0.45, vHeight) * 0.4;

    // ── Color blending ────────────────────────────────────────────────────
    vec3 deepColor    = vec3(0.02, 0.12, 0.22);
    vec3 shallowColor = vec3(0.06, 0.35, 0.50);
    vec3 foamColor    = vec3(0.75, 0.92, 1.00);
    vec3 crestColor   = vec3(0.40, 0.75, 0.85);

    vec3 color = mix(deepColor, shallowColor, caustic + fresnel * 0.4);
    color = mix(color, crestColor, fresnel * 0.6);
    color = mix(color, foamColor, foam);

    // ── Depth fade ────────────────────────────────────────────────────────
    float alpha = mix(0.72, 0.12, clamp(uDepth * 3.5, 0.0, 1.0));
    gl_FragColor = vec4(color, alpha);
  }
`;

export default function WaterSurface() {
  const meshRef = useRef<THREE.Mesh>(null!);
  const { depthRef } = useDepth();

  const uniforms = useMemo(
    () => ({
      uTime:  { value: 0 },
      uDepth: { value: 0 },
    }),
    []
  );

  useFrame(({ clock }) => {
    uniforms.uTime.value  = clock.getElapsedTime();
    uniforms.uDepth.value = depthRef.current;

    if (meshRef.current) {
      const targetY = THREE.MathUtils.lerp(5.5, 22, depthRef.current);
      meshRef.current.position.y = THREE.MathUtils.lerp(
        meshRef.current.position.y,
        targetY,
        0.025
      );
    }
  });

  return (
    <mesh
      ref={meshRef}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 5.5, 0]}
    >
      <planeGeometry args={[120, 120, 128, 128]} />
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
