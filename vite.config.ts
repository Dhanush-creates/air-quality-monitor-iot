import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    // Target modern mobile browsers (Safari 14+, Chrome 87+)
    target: ["es2020", "chrome87", "firefox78", "safari14", "edge88"],
    sourcemap: false,
    // Split vendor chunks to avoid 500KB single-bundle warning
    rollupOptions: {
      output: {
        manualChunks: {
          "react-vendor": ["react", "react-dom"],
          "firebase-vendor": ["firebase/app", "firebase/database"],
          "chart-vendor": ["recharts"],
          "motion-vendor": ["framer-motion"],
        },
      },
    },
  },
});
