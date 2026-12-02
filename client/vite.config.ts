import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';

export default defineConfig({
  // Relative base so the build works at any path (GitHub Pages subfolder, Render root, …).
  base: './',
  plugins: [preact()],
  server: { host: true, port: 5173 },
});
