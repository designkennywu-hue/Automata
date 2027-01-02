// node chunk/audit/job-support.mjs [city|towers [1|2|3]]
// Independent checks of the optional job rooms. No exports or images written.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname} from 'node:path';
import {load} from './load.mjs';
import {roundTrip} from './civic-routes.mjs';

const script=fileURLToPath(import.meta.url),[name,n]=process.argv.slice(2),seed=Number(n);
const round=(k,x)=>typeof x==='number'?+x.toFixed(5):x;
const close=(a,b)=>Math.abs(a-b)<.0007;
const mm=d=>+(1000*d).toFixed(3);
if(!n){
  for(const biome of name?[name]:['city','towers'])for(const k of [1,2,3])
    execFileSync(process.execPath,[script,biome,String(k)],{stdio:'inherit'});
  process.exit(0);
}
assert(['city','towers'].includes(name)&&[1,2,3].includes(seed));
const hooks=JSON.parse(readFileSync(new URL('../../src/chunk/'+name+'-hooks.json',import.meta.url)));
assert.equal(hooks.mapSeed,8);
const expected=hooks.variants.find(v=>v.jobSeed===seed).rooms;
const L=await load(name,8,{jobSeed:seed}),{world:w,B,W,skin,VERT,INDEX,MESH}=L;
const D=w.data;
const rooms=w.interiors.filter(f=>f.cleanup);
assert.equal(rooms.length,expected.length);

// Use the audit rasterizer's per-pixel winning instance at 1080p. Point it
// at an existing directory. As an import it neither saves images nor logs.
process.env.BIOME_JOB_SEED=String(seed);
process.argv=[process.execPath,script,name,dirname(script),'seed=8','size=1920x1080','range=40'];
const image=await import('./geometry.mjs');
assert(Buffer.from(D.buffer,D.byteOffset,D.byteLength).equals(Buffer.from(image.world.data.buffer,image.world.data.byteOffset,image.world.data.byteLength)),'Render rows changed');
const shapes=new Map();
function collect(f){
  const rows=[];
  for(const d of w.draws){
    if(!d.tenant||d.mover||!MESH[d.mesh]?.count)continue;
    for(let id=d.first;id<d.first+d.count;id++){
      const k=id*12,[u,v]=f.local(D[k],D[k+2]),y=D[k+1]-f.y;
      if(Math.abs(u)>6||v>3.65||v< -7||y>2||y<-.6)continue;
      if(!shapes.has(d.mesh)){
        const {first,count}=MESH[d.mesh];
        shapes.set(d.mesh,skin.shell(VERT,INDEX,first,count));
      }
      const s=skin.stand(shapes.get(d.mesh),...D.subarray(k,k+7));
      rows.push({id,mesh:d.mesh,u,v,y,width:s.w,h:s.h,d:s.d,s,lo:s.y0-f.y,hi:s.y1-f.y});
    }
  }
  return rows;
}
function glassChecks(f,rows,pixels){
  const gaps=[],cupPixels=[],stacks=[],rack=[];
  const find=(mesh,u,v,y)=>rows.find(o=>o.mesh===mesh&&close(o.u,u)&&close(o.v,v)&&close(o.y,y));
  for(const glass of f.cleanup.items.filter(i=>i.kind==='glass')){
    const {u,v}=glass;
    const mat=rows.find(o=>o.mesh==='box'&&close(u,o.u)&&Math.abs(v-o.v)<o.d/2&&close(o.y,1.046));
    const trays=rows.filter(o=>o.mesh==='box'&&close(o.u,-1.621)&&close(o.width,.516)&&close(o.v,mat.v)).sort((a,b)=>a.y-b.y);
    assert.equal(trays.length,3);
    if(!stacks.length)stacks.push(...trays.slice(1).map((o,j)=>mm(o.lo-trays[j].hi)));
    const parts=[trays[2],mat,find('cyl',u,v,1.055),find('cyl',u,v,1.067),find('inCup',u,v,1.137)];
    // Test a line 4 mm off axis through the drawn surfaces. This avoids
    // holes along the lathed mesh's centre while staying inside the stem.
    const [x,z]=f.at(u+.004,v);
    const bounds=parts.map(o=>{
      const hits=[];skin.levels(o.s,x,z,o.s.y0-.001,o.s.y1+.001,y=>hits.push(y));
      // Cylinders are open underneath. Their bottom rim, not a missing
      // end cap, bears on the support. Probe it on the mesh's +Z axis.
      if(o.mesh==='cyl'){
        const rim=[o.s.px+o.s.si*o.d/2,o.s.pz+o.s.co*o.d/2];
        const below=parts[parts.indexOf(o)-1];
        const lower=[];
        skin.levels(below.s,...rim,below.s.y0-.001,below.s.y1+.001,y=>lower.push(y));
        assert(lower.some(y=>Math.abs(y-o.s.y0)<.00001));
        hits.push(o.s.y0);
      }
      assert(hits.length>=2,'Missing surfaces on '+o.id);
      return [Math.min(...hits),Math.max(...hits)];
    });
    const chain=bounds.slice(1).map(([lo],k)=>mm(lo-bounds[k][1]));
    assert(chain.every(g=>Math.abs(g)<.01),'Broken foot or stem');
    assert.equal(Math.round(mm(bounds.at(-1)[0]-bounds[0][1])),91);
    gaps.push(chain);cupPixels.push(pixels.get(parts.at(-1).id)||0);
  }
  for(const x of [-3.497,-2.793]){
    const basket=find('box',x,-2.967,.915);
    const plates=rows.filter(o=>o.mesh==='inRackPlate'&&Math.abs(o.u-x)<.24&&close(o.v,-2.967));
    rack.push(plates.map(o=>mm(o.lo-basket.hi)));
  }
  return {glassSeamsMM:gaps,bowlPixels:cupPixels,trayGapsMM:stacks,rackAndWasherMM:rack};
}
// Selected physical components, grouped by their registered item. Pixel
// counts are lower bounds when e.g. cup handles or printed lines are omitted.
function visible(f,rows,pixels){
  const measures={};
  for(const item of f.cleanup.items){
    if(item.action==='avoid')continue;
    const {u,v,y,kind,id}=item;
    const matches=rows.filter(o=>{
      const x=Math.abs(o.u-u),z=Math.abs(o.v-v),d=Math.abs(o.y-y),at=x<.001&&z<.001;
      if(kind==='cup')return at&&o.mesh==='inCup'&&d<.001;
      if(kind==='keepsake')return at&&o.mesh==='inHoop'&&d<.001;
      if(kind==='bottle')return at&&o.mesh==='cyl'&&o.y>=y-.001&&o.y<y+.39;
      if(kind==='chair')return at&&o.mesh==='inStool';
      if(kind==='spill'||kind==='grease')return /^in(Wick|Spill)/.test(o.mesh)&&at&&d<.007;
      if(kind==='dirty bowls'||kind==='bowls'||kind==='bowl')return at&&o.mesh==='inDish'&&o.y>=y-.001&&o.y<y+.45;
      if(kind==='cups')return x<=.12&&z<=.141&&o.mesh==='inCup'&&d<.001;
      if(kind==='glass')return at&&['inCup','cyl','inHoop'].includes(o.mesh)&&o.y>=y-.001&&o.y<y+.21;
      if(kind==='public handout')return at&&o.mesh==='box'&&d<.013&&close(o.width,.187);
      if(kind==='wrapper and crumbs')return at&&o.mesh==='box'&&d<.001&&close(o.width,.292);
      if(kind==='food'&&f.type==='party')return x<=.18&&z<.001&&d<.001&&['inDish','box'].includes(o.mesh);
      return at&&d<.001;
    });
    if(!matches.length)continue;
    measures[id]=matches.reduce((n,o)=>n+(pixels.get(o.id)||0),0);
  }
  return measures;
}
function movement(f,hook){
  const pad=w.infrastructure.find(o=>o.id===hook.service.id);
  assert.equal(w.interiors[pad.site],f);
  const stops=[];
  for(const stop of f.cleanup.stops){
    const {u,v,id}=stop,record=hook.stops.find(o=>o.id===id);
    const start=f.local(pad.x,pad.z);
    const path=[start,[f.route[0][0],start[1]],f.route[1]];
    if(f.type!=='office')path.push(f.route[2]);
    if(f.type!=='party')path.push([0,id==='bins'?2.87:v]);
    path.push([u,v]);
    assert.deepEqual(JSON.parse(JSON.stringify(path,round)),record.route);
    const trip=roundTrip(L,f,path,pad.y);
    assert.equal(+trip.offset.toFixed(5),record.offset);
    assert(trip.offset+L.prowl.PROWL.radius<=pad.radius);
    let solid=0;
    for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
      const [x,z]=f.at(u+i*.05,v+j*.05);
      if(W.solid(x,z,f.y+.09,f.y+1.3))solid++;
    }
    const [x,z]=f.at(u,v);B.select([x,f.y+.95,z]);
    const wall=L.prowl.wall(B,[x,f.y+.95,z],1.05,f.y-.43);
    stops.push({id,offset:record.offset,solid,turn:!wall});
    if(f.type==='party')assert(!wall);
    if(f.type==='office')assert.equal(solid,0);
  }
  return {trips:stops.length,worst:Math.max(...stops.map(s=>s.offset)),
    blocked:stops.filter(o=>o.solid).map(o=>o.id),turnCandidates:stops.filter(o=>!o.turn).map(o=>o.id)};
}
for(const f of rooms){
  const hook=expected.find(h=>h.id===f.property.id);
  for(const k of ['seed','story','zones','items'])
    assert.deepEqual(JSON.parse(JSON.stringify(f.cleanup[k],round)),hook[k]);
  const key={party:'jobParty',quick:'jobTray',office:'jobOffice'}[f.type];
  const cam=w.shotsExtra[key],eye=[cam.x,cam.y,cam.z];
  const shift=Math.hypot(...L.cameraCollision(W)(eye,eye).map((n,i)=>n-eye[i]));
  assert(shift<.001);
  image.render(cam);
  const pixels=new Map();
  for(const id of image.instance)if(id>=0)pixels.set(id,(pixels.get(id)||0)+1);
  const rows=collect(f);
  console.log(JSON.stringify({name,seed,key,eyeHeight:cam.y-f.y,shift,items:visible(f,rows,pixels),
    ...(f.type==='quick'?glassChecks(f,rows,pixels):{}),...movement(f,hook)},round));
}
