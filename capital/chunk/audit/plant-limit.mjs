// T-089. Time the most that removing planting submissions could possibly
// save. This deliberately incomplete picture is never an art candidate.
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync,existsSync} from 'node:fs';
import {snapshot} from './junction-block-base.mjs';
import {digest,hold,json,read,replaceOnce,save} from './idle-city-base.mjs';
import {guarded} from './ward-ledger-stage.mjs';
const base='/tmp/astra-b28/linen',dest='/tmp/astra-b29/plant';
const source=base+'/capital',engine='/src/engine.js',pages=dest+'/pages';
const ref=json(base+'/stage.json');
assert.equal(digest(base+'/pages/city.html'),ref.pageHash);
const before=read(source+engine);
const edits=[
 ['const draws = drawRanges(world, MESH, VERT, meshIndices);',
  'const draws = drawRanges(world, MESH, VERT, meshIndices);\n  for(const d of draws) d.plantProbe=/^(leaf|pine|bush|turf|shrub|crown|sapling|grassClump)/.test(d.mesh);'],
 ['function draw(cam, time) { const fx = out.fx;', 'function draw(cam, time) { const drawStart=performance.now(); const fx = out.fx;'],
 ['if (d.r && !keep(d)) continue;', 'if (d.r && !keep(d)) continue;\n        if (keep===inView && out.omitPlants && d.plantProbe) continue;'],
 ['const measured=sample?.submit(performance.now(),drawn,batches,W,H);','const drawStop=performance.now(); const measured=sample?.submit(drawStop,drawn,batches,W,H,drawStop-drawStart);'],
 ['frameSample: null, drawOf:', 'frameSample: null, plantLimit:29, omitPlants:false, drawOf:']
];
const after=edits.reduce((t,[a,b])=>replaceOnce(t,a,b),before);
assert.equal(edits.toReversed().reduce((t,[a,b])=>replaceOnce(t,b,a),after),before);
assert(after.includes('solids(p, seen, 110, inView)'));
assert(after.indexOf('out.omitPlants')<after.indexOf("const low = MESH[d.mesh + '~']"));
if(process.argv.includes('--self-test')){console.log('Verified reversible, camera-only private switch');process.exit(0)}
hold();
if(!existsSync(dest)){
 const root=snapshot(dest,source);
 writeFileSync(root+engine,after);mkdirSync(pages);
}
assert.equal(read(dest+'/capital'+engine),after);
await guarded(['chunk/build.mjs','city',pages],{cwd:dest+'/capital'});
save(dest+'/stage.json',{source,original:digest(source+engine),trial:digest(dest+'/capital'+engine),page:digest(pages+'/city.html'),control:ref.pageHash});
console.log('Private diagnostic',pages);
