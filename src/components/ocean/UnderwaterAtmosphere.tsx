import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useDepth } from "@/context/DepthProvider";

// Depth-keyed background colors: [depth, color]
const BG_STOPS: [number, THREE.Color][] = [
  [0.00, new THREE.Color("#0e4d6c")], // surface — bright teal
  [0.15, new THREE.Color("#0a3550")], // shallow reef
  [0.30, new THREE.Color("#071a2e")], // mid-depth
  [0.55, new THREE.Color("#050f1a")], // deep ocean
  [0.75, new THREE.Color("#040d14")], // abyss
  [1.00, new THREE.Color("#020609")], // ocean floor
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
  const fogRef = useRef(new THREE.FogExp2("#0e4d6c", 0.04));

  useEffect(() => {
    scene.fog = fogRef.current;
    scene.background = new THREE.Color("#0e4d6c");
    return () => {
      // Reset to initial ocean color rather than null to avoid black flash
      scene.fog = null;
      scene.background = new THREE.Color("#0e4d6c");
    };
  }, [scene]);

  useFrame(() => {
    const d = depthRef.current;
    const target = lerpBgColor(d);

    if (scene.background instanceof THREE.Color) {
      scene.background.lerp(target, 0.04);
    }
    if (fogRef.current) {
      fogRef.current.color.lerp(target, 0.04);
      // Fog density: sparse at surface, thick in abyss
      fogRef.current.density = THREE.MathUtils.lerp(
        fogRef.current.density,
        THREE.MathUtils.lerp(0.035, 0.16, d),
        0.03
      );
    }
  });

  return null;
}
