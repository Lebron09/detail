// @ts-check
import eslint from '@eslint/js';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import unusedImports from 'eslint-plugin-unused-imports';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['eslint.config.mjs', 'dist/**', 'node_modules/**', 'coverage/**'],
  },
  eslint.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  eslintPluginPrettierRecommended,
  {
    plugins: {
      'simple-import-sort': simpleImportSort,
      'unused-imports': unusedImports,
    },
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.jest,
      },
      sourceType: 'module',
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    rules: {
      // --- Code Quality & Reliability ---
      'no-console': ['warn', { allow: ['warn', 'error'] }], // Use NestJS Logger instead of console.log
      'eqeqeq': ['error', 'always'], // Enforce strict equality (===)
      'no-unused-vars': 'off', // Turn off default, use the plugin below

      // --- TypeScript Strictness ---
      '@typescript-eslint/no-explicit-any': 'warn', // Discourage 'any', but warn to allow legacy/complex cases
      '@typescript-eslint/no-unused-vars': 'off', // Turn off default TS rule, use unused-imports plugin
      '@typescript-eslint/explicit-module-boundary-types': 'off', // NestJS controllers often infer return types, enforcing this can be verbose
      '@typescript-eslint/no-floating-promises': 'error', // Must handle Promises (await or .catch)
      '@typescript-eslint/no-misused-promises': 'error', // Prevent passing async functions where sync is expected
      '@typescript-eslint/await-thenable': 'error', // Prevent awaiting non-Promises
      '@typescript-eslint/no-unsafe-argument': 'warn',
      '@typescript-eslint/no-unsafe-assignment': 'warn',
      '@typescript-eslint/no-unsafe-call': 'warn',
      '@typescript-eslint/no-unsafe-member-access': 'warn',
      '@typescript-eslint/no-unsafe-return': 'warn',
      '@typescript-eslint/require-await': 'off', // Sometimes we mark async for interface compliance without await

      // --- Imports & Organization (The "Senior" Touch) ---
      // Auto-sort imports: 1. Core Node, 2. External Libs, 3. Internal (src), 4. Relatives
      'simple-import-sort/imports': [
        'error',
        {
          groups: [
            ['^@nestjs', '^@prisma', '^\\w'], // External packages
            ['^@/(.*)'], // Internal absolute imports (if path aliases used)
            ['^\\.\\.(?!/?$)', '^\\.\\./?$'], // Parent imports
            ['^\\./(?=.*/)(?!/?$)', '^\\.(?!/?$)', '^\\./?$'], // Sibling imports
          ],
        },
      ],
      'simple-import-sort/exports': 'error',
      
      // Auto-remove unused imports
      'unused-imports/no-unused-imports': 'error',
      'unused-imports/no-unused-vars': [
        'warn',
        {
          vars: 'all',
          varsIgnorePattern: '^_',
          args: 'after-used',
          argsIgnorePattern: '^_',
        },
      ],

      // --- Style ---
      'prettier/prettier': ['error', { endOfLine: 'auto' }], // Avoid CRLF/LF issues
    },
  },
);
