// Validate the actual atlas writes and corresponding physical screens. This
// exercises the production text placement without claiming GPU raster quality.
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {lettering,directoryFaces} from '../../src/chunk/room-signs.js';
const jobs=[['city',8],['towers',8],['suburb',7],...process.argv.slice(2).map(s=>['city',Number(s)])];
let count=0,halls=0;
for(const [biome,seed] of jobs){
  const {world:w}=await load(biome,seed);
  const f=w.interiors.find(r=>r.tenants?.length);
  if(!f){
    assert(biome==='city'&&seed!==8,'Default centre missing');
    console.log(biome,seed,'No supported shopping centre');
    continue;
  }
  halls++;
  const height=w.interiors.some(r=>r.type==='office'&&r.volume)?2304:w.interiors.some(r=>r.type==='home')?1792:1280;
  const lines=[],ctx={save(){},restore(){},fillRect(){},fillText(s,x,y,z){lines.push([s,x,y,z]);}};
  lettering(ctx,w);
  const names=lines.splice(0).map(r=>r[0]);
  directoryFaces(ctx,w,height);
  const at=height-256,cols=f.volume.levels,rows=f.tenants.length/(cols*2);
  assert(lines.every(([,x,y,z])=>x>=0&&x+z<=1024&&y>=at&&y<height));
  const boards=new Set();
  for(const d of w.draws){
    if(!d.tenant||d.mesh!=='box')continue;
    for(let j=d.first*12;j<(d.first+d.count)*12;j+=12){
      const D=w.data,id=D[j+11];
      if(D[j+7]!==71||![72,73].includes(id))continue;
      const [u,v]=f.local(D[j],D[j+2]);
      assert(Math.abs(v-3.065)<.003&&Math.abs(Math.abs(u)-3.826)<.003);
      assert.equal(id,u<0?72:73);boards.add(id);
    }
  }
  assert.equal(boards.size,2);
  for(const t of f.tenants){
    assert.equal(t.name,names[t.sign]);
    assert(!/取件/.test(t.name),'Wrong collection-point sign in shop');
    const u=(t.side<0?0:512)+45+t.level*477/cols;
    const v=at+83+(t.index+.5)*166/rows;
    const label=lines.filter(([,x,y])=>Math.hypot(x-u,y-v)<.001);
    assert.equal(label.length,1);
    assert.equal(label[0][0],t.name);
    count++;
  }
  console.log(biome,seed,f.tenants.length,'shops in',cols,'levels, both boards match');
}
console.log({maps:jobs.length,halls,labels:count});
