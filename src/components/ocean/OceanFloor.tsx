import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useDepth } from "@/context/DepthProvider";

// ─── Ocean floor caustic shader ───────────────────────────────────────────────
// Voronoi-based animated caustic pattern for the ocean floor.
// Visible in Zones 3-4 (deep ocean / abyss).
const floorVertex = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const floorFragment = /* glsl */ `
  uniform float uTime;
  uniform float uVisibility; // 0→1

  varying vec2 vUv;
  varying vec3 vWorldPos;

  // ── Voronoi for caustic rings ─────────────────────────────────────────────
  vec2 hash2(vec2 p) {
    p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
    return fract(sin(p) * 43758.5453123);
  }

  float voronoi(vec2 p) {
    vec2 g = floor(p);
    vec2 f = fract(p);
    float minDist = 8.0;
    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec2 cell    = vec2(float(x), float(y));
        vec2 cellPos = hash2(g + cell);
        // Animate cell positions
        cellPos += 0.45 * sin(cellPos * 6.28318 + uTime * 0.55);
        float dist = length(f - cellPos - cell);
        minDist    = min(minDist, dist);
      }
    }
    return minDist;
  }

  void main() {
    if (uVisibility < 0.005) discard;

    // Two Voronoi layers at different scales for richness
    float c1 = voronoi(vUv * 9.0  + vec2(uTime * 0.035,  0.0));
    float c2 = voronoi(vUv * 13.5 - vec2(0.0, uTime * 0.028));

    float caustic = pow(1.0 - min(c1 * 0.6 + c2 * 0.4, 1.0), 3.8) * 0.4;

    // Subtle sand ripple texture
    float ripple = sin(vUv.x * 42.0 + uTime * 0.08) * 0.018
                 + sin(vUv.y * 35.0 - uTime * 0.06) * 0.015;

    // Base sand color — very dark (abyss depth)
    vec3 sandColor    = vec3(0.06, 0.05, 0.04);
    vec3 causticColor = vec3(0.15, 0.42, 0.55);
    vec3 rippleColor  = vec3(0.08, 0.06, 0.05);

    vec3 color = mix(sandColor, rippleColor, abs(ripple) * 4.0);
    color      = mix(color, causticColor, caustic * uVisibility);

    // Subtle biolum spec on caustic peaks
    vec3 biolum = vec3(0.08, 0.55, 0.72);
    color       = mix(color, biolum, pow(caustic, 2.5) * uVisibility * 0.35);

    // Vignette edges to fade out floor perimeter
    vec2 uv2  = vUv * 2.0 - 1.0;
    float vign = 1.0 - smoothstep(0.55, 1.0, length(uv2));

    gl_FragColor = vec4(color, uVisibility * vign);
  }
`;

export default function OceanFloor() {
  const meshRef      = useRef<THREE.Mesh>(null!);
  const { depthRef } = useDepth();

  const uniforms = useMemo(() => ({
    uTime:       { value: 0 },
    uVisibility: { value: 0 },
  }), []);

  useFrame(({ clock }) => {
    const d   = depthRef.current;

    // Fade in starting at Zone 3 (depth 0.60), fully visible by 0.75
    const vis = Math.max(0, Math.min(1, (d - 0.58) / 0.14));
    uniforms.uTime.value       = clock.getElapsedTime();
    uniforms.uVisibility.value = vis;

    if (meshRef.current) meshRef.current.visible = vis > 0.005;
  });

  return (
    <mesh
      ref={meshRef}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, -85, 0]}
      visible={false}
    >
      {/* Large floor plane — wide enough to fill view at depth */}
      <planeGeometry args={[220, 220, 2, 2]} />
      <shaderMaterial
        vertexShader={floorVertex}
        fragmentShader={floorFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}
