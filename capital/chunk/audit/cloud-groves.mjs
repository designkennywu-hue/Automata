// From capital/ run node chunk/audit/cloud-groves.mjs [seed]
// Check uploaded placements and both LODs against the rendered terrain.
// 'cost' covers static projected triangle submissions, not WebGPU timing.
import assert from 'node:assert/strict';
import {load} from './load.mjs';
import {profile} from './view-cost.mjs';
import {corridors} from '../../src/chunk/cloud-land.js';
const seed=+(process.argv[2]??8),scene=await load('towers',seed);
const {world:w,MESH,VERT,INDEX}=scene;
const {mouths,roads,plots}=w.valley;
const clear=corridors(w.H.lines),street=corridors(roads,86);
const roots={cloudCanopy:0,cloudEmergent:0,cloudRegrowth:0};
const names=Object.keys(roots),counts={},feet={};
for(const name of names)for(const suffix of ['','~']){
  const key=name+suffix,{first,count}=MESH[key];
  counts[key]=count/3;
  let min=Infinity,max=-Infinity;
  feet[key]=[];
  for(let j=first;j<first+count;j++){
    const off=INDEX[j]*6;
    for(let k=0;k<6;k++)assert(Number.isFinite(VERT[off+k]));
    min=Math.min(min,VERT[off+1]);max=Math.max(max,VERT[off+1]);
    if(VERT[off+1]<.013)feet[key].push(VERT.slice(off,off+3));
  }
  assert(min<=.012&&max>=.986&&max<=1.05,`${key} height ${min}.. ${max}`);
}
let n=0,s=0,g=0,minInset=Infinity,maxInset=0;
for(const d of w.draws){
  if(!names.includes(d.mesh))continue;
  g++;
  for(let i=d.first;i<d.first+d.count;i++){
    const [x,y,z,rot,width,h,depth,bits]=w.data.subarray(12*i,12*i+8);
    assert(bits===31&&Number.isFinite(rot)&&h>1&&width>0&&depth>0);
    const inset=w.plan.ground.at(x,z).y-y;
    minInset=Math.min(minInset,inset);maxInset=Math.max(maxInset,inset);
    assert(inset>.16&&inset<1.15,`root ${x},${z} inset ${inset}`);
    // Check actual vertices of the trunk ring or shrub base, including
    // the leaf shader's tiny dimension variation as well as its yaw.
    const c=Math.cos(rot),s0=Math.sin(rot);
    const e=(w.data[12*i+11]*7.313+width*.617+h*.291+depth*.473)%1;
    for(const key of [d.mesh,d.mesh+'~']){
      const anchored=feet[key].some(([a,b,c0])=>{
        const u=a*(width+.03*e),v=c0*(depth+.03*e);
        return y+b*(h+.01*e)<w.plan.ground.at(x+c*u+s0*v,z+c*v-s0*u).y;
      });
      assert(anchored,`${key} suspended at ${x},${z}`);
    }
    const r=.63*Math.max(width,depth);
    assert(clear(x,z)>r+8&&street(x,z)>r+5,`road clearance ${x},${z}`);
    for(const b of plots)if(Math.abs(b.z-z)<r+b.depth+b.width+20)
      assert(Math.hypot(x-b.x,z-b.z)>Math.hypot(b.width,b.depth)*.5+r+12);
    for(const p of mouths){
      const a=(x-p.x)*p.dx+(z-p.z)*p.dz,b=Math.abs((x-p.x)*p.dz-(z-p.z)*p.dx);
      if(a<40+r&&a> -49-r)assert(b>p.half+15+r,`portal ${x},${z}`);
    }
    if(z>8110)s++;else{assert(z<5520);n++;}
    roots[d.mesh]++;
  }
}
assert(n&&s&&Object.values(roots).every(Boolean));
const cost={};
profile(scene,'towers',{breakdown:({view,costs})=>{
  cost[view]=names.reduce((t,name)=>t+(costs.get(name)||0),0);
}});
const views=Object.entries(cost).sort((a,b)=>b[1]-a[1]);
console.log({seed,roots,north:n,south:s,drawGroups:g,minInset,maxInset,counts,
  views:views.length,mean:Math.round(views.reduce((s,v)=>s+v[1],0)/views.length),
  peak:views.slice(0,5),lvdesk:cost.lvdesk,viaduct:cost.viaduct,ravine:cost.ravine});
