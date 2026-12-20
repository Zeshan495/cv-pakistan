import { defineConfig } from 'vite';

// Relative base so the same build works on GitHub Pages (/cv-pakistan/),
// inside Electron (file://) and inside the Android WebView (Capacitor).
export default defineConfig({
  base: './',
  build: { outDir: 'dist', chunkSizeWarningLimit: 1500, target: 'es2020' },
  server: { port: 5173 },
});
