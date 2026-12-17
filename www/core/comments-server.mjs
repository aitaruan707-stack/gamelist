import {createHash, randomBytes, randomUUID} from 'node:crypto';
import {mkdir, readFile, rename, unlink, writeFile} from 'node:fs/promises';
import {dirname} from 'node:path';

const route = '/api/v1/comments';
const maxBytes = 8192;
const hash = token => createHash('sha256').update(token).digest('hex');

class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function readBody(req) {
  const type = req.headers['content-type'] || '';
  if (!/^application\/json(?:\s*;\s*charset\s*=\s*(?:"utf-8"|utf-8))?$/i.test(type)
      || req.headersDistinct?.['content-type']?.length > 1 || req.headers['content-encoding']) {
    throw new RequestError(415, 'Send a JSON request.');
  }
  const chunks = [];
  let bytes = 0;
  for await (const chunk of req.iterator({destroyOnReturn: false})) {
    bytes += chunk.length;
    if (bytes > maxBytes) throw new RequestError(413, 'The request is too large.');
    chunks.push(chunk);
  }
  try {
    const data = JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(Buffer.concat(chunks)));
    if (data && typeof data === 'object' && !Array.isArray(data)) return data;
  } catch { /* Report a single input error without reflecting the request. */ }
  throw new RequestError(400, 'Send a valid JSON object.');
}

function plainText(value, label, max) {
  if (typeof value !== 'string' || /[<>\p{Cc}\p{Cs}\u200b\u202a-\u202e\u2066-\u2069]/u.test(value)) {
    throw new RequestError(400, 'Use plain text without markup or control characters.');
  }
  const text = value.normalize('NFC').trim().replace(/\s+/gu, ' ');
  const length = [...text].length;
  if (length < 2 || length > max) {
    throw new RequestError(400, `${label} must be 2–${max} characters long.`);
  }
  const check = text.normalize('NFKC');
  if (/(?:https?:|ftp:|www\.|mailto:|[a-z0-9-]+\.[a-z]{2,}\b)/i.test(check)
      || /(.)\1{11}/u.test(check) || !/[^\p{Cf}\p{M}\s]/u.test(check)) {
    throw new RequestError(400, 'Please leave out links and repeated characters.');
  }
  return text;
}

async function load(file) {
  try {
    const rows = JSON.parse(await readFile(file, 'utf8'));
    if (!Array.isArray(rows)) throw new Error('Invalid comments file');
    return rows;
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

async function save(file, rows) {
  await mkdir(dirname(file), {recursive: true, mode: 0o700});
  const temp = file + '.' + randomUUID() + '.tmp';
  try {
    await writeFile(temp, JSON.stringify(rows), {flag: 'wx', mode: 0o600});
    await rename(temp, file);
  } catch (error) {
    await unlink(temp).catch(() => {});
    throw error;
  }
}

// One handler owns the JSON file. Serialize mutations so concurrent posts cannot overwrite each other.
export function createComments({file, slugs}) {
  let pending = Promise.resolve();
  let recent = [];

  async function change(method, game, author, data) {
    const rows = await load(file);
    if (method === 'POST') {
      const now = Date.now();
      recent = recent.filter(post => now - post.time < 60000);
      if (recent.length >= 90 || recent.filter(post => post.author === author).length >= 5) {
        throw new RequestError(429, 'Please wait a minute before posting again.');
      }
      if (rows.some(row => row.game === game && row.author === author && row.text === data.text)) {
        throw new RequestError(409, 'You already posted this comment.');
      }
      rows.unshift({id: randomUUID(), game, author, ...data, createdAt: new Date(now).toISOString()});
      await save(file, rows);
      recent.push({author, time: now});
    } else {
      const index = rows.findIndex(row => row.game === game && row.id === data.id);
      if (index < 0) throw new RequestError(404, 'Comment not found.');
      if (!author || rows[index].author !== author) {
        throw new RequestError(403, 'You can only delete your own comments.');
      }
      rows.splice(index, 1);
      await save(file, rows);
    }
    return rows;
  }

  return async function comments(req, res) {
    const send = (status, body) => {
      res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff'
      });
      res.end(JSON.stringify(body));
    };
    try {
      const url = new URL(req.url, 'http://localhost');
      const game = url.searchParams.get('game');
      if (url.pathname !== route || !slugs.includes(game) || url.searchParams.getAll('game').length !== 1) {
        throw new RequestError(404, 'Game not found.');
      }
      const {method, headers} = req;
      if (!['GET', 'POST', 'DELETE'].includes(method)) {
        res.setHeader('Allow', 'GET, POST, DELETE');
        throw new RequestError(405, 'Method not allowed.');
      }
      const token = headers.cookie?.match(/(?:^|;\s*)zupilo_author=([a-f0-9]{64})(?:;|$)/)?.[1];
      const fresh = !token && method === 'POST' ? randomBytes(32).toString('hex') : null;
      const author = token || fresh ? hash(token || fresh) : null;
      let rows;
      if (method === 'GET') {
        rows = await load(file);
      } else {
        const secure = req.socket.encrypted;
        const origin = (secure ? 'https://' : 'http://') + headers.host;
        if (!headers.host || headers.origin !== origin || req.headersDistinct?.host?.length > 1
            || (headers['sec-fetch-site'] && headers['sec-fetch-site'] !== 'same-origin')) {
          throw new RequestError(403, 'Post comments from this site only.');
        }
        const body = await readBody(req);
        if (method === 'DELETE' && (typeof body.id !== 'string' || !body.id)) {
          throw new RequestError(400, 'Choose a comment to delete.');
        }
        const data = method === 'DELETE' ? {id: body.id} : {
          name: plainText(body.name, 'Name', 24), text: plainText(body.text, 'Comment', 600)
        };
        const task = pending.then(() => change(method, game, author, data));
        pending = task.catch(() => {});
        rows = await task;
        if (fresh) {
          res.setHeader('Set-Cookie', `zupilo_author=${fresh}; Path=${route}; Max-Age=15552000; HttpOnly; SameSite=Strict${secure ? '; Secure' : ''}`);
        }
      }
      const list = rows.filter(row => row.game === game);
      const comments = list.slice(0, 50).map(row => ({
        id: row.id, name: row.name, text: row.text, createdAt: row.createdAt,
        mine: !!author && row.author === author
      }));
      send(method === 'POST' ? 201 : 200, {comments, total: list.length});
    } catch (error) {
      req.resume();
      if (error instanceof RequestError) send(error.status, {error: error.message});
      else send(503, {error: 'Comments are unavailable right now. Please try again later.'});
    }
  };
}
