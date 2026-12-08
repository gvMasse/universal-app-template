import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import tseslint from 'typescript-eslint';
import rules from './config/eslint/rules.cjs';

export default tseslint.config(
  { ignores: ['apps/**', '**/node_modules/**', '**/dist/**', 'packages/db/migrations/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  prettier,
  { rules: rules.shared },
  {
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }
      ]
    }
  },
  { files: ['**/test/**', '**/*.test.ts'], rules: rules.tests },
  { files: ['**/scripts/**'], rules: rules.scripts }
);
