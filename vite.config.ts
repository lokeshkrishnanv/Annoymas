import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// `base: './'` keeps the production build portable (works from any sub-path or a plain file host).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './',
  build: {
    // Single-page app: one ~240 kB (gzipped) bundle is expected and fine.
    chunkSizeWarningLimit: 900,
  },
});
