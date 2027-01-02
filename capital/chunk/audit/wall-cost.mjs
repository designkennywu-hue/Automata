// Replay the actual selected eye meshes. No browser, shader, world or controller edits.
// ROOT=/tmp/astra-b12/station/after-9ZtX4f/capital node chunk/audit/wall-cost.mjs > wall.json
import assert from 'node:assert/strict';
import {load} from './load.mjs';
import {profile} from './view-cost.mjs';
import {submissions,evaluate} from './park-occlusion.mjs';
import {readFileSync} from 'node:fs';
function classify(label){
  if(label.startsWith('arms_'))return 'equipment';
  if(label.startsWith('wlow'))return 'low city';
  if(label.startsWith('wk'))return 'back wall';
  if(label.startsWith('wmblock'))return 'upper blocks';
  if(label.startsWith('wmbig'))return 'landmarks';
  if(label.startsWith('ws'))return 'stacked housing';
  if(label.startsWith('wh'))return 'hall';
  if(label.startsWith('wf'))return 'front wall';
  if(label==='box'||label==='cyl')return label;
  return 'other';
}
// Only rasterize the visible concrete skins. Keeping the small trim, railings,
// signs and everything animated out of the blocker set makes this a lower estimate.
function opaque(label,flags,w,h,d){
  if((flags&~16)===195)return 'tower';
  if(/^wlow.*(wall|pale)$/.test(label)&&![7,15,6,8,10,14,11].includes(flags&15))return 'architecture';
  if(label==='box'&&Math.min(w,d)>=6&&h>=18&&[0,1,65,129,193,194].includes(flags&~16))return 'architecture';
}
function resolveGroup(row,aggregate){
  const n=row.triangles,skip=row.entirelyHidden+row.entirelyOutside;
  assert(skip===0||skip===n);
  aggregate.candidates+=skip;
  aggregate.submitted+=n;
  aggregate.remaining+=n-skip;
}
function empty(){return {submitted:0,candidates:0,remaining:0}}
function check(){
  const test=empty();
  for(const [triangles,entirelyOutside,entirelyHidden] of [[12,12,0],[70,0,70],[60,0,0]])
    resolveGroup({triangles,entirelyOutside,entirelyHidden},test);
  assert.deepEqual(test,{submitted:142,candidates:82,remaining:60});
  assert.throws(()=>resolveGroup({triangles:12,entirelyOutside:12,entirelyHidden:12},test));
  assert.equal(opaque('box',195,8,9,8),'tower');
  assert.equal(opaque('wlowgiant1wall',0,8,9,8),'architecture');
  assert(!opaque('wlowgiant1glow',7,8,9,8));
  assert(!opaque('wkrail',0,6,19,8));
  assert(!opaque('box',0,4,19,8));
}
check();
if(process.argv.includes('--self-test')){console.log('PASS distinct full instances, double count rejection, concrete and light checks');process.exit(0)}
const N=8,L=await load('wall',N),rows=[];
const overall=profile(L,'wall',{breakdown({view,triangles,calls,costs}){
  const groups={};
  for(const [label,t] of costs){let k=classify(label);groups[k]=(groups[k]||0)+t;}
  assert.equal(Object.values(groups).reduce((a,b)=>a+b,0),triangles);
  rows.push({view,triangles,calls,groups});
}});
if(process.argv.includes('--frozen')){
  const previous=JSON.parse(readFileSync(new URL('../shots/wall/B12/revised-cost.json',import.meta.url)));
  assert.deepEqual(overall,previous);
}
// A group can be skipped without affecting any other output only once.
// Count the deliberately optimistic limit too. If even removing visible
// groups fails the requested budget, do not install a renderer hook.
const trial=process.argv.includes('--trial');
// Never grant a saving for a mover or an in-flight draw. Its transform
// can change between the CPU pass and the actual eye submission.
const dynamic=L.world.draws.filter(d=>/^(arms_|wlow)/.test(d.mesh)&&(d.mover||d.live!==undefined));
const excluded={records:dynamic.length,meshes:[...new Set(dynamic.map(d=>d.mesh))]};
if(trial)console.error('Retained dynamic draws',excluded.records,excluded.meshes.slice(0,4));
const requested=process.argv.slice(2).filter(x=>!x.startsWith('--')),views=[];
for(const view of requested.length?requested:['neon','gate','exchangeGate','exchangePlatform','exchangeAir']){
  const scene=submissions(L,view,'wall');
  const buckets={},draws={},mesh={},bands={};
  const ref=rows.find(v=>v.view===view);
  for(const {label} of scene.calls){const key=classify(label);draws[key]=(draws[key]||0)+1;}
  // Sensitivity test: only large slab boxes are allowed to hide anything.
  // No object in the scene actually gets removed.
  const simple=evaluate(L,scene,0,{classify,opaque:(name,f,w,h,d)=>
    name==='box'&&(f&~16)===195&&Math.min(w,d)>=4&&h>=8?'tower':null});
  const footprint={},allowed=new Set(['low city','equipment']);
  // The raster pass ignores zero-index meshes. Keep these calls in the
  // ceiling, never give them an occlusion saving.
  function group(label,t,skip){
    const k=classify(label),p=footprint[k]??={calls:0,triangles:0,candidates:0,candidateTriangles:0};
    p.calls++;p.triangles+=t;
    if(skip){p.candidates++;p.candidateTriangles+=t;}
  }
  if(trial)for(const d of scene.calls)if(!d.mesh.count)group(d.label,0,false);
  const stats=evaluate(L,scene,1,{classify,opaque,onGroup:trial?group:undefined,onInstance(label,distance,row){
    const k=classify(label),band=distance<150?'near':distance<600?'middle':'far';
    resolveGroup(row,buckets[k]??=empty());resolveGroup(row,mesh[label]??=empty());
    resolveGroup(row,((bands[k]??={})[band]??=empty()));
  }});
  if(trial){
    for(const [k,row] of Object.entries(footprint))assert.equal(row.calls,draws[k]);
    const total=(key,keys=Object.keys(footprint))=>keys.reduce((n,k)=>n+footprint[k][key],0);
    assert.equal(total('calls'),ref.calls);assert.equal(total('triangles'),ref.triangles);
    assert.equal(total('candidates'),stats.fullCalls);assert.equal(total('candidateTriangles'),stats.callTriangles);
    const possible=Object.fromEntries(['calls','triangles','candidates','candidateTriangles'].map(k=>[k,total(k,[...allowed])]));
    stats.trial={excluded,footprint,possible,meets:possible.candidates>=1500&&possible.candidateTriangles>=3000000};
    console.error(view,possible);
  }
  assert.equal(ref.triangles,stats.total.triangles);
  assert.equal(simple.total.entirelyOutside,stats.total.entirelyOutside);
  assert(simple.total.hidden<=stats.total.hidden);
  assert(simple.total.entirelyHidden<=stats.total.entirelyHidden);
  assert(simple.fullCalls<=stats.fullCalls);
  assert(simple.callTriangles<=stats.callTriangles);
  stats.largeSlabOnly={total:simple.total,pixels:simple.pixels,fullCalls:simple.fullCalls,
    callTriangles:simple.callTriangles,occluders:simple.occluders};
  assert.equal(ref.calls,Object.values(draws).reduce((a,b)=>a+b,0));
  for(const [k,b] of Object.entries(buckets)){
    const family=stats.groups[k];
    assert.equal(b.submitted,family.triangles);
    assert.equal(b.candidates,family.entirelyHidden+family.entirelyOutside);
  }
  const top=score=>Object.entries(mesh).sort((a,b)=>b[1][score]-a[1][score]).slice(0,20);
  views.push({...stats,draws,buckets,bands,largest:top('remaining'),rejected:top('candidates')});
  console.error(view,ref.triangles,stats.total.entirelyHidden,stats.total.entirelyOutside,stats.fullCalls,stats.callTriangles);
}
console.log(JSON.stringify({overall,rows,views},null,2));
