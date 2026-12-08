import { execSync } from 'node:child_process';
import { resolve } from 'node:path';

export default function globalSetup() {
  execSync('bun run test-db', {
    cwd: resolve(__dirname, '../../../../packages/db'),
    stdio: 'inherit'
  });
}
