// Minimal static server for src/ (the built site) (local testing only). Zero dependencies.
// Usage: node scripts/serve.mjs [port]
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../src/', import.meta.url));
const port = Number(process.argv[2]) || 8080;
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

// Same security headers as site/.htaccess, so CSP violations also appear locally.
const htaccess = await readFile(new URL('../site/.htaccess', import.meta.url), 'utf8');
const security = Object.fromEntries(
  [...htaccess.matchAll(/^\s*Header always set ([\w-]+) "([^"]*)"/gm)].map((m) => [m[1], m[2]]),
);

createServer(async (req, res) => {
  for (const [name, value] of Object.entries(security)) res.setHeader(name, value);
  let path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  path = normalize(path).replace(/^(\.\.[/\\])+/, '');
  let file = join(root, path);
  if (!file.startsWith(root)) { res.writeHead(403).end(); return; }
  try {
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
    res.end(body);
  } catch {
    const body = await readFile(join(root, '404.html')).catch(() => 'Not found');
    res.writeHead(404, { 'Content-Type': types['.html'] });
    res.end(body);
  }
}).listen(port, () => console.log(`Serving src/ at http://localhost:${port}`));
