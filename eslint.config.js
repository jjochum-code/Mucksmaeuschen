'use strict';
const js = require('@eslint/js');
const globals = require('globals');

module.exports = [
  js.configs.recommended,
  {
    // Ungenutzte Parameter sind erlaubt: Szenen bekommen ctx und env, auch wenn sie sie (noch) nicht brauchen
    rules: { 'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }] },
  },
  {
    // App und Welten: klassische Browser-Skripte, die sich den Namensraum MM teilen
    files: ['js/**/*.js', 'welten/**/*.js'],
    languageOptions: { sourceType: 'script', globals: { ...globals.browser, MM: 'readonly' } },
  },
  {
    files: ['tests/**/*.js', 'scripts/**/*.js', 'eslint.config.js'],
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
  },
];
