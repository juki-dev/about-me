import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import pluginTypeScript from '@typescript-eslint/eslint-plugin'
import parserTypeScript from '@typescript-eslint/parser'

export default [
  {
    // vite.config.js and the .d.ts files next to it are emitted by `tsc`.
    ignores: ['node_modules', 'dist', '.git', 'content/**', 'infra/cdk.out', 'vite.config.js', '**/*.d.ts'],
  },
  {
    files: ['**/*.{js,mjs,cjs,ts,mts,cts,jsx,tsx,vue}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        console: 'readonly',
        process: 'readonly',
      },
    },
  },
  js.configs.recommended,
  ...pluginTypeScript.configs['flat/recommended'],
  ...pluginVue.configs['flat/essential'],
  {
    // vue-eslint-parser handles the template and hands <script> to this one.
    files: ['**/*.vue'],
    languageOptions: {
      parserOptions: { parser: parserTypeScript },
    },
  },
  {
    // Undefined identifiers in typed code are already reported by vue-tsc,
    // which also knows the browser and Vite globals.
    files: ['**/*.{ts,mts,cts,tsx,vue}'],
    rules: {
      'no-undef': 'off',
    },
  },
  {
    rules: {
      'vue/multi-word-component-names': 'off',
      '@typescript-eslint/no-empty-object-type': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
]
