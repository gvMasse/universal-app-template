import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@': resolve(import.meta.dirname, 'src') } },
  test: {
    projects: [{ extends: true, test: { name: 'unit', include: ['test/unit/**/*.test.ts'] } }]
  }
});
