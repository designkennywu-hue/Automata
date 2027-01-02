// node chunk/audit/kipos-visibility.mjs coast /tmp/kipos size=448x252 range=300
// Compare static main-pass submissions with and without the aperture tests.
// The independent rasterizer draws without occlusion shortcuts.
import {strict as assert} from 'node:assert';
import {world as w,render,instance,views,MESH,VERT,INDEX} from './geometry.mjs';
import {drawRanges,markRanges} from '../../src/draw-ranges.js';
import {profile} from './view-cost.mjs';
import {load} from './load.mjs';

const f=w.interiors.find(t=>t.keys.includes('kpdoor')),ranges=drawRanges(w,MESH,VERT,INDEX,true).filter(d=>d.hiddenFrom);
assert(ranges.length&&ranges.every(d=>d.near&&!d.mover&&!d.fixed&&d.live===undefined));
const shots=Object.fromEntries(Object.entries(views).filter(([k,v])=>v.dist===0&&Math.hypot(v.x-f.x,v.z-f.z)<90));
const probes=[[0,3.91,1.4],[-1.926,1.252,1.61],[-1.62,-2.64,.986],
  [2.076,-2.951,1.58],[3.17,-.866,1.328],[1.918,2.311,1.666],[-.113,-1.681,1.483],[5.073,-1.335,1.376],[-.53,-6.42,2.112],[-5.126,4.91,1.53],[1.26,5.013,1.72],[3.722,6.028,1.88]];
for(const [i,[u,v,h]] of probes.entries()){
  const [x,z]=f.at(u,v);
  for(let j=0;j<4;j++)shots['turn'+i+'-'+j]={x,z,y:f.y+h,dist:0,yaw:f.a*180/Math.PI+90*j,
    fov:99,pitch:[4,11,-9,0][j]};
}
let checked=0,held=0;
for(const [key,cam] of Object.entries(shots)){
  assert.equal(cam.dist,0);
  markRanges(ranges,cam.x,cam.y,cam.z,Math.max(.6,.36/Math.tan(cam.fov*Math.PI/360)));
  render(cam);
  const ids=new Set(instance);
  for(const d of ranges){
    if(d.eyeHidden)held++;
    for(let i=d.first;i<d.first+d.count;i++)if(ids.has(i)){
      assert(!d.eyeHidden,key+' lost '+d.mesh+' '+i);checked++;
    }
  }
}
assert(checked&&held);
console.log(Object.keys(shots).length,'views,',checked,'visible object checks,',held,'occluded group samples');

// Use a fresh scene so the geometry reference remains available for inspection.
const scene=await load('coast');
function run(){
  const counts={};
  profile(scene,'coast',{breakdown:({view,triangles,calls})=>{counts[view]=[triangles,calls]}});
  return counts;
}
const after=run();
for(const d of scene.world.draws)delete d.hiddenFrom;
const before=run(),totals=[[0,0],[0,0]];
let changed=0;
for(const [k,b] of Object.entries(before)){
  const a=after[k];
  if(a[0]===b[0]&&a[1]===b[1])continue;
  assert(a[0]<=b[0],k);
  for(let i=0;i<2;i++){totals[0][i]+=b[i];totals[1][i]+=a[i]}
  changed++;
}
assert(changed>0&&totals[1][0]<totals[0][0]&&totals[1][1]<totals[0][1]);
console.log({changed,views:Object.keys(before).length,before:totals[0],after:totals[1]});
