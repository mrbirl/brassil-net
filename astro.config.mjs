// @ts-check
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';

export default defineConfig({
  site: 'https://brassil.net',
  output: 'static',
  integrations: [tailwind()],
  vite: {
    // The map's script includes Three.js (about 150 kB gzipped); that is expected, not a warning.
    build: { chunkSizeWarningLimit: 700 },
  },
});
