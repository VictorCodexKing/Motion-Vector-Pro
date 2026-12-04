// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  { ignores: ['.claude/*', '.venv/*','evaluation/*', 'modules/mvp-pose/nitrogen/*', 'android/*', 'ios/*'] },
]);