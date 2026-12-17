import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, readFile, readdir, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {Readable} from 'node:stream';
import {createComments} from '../core/comments-server.mjs';

const slugs = ['jelly-orchard', 'bamboo-mist-mahjong'];
const post = {name: 'Player', text: 'The final move took me a while!'};

async function setup(t) {
  const dir = await mkdtemp(join(tmpdir(), 'zupilo-comments-'));
  t.after(() => rm(dir, {recursive: true, force: true}));
  const file = join(dir, 'comments.json');
  let handler = createComments({file, slugs});
  async function call(method = 'GET', data, {game = slugs[0], cookie, headers, secure = false} = {}) {
    const body = typeof data === 'string' ? data : JSON.stringify(data);
    const req = Readable.from(body ? [Buffer.from(body)] : []);
    req.method = method;
    req.url = '/api/v1/comments?game=' + game;
    req.socket = {encrypted: secure};
    req.headers = {
      host: 'localhost:8124', origin: (secure ? 'https' : 'http') + '://localhost:8124',
      'content-type': 'application/json; charset=utf-8', cookie, ...headers
    };
    const result = {headers: {}};
    await handler(req, {
      setHeader(key, value) { result.headers[key] = value; },
      writeHead(status, fields) { result.status = status; Object.assign(result.headers, fields); },
      end(text) { result.body = JSON.parse(text); }
    });
    if (result.status >= 400) assert.deepEqual(Object.keys(result.body), ['error']);
    return result;
  }
  return {call, dir, file, restart() { handler = createComments({file, slugs}); }};
}

test('Comments persist per game. Only the author cookie can remove a comment', async t => {
  const {call, file, restart} = await setup(t);
  const first = await call();
  assert.deepEqual(first.body, {comments: [], total: 0});
  assert.equal(first.headers['Set-Cookie'], undefined);
  assert.match(first.headers['Cache-Control'], /no-store/);

  const saved = await call('POST', {name: '  Rene\u0301e  ', text: '   好玩   🍬! ', author: 'fake'});
  assert.equal(saved.status, 201);
  const session = saved.headers['Set-Cookie'];
  assert.match(session, /HttpOnly; SameSite=Strict/);
  const cookie = session.split(';')[0];
  const [comment] = saved.body.comments;
  assert.deepEqual(comment, {
    id: comment.id, name: 'Renée', text: '好玩 🍬!',
    createdAt: new Date(comment.createdAt).toISOString(), mine: true
  });
  const data = await readFile(file, 'utf8');
  assert.ok(!data.includes(cookie.split('=')[1]));
  assert.match(JSON.parse(data)[0].author, /^[a-f0-9]{64}$/);
  assert.doesNotMatch(data, /localhost|fake/);
  restart();
  assert.deepEqual((await call('GET', null, {cookie})).body, saved.body);
  assert.equal((await call()).body.comments[0].mine, false);
  assert.equal((await call('GET', null, {game: slugs[1]})).body.total, 0);

  const stranger = await call('POST', post, {secure: true});
  assert.match(stranger.headers['Set-Cookie'], /; Secure/);
  const other = stranger.headers['Set-Cookie'].split(';')[0];
  const id = {id: comment.id};
  assert.equal((await call('DELETE', id)).status, 403);
  assert.equal((await call('DELETE', id, {cookie: other})).status, 403);
  assert.equal((await call('DELETE', id, {cookie, game: slugs[1]})).status, 404);
  assert.equal((await call('DELETE', id, {cookie, headers: {origin: 'https://elsewhere.invalid'}})).status, 403);
  const removed = await call('DELETE', id, {cookie});
  assert.equal(removed.status, 200);
  assert.equal(removed.body.total, 1);
  assert.equal(removed.body.comments[0].mine, false);
  assert.equal((await call('DELETE', id, {cookie})).status, 404);
});

test('Only same-origin JSON requests can write plain-text comments', async t => {
  const {call} = await setup(t);
  for (const headers of [
    {origin: undefined}, {origin: 'null'}, {origin: 'http://localhost:8125'},
    {origin: 'https://localhost:8124'}, {'sec-fetch-site': 'cross-site'}
  ]) assert.equal((await call('POST', post, {headers})).status, 403);
  for (const type of [undefined, 'text/plain', 'application/jsonp', 'text/plain; application/json']) {
    assert.equal((await call('POST', post, {headers: {'content-type': type}})).status, 415);
  }
  for (const bad of [
    '{', [], {name: true}, {name: 'A'}, {name: 'a'.repeat(25)}, {name: 'a\tb'},
    {text: '  a'}, {text: 'ab'.repeat(301)}, {text: '<b>hello</b>'}, {text: 'okay\u0000'},
    {text: 'go to example.org'}, {name: 'www.example.com'}, {text: 'https://test.invalid/'},
    {text: '💰'.repeat(20)}, {text: 'a\u202eb'}
  ]) {
    const body = typeof bad === 'string' || Array.isArray(bad) ? bad : {...post, ...bad};
    assert.equal((await call('POST', body)).status, 400);
  }
  assert.equal((await call('POST', {...post, text: 'A'.repeat(9000)})).status, 413);
  assert.equal((await call('POST', post, {game: 'unknown'})).status, 404);
  assert.equal((await call('PUT', post)).status, 405);
  assert.equal((await call()).body.total, 0);
});

test('Duplicate and rapid posts are rejected without blocking another author', async t => {
  const {call} = await setup(t);
  const first = await call('POST', post);
  const cookie = first.headers['Set-Cookie'].split(';')[0];
  assert.equal((await call('POST', post, {cookie})).status, 409);
  for (let i = 2; i <= 6; i++) {
    const result = await call('POST', {...post, text: 'Solved level ' + i}, {cookie});
    assert.equal(result.status, i === 6 ? 429 : 201);
  }
  assert.equal((await call('POST', post)).body.total, 6);
});

test('Concurrent saves keep all entries and show only the newest 50', async t => {
  const {call, dir, file} = await setup(t);
  await Promise.all(Array.from({length: 50}, (_, i) =>
    call('POST', {...post, text: 'My level is ' + i})));
  const last = await call('POST', post);
  assert.equal(last.body.total, 51);
  assert.equal(last.body.comments.length, 50);
  assert.equal(last.body.comments[0].text, post.text);
  assert.equal(new Set(JSON.parse(await readFile(file, 'utf8')).map(row => row.id)).size, 51);
  assert.deepEqual(await readdir(dir), ['comments.json']);
});

test('A damaged file stays untouched and errors do not expose server details', async t => {
  const {call, file} = await setup(t);
  await writeFile(file, 'damaged');
  const response = await call('POST', post);
  assert.equal(response.status, 503);
  assert.ok(!response.body.error.includes(file));
  assert.equal(await readFile(file, 'utf8'), 'damaged');
});
