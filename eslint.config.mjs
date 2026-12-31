import js from '@eslint/js';
import pluginQuery from '@tanstack/eslint-plugin-query';
import vitest from '@vitest/eslint-plugin';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

const CODE_SELECTORS = [
  {
    selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
    message: 'Never use dangerouslySetInnerHTML.',
  },
  {
    selector: 'Literal[value=/\\[#[0-9a-fA-F]{3,8}\\]/]',
    message: 'No hex colours in class strings. Use a token from src/index.css.',
  },
  {
    selector: 'ExportDefaultDeclaration',
    message: 'Use a named export.',
  },
];

// Test fixtures render throwaway markers, not user-facing copy.
const COPY_SELECTORS = [
  {
    selector: 'JSXText[value=/\\p{L}/u]',
    message: 'No hard-coded copy. Every string goes through i18n.',
  },
  {
    selector:
      'JSXAttribute[name.name=/^(aria-label|placeholder|title|alt)$/] > Literal[value=/\\p{L}/u]',
    message: 'No hard-coded copy in attributes. Every string goes through i18n.',
  },
];

const AXIOS_IMPORT = {
  name: 'axios',
  message: "All requests go through a module's services/*.api.ts.",
};

// The theme runtime is reached through src/shared/design-system (useDesignSystem), never
// directly. src/components/ui/sonner.tsx is stock shadcn and globally ignored.
const NEXT_THEMES_IMPORT = {
  name: 'next-themes',
  message: "Use useDesignSystem() from '@/shared/design-system'.",
};

// Files inside a module import each other by relative path; everything else goes through the
// module's index.ts.
const MODULE_BOUNDARY = {
  group: ['@/modules/*/**'],
  message: "Import another module through its index.ts: '@/modules/<name>'.",
};

export default defineConfig([
  globalIgnores(['dist/', 'node_modules/', 'src/components/ui/']),
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommendedTypeChecked,
      reactHooks.configs.flat.recommended,
      jsxA11y.flatConfigs.recommended,
      pluginQuery.configs['flat/recommended'],
      reactRefresh.configs.vite,
    ],
    plugins: { 'simple-import-sort': simpleImportSort },
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/no-misused-promises': [
        'error',
        { checksVoidReturn: { attributes: false } },
      ],
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      '@typescript-eslint/naming-convention': [
        'error',
        {
          selector: ['interface', 'typeAlias'],
          format: ['PascalCase'],
          custom: { regex: '^[IT][A-Z]', match: false },
        },
      ],
      'max-lines': ['error', { max: 300 }],
      'max-params': ['error', 3],
      'simple-import-sort/imports': 'error',
      'simple-import-sort/exports': 'error',
      'no-restricted-syntax': ['error', ...CODE_SELECTORS, ...COPY_SELECTORS],
      'no-restricted-globals': [
        'error',
        { name: 'fetch', message: "All requests go through a module's services/*.api.ts." },
        { name: 'confirm', message: 'Confirmations use a dialog.' },
      ],
      'no-restricted-properties': [
        'error',
        { object: 'window', property: 'confirm', message: 'Confirmations use a dialog.' },
        {
          object: 'window',
          property: 'fetch',
          message: "All requests go through a module's services/*.api.ts.",
        },
      ],
    },
  },
  {
    files: ['src/**/*.test.{ts,tsx}'],
    extends: [vitest.configs.recommended],
    rules: {
      'no-restricted-syntax': ['error', ...CODE_SELECTORS],
    },
  },
  {
    files: ['src/**/*.ts'],
    // A hand-written return type on a queryOptions factory drops the inferred DataTag that
    // types getQueryData/setQueryData by key, so these stay inferred.
    ignores: ['src/modules/*/services/*.hook.ts'],
    rules: {
      '@typescript-eslint/explicit-module-boundary-types': 'error',
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        { paths: [NEXT_THEMES_IMPORT], patterns: [MODULE_BOUNDARY] },
      ],
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    // Flat config replaces a rule's options per block, so this repeats the module boundary.
    ignores: [
      'src/shared/configs/axios.ts',
      'src/shared/services/**',
      'src/shared/design-system/**',
    ],
    rules: {
      'no-restricted-imports': [
        'error',
        { paths: [AXIOS_IMPORT, NEXT_THEMES_IMPORT], patterns: [MODULE_BOUNDARY] },
      ],
    },
  },
  {
    files: ['src/shared/design-system/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': ['error', { paths: [AXIOS_IMPORT], patterns: [MODULE_BOUNDARY] }],
    },
  },
  {
    // The style guide (make ui) is a developer tool that never ships: its labels are token
    // names, not user-facing copy.
    files: ['src/styleguide/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-syntax': ['error', ...CODE_SELECTORS],
    },
  },
]);
