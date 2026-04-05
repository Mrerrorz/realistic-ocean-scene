export type DeviceCapabilities = {
  isTouch: boolean;
  prefersReducedMotion: boolean;
  prefersReducedData: boolean;
  isLowMemory: boolean;
  isLowCpu: boolean;
  deviceMemoryGb: number | null;
  hardwareConcurrency: number | null;
  qualityTier: "high" | "medium" | "low";
};

function readDeviceMemory(): number | null {
  const nav = navigator as Navigator & { deviceMemory?: number };
  return typeof nav.deviceMemory === "number" ? nav.deviceMemory : null;
}

function readSaveData(): boolean {
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  return Boolean(nav.connection?.saveData);
}

export function getDeviceCapabilities(): DeviceCapabilities {
  const isTouch = window.matchMedia("(pointer: coarse)").matches;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const prefersReducedData = readSaveData();

  const deviceMemoryGb = readDeviceMemory();
  const hardwareConcurrency = navigator.hardwareConcurrency ?? null;

  const isLowMemory = typeof deviceMemoryGb === "number" ? deviceMemoryGb < 4 : false;
  const isLowCpu = typeof hardwareConcurrency === "number" ? hardwareConcurrency <= 4 : false;

  let qualityTier: DeviceCapabilities["qualityTier"] = "high";
  if (prefersReducedMotion || prefersReducedData || isLowMemory || isLowCpu) {
    qualityTier = "low";
  } else if (isTouch) {
    qualityTier = "medium";
  }

  return {
    isTouch,
    prefersReducedMotion,
    prefersReducedData,
    isLowMemory,
    isLowCpu,
    deviceMemoryGb,
    hardwareConcurrency,
    qualityTier,
  };
}