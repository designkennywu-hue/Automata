// Builds one biome's world in node, with the same swaps the page build makes, and hands back its drawing data, its collision and the drones.
import { build } from 'esbuild'; import { readFileSync, mkdtempSync, rmSync } from 'fs'; import { tmpdir } from 'os'; import { dirname, join } from 'path'; import { fileURLToPath, pathToFileURL } from 'url'; import { future } from '../../src/chunk/future-look.js';
const here = join(dirname(fileURLToPath(import.meta.url)), '../..'), root = process.env.ROOT || here, src = join(root, 'src'); // ROOT: audit another copy of the capital folder
const { drones } = await import(pathToFileURL(join(root, 'chunk/drones.mjs')));
// Compile a control for the tile-order comparison without changing the
// selected biome, camera set, visibility code or source tree.
const unpacked={name:'unpacked',setup(b){
  b.onLoad({filter:/\/chunk\/tile-order\.js$/},()=>({
    contents:'export function orderTiles(){} export const placementOrder=d=>d;',loader:'js'
  }));
}};
export async function load(name, testSeed, {plainTiles=false,closedShop=false,jobSeed=process.env.BIOME_JOB_SEED}={}) {
  const page = name === 'town' ? ['chunk/land.js', 'chunk/index.js', 7] : name === 'suburb' ? ['chunk/vale.js', 'chunk/suburb.js', 7] : ['chunk/flat.js', 'chunk/library.js', 8], [LAND, PAGE, seed] = page;
  globalThis.location = { search: /^(city|town|suburb)$/.test(name) ? '' : '?biome=' + name, hash: '' };
  if(testSeed != null)globalThis.location.search+=(location.search?'&':'?')+'seed='+testSeed;
  if(jobSeed!=null){
    if(!/^[123]$/.test(String(jobSeed)))throw Error('Expected a job seed of 1, 2 or 3');
    globalThis.location.search+=(location.search?'&':'?')+'jobSeed='+jobSeed;
  }
  if(closedShop)globalThis.location.search+=(location.search?'&':'?')+'shop=closed';
  const swap = { name: 'swap', setup(b) { b.onResolve({ filter: /^\.{1,2}\/land\.js$/ }, a => a.importer.includes('/chunk/') || /\/src\/(layers|reach|main)\.js$/.test(a.importer) ? undefined : { path: join(src, LAND) }); b.onLoad({ filter: /src\/square\.js$/ }, a => ({ contents: readFileSync(a.path, 'utf8').replace('const plan = buildCity({', 'const plan = (globalThis.__around || buildCity)({'), loader: 'js', resolveDir: src })); b.onLoad({ filter: /src\/shaders\.js$/ }, a => ({ contents: future(readFileSync(a.path, 'utf8')), loader: 'js', resolveDir: src })); } };
  const dir = mkdtempSync(join(tmpdir(), 'solid-')), out = join(dir, 'w.mjs');
  await build({ stdin: { contents: `export { canopyMesh } from './chunk/trees.js'; export { dress } from './chunk/dress.js'; export { inhabit, walkingPace } from './chunk/interiors.js'; export { buildSquare } from './${PAGE}'; export { height } from './${LAND}'; export { VERT, INDEX, MESH } from './meshes.js'; export { reach } from './reach.js'; export { cameraCollision } from './camera-collision.js'; export { grounds } from './ground.js'; export { dropSpot } from './drop.js'; export { cardboard } from './cardboard.js'; export * as skin from '${join(here, '../drone/src/skin.js')}'; export * as crawl from '../../drone/src/crawl.js'; export * as solid from '../../drone/src/solid.js'; export * as prowl from '../../drone/src/prowl.js'; export * as rover from '../../drone/src/rover.js'; export * as car from '../../drone/src/car.js'; export * as dash from '../../drone/src/dash.js';`, resolveDir: src }, bundle: true, platform: 'node', format: 'esm', outfile: out, logLevel: 'error', plugins: [drones(LAND), swap, ...(plainTiles?[unpacked]:[])] });
  const L = await import(pathToFileURL(out)); rmSync(dir, { recursive: true, force: true });
  const t0=performance.now(), world=L.buildSquare(testSeed ?? seed);
  if(name==='town'||name==='suburb')L.dress(world);
  const land=(x,z)=>name==="town" ? world.ground(x,z) : world.foundationGround ? world.foundationGround(x,z) : Math.max(L.height(x,z), world.plan.ground.at(x,z)?.y ?? -400);
  L.inhabit(world,name,land);
  const t1=performance.now(), W=L.reach(world,null,land), B=L.grounds(W);
  return { ...L, world, W, B, ms: [t1 - t0, performance.now() - t1].map(Math.round) };
}
