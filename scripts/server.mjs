import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { project, build } from './build.mjs';

export const base = '/replace-parameter-with-query-tutorial/';
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp',
  '.txt': 'text/plain', '.json': 'application/json' };

export async function serve(dir, request, response) {
  const fail = status => response.writeHead(status, { 'Cache-Control': 'no-store' }).end(String(status));
  if (!['GET', 'HEAD'].includes(request.method)) return fail(405);
  const path = request.url.split('?')[0];
  if (path === '/' || path === base.slice(0, -1)) return response.writeHead(302, { Location: base }).end();
  if (!path.startsWith(base)) return fail(404);
  const name = path.slice(base.length) || 'index.html';
  const type = types[extname(name)];
  if (!type || !/^[a-z\d_./-]+$/i.test(name) || name.includes('..')) return fail(404);
  let body;
  try { body = await readFile(join(dir, name)); } catch { return fail(404); }
  const etag = '"' + createHash('sha256').update(body).digest('hex') + '"';
  const headers = {
    'Content-Type': type + (type.startsWith('text/') ? '; charset=utf-8' : ''),
    'Cache-Control': name.startsWith('assets/') ? 'public, max-age=31536000, immutable' : 'no-cache',
    'X-Content-Type-Options': 'nosniff', ETag: etag
  };
  if (request.headers['if-none-match'] === etag) return response.writeHead(304, headers).end();
  response.writeHead(200, headers).end(request.method === 'HEAD' ? undefined : body);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2] || 8954);
  const dir = join(project, 'dist');
  build(dir);
  createServer((req, res) => serve(dir, req, res)).listen(port, '127.0.0.1',
    () => console.log('http://127.0.0.1:' + port + base));
}
