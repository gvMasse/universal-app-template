import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import prettier from 'eslint-config-prettier';
import rules from '../../config/eslint/rules.cjs';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  { rules: rules.shared },
  { files: ['test/**'], rules: rules.tests },
  globalIgnores([
    '.next/**',
    '.next-e2e/**',
    'out/**',
    'build/**',
    'test-results/**',
    'playwright-report/**',
    'next-env.d.ts'
  ])
]);
