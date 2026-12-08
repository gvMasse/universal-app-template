const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettier = require('eslint-config-prettier');
const rules = require('../../config/eslint/rules.cjs');

module.exports = defineConfig([
  expoConfig,
  prettier,
  { rules: rules.shared },
  { files: ['test/**'], rules: rules.tests },
  { ignores: ['dist/*', 'src/uniwind-types.d.ts'] }
]);
