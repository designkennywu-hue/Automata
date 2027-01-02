// T-104. Compare the island and the Paper and Ink versions of City at
// the same seed. Stage the unaltered stall before any detail changes.
import './passage-dom.mjs';
import {read,save,src,json,digest,hold,replaceOnce} from './idle-city-base.mjs';
import {snapshot} from './junction-block-base.mjs';
import {guarded} from './ward-ledger-stage.mjs';
import {mkdirSync,mkdtempSync,writeFileSync,readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
hold();
const dir='/tmp/astra-b40/join';
const main=json('/tmp/astra-b36/kiln/built.json'),side=json('/tmp/astra-b38/island/latest.json');
const base=json(src+'/chunk/shots/city/B28/stage.json');
const sha=buffer=>createHash('sha256').update(buffer).digest('hex');
import {match} from './viaduct-map.mjs';
if(process.argv[2]==='inventory'){
 const {load}=await import('./load.mjs'),L=await load('city',8),w=L.world;
 const file=dir+'/'+process.argv[3],D=w.data.subarray(0,12*w.copies);
 const active=w.lights.slice(),updates=[];
 const point=[60.412,12.3,6807.642];
 for(const sky of [1.75,.55,.55,1.75]){
  const events=[];
  w.air({sky},0,point,0);
  w.lamps(point,(offset,t)=>{
   assert(offset+t.byteLength<=active.byteLength);
   active.set(t,offset/4);events.push([offset/48,t.byteLength/48,sha(t)]);
  });
  updates.push(events);
  if(updates.length===2)writeFileSync(file+'.night',active);
 }
 const positions=match(Buffer.from(D.buffer,D.byteOffset,D.byteLength)).map(({current:id,mesh})=>{
  const d=w.draws.find(d=>id>=d.first&&id<d.first+d.count);
  assert.equal(d.mesh,mesh);
  return [id,d.mesh,...D.slice(id*12,id*12+12)];
 });
 writeFileSync(file+'.rows',D);writeFileSync(file+'.day',w.lights);
 save(file+'.json',{instances:w.copies,ranges:w.draws.length,lamps:w.lights.length/12,
   solids:w.solids.length,rows:sha(D),lights:sha(w.lights),updates,positions,stall:w.printStall});
}else{
 mkdirSync(dir,{recursive:true});
 function inspect(name,root,pages,hash){
  assert.equal(digest(pages+'/city.html'),hash);
  execFileSync(process.execPath,[process.argv[1],'inventory',name],{cwd:src,
    env:{...process.env,ROOT:root,GOMAXPROCS:'2'},encoding:'utf8'});
  const result=json(dir+'/'+name+'.json');
  console.log(name,result.instances,result.ranges,result.lamps,result.solids,result.stall?.count);
  return result;
 }
 function compare(a,b){
  const f={};
  for(const kind of ['rows','day','night']){
   const x=readFileSync(dir+'/'+a+'.'+kind),y=readFileSync(dir+'/'+b+'.'+kind);
   assert(x.length%48===0&&y.length%48===0);
   const changed=[];
   for(let i=0;i<Math.min(x.length,y.length);i+=48)
    if(!x.subarray(i,i+48).equals(y.subarray(i,i+48)))changed.push(i/48);
   f[kind]={changed,first:x.length/48,extra:(y.length-x.length)/48};
  }
  return f;
 }
 const original=inspect('common','/tmp/astra-b28/linen/capital',base.pages,base.pageHash);
 const paper=inspect('paper',main.root,main.pages,main.hash);
 const island=inspect('island',side.root,side.pages,side.pageHash);
 const changes={paper:compare('common','paper'),island:compare('common','island')};
 for(const [k,v] of Object.entries(changes))
  console.log(k,Object.entries(v).map(([f,m])=>[f,m.changed.length,m.extra]));
 assert.deepEqual(paper.positions,original.positions);
 assert.deepEqual(island.positions,original.positions);
 assert.equal(changes.island.rows.changed.length,0);
 assert.equal(changes.island.rows.extra,island.stall.count);
 assert.equal(changes.island.day.extra,6);
 save(dir+'/inventory.json',{changes,original,paper,island});
 if(!process.argv.includes('--join'))process.exit(0);
 const folder=mkdtempSync(dir+'/plain-'),root=snapshot(folder,main.root),pages=folder+'/pages';
 const file='/src/chunk/interiors.js',source=read(side.root+file),target=read(root+file);
 const block=source.slice(source.indexOf('function printStall('),source.indexOf('function recoat('));
 const a=source.indexOf('printStall(world,'),b=source.indexOf(');',a)+2;
 assert(a>0&&b>a&&block.startsWith('function printStall(')&&block.endsWith('}\n'));
 assert(!target.includes('function printStall(')&&target.includes('function duskBank('));
 const call=source.slice(a,b);
 const at=target.indexOf('paperStreet(world,');
 const end=target.indexOf('}',target.indexOf(');',at));
 assert(at>0&&end>at);
 const anchor=target.slice(at,end);
 assert.equal(target.split(anchor).length,2);
 const joined=block+replaceOnce(target,anchor,anchor+call);
 assert.equal(joined.slice(block.length).replace(call,''),target);
 writeFileSync(root+file,joined);
 mkdirSync(pages);hold();
 await guarded(['chunk/build.mjs','city',pages],{cwd:root,env:{...process.env,GOMAXPROCS:'2'}});
 const hash=digest(pages+'/city.html'),trial=inspect('plain',root,pages,hash);
 const diff=compare('paper','plain');
 assert.deepEqual(trial.positions,paper.positions);
 assert.equal(diff.rows.extra,island.stall.count);
 assert.equal(diff.rows.changed.length,0);
 assert.equal(diff.day.extra,6);
 assert.equal(diff.night.changed.length,0);
 assert.equal(trial.ranges,paper.ranges+1);
 for(const kind of ['rows','day','night']){
  const append=(key,n)=>readFileSync(dir+'/'+key+'.'+kind).subarray(-n*48);
  const n=kind==='rows'?island.stall.count:6;
  assert(append('plain',n).equals(append('island',n)),kind);
 }
 save(dir+'/plain-build.json',{root,pages,hash,control:main.hash,stall:side.pageHash,trial,diff});
}
