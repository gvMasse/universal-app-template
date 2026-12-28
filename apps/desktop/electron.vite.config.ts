import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'electron-vite';

// Shipped as TypeScript, so Electron cannot load it from node_modules.
const build = { externalizeDeps: { exclude: ['@app/theme'] } };

export default defineConfig({
  main: { build },
  preload: { build },
  renderer: {
    resolve: { alias: { '@renderer': resolve(import.meta.dirname, 'src/renderer/src') } },
    plugins: [react()]
  }
});
