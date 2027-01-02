import { build } from 'esbuild'; import { readFileSync, writeFileSync } from 'fs';
for (const [entry, page, file] of [['src/main.js', 'src/template.html', 'combat-test.html'], ['src/boss.js', 'src/boss.html', 'boss-test.html'], ['src/station.js', 'src/station.html', 'station-test.html']]) {
  if (process.argv.includes('--station') && file !== 'station-test.html') continue;
  const r = await build({ entryPoints: [entry], bundle: true, minify: true, format: 'iife', write: false, legalComments: 'inline' });
  const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  writeFileSync(file, readFileSync(page, 'utf8').replace('/*BUNDLE*/', () => js)); console.log('built', file, (js.length / 1024 | 0) + ' KB');
}
