import { copyFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { pagesRoutes } from './scripts/pages-routes.mjs';

// Pages has no rewrite rules. Known routes get real HTML entry points; the
// custom 404 entry boots the same SPA for routes containing record IDs.
function githubPagesEntries() {
    return {
        name: 'sakinah:github-pages-entries',
        apply: 'build',
        async writeBundle({ dir }) {
            if (!dir) throw new Error('SAKINAH needs a directory build.');
            const app = resolve(dir, 'index.html');
            await Promise.all([
                copyFile(app, resolve(dir, '404.html')),
                ...pagesRoutes.map(async (route) => {
                    const folder = resolve(dir, route);
                    await mkdir(folder, { recursive: true });
                    await copyFile(app, resolve(folder, 'index.html'));
                }),
            ]);
        },
    };
}

export default defineConfig({
    base: '/SAKINAH/',
    plugins: [react(), githubPagesEntries()],
    build: {
        rolldownOptions: {
            output: {
                codeSplitting: {
                    groups: [
                        // All routes use React. Keep its stable runtime cache
                        // separate without preloading route-only UI vendors.
                        { name: 'react-runtime', test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
                    ],
                },
            },
        },
    },
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url)),
        },
    },
});
