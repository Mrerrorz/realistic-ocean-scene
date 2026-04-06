import { ReactNode } from "react";
import { motion, useTransform } from "framer-motion";
import { useDepth } from "@/context/DepthProvider";

interface ZoneContentProps {
  /** scroll fraction (0-1) where this content starts fading in */
  zoneStart: number;
  /** scroll fraction (0-1) where this content finishes fading out */
  zoneEnd: number;
  children: ReactNode;
  className?: string;
}

/**
 * Wraps a content section so it fades in at zoneStart and out at zoneEnd,
 * driven by the global scrollYProgress MotionValue.
 */
export function ZoneContent({ zoneStart, zoneEnd, children, className = "" }: ZoneContentProps) {
  const { scrollYProgress } = useDepth();
  const fadeIn  = Math.min(zoneStart + 0.04, zoneEnd);
  const fadeOut = Math.max(zoneEnd   - 0.04, zoneStart);

  const opacity = useTransform(
    scrollYProgress,
    [zoneStart, fadeIn, fadeOut, zoneEnd],
    [0, 1, 1, 0]
  );
  const y = useTransform(
    scrollYProgress,
    [zoneStart, fadeIn],
    [28, 0]
  );

  return (
    <motion.div
      style={{ opacity, y }}
      className={`pointer-events-auto ${className}`}
    >
      {children}
    </motion.div>
  );
}
