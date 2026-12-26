import { build } from 'esbuild'; import { readFileSync, writeFileSync } from 'fs';
const r = await build({ entryPoints: ['src/main.js'], bundle: true, minify: true, format: 'iife', write: false, legalComments: 'inline' }), js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
writeFileSync('index.html', readFileSync('src/page.html', 'utf8').replace('/*BUNDLE*/', () => js)); console.log('built drone/index.html', (js.length / 1024 | 0) + ' KB');
