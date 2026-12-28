import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import tseslint from 'typescript-eslint';
import rules from '../../config/eslint/rules.cjs';

export default tseslint.config(
  {
    ignores: [
      '!.storybook',
      'dist/**',
      'node_modules/**',
      'test-results/**',
      'playwright-report/**'
    ]
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  prettier,
  { rules: rules.shared },
  { files: ['test/**'], rules: rules.tests }
);
