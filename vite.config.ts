import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    // Optimize chunk splitting for better performance
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunks for better caching
          "react-vendor":  ["react", "react-dom", "react-router-dom"],
          "framer-motion": ["framer-motion"],
          // Three.js core — deferred so it doesn't block FCP
          "three-core":    ["three", "@react-three/fiber"],
          // Drei helpers + post-processing — lazy-loaded 3D components pull these in
          "three-addons":  ["@react-three/drei", "@react-three/postprocessing", "postprocessing"],
          "ui-vendor": [
            "@radix-ui/react-accordion",
            "@radix-ui/react-dialog",
            "@radix-ui/react-dropdown-menu",
            "@radix-ui/react-select",
            "@radix-ui/react-tabs",
            "@radix-ui/react-tooltip",
          ],
          "lottie": ["lottie-react"],
        },
      },
    },
    // Optimize build size
    chunkSizeWarningLimit: 1000,
    // Enable source maps only in dev
    sourcemap: mode === "development",
    // Minification settings - using esbuild (faster, built-in)
    minify: "esbuild",
    // Note: esbuild doesn't support drop_console, but we can use a plugin if needed
  },
  // Optimize dependencies
  optimizeDeps: {
    include: [
      "react",
      "react-dom",
      "react-router-dom",
      "framer-motion",
      "three",
      "@react-three/fiber",
      "@react-three/drei",
      "lottie-react",
    ],
  },
}));
