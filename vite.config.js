import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  resolve: {
    alias: {
      'three/addons': 'three/examples/jsm',
    },
  },
  worker: {
    format: 'es',
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'vendor-three';
          if (id.includes('/src/storm-passage/')) return 'storm-passage-engine';
          if (id.includes('/src/env/volumetric-clouds.js')) return 'volumetric-clouds';
          if (id.includes('/src/ocean/')) return 'ocean-sim';
          if (
            id.includes('/src/env/okinawa-creek.js') ||
            id.includes('/src/env/forest-river-valley.js') ||
            id.includes('/src/env/forest-drive-car.js') ||
            id.includes('/src/env/coastal-trail.js') ||
            id.includes('/src/env/piscine-des-ormes.js') ||
            id.includes('/src/env/gpu-computed-grass.js') ||
            id.includes('/src/env/structured-ash-tree.js')
          ) return 'island-coast';
          if (id.includes('/src/cybercreek/')) return 'cybercreek-engine';
          if (id.includes('/src/coral-system.js')) return 'world-ecology';
          if (id.includes('/src/shark-system.js')) return 'marine-wildlife';
          if (id.includes('/src/audio/')) return 'ocean-audio';
          if (id.includes('/src/aquarium/kits/fish-kit.js')) return 'aquarium-fish-kit';
          if (id.includes('/src/aquarium/kits/')) return 'aquarium-other-kits';
          if (id.includes('/src/aquarium/')) return 'aquarium-world';
        },
      },
    },
  },
});
