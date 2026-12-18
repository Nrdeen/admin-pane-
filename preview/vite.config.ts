import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  root: path.resolve(import.meta.dirname, '..'),
  publicDir: path.resolve(import.meta.dirname, '../public'),
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      [path.resolve(import.meta.dirname, '../src/lib/api.ts')]: path.resolve(import.meta.dirname, './mock/api.ts'),
    },
  },
  server: { port: 5199, strictPort: true, host: '127.0.0.1' },
  build: {
    outDir: path.resolve(import.meta.dirname, '../dist-preview'),
    emptyOutDir: true,
    rollupOptions: { input: path.resolve(import.meta.dirname, 'index.html') },
  },
});
