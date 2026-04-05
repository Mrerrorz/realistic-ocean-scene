/// <reference types="vite/client" />

import type { ThreeElements } from "@react-three/fiber";

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface IntrinsicElements extends ThreeElements {}
}

declare global {
  interface Window {
    __OCTO_PERF__?: Array<Record<string, unknown>>;
  }

  namespace JSX {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface IntrinsicElements extends ThreeElements {}
  }
}
