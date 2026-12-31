// Build the precache from Metro's actual hashed output, including lazy route chunks.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const paths = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile() && e.name !== 'sw.js')
  .map((e) => (e.parentPath + '/' + e.name).slice(4))
  .sort();
if (paths.filter((p) => p.endsWith('.webp')).length < 40)
  throw Error('Product photos missing from export');
const hash = createHash('sha256');
for (const file of paths) hash.update(file).update(readFileSync('dist' + file));
const worker = readFileSync('scripts/worker.js', 'utf8');
writeFileSync(
  'dist/sw.js',
  'const version="shoplite-' +
    hash.update(worker).digest('hex').slice(0, 16) +
    '";const files=' +
    JSON.stringify(paths) +
    ';\n' +
    worker,
);
