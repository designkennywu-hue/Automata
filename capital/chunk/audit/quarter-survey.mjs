// T-085. Inventory both branches against the exact same B25 control.
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {hold,save,json,digest,src} from './idle-city-base.mjs';
import './passage-dom.mjs';
hold();
const dir='/tmp/astra-b27/join',sources={base:'/tmp/astra-b25/union',hall:'/tmp/astra-b26/hall/end-uQLu9y',ward:'/tmp/astra-b26/ward/block-M7u6JC'};
const key=process.argv[2],path=name=>join(dir,name);
const norm=t=>t.map(Math.fround).join('|');
mkdirSync(dir,{recursive:true});
if(!key)for(const k of Object.keys(sources)){hold();execFileSync(process.execPath,[process.argv[1],k],{stdio:'inherit'})}
if(key){
 process.env.ROOT=sources[key]+'/capital';
 const {world:w}=await (await import('./load.mjs')).load('city',8);
 const D=w.data,F=w.lights;
 const fleet=digest(process.env.ROOT+'/src/fleet.js');
 assert.equal(fleet,digest(src+'/src/fleet.js'));
 const a={fleet,n:D.length/12,draws:w.draws.length,lights:F.length/12,leases:w.retail.length};
 if(key==='base'){
  writeFileSync(path('rows.bin'),D);writeFileSync(path('lights.bin'),F);
  save(path('base.json'),a);process.exit(0)
 }
 const raw=f=>{const b=readFileSync(path(f));return new Float32Array(b.buffer,b.byteOffset,b.length/4)};
 const base=raw('rows.bin'),lamps=raw('lights.bin'),end=key==='hall'?w.listen.first:w.linenFinish.start;
 const diff=(x,y,i)=>{for(let j=12*i;j<12*i+12;j++)if(x[j]!==y[j])return true;return false};
 const changed=[],materials=[],ground=[],lamp=[],areas={};
 for(let i=0;i<end;i++)if(diff(D,base,i)){
  changed.push(i);
  if(D.subarray(i*12,i*12+7).every((v,j)=>v===base[12*i+j]))materials.push(i);
  if(D[12*i+1]<10.34)ground.push(i);
 }
 for(let i=0;i<Math.min(lamps.length,F.length)/12;i++)if(diff(F,lamps,i))lamp.push(i);
 const span=(name,ids)=>{
  const x=ids.map(i=>D[12*i]),z=ids.map(i=>D[12*i+2]);
  if(ids.length)areas[name]=[Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z)];
 };
 const selected=new Set(changed);
 const extent=(lo,hi)=>Array.from({length:hi-lo},(_,j)=>j+lo);
 if(key==='hall'){
  const m=json(process.env.ROOT+'/src/chunk/listen.json');
  a.cut=m.cut.map(q=>q.i);a.edit=m.edits.map(q=>q.i);
  a.volumes=Object.keys(m.volumes).length;a.rails=Object.keys(m.rails).length;a.surfaces=Object.keys(m.patches);
  a.groundCut=m.cut.filter(t=>t.r[1]<10.34).map(t=>t.i);
  a.pieces=m.data.length/12;a.lightAdd=m.lights.length/12;
  span('native',[...a.cut,...changed]);
 }else{
  span('home',extent(end,w.schoolLanes.first));span('school',extent(w.schoolLanes.first,a.n));
  a.home=w.schoolLanes.first-end;a.school=a.n-w.schoolLanes.first;
  a.groundParts=w.schoolLanes.parts.filter(t=>t.r[1]<10.34).length;
  a.dusk=w.linenDusk;
 }
 const map=new Map();
 for(let i=0;i<D.length/12;i++)if(i<end&&!selected.has(i)){
  const s=norm(D.subarray(i*12,i*12+12));map.set(s,i);
 }
 const target=json(sources.hall+'/capital/src/chunk/listen.json');
 if(key==='ward'){
  a.redirects=[];a.missing=[];
  for(const t of [...target.cut,...target.edits]){
   const i=t.i;
   if(!diff(D,base,i)&&norm(D.subarray(i*12,i*12+12))===norm(t.r))continue;
   const newId=map.get(norm(t.r));
   if(newId!=null)a.redirects.push([i,newId]);else a.missing.push([i,t.mesh]);
  }
 }
 save(path(key+'.json'),{...a,end,changed,materials,ground,lamp,areas});
 console.log(key,a.n,end,a.lights,changed.length,lamp.length,areas);
 process.exit(0);
}
const base=json(path('base.json')),hall=json(path('hall.json')),ward=json(path('ward.json'));
const d=new Set(ward.changed),ld=new Set(ward.lamp);
const touch={rows:[...new Set([...hall.changed,...hall.cut,...hall.edit])].filter(x=>d.has(x)),lights:hall.lamp.filter(x=>ld.has(x))};
console.log('common',touch.rows.length,touch.rows.slice(0,14),touch.lights,'redirect',ward.redirects.length,'missing',ward.missing.length,ward.missing.slice(0,5));
save(path('inputs.json'),{sources,base,hall,ward,touch});
