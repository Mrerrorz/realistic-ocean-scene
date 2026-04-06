import { createContext, useContext, ReactNode, useRef, useEffect, MutableRefObject } from "react";
import { useScroll, useTransform, MotionValue } from "framer-motion";

// ─── Zone boundaries (as fractions of total scroll 0→1) ───────────────────────
export const ZONE_BOUNDARIES: [number, number][] = [
  [0.00, 0.10],  // Zone 0: Sky / Island
  [0.10, 0.30],  // Zone 1: Shallow reef
  [0.30, 0.60],  // Zone 2: Mid depth
  [0.60, 0.85],  // Zone 3: Deep ocean
  [0.85, 1.00],  // Zone 4: Abyss / Octopus
];

export type ZoneId = 0 | 1 | 2 | 3 | 4;

export interface ZoneInfo {
  id: ZoneId;
  localProgress: number; // 0.0 = zone start, 1.0 = zone end
}

interface DepthContextType {
  depth: MotionValue<number>;
  scrollYProgress: MotionValue<number>;
  /** Sync ref for R3F useFrame access — avoids subscribing to MotionValue inside animation loops */
  depthRef: MutableRefObject<number>;
  /** Zone info ref — read synchronously in useFrame */
  zoneRef: MutableRefObject<ZoneInfo>;
}

const DepthContext = createContext<DepthContextType | null>(null);

export const useDepth = () => {
  const context = useContext(DepthContext);
  if (!context) {
    throw new Error("useDepth must be used within DepthProvider");
  }
  return context;
};

function getZoneInfo(depth: number): ZoneInfo {
  for (let i = 0; i < ZONE_BOUNDARIES.length; i++) {
    const [start, end] = ZONE_BOUNDARIES[i];
    if (depth <= end) {
      const localProgress = (depth - start) / (end - start);
      return { id: i as ZoneId, localProgress: Math.max(0, Math.min(1, localProgress)) };
    }
  }
  return { id: 4, localProgress: 1 };
}

export const DepthProvider = ({ children }: { children: ReactNode }) => {
  const { scrollYProgress } = useScroll();
  const depthRef = useRef(0);
  const zoneRef = useRef<ZoneInfo>({ id: 0, localProgress: 0 });

  const depth = useTransform(
    scrollYProgress,
    [0, 1],
    [0, 1],
    { clamp: true }
  );

  // Keep refs in sync so R3F components can read them synchronously in useFrame
  useEffect(() => {
    return depth.on("change", (v) => {
      depthRef.current = v;
      zoneRef.current = getZoneInfo(v);
    });
  }, [depth]);

  return (
    <DepthContext.Provider value={{ depth, scrollYProgress, depthRef, zoneRef }}>
      {children}
    </DepthContext.Provider>
  );
};
