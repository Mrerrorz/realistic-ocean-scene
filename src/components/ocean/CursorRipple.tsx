import { useEffect, useRef, useState, useCallback } from "react";
import { getDeviceCapabilities } from "@/lib/deviceCapabilities";
import { addOceanInteractionPulse, setOceanInteractionPosition } from "@/lib/oceanInteraction";

const MAX_RIPPLES    = 8;
const TRAIL_LENGTH   = 5;
const TRAIL_INTERVAL = 3; // sample every N frames

interface Ripple { id: number; x: number; y: number }
interface TrailPoint { x: number; y: number; age: number }

/**
 * Lusion-style fluid cursor:
 * - Morphing blob shape that reacts to velocity
 * - Magnetic attraction to [data-magnetic] elements within 80px
 * - 5-ghost trail effect
 * - Hover "peek" state: expands + shows data-hover-text label
 * - Click ripples
 */
export default function CursorRipple() {
  const caps = getDeviceCapabilities();

  // Refs for the DOM elements (no React re-renders in animation loop)
  const blobRef     = useRef<SVGSVGElement>(null);
  const blobPathRef = useRef<SVGPathElement>(null);
  const labelRef    = useRef<HTMLDivElement>(null);
  const trailRefs   = useRef<(SVGSVGElement | null)[]>([]);

  // State for React-managed elements
  const [ripples, setRipples]     = useState<Ripple[]>([]);
  const [hoverText, setHoverText] = useState<string>("");
  const [hovering, setHovering]   = useState(false);

  // Animation state (not React state — updated in rAF)
  const posRef      = useRef({ x: -300, y: -300 });
  const targetRef   = useRef({ x: -300, y: -300 });
  const velRef      = useRef({ x: 0, y: 0 });
  const rawVelRef   = useRef({ x: 0, y: 0 });
  const lastPos     = useRef({ x: 0, y: 0, t: 0 });
  const trailBuf    = useRef<TrailPoint[]>([]);
  const frameCount  = useRef(0);
  const nextId      = useRef(0);
  const rafId       = useRef(0);
  const rippleTimers = useRef<number[]>([]);

  // ── Build blob SVG path from control points ──────────────────────────────
  const buildBlobPath = useCallback((cx: number, cy: number, speed: number, pulse: number): string => {
    const N   = 10;
    const rx  = 10 + speed * 8 + pulse * 4;
    const ry  = 9  + speed * 6 + pulse * 3;
    const t   = performance.now() * 0.001;

    const pts = Array.from({ length: N }, (_, i) => {
      const a    = (i / N) * Math.PI * 2;
      const wobble = Math.sin(t * 2.2 + i * 0.85) * (0.12 + speed * 0.08);
      // Stretch in direction of motion
      const dir  = Math.atan2(velRef.current.y, velRef.current.x);
      const align = Math.cos(a - dir);
      const stretch = 1 + align * speed * 0.22;
      const r    = (a < Math.PI ? rx : ry) * (1 + wobble) * stretch;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    });

    // Smooth closed path via cubic Bezier approximation of Catmull-Rom
    const d: string[] = [];
    for (let i = 0; i < N; i++) {
      const p0 = pts[(i - 1 + N) % N];
      const p1 = pts[i];
      const p2 = pts[(i + 1) % N];
      const p3 = pts[(i + 2) % N];
      const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
      const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
      const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
      const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
      if (i === 0) d.push(`M ${p1[0].toFixed(2)},${p1[1].toFixed(2)}`);
      d.push(`C ${cp1x.toFixed(2)},${cp1y.toFixed(2)} ${cp2x.toFixed(2)},${cp2y.toFixed(2)} ${p2[0].toFixed(2)},${p2[1].toFixed(2)}`);
    }
    d.push("Z");
    return d.join(" ");
  }, []);

  // ── Main animation loop ──────────────────────────────────────────────────
  useEffect(() => {
    if (caps.isTouch || caps.prefersReducedMotion) return;

    const animate = () => {
      rafId.current = requestAnimationFrame(animate);
      frameCount.current++;

      // Lerp cursor toward target (magnetic or raw)
      const lx = posRef.current.x;
      const ly = posRef.current.y;
      posRef.current.x += (targetRef.current.x - lx) * 0.18;
      posRef.current.y += (targetRef.current.y - ly) * 0.18;

      const { x, y } = posRef.current;
      const speed = Math.hypot(velRef.current.x, velRef.current.y) * 0.95;
      const pulse = 0; // could wire to ocean interaction state

      // Update blob
      if (blobRef.current) {
        blobRef.current.style.transform = `translate(${x}px,${y}px)`;
      }
      if (blobPathRef.current) {
        blobPathRef.current.setAttribute("d", buildBlobPath(0, 0, speed, pulse));
      }

      // Trail — sample every N frames
      if (frameCount.current % TRAIL_INTERVAL === 0) {
        trailBuf.current.push({ x, y, age: 0 });
        if (trailBuf.current.length > TRAIL_LENGTH) trailBuf.current.shift();
      }
      trailBuf.current.forEach((pt) => { pt.age += TRAIL_INTERVAL / 60; });

      // Update trail SVG elements
      trailRefs.current.forEach((el, i) => {
        if (!el) return;
        const pt = trailBuf.current[trailBuf.current.length - 1 - i];
        if (!pt) { el.style.opacity = "0"; return; }
        const trailSpeed = speed * (1 - i / TRAIL_LENGTH) * 0.5;
        const r   = 6 - i * 0.9;
        const op  = Math.max(0, (1 - i / TRAIL_LENGTH) * 0.18 * speed * 6);
        el.style.opacity   = op.toString();
        el.style.transform = `translate(${pt.x}px,${pt.y}px)`;
        const p = el.querySelector("path");
        if (p) p.setAttribute("d", buildBlobPath(0, 0, trailSpeed, 0));
        const circle = el.querySelector("circle");
        if (circle) circle.setAttribute("r", r.toFixed(1));
      });
    };

    rafId.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId.current);
  }, [caps.isTouch, caps.prefersReducedMotion, buildBlobPath]);

  // ── Mouse event handlers ─────────────────────────────────────────────────
  useEffect(() => {
    if (caps.isTouch || caps.prefersReducedMotion) return;

    const onMove = (e: MouseEvent) => {
      const { clientX: mx, clientY: my } = e;

      // Velocity calculation
      const now = performance.now();
      const dt  = Math.max(1, now - lastPos.current.t);
      const rvx = (mx - lastPos.current.x) / dt;
      const rvy = (my - lastPos.current.y) / dt;
      lastPos.current = { x: mx, y: my, t: now };

      rawVelRef.current.x = rawVelRef.current.x * 0.72 + rvx * 0.28;
      rawVelRef.current.y = rawVelRef.current.y * 0.72 + rvy * 0.28;
      velRef.current.x = Math.max(-1.5, Math.min(1.5, rawVelRef.current.x * 1.5));
      velRef.current.y = Math.max(-1.5, Math.min(1.5, rawVelRef.current.y * 1.5));

      // Ocean interaction state update
      setOceanInteractionPosition(
        mx / Math.max(window.innerWidth, 1),
        1 - my / Math.max(window.innerHeight, 1),
        velRef.current.x,
        velRef.current.y
      );

      // ── Magnetic attraction to [data-magnetic] elements ────────────────
      let attracted = false;
      document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((el) => {
        const rect = el.getBoundingClientRect();
        const cx   = rect.left + rect.width  / 2;
        const cy   = rect.top  + rect.height / 2;
        const dist = Math.hypot(mx - cx, my - cy);
        if (dist < 85) {
          const pull = 1 - dist / 85;
          targetRef.current.x = mx + (cx - mx) * pull * 0.38;
          targetRef.current.y = my + (cy - my) * pull * 0.38;
          attracted = true;
        }
      });
      if (!attracted) {
        targetRef.current.x = mx;
        targetRef.current.y = my;
      }
    };

    const onOver = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      const interactive = el.closest<HTMLElement>(
        'a, button, input, textarea, select, [role="button"], [data-hover], [data-magnetic]'
      );
      const isHovering = !!interactive;
      setHovering(isHovering);
      setHoverText(interactive?.dataset.hoverText ?? "");
    };

    const onClick = (e: MouseEvent) => {
      const id = nextId.current++;
      setRipples((prev) => [
        ...prev.slice(-(MAX_RIPPLES - 1)),
        { id, x: e.clientX, y: e.clientY },
      ]);
      addOceanInteractionPulse(1);
      const t = window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 700);
      rippleTimers.current.push(t);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });
    window.addEventListener("click",     onClick);

    return () => {
      rippleTimers.current.forEach(window.clearTimeout);
      rippleTimers.current = [];
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      window.removeEventListener("click",     onClick);
    };
  }, [caps.isTouch, caps.prefersReducedMotion]);

  if (caps.isTouch || caps.prefersReducedMotion) return null;

  const trailCount = caps.qualityTier === "low" ? 0 : caps.qualityTier === "medium" ? 3 : TRAIL_LENGTH;

  return (
    <>
      {/* ── Trail ghosts ────────────────────────────────────────────────── */}
      {Array.from({ length: trailCount }, (_, i) => (
        <svg
          key={i}
          ref={(el) => { trailRefs.current[i] = el; }}
          className="fixed top-0 left-0 z-[9994] pointer-events-none will-change-transform"
          width="60" height="60"
          style={{ transform: "translate(-300px,-300px)", marginLeft: -30, marginTop: -30 }}
        >
          <path fill="hsl(189 100% 50%)" />
        </svg>
      ))}

      {/* ── Main blob cursor ─────────────────────────────────────────────── */}
      <svg
        ref={blobRef}
        className="fixed top-0 left-0 z-[9997] pointer-events-none will-change-transform"
        width="80" height="80"
        style={{ transform: "translate(-300px,-300px)", marginLeft: -40, marginTop: -40, cursor: "none" }}
      >
        <defs>
          <filter id="cursor-blur">
            <feGaussianBlur in="SourceGraphic" stdDeviation="0.8" />
          </filter>
        </defs>
        <path
          ref={blobPathRef}
          fill={hovering ? "hsl(189 100% 50% / 0.25)" : "hsl(189 100% 50% / 0.08)"}
          stroke="hsl(189 100% 50%)"
          strokeWidth={hovering ? "1.2" : "0.8"}
          style={{
            filter: "drop-shadow(0 0 6px hsl(189 100% 50% / 0.5))",
            transition: "fill 0.2s, stroke-width 0.2s",
          }}
        />
        {/* Center dot */}
        <circle cx="0" cy="0" r="1.5" fill="hsl(189 100% 60%)" />

        {/* Hover label */}
        {hovering && hoverText && (
          <text
            x="0" y="0"
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="7"
            fontFamily="Inter, sans-serif"
            fontWeight="600"
            letterSpacing="0.06em"
            fill="hsl(189 100% 80%)"
            style={{ textTransform: "uppercase" }}
          >
            {hoverText}
          </text>
        )}
      </svg>

      {/* ── Click ripples ──────────────────────────────────────────────────── */}
      {ripples.map((r) => (
        <div
          key={r.id}
          className="fixed z-[9996] pointer-events-none rounded-full border border-biolum-teal/60 animate-water-ripple"
          style={{
            width: 24,
            height: 24,
            left: r.x,
            top: r.y,
            transform: "translate(-50%, -50%)",
          }}
        />
      ))}
    </>
  );
}
