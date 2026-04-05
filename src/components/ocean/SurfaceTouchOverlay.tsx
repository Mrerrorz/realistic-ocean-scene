import { useEffect, useRef, useState } from "react";
import { getDeviceCapabilities } from "@/lib/deviceCapabilities";
import { getOceanInteractionState } from "@/lib/oceanInteraction";

type TouchPulse = {
  id: number;
  x: number;
  y: number;
};

type Point = {
  x: number;
  y: number;
};

function RipplePulse({ x, y, id, onDone }: { x: number; y: number; id: number; onDone: (id: number) => void }) {
  const rippleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!rippleRef.current) return;
    rippleRef.current.style.setProperty("--pulse-x", `${x}px`);
    rippleRef.current.style.setProperty("--pulse-y", `${y}px`);
    const timer = window.setTimeout(() => onDone(id), 700);
    return () => window.clearTimeout(timer);
  }, [x, y, id, onDone]);

  return <div ref={rippleRef} className="surface-touch-ripple animate-water-ripple" />;
}

function smoothClosedPath(points: Point[]) {
  if (points.length < 3) return "";

  const closedPoints = [...points, points[0], points[1]];
  let path = `M ${closedPoints[0].x.toFixed(2)} ${closedPoints[0].y.toFixed(2)}`;

  for (let index = 0; index < points.length; index++) {
    const p0 = closedPoints[index];
    const p1 = closedPoints[index + 1];
    const p2 = closedPoints[index + 2];
    const p3 = closedPoints[index + 3];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    path += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }

  return `${path} Z`;
}

function buildBlobPath(angle: number, speed: number, pulse: number, wobble: number) {
  const count = 12;
  const points: Point[] = [];
  const centerX = 50;
  const centerY = 50;
  const radiusX = 24 + speed * 7 + pulse * 3.5;
  const radiusY = 22 + speed * 5 + pulse * 2.8;

  for (let index = 0; index < count; index++) {
    const t = (index / count) * Math.PI * 2;
    const front = Math.max(0, Math.cos(t - angle));
    const side = Math.sin(t - angle);

    const irregular =
      Math.sin(index * 1.65 + wobble) * 0.05 +
      Math.cos(index * 2.9 - wobble * 0.8) * 0.03 +
      Math.sin(side * 3.1 + wobble * 0.4) * 0.02;

    const stretch = front * (0.24 + speed * 0.18);
    const x = centerX + Math.cos(t) * radiusX * (1 + irregular + stretch);
    const y = centerY + Math.sin(t) * radiusY * (1 + irregular * 0.9);

    points.push({ x, y });
  }

  return smoothClosedPath(points);
}

export default function SurfaceTouchOverlay() {
  const caps = getDeviceCapabilities();
  const overlayRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const targetRef = useRef({ x: -200, y: -200 });
  const currentRef = useRef({ x: -200, y: -200, size: 128, alpha: 0.06, angle: 0, wobble: 0 });
  const rafRef = useRef<number | null>(null);
  const [pulses, setPulses] = useState<TouchPulse[]>([]);
  const pulseIdRef = useRef(0);

  useEffect(() => {
    if (caps.isTouch || caps.prefersReducedMotion) return;

    const onMove = (e: MouseEvent) => {
      targetRef.current.x = e.clientX;
      targetRef.current.y = e.clientY;
    };

    const onClick = (e: MouseEvent) => {
      const id = pulseIdRef.current++;
      setPulses((prev) => [...prev.slice(-2), { id, x: e.clientX, y: e.clientY }]);
    };

    const tick = () => {
      const interaction = getOceanInteractionState();
      const speed = Math.min(1, Math.hypot(interaction.vx, interaction.vy) * 0.95);

      currentRef.current.x += (targetRef.current.x - currentRef.current.x) * 0.18;
      currentRef.current.y += (targetRef.current.y - currentRef.current.y) * 0.18;
      currentRef.current.angle = Math.atan2(interaction.vy, interaction.vx || 0.0001);
      currentRef.current.wobble += 0.08 + speed * 0.12;

      const targetSize = 114 + speed * 64 + interaction.pulse * 30;
      const targetAlpha = 0.04 + speed * 0.05 + interaction.pulse * 0.04;
      currentRef.current.size += (targetSize - currentRef.current.size) * 0.16;
      currentRef.current.alpha += (targetAlpha - currentRef.current.alpha) * 0.14;

      const x = currentRef.current.x;
      const y = currentRef.current.y;
      const size = currentRef.current.size;
      const alpha = Math.min(0.16, currentRef.current.alpha);

      if (overlayRef.current) {
        overlayRef.current.style.setProperty("--overlay-x", `${x}px`);
        overlayRef.current.style.setProperty("--overlay-y", `${y}px`);
      }

      if (svgRef.current) {
        svgRef.current.style.setProperty("--blob-size", `${size}px`);
        svgRef.current.style.setProperty("--blob-opacity", `${alpha}`);
        svgRef.current.style.setProperty("--blob-rotation", `${currentRef.current.angle * 0.82}rad`);
      }

      if (pathRef.current) {
        pathRef.current.setAttribute(
          "d",
          buildBlobPath(currentRef.current.angle, speed, interaction.pulse, currentRef.current.wobble)
        );
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("click", onClick, { passive: true });
    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("click", onClick);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, [caps.isTouch, caps.prefersReducedMotion]);

  if (caps.isTouch || caps.prefersReducedMotion) return null;

  return (
    <div ref={overlayRef} className="surface-touch-overlay">
      <svg
        ref={svgRef}
        viewBox="0 0 100 100"
        className="surface-touch-blob"
      >
        <defs>
          <filter id="liquid-blob-filter" x="-40%" y="-40%" width="180%" height="180%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.055 0.075"
              numOctaves="2"
              seed="12"
              result="noise"
            />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="10" xChannelSelector="R" yChannelSelector="G" />
          </filter>

          <linearGradient id="liquid-blob-gradient" x1="18%" y1="10%" x2="86%" y2="88%">
            <stop offset="0%" stopColor="hsl(189 100% 58%)" stopOpacity="0.52" />
            <stop offset="42%" stopColor="hsl(197 100% 84%)" stopOpacity="0.16" />
            <stop offset="70%" stopColor="hsl(15 100% 68%)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="hsl(189 100% 58%)" stopOpacity="0.26" />
          </linearGradient>
        </defs>

        <path
          ref={pathRef}
          d="M 50 18 C 70 18, 82 28, 84 48 C 86 68, 74 84, 51 85 C 28 84, 15 69, 16 48 C 17 28, 29 18, 50 18 Z"
          fill="url(#liquid-blob-gradient)"
          filter="url(#liquid-blob-filter)"
          stroke="hsl(189 100% 70% / 0.14)"
          strokeWidth="1.1"
        />
      </svg>

      {pulses.map((pulse) => (
        <RipplePulse
          key={pulse.id}
          id={pulse.id}
          x={pulse.x}
          y={pulse.y}
          onDone={(id) => setPulses((prev) => prev.filter((pulseItem) => pulseItem.id !== id))}
        />
      ))}
    </div>
  );
}
