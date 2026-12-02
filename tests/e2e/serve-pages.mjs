import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

const site = resolve('dist');
const prefix = '/SAKINAH/';
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };
const server = createServer(async (request, response) => {
    try {
        const pathname = new URL(request.url, 'http://127.0.0.1:4186').pathname;
        if (!pathname.startsWith(prefix)) return response.writeHead(404).end();
        let path = resolve(site, decodeURIComponent(pathname.slice(prefix.length)));
        if (path !== site && !path.startsWith(site + sep)) return response.writeHead(404).end();
        let status = 200;
        try {
            const info = await stat(path);
            if (info.isDirectory()) {
                if (!pathname.endsWith('/')) return response.writeHead(308, { Location: pathname + '/' }).end();
                path = resolve(path, 'index.html');
            }
            await stat(path);
        } catch {
            path = resolve(site, '404.html');
            status = 404;
        }
        const bytes = await readFile(path);
        return response.writeHead(status, { 'Content-Type': mime[extname(path)] || 'application/octet-stream' }).end(bytes);
    } catch {
        return response.writeHead(500).end();
    }
});
server.listen(4186, '127.0.0.1');
