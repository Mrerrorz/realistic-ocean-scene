import { useRef, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useDepth } from "@/context/DepthProvider";
import { getDeviceCapabilities } from "@/lib/deviceCapabilities";

// ─── God ray fragment shader ──────────────────────────────────────────────────
// 8 rotating beam shafts radiating downward from the sun position above screen.
// Visible in Zones 1-2 (shallow to mid depth) where sunlight penetrates.
const godRayVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const godRayFragment = /* glsl */ `
  uniform float uTime;
  uniform float uVisibility; // 0→1 based on depth zone
  uniform vec2  uSunPos;     // UV of light source (~0.5, 1.05 = top)
  uniform float uAspect;
  varying vec2  vUv;

  float hash(float n) { return fract(sin(n) * 43758.5453123); }

  void main() {
    if (uVisibility < 0.005) discard;

    vec2 uv    = vUv;
    vec2 dir   = uv - uSunPos;
    dir.x     *= uAspect;
    float dist = length(dir);
    float angle = atan(dir.x, -dir.y); // angle from sun, pointing down

    int beamCount = 8;
    float rays = 0.0;
    for (int i = 0; i < 8; i++) {
      float a       = float(i) * 0.78540; // PI/4 spacing
      float beamAng = mod(angle - a + uTime * 0.035, 6.28318) - 3.14159;
      float beam    = exp(-abs(beamAng) * 12.0);
      float flicker = 0.65 + 0.35 * sin(uTime * 1.3 + float(i) * 2.39);
      float width   = 0.85 + 0.15 * hash(float(i) * 3.7);
      rays += beam * flicker * width;
    }

    // Distance attenuation from sun
    float atten = exp(-dist * 1.6);

    // Fine noise to break up regularity
    float nx  = sin(uv.x * 18.0 + uTime * 0.15) * 0.5 + 0.5;
    float ny  = cos(uv.y * 14.0 - uTime * 0.12) * 0.5 + 0.5;
    float nz  = sin((uv.x + uv.y) * 11.0 + uTime * 0.09) * 0.5 + 0.5;
    float noise = (nx * 0.5 + ny * 0.3 + nz * 0.2);
    rays *= (0.75 + noise * 0.25);

    // Only render below the light source
    float belowSun = smoothstep(0.0, 0.2, uSunPos.y - vUv.y);

    vec3 rayColor = vec3(0.62, 0.88, 0.95);
    float alpha   = rays * atten * uVisibility * belowSun * 0.22;

    gl_FragColor = vec4(rayColor, alpha);
  }
`;

export default function GodRays() {
  const meshRef      = useRef<THREE.Mesh>(null!);
  const { depthRef } = useDepth();
  const { camera, size } = useThree();
  const caps         = getDeviceCapabilities();

  const uniforms = useMemo(() => ({
    uTime:       { value: 0 },
    uVisibility: { value: 0 },
    uSunPos:     { value: new THREE.Vector2(0.5, 1.06) },
    uAspect:     { value: size.width / size.height },
  }), [size.width, size.height]);

  useFrame(({ clock }) => {
    const d   = depthRef.current;
    const t   = clock.getElapsedTime();

    // Visible in Zone 1-2: fade in at 0.10, peak at 0.18-0.45, fade out at 0.60
    const vis = Math.min(
      Math.max(0, (d - 0.10) / 0.08),
      Math.max(0, (0.62 - d) / 0.12)
    );

    uniforms.uTime.value       = t;
    uniforms.uVisibility.value = vis;
    uniforms.uAspect.value     = size.width / size.height;

    if (meshRef.current) {
      // Plane tracks camera position — always visible, depth-based opacity handles visibility
      meshRef.current.position.set(
        camera.position.x * 0.3,
        camera.position.y + 2,
        camera.position.z - 5
      );
      meshRef.current.visible = vis > 0.005;
    }
  });

  // Skip on low-quality devices
  if (caps.qualityTier === "low") return null;

  return (
    <mesh ref={meshRef} rotation={[0, 0, 0]}>
      <planeGeometry args={[55, 55]} />
      <shaderMaterial
        vertexShader={godRayVertex}
        fragmentShader={godRayFragment}
        uniforms={uniforms}
        transparent
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        depthTest={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
