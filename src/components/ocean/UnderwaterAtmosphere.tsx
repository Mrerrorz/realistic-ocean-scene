import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useDepth } from "@/context/DepthProvider";

// Depth-keyed background colors: [depth, color]
const BG_STOPS: [number, THREE.Color][] = [
  [0.00, new THREE.Color("#1a4a5e")], // surface — muted blue-green
  [0.15, new THREE.Color("#13394d")], // shallow reef
  [0.30, new THREE.Color("#0d2838")], // mid-depth
  [0.55, new THREE.Color("#081a27")], // deep ocean
  [0.75, new THREE.Color("#06121c")], // abyss
  [1.00, new THREE.Color("#040b12")], // ocean floor
];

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
  const { scene } = useThree();
  const { depthRef } = useDepth();
  const fogRef = useRef(new THREE.FogExp2("#1a4a5e", 0.026));

  useEffect(() => {
    scene.fog = fogRef.current;
    scene.background = new THREE.Color("#1a4a5e");
    return () => {
      // Reset to initial ocean color rather than null to avoid black flash
      scene.fog = null;
      scene.background = new THREE.Color("#1a4a5e");
    };
  }, [scene]);

  useFrame(() => {
    const d = depthRef.current;
    const target = lerpBgColor(d);

    if (scene.background instanceof THREE.Color) {
      scene.background.lerp(target, 0.025);
    }
    if (fogRef.current) {
      fogRef.current.color.lerp(target, 0.025);
      // Fog density: sparse at surface, thick in abyss
      fogRef.current.density = THREE.MathUtils.lerp(
        fogRef.current.density,
        THREE.MathUtils.lerp(0.022, 0.11, d),
        0.025
      );
    }
  });

  return null;
}
