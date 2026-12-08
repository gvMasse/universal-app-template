import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from '@playwright/test';

const envFile = resolve(__dirname, '../../config/.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);

const PORT = 3200;
const databaseUrl = new URL(process.env.DATABASE_URL ?? 'postgres://app:app@localhost:5434/app');
databaseUrl.pathname = '/app_test';

export default defineConfig({
  testDir: 'test/e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: 'list',
  globalSetup: './test/e2e/global-setup.ts',
  use: { trace: 'retain-on-failure' },
  webServer: {
    command: `bun run dev --port ${PORT}`,
    cwd: resolve(__dirname, '../web'),
    url: `http://localhost:${PORT}/api/health`,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      DATABASE_URL: databaseUrl.toString(),
      NEXT_DIST_DIR: '.next-e2e',
      MAIL_PROVIDER: 'log'
    }
  }
});
