import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const project = fileURLToPath(new URL('../', import.meta.url));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

// Render each release into a new directory. Retain earlier directories for tabs still using them.
export function build(out = join(project, 'dist'), root = project) {
  const read = key => readFileSync(join(root, key));
  const source = key => read(key).toString('utf8').replaceAll('\r\n', '\n');
  const version = JSON.parse(source('package.json')).version;
  const index = source('src/index.html');
  const bundle = new Map();
  for (const item of readdirSync(join(root, 'src'), { recursive: true }).sort()) {
    const key = item.replaceAll('\\', '/');
    if (/^(js|art|fonts)\/.*\.(js|webp|svg|woff2)$/.test(key)) {
      bundle.set(key, /\.(js|svg)$/.test(key) ? Buffer.from(source('src/' + key)) : read('src/' + key));
    }
  }
  const styles = ['tokens', 'base', 'components', 'flow', 'lessons', 'responsive']
    .map(name => source('src/css/' + name + '.css'));
  bundle.set('css/main.css', Buffer.from(styles.join('\n')));
  const files = new Map([['404.html', Buffer.from(source('src/404.html'))], ['.nojekyll', Buffer.alloc(0)]]);
  for (const name of readdirSync(join(root, 'licenses')).sort()) {
    if (name.endsWith('.txt')) files.set('licenses/' + name, Buffer.from(source('licenses/' + name)));
  }
  const manifest = [...bundle, ...files].map(([name, bytes]) => [name, hash(bytes)]);
  const buildId = 'rpq-' + hash(JSON.stringify([version, index, manifest])).slice(0, 16);
  for (const [name, bytes] of bundle) files.set('assets/' + buildId + '/' + name, bytes);
  files.set('index.html', Buffer.from(index.replaceAll('__BUILD__', buildId).replaceAll('__VERSION__', version)));
  files.set('version.json', Buffer.from(JSON.stringify({ buildId, version }) + '\n'));
  const checksums = Object.fromEntries([...files].map(([name, bytes]) => [name, hash(bytes)]));
  files.set('assets.json', Buffer.from(JSON.stringify({ buildId, files: checksums }, null, 2) + '\n'));
  for (const [name, bytes] of files) {
    const path = join(out, name);
    mkdirSync(dirname(path), { recursive: true });
    if (name.startsWith('assets/') && existsSync(path)) {
      if (!readFileSync(path).equals(bytes)) throw new Error('Asset collision at ' + name);
    } else writeFileSync(path, bytes);
  }
  return { buildId, files: checksums };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const release = build();
  console.log(release.buildId, Object.keys(release.files).length, 'files + manifest');
}
