import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { FlatCompat } from '@eslint/eslintrc';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import prettier from 'eslint-config-prettier';

const compat = new FlatCompat({ baseDirectory: dirname(fileURLToPath(import.meta.url)) });

/**
 * Flat config. `next/core-web-vitals` still ships as eslintrc, hence FlatCompat.
 *
 * jsx-a11y is the CI half of the WCAG 2.2 AA claim (ARCHITECTURE.md §2, NFR-3)
 * — the other half is the axe assertions in the Playwright suite. Its
 * recommended set runs as errors, not warnings: a warning nobody fails on is
 * not an enforcement mechanism.
 */
const config = [
  {
    ignores: ['.next/**', 'out/**', '.wrangler/**', 'node_modules/**', 'next-env.d.ts', 'playwright-report/**'],
  },
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    // next/core-web-vitals already registers the jsx-a11y plugin (with only a
    // handful of its rules on), so re-declaring the plugin is an error. Pull
    // in the full recommended rule set instead and raise it to `error`.
    rules: {
      ...Object.fromEntries(
        Object.keys(jsxA11y.flatConfigs.recommended.rules).map((rule) => [rule, 'error'])
      ),
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
    },
  },
  // Prettier last: it only turns formatting rules off.
  prettier,
];

export default config;
