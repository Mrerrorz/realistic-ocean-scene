import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

type PerfMetric = {
  name: string;
  value: number;
  unit: "ms" | "fps" | "count" | "mb";
  path?: string;
  meta?: Record<string, unknown>;
};

function reportMetric(metric: PerfMetric) {
  if (import.meta.env.DEV) {
    // Keep logging compact and deterministic for easy local perf diffs.
    console.info(`[perf] ${metric.name}: ${metric.value.toFixed(2)}${metric.unit}`, metric);
  }

  window.__OCTO_PERF__ = window.__OCTO_PERF__ ?? [];
  window.__OCTO_PERF__.push({
    ts: Date.now(),
    ...metric,
  });

  window.dispatchEvent(new CustomEvent("octo:perf-metric", { detail: metric }));
}

function setupCoreObservers(pathGetter: () => string) {
  const observerRefs: PerformanceObserver[] = [];

  if ("PerformanceObserver" in window) {
    try {
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lcp = entries[entries.length - 1];
        if (lcp) {
          reportMetric({
            name: "LCP",
            value: lcp.startTime,
            unit: "ms",
            path: pathGetter(),
          });
        }
      });
      lcpObserver.observe({ type: "largest-contentful-paint", buffered: true });
      observerRefs.push(lcpObserver);
    } catch {
      // Browser does not support LCP observer.
    }

    try {
      let clsValue = 0;
      const clsObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as Array<PerformanceEntry & { hadRecentInput?: boolean; value?: number }>) {
          if (!entry.hadRecentInput) {
            clsValue += entry.value ?? 0;
          }
        }
        reportMetric({
          name: "CLS",
          value: clsValue,
          unit: "count",
          path: pathGetter(),
        });
      });
      clsObserver.observe({ type: "layout-shift", buffered: true });
      observerRefs.push(clsObserver);
    } catch {
      // Browser does not support CLS observer.
    }
  }

  return () => observerRefs.forEach((observer) => observer.disconnect());
}

function useFpsAndMemorySampler(pathname: string) {
  useEffect(() => {
    let rafId = 0;
    let frameCount = 0;
    let windowStart = performance.now();

    const sample = (now: number) => {
      frameCount += 1;
      const elapsed = now - windowStart;

      if (elapsed >= 5000) {
        const fps = (frameCount * 1000) / elapsed;
        reportMetric({
          name: "FPS_AVG_5S",
          value: fps,
          unit: "fps",
          path: pathname,
        });

        const perf = performance as Performance & {
          memory?: { usedJSHeapSize?: number };
        };

        if (typeof perf.memory?.usedJSHeapSize === "number") {
          reportMetric({
            name: "JS_HEAP_USED",
            value: perf.memory.usedJSHeapSize / (1024 * 1024),
            unit: "mb",
            path: pathname,
          });
        }

        frameCount = 0;
        windowStart = now;
      }

      rafId = requestAnimationFrame(sample);
    };

    rafId = requestAnimationFrame(sample);
    return () => cancelAnimationFrame(rafId);
  }, [pathname]);
}

export default function AppPerformanceTracker() {
  const location = useLocation();
  const pendingRouteStartRef = useRef<number | null>(null);
  const pendingTargetPathRef = useRef<string | null>(null);
  const initialPathRef = useRef(location.pathname);

  useFpsAndMemorySampler(location.pathname);

  useEffect(() => {
    const teardown = setupCoreObservers(() => location.pathname);
    return () => teardown();
  }, [location.pathname]);

  useEffect(() => {
    const onLinkIntent = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;

      const url = new URL(anchor.href, window.location.origin);
      const isInternal = url.origin === window.location.origin;
      if (!isInternal) return;

      pendingRouteStartRef.current = performance.now();
      pendingTargetPathRef.current = `${url.pathname}${url.search}`;
    };

    document.addEventListener("click", onLinkIntent, true);
    return () => document.removeEventListener("click", onLinkIntent, true);
  }, []);

  useEffect(() => {
    if (location.pathname === initialPathRef.current) return;

    const pendingStart = pendingRouteStartRef.current;
    const pendingTargetPath = pendingTargetPathRef.current;
    const currentPath = `${location.pathname}${location.search}`;

    const targetMatches = pendingTargetPath === null || pendingTargetPath === currentPath;
    if (pendingStart !== null && targetMatches) {
      reportMetric({
        name: "ROUTE_TRANSITION",
        value: performance.now() - pendingStart,
        unit: "ms",
        path: currentPath,
      });
    }

    pendingRouteStartRef.current = null;
    pendingTargetPathRef.current = null;
    initialPathRef.current = currentPath;
  }, [location.pathname, location.search]);

  return null;
}