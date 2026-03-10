import { useDepth } from "@/context/DepthProvider";
import { motion, useTransform } from "framer-motion";

const ZONES = [
  { label: "Surface",  depth: 0.00 },
  { label: "Reef",     depth: 0.18 },
  { label: "Twilight", depth: 0.38 },
  { label: "Deep",     depth: 0.58 },
  { label: "Abyss",    depth: 0.76 },
  { label: "Floor",    depth: 0.92 },
];

export default function DepthMeter() {
  const { depth } = useDepth();

  // Map depth (0–1) to translateY inside the track (0% = top, 100% = bottom)
  const dotY = useTransform(depth, [0, 1], ["0%", "100%"]);

  return (
    <div className="fixed right-5 top-1/2 -translate-y-1/2 z-30 hidden lg:flex flex-col items-center gap-0 pointer-events-none select-none">
      {/* Label column */}
      <div className="absolute right-6 top-0 bottom-0 flex flex-col justify-between">
        {ZONES.map((z) => (
          <motion.span
            key={z.label}
            className="text-[9px] uppercase tracking-[0.2em] text-right"
            style={{
              color: `hsl(189 100% ${50 + (1 - z.depth) * 20}% / ${0.3 + (1 - z.depth) * 0.35})`,
            }}
          >
            {z.label}
          </motion.span>
        ))}
      </div>

      {/* Track */}
      <div className="relative w-px h-52 bg-white/8 overflow-visible">
        {/* Fill bar */}
        <motion.div
          className="absolute top-0 left-0 w-full origin-top"
          style={{
            background: "linear-gradient(to bottom, #00d4ff, #7b2fff)",
            scaleY: depth,
            height: "100%",
          }}
        />

        {/* Glowing dot */}
        <motion.div
          className="absolute left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-biolum-teal shadow-[0_0_8px_2px_hsl(189_100%_50%/0.7)]"
          style={{ top: dotY }}
        />

        {/* Zone tick marks */}
        {ZONES.map((z) => (
          <div
            key={z.label}
            className="absolute left-1/2 -translate-x-1/2 w-1.5 h-px bg-white/20"
            style={{ top: `${z.depth * 100}%` }}
          />
        ))}
      </div>

      {/* Fish silhouette that swims along */}
      <motion.div
        className="absolute -left-3 text-biolum-teal/40 text-[10px]"
        style={{ top: useTransform(depth, [0, 1], ["0%", "100%"]) }}
      >
        🐟
      </motion.div>
    </div>
  );
}
