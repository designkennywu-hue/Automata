// Run with node check-environment.mjs from capital. No files are written.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { roadReserve } from './src/road-reserve.js';
import { junctions } from './src/junctions.js';
import { frontageType } from './src/canal-frontage.js';
import { buildSquare } from './src/square.js';
import { MESH, VERT, INDEX } from './src/meshes.js';
import map from './src/canal-map.json' with { type:'json' };

function checkPlan() {
  const source=JSON.parse(readFileSync(new URL('./skeleton/versions/streets.json',import.meta.url)));
  assert.equal(map.version,3);
  assert.equal(map.records.length,map.lots.length/9);
  assert.equal(map.streets.length+map.perimeter.length,source.st.length);
  let cursor=0;
  for(const [first,count,service] of map.records){
    assert.equal(first,cursor);
    assert(count>=3&&service>0&&service<count);
    cursor+=2*count;
  }
  assert.equal(cursor,map.rings.length);
  assert.equal(map.lotPlan.length*3,map.lots.length);
  for(let i=0;i<map.lotPlan.length;i+=3) {
    const lot=source.lots[map.lotPlan[i]], block=map.blocks[map.lotPlan[i+1]];
    assert.equal(block[4],lot[2]);
    assert.equal(block[3],source.faces[source.blocks[lot[2]].f].t);
    assert.equal(map.lots[i*3+6],lot[0]);
    assert.equal(map.lots[i*3+5],lot[1]);
    assert.equal(map.lotPlan[i+2],lot[4]);
  }
  for(const [width,p,m,b,k,f,o,id] of map.streets) {
    const s=source.st[id];
    assert.deepEqual([width,p.length,m,b,k,f,o],[s.w,s.p.length,s.m,s.b,s.k,s.f??null,s.o??null]);
  }
  assert.equal(map.streets.filter(s=>s[0]<9).length,4419);
  const type=(use,store=false)=>frontageType(use,store,false,2,10,18,4);
  assert.deepEqual([0,1,2,3,5].map(u=>type(u)),['walkup','market','shop','office','yard']);
  assert.equal(type(0,true),'shop');
  assert.equal(frontageType(0,false,true,1,20,23,5),'steps');
}

function checkCuts() {
  const surface=roadReserve(), below=roadReserve();
  const at=(x,z)=>[x,x*.2+z*.1,z];
  // Overlapping perpendicular ribbons in opposite winding. The four
  // remaining corners of the sloped square have a combined plan area of 48.
  surface.add(at(-1,-7),at(1,-7),at(1,7),at(-1,7));
  surface.add(at(-7,-2),at(-7,2),at(7,2),at(7,-2));
  assert(surface.contains(0,0) && !below.contains(0,0));
  let area=0,run=0;
  const emit=(_,a,b,c)=>{
    for(const [x,y,z] of [a,b,c]) assert(Math.abs(y-at(x,z)[1])<1e-6);
    area+=Math.abs((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]))/2;
  };
  surface.surface(emit,'grass',at(-5,-5),at(5,-5),at(5,5));
  surface.surface(emit,'grass',at(-5,-5),at(-5,5),at(5,5));
  surface.curb((_,a,b)=>run+=Math.abs(b[0]-a[0]),at(-5,4),at(5,4),.18);
  assert(Math.abs(area-48)<1e-6 && Math.abs(run-8)<1e-6);
  const T=roadReserve();
  const roads=[[-40,0],[40,0],[0,40]].map(p=>({p:[[0,0],p],half:5}));
  junctions(roads,6,()=>0,T.add);
  assert(T.contains(0,6) && T.contains(6,0) && !T.contains(0,-6));
}

// Rasterize the generated triangles at 2 m intervals. Compare the highest
// lawn and street in the same layer, ignoring the underlying filler tar.
function checkGrass() {
  const areas=[[9,-1722,1048],[10,-1644,1020],[32,-831,5272],[33,636,5278],
    [38,-684,1407],[28,-2472,6439],[4,-1411,2684],[20,-3230,2171],[5,-1864,679],[36,-1457,2837]];
  const tiles=areas.map(([id,x,z])=>({
    id,x:x-250+.43,z:z-250+.27,y:id===32||id===33?-320:0,
    lawn:new Float32Array(62500).fill(-Infinity),road:new Float32Array(62500).fill(-Infinity)
  }));
  for(const [name,{first,count}] of Object.entries(MESH)) {
    if(!/street(lawn|side|local|main|wide|lane|market|bridge|node)/.test(name)) continue;
    const grass=name.includes('streetlawn');
    for(let i=first;i<first+count;i+=3) {
      const a=INDEX[i]*6,b=INDEX[i+1]*6,c=INDEX[i+2]*6;
      const x=VERT[a],z=VERT[a+2],dx=VERT[b]-x,dz=VERT[b+2]-z,ex=VERT[c]-x,ez=VERT[c+2]-z;
      const det=dx*ez-dz*ex;
      if(Math.abs(det)<.0001) continue;
      const left=x+Math.min(0,dx,ex),right=x+Math.max(0,dx,ex);
      const top=z+Math.min(0,dz,ez),bottom=z+Math.max(0,dz,ez);
      for(const t of tiles) {
        if(right<t.x || left>t.x+498 || bottom<t.z || top>t.z+498) continue;
        const data=grass?t.lawn:t.road;
        for(let j=Math.max(0,Math.ceil((top-t.z)/2));j<250 && t.z+j*2<=bottom;j++)
          for(let k=Math.max(0,Math.ceil((left-t.x)/2));k<250 && t.x+k*2<=right;k++) {
            const X=t.x+k*2-x,Z=t.z+j*2-z,u=(X*ez-Z*ex)/det,v=(dx*Z-dz*X)/det;
            if(u<0 || v<0 || u+v>1) continue;
            const h=VERT[a+1]*(1-u-v)+VERT[b+1]*u+VERT[c+1]*v;
            if(Math.abs(h-t.y)<80) data[j*250+k]=Math.max(h,data[j*250+k]);
          }
      }
    }
  }
  let sampled=0;
  for(const t of tiles) {
    let hits=0;
    for(let i=0;i<t.road.length;i++) if(Number.isFinite(t.road[i])) {
      hits++;
      const diff=t.lawn[i]-t.road[i];
      assert(!(diff>.01 && diff<1),'Grass above road in spot '+t.id+' at '+[t.x+(i%250)*2,t.z+Math.floor(i/250)*2]);
    }
    assert(hits>100,'Insufficient road coverage in spot '+t.id);
    sampled+=hits;
  }
  console.log('Road samples',sampled,'across',tiles.length,'spot checks');
}

checkPlan();
checkCuts();
const start=performance.now(), world=buildSquare();
console.log('Generation ms',Math.round(performance.now()-start),'instances',world.copies);
assert(world.data.every(Number.isFinite) && VERT.every(Number.isFinite));
const {families,rejected,shut,count}=globalThis.DEEPLOG;
assert.equal(Object.values(rejected).reduce((a,b)=>a+b),shut);
assert.equal(count.reduce((a,b)=>a+b)+shut,map.lots.length/9);
for(const key of ['shop','market','office','walkup','steps']) assert(families[key]>0,key);
console.log({families,rejected});
for(const surface of ['streetlane','streetmarket','streetbridge'])
  assert(world.draws.some(d=>d.mesh.startsWith('streetc'+surface) && d.r>0 && MESH[d.mesh].count>0));
checkGrass();
