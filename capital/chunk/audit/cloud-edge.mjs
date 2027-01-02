// node chunk/audit/cloud-edge.mjs [seed]. Check the road graph from
// actual segment endpoints, then the surfaces occupied by each route.
// Use cloud-portals.mjs for the expressways and cloud-journey.mjs for
// full traversals with the machine, including the two park previews.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {corridors} from '../../src/chunk/cloud-land.js';
import {frame} from '../../src/chunk/room-sites.js';
const seed=Number(process.argv[2]||8);
const {world:w,W,VERT,INDEX,MESH}=await load('towers',seed);
const {plots,roads,spans,trees,instances,triangles,ramps}=w.valley;
const {abs,min,max,hypot,ceil}=Math;
const issues=[];
const check=(ok,...msg)=>{if(!ok)issues.push(msg)};
const streets=roads.filter(r=>r.kind!=='spur');
const graph=streets.map(()=>new Set()),reached=new Set();
const clear=corridors(w.H.lines),front=corridors(streets);
let ground=0,walks=0,passages=0;
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
function gap([x,z],{xz:[[a,b],[c,d]],half}){
  const dx=c-a,dz=d-b,t=min(1,max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
  return hypot(x-a-dx*t,z-b-dz*t)-half;
}
for(const [i,r] of streets.entries()){
  const [a,b]=r.xz;
  if(r.kind==='junction'){
    const cut=w.T.valleyCuts.find(c=>abs(c.x-a[0])<.005&&abs(c.z-a[1])<.005);
    assert(cut,'Missing kerb cut');
    reached.add(i);
    for(let u=-r.half+.5;u<r.half;u+=.25){
      for(let k=-4;k<=4;k++){
        const x=cut.x+u,z=cut.z+u*cut.slope+k*.5*cut.side,h=W.floor(x,z,10.22,.16);
        check(abs(h-10.02)<.04&&!W.solid(x,z,10.268,12.34),'kerb',x,z,h);
        passages++;
      }
    }
  }
  for(const [j,q] of streets.entries())if(j<i){
    const d=min(gap(a,q),gap(b,q),...q.xz.map(p=>gap(p,r)));
    if(d<=.02){graph[i].add(j);graph[j].add(i)}
  }
  const n=ceil(hypot(a[0]-b[0],a[1]-b[1])/2.5);
  for(let j=0;j<=n;j++){
    // Stop 1 cm inside the open end so rounding at the last vertex
    // cannot sample grass or the face of the sub-base outside the road.
    const inset=.01/hypot(a[0]-b[0],a[1]-b[1]);
    const [x,z]=lerp(a,b,min(1-inset,max(inset,j/n))),h=W.floor(x,z,10.195,.18);
    check(abs(h-10.05)<.047,'street',i,x,z,h);
    check(!W.solid(x,z,10.27,12.47),'obstruction',i,x,z);
    ground++;
  }
}
for(const i of reached)for(const j of graph[i])reached.add(j);
for(const [i,r] of streets.entries())check(reached.has(i),'isolated street',i,r.xz);
for(const {a,b,width} of spans){
  for(const side of [-1,1]){
    let last;
    for(let z=a[1]-7;z<b[1]+7;z+=.12){
      const x=a[0]+side*(width*.5-1.39),h=W.floor(x,z,10.24,.23);
      check(abs(h-10.1)<.102&&(!last||abs(h-last)<.12)&&!W.solid(x,z,10.32,12.3),'walk',x,z,h);
      last=h;walks++;
    }
  }
}
const homes=plots.filter(p=>!p.works).length;
function separate(p,q){
  if(abs(p.x-q.x)>68||abs(p.z-q.z)>68)return true;
  for(const [a,b] of [[p,q],[q,p]]){
    const f=frame(a.x,10,a.z,a.a),corners=b.corners.map(pt=>f.local(...pt));
    for(let j=0;j<2;j++)for(const sign of [-1,1])
      if(corners.every(pt=>sign*pt[j]>(j?a.depth:a.width)*.5))return true;
  }
  return false;
}
for(const [i,p] of plots.entries()){
  const f=frame(p.x,10,p.z,p.a);
  const [x,z]=f.at(p.entry[0],p.offset);
  check(front(x,z)<-p.street*.5+.02,'front',p.address,x,z);
  for(const c of p.corners){
    check(abs(w.plan.ground.at(...c).y-10)<.044&&clear(...c)>5,'foundation',p.address,c);
  }
  for(let j=0;j<i;j++)check(separate(p,plots[j]),'overlapping parcels',i,j);
}
const edges=new Map();
let faces=0;
for(const draw of w.draws.filter(d=>d.mesh.startsWith('landCloud'))){
  const {first,count}=MESH[draw.mesh];
  for(let i=first;i<first+count;i+=3){
    const tri=INDEX.slice(i,i+3);
    const [a,b,c]=tri.map(j=>j*6);
    const area=(VERT[b+2]-VERT[a+2])*(VERT[c]-VERT[a])-(VERT[c+2]-VERT[a+2])*(VERT[b]-VERT[a]);
    assert(area>0,'Inverted terrain');
    faces++;
    for(let j=0;j<3;j++){
      const x=tri[j],y=tri[(j+1)%3],key=min(x,y)*VERT.length+max(x,y);
      edges.set(key,(edges.get(key)||0)+1);
    }
  }
}
assert.equal(faces,triangles);
for(const [key,count] of edges)if(count!==2){
  const a=Math.floor(key/VERT.length)*6,b=(key%VERT.length)*6;
  assert(count===1&&((VERT[a]===VERT[b]&&abs(VERT[a])===6656)||
    (VERT[a+2]===VERT[b+2]&&abs(VERT[a+2]-6800)===6656)),'Open terrain edge');
}
assert(w.data.every(Number.isFinite));
if(seed===8){
  assert.equal(spans.length,4);assert.equal(ramps.length,6);
  assert(homes>=320&&plots.length-homes>=110);
}
console.log({seed,homes,works:plots.length-homes,trees,faces,instances,total:w.copies,
  segments:streets.length,reached:reached.size,spans:spans.length,ramps:ramps.length,
  ground,walks,passages,issues:issues.length});
if(issues.length){
  console.log(issues.slice(0,45),issues.at(-1));
  assert.fail('Surface or access check failed');
}
