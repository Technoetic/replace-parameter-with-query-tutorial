import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { once } from 'node:events';
import { join } from 'node:path';
import { mkdtempSync, readFileSync, existsSync, rmSync, cpSync, appendFileSync } from 'node:fs';
import { project, build } from '../scripts/build.mjs';
import { base, serve } from '../scripts/server.mjs';
import { Update } from '../src/js/update.js';

function fixture(t) {
  const staging = mkdtempSync(join(tmpdir(), 'rpq-test-'));
  t.after(() => rmSync(staging, { recursive: true, force: true }));
  return staging;
}

test('reproducible release, complete file digest map, no unresolved relative paths', t => {
  const dst = fixture(t);
  const manifest = build(dst);
  assert.deepEqual(build(dst), manifest);
  assert.match(manifest.buildId, /^rpq-[0-9a-f]{16}$/);
  const index = readFileSync(join(dst, 'index.html'), 'utf8');
  assert.ok(index.includes('name="webapp-build" content="' + manifest.buildId + '"'));
  assert.ok(!index.includes('__BUILD__'));
  for (const [, url] of index.matchAll(/(?:href|src)="\.\/(assets\/[^"]+)"/g)) assert.ok(existsSync(join(dst, url)), url);
  for (const [name, digest] of Object.entries(manifest.files)) {
    const bytes = readFileSync(join(dst, name));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), digest, name);
    if (/\.(css|js)$/.test(name)) {
      const paths = name.endsWith('.js') ? /from '(\.[^']+)'/g : /url\('(\.[^']+)'\)/g;
      for (const [, relative] of bytes.toString().matchAll(paths)) assert.ok(existsSync(join(dst, name, '..', relative)), name + ' imports ' + relative);
    }
    if (/\.(html|css|js)$/.test(name)) assert.doesNotMatch(bytes.toString(), /[A-Z]:\\Users\\|localhost:|127\.0\.0\.1:/i);
  }
});

test('new releases and rollbacks retain the immutable files of earlier tabs', t => {
  const tmp = fixture(t);
  const root = join(tmp,'variant');
  const dst = join(tmp,'site');
  for (const name of ['src', 'licenses', 'package.json']) cpSync(join(project, name), join(root,name), { recursive: true });
  const first = build(dst);
  appendFileSync(join(root, 'src/css/flow.css'), '\n/* release B */\n');
  const second = build(dst,root);
  assert.notEqual(first.buildId,second.buildId);
  assert.equal(build(dst).buildId,first.buildId);
  for (const { buildId } of [first, second]) {
    assert.ok(existsSync(join(dst, 'assets', buildId, 'css/main.css')));
  }
});

test('local server revalidates HTML and version, serves immutable assets, returns genuine HTTP errors', async t => {
  const dir = fixture(t);
  const release = build(dir);
  const server = createServer((req,res) => serve(dir,req,res));
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const origin = 'http://127.0.0.1:' + server.address().port + base;
  for (const path of ['?view=quiz&q=2', 'version.json?check=now']) {
    const first = await fetch(origin + path);
    assert.equal(first.status, 200);
    assert.equal(first.headers.get('cache-control'), 'no-cache');
    const etag = first.headers.get('etag');
    const again = await fetch(origin + path, { headers: { 'if-none-match': etag } });
    assert.equal(again.status, 304);
  }
  const js = await fetch(origin + 'assets/' + release.buildId + '/js/main.js');
  assert.match(js.headers.get('cache-control'), /immutable/);
  assert.match(js.headers.get('content-type'), /javascript/);
  for (const path of ['missing.js','api/absent','%2e%2e/file.txt','LICENSE']) assert.equal((await fetch(origin + path)).status,404);
  assert.equal((await fetch(origin, { method:'POST' })).status,405);
});

test('version failure is non-blocking and a stale response cannot win', async () => {
  let resolve;
  const pending = new Promise(done => { resolve = done; });
  const states = [];
  const api = { version: () => pending };
  const update = new Update(api, 'A', due => states.push(due));
  const first = update.check();
  api.version = async () => 'B';
  assert.equal(await update.due(), 'B');
  resolve('A');
  await first;
  assert.equal(update.latest,'B');
  api.version = async () => 'A';
  assert.equal(await update.due(),null);
  api.version = async () => { throw new Error('version unavailable'); };
  assert.equal(await update.due(),null);
  assert.deepEqual(states,[true,false]);
});

test('a slow version can be applied on a later navigation', async () => {
  let finish;
  const api = { version: () => new Promise(done => { finish = done; }) };
  const update = new Update(api,'A',()=>{});
  const started = performance.now();
  assert.equal(await update.due(),null);
  assert.ok(performance.now() - started < 750, 'did not wait for unresolved version');
  finish('B');
  await new Promise(done => setImmediate(done));
  api.version = async () => { throw new Error('offline'); };
  assert.equal(await update.due(), 'B');
});
