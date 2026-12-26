import { build } from 'esbuild'; import { readFileSync, writeFileSync } from 'fs';
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', write: false, legalComments: 'inline' });
writeFileSync('ink-world.html', readFileSync('src/template.html', 'utf8').replace('/*BUNDLE*/', () => r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script'))); console.log('built');
