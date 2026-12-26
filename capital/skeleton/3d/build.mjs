import { build } from '../../../prototype/node_modules/esbuild/lib/main.js';
import { fileURLToPath } from 'node:url';
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const root = fileURLToPath(new URL('.', import.meta.url));
await build({
  absWorkingDir: root,
  entryPoints: ['viewer.mjs'],
  nodePaths: [fileURLToPath(new URL('../../../prototype/node_modules', import.meta.url))],
  outfile: 'viewer.js',
  format: 'iife',
  target: 'es2020',
  bundle: true,
  minify: true
});

const read = name => readFileSync(new URL(name, import.meta.url));
const files = ['city.json', 'land.bin', 'lots.bin', 'solids.bin'];
const data = files.map(name =>
  '<script type="application/octet-stream" id="' + name + '">' +
  gzipSync(read('data/' + name)).toString('base64') + '</script>'
).join('\n');
const bundle = read('viewer.js').toString().replace(/<\/script/gi, '<\\/script');
const page = read('index.html').toString().replace(
  /<!-- viewer -->[\s\S]*?<!-- \/viewer -->/,
  () => data + '\n<script>' + bundle + '</script>'
);
writeFileSync(new URL('capital-first-pass.html', import.meta.url), page);
