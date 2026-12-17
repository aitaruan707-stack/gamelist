/* Zupilo — zero-dependency static preview server.
   Sends Cache-Control: no-store on everything so preview webviews and phone
   browsers never serve stale HTML/JSON/JS while iterating on the site. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { tmpdir } from 'node:os';
import { createComments } from './core/comments-server.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const PORT = process.env.PORT || 8124;

// One local writer, optionally serving both preview ports. Keep author hashes out of the web root.
// The preview often stays open across rebuilds. Refresh the permitted games
// from the published catalogue without replacing the serialized comment writer.
const slugs = [];
async function refreshCatalogue() {
  const catalogue = JSON.parse(await readFile(join(root,'api/v1/games.json'),'utf8'));
  slugs.splice(0,slugs.length,...catalogue.map(game=>game.slug));
}
await refreshCatalogue();
const file = resolve(process.env.ZUPILO_COMMENTS_FILE || join(tmpdir(),'zupilo-comments', PORT+'.json'));
if (file.startsWith(root)) throw new Error('Store comments outside the public website folder.');
const comments = createComments({file, slugs});

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mp3': 'audio/mpeg',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json'
};

async function serve(req, res) {
  let p = '';
  try {
    p = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (p === '/api/v1/comments') {
      await refreshCatalogue();
      return await comments(req, res);
    }
    if (p.endsWith('/')) p += 'index.html';
    const file = normalize(join(root, p));
    if (!file.startsWith(root)) { res.writeHead(403, { 'Cache-Control': 'no-store' }); res.end('Forbidden'); return; }
    const body = await readFile(file);
    const headers = {
      'Content-Type': MIME[extname(file).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-store'
    };
    // Mobile browsers can probe a video with a tiny byte range before playback.
    if (headers['Content-Type'].startsWith('video/')) {
      headers['Accept-Ranges'] = 'bytes';
      const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
      if (range) {
        const start = range[1] ? Number(range[1]) : Math.max(0, body.length - Number(range[2]));
        const end = range[1] && range[2] ? Math.min(body.length - 1, Number(range[2])) : body.length - 1;
        if (start > end) {
          res.writeHead(416, { 'Content-Range': 'bytes */' + body.length });
          res.end();
          return;
        }
        res.writeHead(206, { ...headers,
          'Content-Length': end - start + 1,
          'Content-Range': 'bytes ' + start + '-' + end + '/' + body.length
        });
        res.end(body.subarray(start, end + 1));
        return;
      }
    }
    res.writeHead(200, { ...headers, 'Content-Length': body.length });
    res.end(body);
  } catch {
    res.writeHead(404, { 'Cache-Control': 'no-store' });
    res.end('Not found');
  }
}
for (const port of new Set([PORT, process.env.PREVIEW_ALIAS].filter(Boolean).map(Number))) {
  createServer(serve).listen(port,'127.0.0.1', () => console.log('Zupilo preview on :' + port + ' (no-store)'));
}
