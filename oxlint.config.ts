import { defineConfig } from 'oxlint';

export default defineConfig({
    ignorePatterns: ['dist', 'build', '.output', 'node_modules', '.tanstack', '.turbo', '**/routeTree.gen.ts'],
    plugins: ['import', 'unicorn', 'typescript'],
    categories: {
        correctness: 'warn',
    },
    rules: {
        'eslint/no-unused-vars': 'error',
        'eslint/no-console': ['error', { allow: ['warn', 'error'] }],
        '@typescript-eslint/consistent-type-definitions': ['error', 'type'],
        '@typescript-eslint/no-unused-vars': 'error',
        '@typescript-eslint/no-explicit-any': 'error',
        '@typescript-eslint/no-empty-object-type': 'error',
        '@typescript-eslint/no-empty-interface': 'error',
        '@typescript-eslint/no-empty-function': 'error',
        // Every function is a const: `export const parseCsv = () => {}`, never `export function parseCsv() {}`.
        'eslint/func-style': ['error', 'expression'],
        // Imports use the path aliases of the package (@components/…, @lib/…): no `../` and no `./folder/…`.
        // Only a sibling in the same folder (`./name`) may be relative.
        'eslint/no-restricted-imports': [
            'error',
            { patterns: [{ group: ['../**', './*/**'], message: 'Use a path alias (@components/…, @lib/…). Only same-folder siblings (./name) may be relative.' }] },
        ],
    },
    overrides: [
        {
            // Code that runs before aliases exist (Vite/Vitest config).
            files: ['**/vite.config.ts', '**/vitest.config.ts'],
            rules: { 'eslint/no-restricted-imports': 'off' },
        },
        {
            // React and a11y rules for the frontend only.
            files: ['apps/frontend/**/*.ts', 'apps/frontend/**/*.tsx'],
            plugins: ['react', 'jsx-a11y'],
            jsPlugins: ['./tools/oxlint-plugin.js'],
            rules: {
                'halir/no-destructured-component-props': 'error',
                'halir/no-inline-component-props-type': 'error',
                'react/jsx-curly-brace-presence': [
                    'error',
                    {
                        props: 'always',
                        children: 'never',
                    },
                ],
            },
        },
    ],
});
