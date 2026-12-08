import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, devices } from '@playwright/test';

const envFile = resolve(__dirname, '../../config/.env');
if (existsSync(envFile)) process.loadEnvFile(envFile);

const PORT = 3100;
const databaseUrl = new URL(process.env.DATABASE_URL ?? 'postgres://app:app@localhost:5434/app');
databaseUrl.pathname = '/app_test';

export default defineConfig({
  testDir: 'test/e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: 'list',
  globalSetup: './test/e2e/global-setup.ts',
  use: { baseURL: `http://localhost:${PORT}`, trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `bun run dev --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      DATABASE_URL: databaseUrl.toString(),
      NEXT_DIST_DIR: '.next-e2e',
      MAIL_PROVIDER: 'log'
    }
  }
});
