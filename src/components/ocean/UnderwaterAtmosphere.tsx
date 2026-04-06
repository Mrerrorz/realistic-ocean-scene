import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useDepth } from "@/context/DepthProvider";

// ─── Depth-keyed background colors ───────────────────────────────────────────
// Zone 0 (0.00–0.10): sky blue — camera is above the ocean
// Zone 1 (0.10–0.30): shallow reef
// Zone 2 (0.30–0.60): mid-depth
// Zone 3 (0.60–0.85): deep ocean
// Zone 4 (0.85–1.00): abyss
const BG_STOPS: [number, THREE.Color][] = [
  [0.00, new THREE.Color("#87ceeb")], // sky blue (Zone 0 — island surface)
  [0.06, new THREE.Color("#5ab4d6")], // horizon at water's edge
  [0.10, new THREE.Color("#2a8fa8")], // just below surface
  [0.18, new THREE.Color("#1a6a82")], // Zone 1 shallow reef teal
  [0.30, new THREE.Color("#13394d")], // Zone 2 mid-depth
  [0.55, new THREE.Color("#081a27")], // deep ocean
  [0.75, new THREE.Color("#06121c")], // abyss
  [1.00, new THREE.Color("#040b12")], // ocean floor
];

// ─── Fog density per zone ─────────────────────────────────────────────────────
// Zone 0 = no fog (open sky). Zone 1+ builds gradually.
function getFogDensity(depth: number): number {
  if (depth < 0.08) return 0.0;               // Zone 0: clear sky
  if (depth < 0.12) return THREE.MathUtils.lerp(0.0, 0.015, (depth - 0.08) / 0.04); // transition
  if (depth < 0.30) return THREE.MathUtils.lerp(0.015, 0.028, (depth - 0.12) / 0.18); // Zone 1
  return THREE.MathUtils.lerp(0.028, 0.11, (depth - 0.30) / 0.70);                    // Zone 2-4
}

function lerpBgColor(depth: number): THREE.Color {
  for (let i = 0; i < BG_STOPS.length - 1; i++) {
    const [d0, c0] = BG_STOPS[i];
    const [d1, c1] = BG_STOPS[i + 1];
    if (depth <= d1) {
      const t = (depth - d0) / (d1 - d0);
      return c0.clone().lerp(c1, Math.max(0, Math.min(1, t)));
    }
  }
  return BG_STOPS[BG_STOPS.length - 1][1].clone();
}

export default function UnderwaterAtmosphere() {
  const { scene }    = useThree();
  const { depthRef } = useDepth();
  const fogRef       = useRef(new THREE.FogExp2("#87ceeb", 0.0));

  useEffect(() => {
    scene.fog = fogRef.current;
    // Snap to correct initial color so there's no dark flash on load
    const initColor = lerpBgColor(0);
    scene.background = initColor;
    fogRef.current.color.copy(initColor);
    return () => {
      scene.fog = null;
      scene.background = new THREE.Color("#78c8e8");
    };
  }, [scene]);

  useFrame(() => {
    const d      = depthRef.current;
    const target = lerpBgColor(d);

    if (scene.background instanceof THREE.Color) {
      scene.background.lerp(target, 0.03);
    }
    if (fogRef.current) {
      fogRef.current.color.lerp(target, 0.03);
      fogRef.current.density = THREE.MathUtils.lerp(
        fogRef.current.density,
        getFogDensity(d),
        0.04
      );
    }
  });

  return null;
}
