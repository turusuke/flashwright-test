import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  root: 'app',
  plugins: [vue({
    template: {
      compilerOptions: {
        isCustomElement: tag => tag === 'search',
      },
    },
  })],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2023',
  },
});
