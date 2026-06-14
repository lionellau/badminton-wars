import { defineConfig } from 'vite';

// base: './' makes the build use relative paths so the zip works on itch.io
export default defineConfig({
  base: './',
  server: {
    port: 5180,
    open: false,
  },
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 2000,
  },
});
