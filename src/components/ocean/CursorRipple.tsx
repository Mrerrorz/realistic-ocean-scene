import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Custom water-ring cursor that replaces the default OS cursor on desktop.
 * On touch devices the default cursor is restored via CSS `pointer: coarse`.
 */
export default function CursorRipple() {
  const ringRef  = useRef<HTMLDivElement>(null);
  const dotRef   = useRef<HTMLDivElement>(null);
  const posRef   = useRef({ x: -200, y: -200 });
  const [hovering, setHovering] = useState(false);
  const [ripples, setRipples]   = useState<{ id: number; x: number; y: number }[]>([]);
  const nextId = useRef(0);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const { clientX: x, clientY: y } = e;
      posRef.current = { x, y };

      if (ringRef.current) {
        ringRef.current.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      }
    };

    const onOver = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      setHovering(
        !!el.closest('a, button, input, textarea, select, [role="button"], [data-hover]')
      );
    };

    const onClick = (e: MouseEvent) => {
      const id = nextId.current++;
      setRipples((prev) => [...prev, { id, x: e.clientX, y: e.clientY }]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 700);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });
    window.addEventListener("click",     onClick);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      window.removeEventListener("click",     onClick);
    };
  }, []);

  return (
    <>
      {/* Outer ring */}
      <div
        ref={ringRef}
        className={cn(
          "fixed top-0 left-0 z-[9997] pointer-events-none rounded-full transition-all duration-200 ease-out will-change-transform",
          hovering
            ? "w-10 h-10 border-2 border-biolum-teal bg-biolum-teal/10"
            : "w-7 h-7 border border-biolum-teal/80"
        )}
      />
      {/* Inner dot */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 z-[9998] pointer-events-none w-1.5 h-1.5 rounded-full bg-biolum-teal will-change-transform"
      />

      {/* Click ripples */}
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
