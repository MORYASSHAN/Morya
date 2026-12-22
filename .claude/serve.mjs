// Local preview that follows vercel.json: clean addresses, headers, 404 page and .vercelignore.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, normalize, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };
createServer(async (req, res) => {
  const cfg = JSON.parse(await readFile(join(root, 'vercel.json'), 'utf8'));
  const ignored = (await readFile(join(root, '.vercelignore'), 'utf8')).split(/\r?\n/).filter(l => l && !l.startsWith('#'));
  cfg.headers[0].headers.forEach(h => res.setHeader(h.key, h.value));
  res.setHeader('Cache-Control', 'no-cache');
  const url = new URL(req.url, 'http://localhost');
  let p;
  try { p = normalize(decodeURIComponent(url.pathname)).replaceAll('\\', '/'); } catch { p = '/404'; }
  if (p.endsWith('.html')) { res.writeHead(308, { Location: p.replace(/(index)?\.html$/, '') + url.search }).end(); return; }
  const file = p === '/' ? '/index.html' : extname(p) ? p : p + '.html';
  try {
    if (p.split('/').some(s => s.startsWith('.') || ignored.includes(s)) || p === '/vercel.json') throw 0;
    const body = await readFile(join(root, file));
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(404, { 'Content-Type': types['.html'] }).end(await readFile(join(root, '404.html')));
  }
}).listen(5178, '127.0.0.1');
