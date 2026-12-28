import { defineConfig } from 'vite';

// Repository name on GitHub Pages: https://<user>.github.io/Emberguard/
// Base must match the repo path so built assets resolve on Pages and local preview.
export default defineConfig({
  base: '/Emberguard/',
  build: {
    target: 'es2020',
    outDir: 'dist',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 900,
  },
  server: { host: true, port: 5173 },
});
