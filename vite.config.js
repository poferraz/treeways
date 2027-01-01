import { defineConfig } from 'vite';
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        entryFileNames: 'assets/[name].js',
        chunkFileNames: 'assets/[name].js',
        assetFileNames: 'assets/[name][extname]',
        manualChunks: {
          maplibre: ['maplibre-gl']
        }
      }
    }
  },
  worker: {
    format: 'es',
    rollupOptions: {
      output: {
        entryFileNames: 'assets/[name].js',
        chunkFileNames: 'assets/[name].js',
        manualChunks(id) {
          if (
            id.endsWith('/src/data/spatial-index.js') ||
            id.endsWith('/src/domain/tree-categories.js') ||
            id.endsWith('/src/domain/giant.js') ||
            id.endsWith('/src/domain/phenology.js') ||
            id.endsWith('/src/domain/trails.js') ||
            id.endsWith('/src/domain/tree.js')
          ) {
            return 'worker-core';
          }
        }
      }
    }
  },
  server: {
    port: 3000
  }
});
