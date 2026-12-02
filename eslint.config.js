import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';

export default [
    { ignores: ['dist/**', 'test-results/**', 'playwright-report/**'] },
    {
        files: ['src/**/*.{js,jsx}'],
        languageOptions: {
            globals: globals.browser,
            parserOptions: { ecmaFeatures: { jsx: true } },
        },
        plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
        rules: {
            ...js.configs.recommended.rules,
            ...reactHooks.configs.recommended.rules,
            // ESLint core does not count identifiers used only in JSX.
            'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]', argsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' }],
            'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
        },
    },
    {
        // The router is a singleton configuration, not a Refresh component module.
        files: ['src/app/router/router.jsx'],
        rules: { 'react-refresh/only-export-components': 'off' },
    },
    {
        files: ['*.config.js', 'scripts/**/*.{js,mjs}'],
        languageOptions: { globals: globals.node },
        rules: js.configs.recommended.rules,
    },
    {
        // Browser evaluation closures use browser globals; the test runner uses Node.
        files: ['tests/**/*.{js,mjs}'],
        languageOptions: { globals: { ...globals.node, ...globals.browser } },
        rules: js.configs.recommended.rules,
    },
];
