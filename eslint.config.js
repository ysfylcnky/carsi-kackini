// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    // R3F'in 3D prop'ları (args, position, intensity...) HTML özelliği sanılmasın
    files: ['src/oyun/**/*.tsx'],
    rules: { 'react/no-unknown-property': 'off' },
  },
]);
