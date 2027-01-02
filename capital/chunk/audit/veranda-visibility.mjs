// node chunk/audit/veranda-visibility.mjs oldtown /tmp/verandas size=448x252 range=300
// Compare static main-pass submissions with and without the aperture tests.
// The independent rasterizer draws without occlusion shortcuts.
import {strict as assert} from 'node:assert';
import {world as w,render,instance,views,MESH,VERT,INDEX} from './geometry.mjs';
import {drawRanges,markRanges} from '../../src/draw-ranges.js';
import {profile} from './view-cost.mjs';
import {load} from './load.mjs';

const f=w.verandas,ranges=drawRanges(w,MESH,VERT,INDEX,true).filter(d=>d.hiddenFrom);
assert(ranges.length&&ranges.every(d=>d.near&&!d.mover&&!d.fixed&&d.live===undefined));
const shots=Object.fromEntries(Object.entries(views).filter(([k])=>k.startsWith('cv')));
const probes=[[-2.167,-2.449,1.28],[-2.167,-3.278,1.07],[-4.133,-1.036,1.67],[-2.226,-7.11,1.51],
  [2.129,-1.865,1.435],[3.295,-3.567,1.624],[2.756,-7.18,1.85],[4.26,-2.68,1.347],
  [2.21,-2.568,4.75],[2.276,-3.25,4.862],[3.665,-1.128,4.632],[3.13,-7.26,4.66],
  [-2.246,-2.634,4.505],[-2.116,-3.156,4.938],[-2.78,-1.12,4.62],[-2.451,-6.972,4.83]];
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
const scene=await load('oldtown');
function run(){
  const counts={};
  profile(scene,'oldtown',{breakdown:({view,triangles,calls})=>{counts[view]=[triangles,calls]}});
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
