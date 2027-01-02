// Makes the drones playable in the biome library. Used by build.mjs: the Capital's own code, with the few parts that only hold in the Capital changed.
import { readFileSync } from 'fs'; import { dirname, join } from 'path'; import { fileURLToPath } from 'url';
const src = join(dirname(fileURLToPath(import.meta.url)), '..', 'src');
const change = (t, list) => { for (const [a, b] of list) { if (!t.includes(a)) throw new Error('drones: not found: ' + a.slice(0, 60)); t = t.replace(a, () => b); } return t; };
// main.js: the button works, you start on open ground, and R starts again (there is no station job here)
export const playable = t => "import { dropSpot } from './drop.js';" + change(t, [
  // Ease the orbit aperture down near street height. Free flight already
  // uses a pinhole lens. Leave distant compositions and drone optics alone.
  ['dist: cam.dist };', 'dist: cam.dist, lens: globalThis.__BIOME__==="future" ? S.lens*Math.min(1,(cam.dist/35)**2) : S.lens };'],
  ['me.stage = 3; const L = view(); pilot.hover(L.eye, dec(cam.yaw), -dec(cam.pitch), cam.fov);', 'me.stage = 3; const h = me.home = dropSpot({ W, land, cam: goal, eye: goal.dist ? view().eye : [goal.x, goal.y, goal.z] }); pilot.start(h.p, h.yaw);'],
  ['me.stage = 0; pilot.start(MISSION.spawn, -Math.PI / 2);', 'pilot.start(me.home.p, me.home.yaw);']]);
// land: the ground module of this kind of place, without the Capital's cave and canal
export const drones = land => ({ name: 'drones', setup(b) {
  b.onResolve({ filter: /^\.\/land\.js$/ }, a => /\/src\/(layers|reach|main)\.js$/.test(a.importer) ? { path: 'open-land', namespace: 'drones' } : undefined);
  b.onLoad({ filter: /.*/, namespace: 'drones' }, () => ({ contents: `export * from ${JSON.stringify(join(src, land))}; export const caveAt = () => null, inWell = () => false, edgeN = () => 0, edgeS = () => 0;`, loader: 'js', resolveDir: src }));
  // the Capital's mission quarter has its own exact floor plan; a biome stands on the same spot and must not inherit it
  b.onLoad({ filter: /src\/reach\.js$/ }, a => ({ contents: change(readFileSync(a.path, 'utf8'), [['const exact = (x, z) => Math.abs(x) < EDGE.x && z > EDGE.z[0] && z < EDGE.z[1];', 'const exact = () => false;'], ['const DRAWN = false;', 'const DRAWN = true;']]), loader: 'js', resolveDir: src }));
  b.onLoad({ filter: /src\/fleet\.js$/ }, a => ({ contents: change(readFileSync(a.path, 'utf8'), [["['R', 'station job'], ", "['R', 'start again'], "], ["['M', 'mute'], ['Esc', 'leave']];", "['R', 'start again'], ['M', 'mute'], ['Esc', 'leave']];"]]), loader: 'js', resolveDir: src }));
} });
