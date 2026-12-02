import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { pagesRoutes } from './pages-routes.mjs';

const dist = new URL('../dist/', import.meta.url);
const entry = await readFile(new URL('index.html', dist), 'utf8');
for (const name of ['404.html', ...pagesRoutes.map((route) => `${route}/index.html`)]) {
    assert.equal(await readFile(new URL(name, dist), 'utf8'), entry, name);
}

const base = '/SAKINAH/';
const compileAssets = [...entry.matchAll(/\b(?:src|href)="([^"]+)"/g)]
    .map(([, path]) => path)
    .filter((path) => path.startsWith('/') && !path.startsWith('//'));
assert(compileAssets.some((path) => path.startsWith(base + 'assets/') && path.endsWith('.js')));
for (const path of compileAssets) {
    assert(path.startsWith(base), `Asset URL escaped the Pages base: ${path}`);
    assert((await stat(new URL(path.slice(base.length), dist))).isFile(), path);
}
console.log('Verified GitHub Pages entry points, dynamic-route fallback, and /SAKINAH/ asset paths.');
