// Read small saved outputs only. Summarise the standard scans and the
// supplementary local walk, keeping both event counts and matched rays.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';
import {out,after,before,read,json,write,audit,available,flag} from './passage-city-stage.mjs';
const proof=f=>JSON.parse(read(f).split('\n').find(t=>t.startsWith('proof ')).slice(6));
const state=dir=>({
 solid:proof(dir+'/scan-solid.log'),local:proof(dir+'/scan-local.log'),
 qa:json(dir+'/qa.json'),overlap:json(dir+'/scan-overlap.json'),
 repeat:json(dir+'/scan-repeat.json'),replay:json(dir+'/replay.json'),
});
const a=state(before),b=state(after),drive=json(after+'/drives.json'),test=json(out+'/dash-check.json');
assert.deepEqual(a.solid,b.solid);
assert.deepEqual(a.overlap.samples,b.overlap.samples);
assert.deepEqual(a.overlap.counts,b.overlap.counts);
assert.deepEqual(a.repeat,b.repeat);
for(let i=0;i<2;i++){
 if(process.env.PASSAGE_RECHECK==='wash'){
  // The two line sets used to hit collision before visible geometry
  // under the drum. Require a strict improvement on those exact surfaces.
  const {bands}=json(out+'/../kit.json');
  const expected=i?[29.51,13.01]:[29.51];
  assert.equal(a.replay[i].ghosts.length,expected.length);
  for(const [j,{p:[x,y,z],ta,tb}] of a.replay[i].ghosts.entries()){
   const ring=bands.find(({row})=>Math.abs(row[1]-expected[j])<.001);
   assert(ring&&Math.abs(ring.row[1]-y)<.001&&ta>tb+.35);
   const radius=Math.hypot(x-ring.row[0],z-ring.row[2]);
   assert(radius>4.65&&radius<5.85*Math.cos(Math.PI/28));
  }
  assert.deepEqual(b.replay[i].ghosts,[]);
  assert.deepEqual(b.replay[i].holes,[]);
 }else assert.deepEqual(a.replay[i].ghosts,b.replay[i].ghosts);
 assert.deepEqual(a.replay[i].holes,b.replay[i].holes);
}
assert.equal(test.controlPeak,0);
assert.equal(a.local.n,3000);assert.equal(b.local.n,3000);
assert.deepEqual(drive.issues,[]);assert.deepEqual(b.qa.issues,[]);
const trips=Object.values(drive.drives),sum=key=>trips.reduce((n,t)=>n+t[key],0);
const retain=({copies,draws,triangles,lightSlots,leases,currentLeases,droneRanges,infrastructure})=>({copies,draws,triangles,lightSlots,leases,currentLeases,droneRanges,infrastructure});
const summary={
 before:retain(a.qa),after:retain(b.qa),trims:json(out+'/changes.json').trims,
 template:{overlap:a.overlap.counts,repeat:a.repeat.counts},
 inherited:{fullSolidIdentical:true,overlapCountsAndSamplesIdentical:true,repeatOutputIdentical:true},
 full:a.solid,extraLocal:{before:a.local,after:b.local,matchedRays:{before:a.replay,after:b.replay},dash:test},
 cargo:{trips:trips.length,sweeps:sum('sweeps'),columns:sum('columns'),maxEnd:Math.max(...trips.map(t=>t.far)),maxReturn:Math.max(...trips.map(t=>t.back)),nearbyTriangles:drive.nearby}
};
write(out+'/results.json',summary);
console.log(summary.before,summary.after,summary.cargo);
if(flag('sheet')){
 available();
 const file=out+'/pairs.mjs',pairs=read(audit+'/passage-end-pairs.mjs')
  .replace('/tmp/astra-b16/passages',out)
  .replace('B15   /   Through passages','Frozen City   /   Existing buildings')
  .replace('B16   /   Destinations','T-052   /   Source fit');
 writeFileSync(file,pairs);execFileSync(process.execPath,[file]);
}
