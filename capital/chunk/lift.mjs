// Lifts one section of the Capital into the biome library. The Capital's own files are only read.
//   node chunk/lift.mjs                      lists the sections
//   node chunk/lift.mjs towers "towers standing in the cloud"
// A section is the code between one '// ---- title' line in src/city.js and the next.
import { build } from 'esbuild'; import { readFileSync, writeFileSync, mkdtempSync } from 'fs'; import { dirname, join } from 'path'; import { fileURLToPath, pathToFileURL } from 'url'; import { tmpdir } from 'os';
const here = dirname(fileURLToPath(import.meta.url)), src = join(here, '..', 'src'), [name, title] = process.argv.slice(2), text = readFileSync(join(src, 'city.js'), 'utf8'), marks = [...text.matchAll(/^  \/\/ ---- (.*)$/gm)];
if (!name) { for (const m of marks) console.log(m[1]); process.exit(0); }
const i = marks.findIndex(m => m[1].includes(title)); if (i < 0) throw new Error('No section called ' + title);
const from = marks[i].index, to = marks[i + 1]?.index; if (!to) throw new Error('That is the last section');
const head = /export function buildCity\(\{ put, box, glow, light, rnd, pick, cold, warm, oldTown \}\) \{/; if (!head.test(text)) throw new Error('buildCity has changed');
const seen = globalThis.__lift = { on: false, base: null, rows: [], bases: [] };
const wrap = `const L=globalThis.__lift,put0=put,box0=box,glow0=glow;put=(...a)=>{if(L.on)L.rows.push([...a,L.base]);return put0(...a)};box=(...a)=>{if(L.on)L.rows.push(['box',...a,L.base]);return box0(...a)};glow=(x,y,z,w,h,d,c,k,o)=>{if(L.on)L.rows.push(['box',x,y,z,w,h,d,'glow',c,{seed:k,...o},L.base]);return glow0(x,y,z,w,h,d,c,k,o)};`;
let t = text.slice(0, from) + 'globalThis.__lift.on=true;\n' + text.slice(from, to) + 'globalThis.__lift.on=false;\n' + text.slice(to); t = t.replace(head, h => h + wrap);
// piers are left behind: they were cut to fit the Capital's streets, so the library grows new ones for its own
t = t.replace(/^export function buildCity/m, `const base0=(D,frame,x,z,a,w,p,k)=>{const L=globalThis.__lift;L.base=true;const r=towerBase(D,frame,x,z,a,w,p,k);L.base=null;if(L.on)L.bases.push([x,z,a,w,r]);return r};\n$&`).replace('const rise=towerBase(', 'const rise=base0(');
const out = join(mkdtempSync(join(tmpdir(), 'lift-')), 'w.mjs');
await build({ entryPoints: [join(src, 'square.js')], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error', loader: { '.jpg': 'dataurl' }, plugins: [{ name: 'lift', setup(b) { b.onLoad({ filter: /src\/city\.js$/ }, () => ({ contents: t, loader: 'js', resolveDir: src })); } }] });
(await import(pathToFileURL(out))).buildSquare();
const rows = seen.rows.filter(r => !r.at(-1)), n = v => +v.toFixed(3), floor = -320, xs = seen.bases.length ? seen.bases.map(b => b[0]) : rows.map(r => r[1]), zs = seen.bases.length ? seen.bases.map(b => b[1]) : rows.map(r => r[3]), cx = Math.round((Math.min(...xs) + Math.max(...xs)) / 2), cz = Math.round((Math.min(...zs) + Math.max(...zs)) / 2);
const parts = rows.map(([m, x, y, z, w, h, d, mat, col, extra]) => { const o = extra || {}; return [m, n(x - cx), n(y - floor), n(z - cz), n(o.rot || 0), n(w), n(h), n(d), mat, ...col.map(n), o.seed === undefined ? null : n(o.seed)]; });
writeFileSync(join(here, 'library', name + '.json'), JSON.stringify({ name, from: marks[i][1], at: [cx, floor, cz], bases: seen.bases.map(([x, z, a, w, r]) => [n(x - cx), n(z - cz), a, n(w), n(r)]), parts }));
console.log('lifted', name, parts.length, 'pieces', seen.bases.length, 'bases; shapes', [...new Set(parts.map(p => p[0]))].join(' '), '; centre', cx, cz, '; reach', Math.max(...xs) - Math.min(...xs), 'x', Math.max(...zs) - Math.min(...zs), 'm');
