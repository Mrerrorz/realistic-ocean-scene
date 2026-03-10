import { createContext, useContext, ReactNode, useRef, useEffect, MutableRefObject } from "react";
import { useScroll, useTransform, MotionValue } from "framer-motion";

interface DepthContextType {
  depth: MotionValue<number>;
  scrollYProgress: MotionValue<number>;
  /** Sync ref for R3F useFrame access — avoids subscribing to MotionValue inside animation loops */
  depthRef: MutableRefObject<number>;
}

const DepthContext = createContext<DepthContextType | null>(null);

export const useDepth = () => {
  const context = useContext(DepthContext);
  if (!context) {
    throw new Error("useDepth must be used within DepthProvider");
  }
  return context;
};

export const DepthProvider = ({ children }: { children: ReactNode }) => {
  const { scrollYProgress } = useScroll();
  const depthRef = useRef(0);

  const depth = useTransform(
    scrollYProgress,
    [0, 0.3, 0.7, 1],
    [0, 0.3, 0.7, 1],
    { clamp: true }
  );

  // Keep depthRef in sync so R3F components can read it synchronously in useFrame
  useEffect(() => {
    return depth.on("change", (v) => {
      depthRef.current = v;
    });
  }, [depth]);

  return (
    <DepthContext.Provider value={{ depth, scrollYProgress, depthRef }}>
      {children}
    </DepthContext.Provider>
  );
};

