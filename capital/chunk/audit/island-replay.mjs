// Replay the two independent random-walk streams against both scenes.
// A new surface can change the next ray's origin even at an unchanged seed.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {json,save,src,read,hold,digest} from './idle-city-base.mjs';
import {truth} from './truth.mjs';
import './passage-dom.mjs';
const dir='/tmp/astra-b29/island',out=src+'/chunk/shots/city/B29';
const cases=json(out+'/island.json'),roots=json(dir+'/latest.json');
const key=process.argv[2],side=process.argv[3];
hold();
if(key){
 const {load}=await import('./load.mjs');
 const w=await load('city',8),{B,world,solid}=w,V=truth(w),V2=truth(w,[6,8,10],true);
 const text=read(src+'/chunk/audit/solid.mjs');
 const slice=(a,b)=>{const i=text.indexOf(a),j=text.indexOf(b,i+1);assert(i>=0&&j>i);return text.slice(i,j)};
 const init=slice('  let s=12345;','  const P=(world.places');
 const step=slice('  function drop(){','  const starts=[],lines=');
 const check=slice('    const a=V.ray(o,d,40)','    at=a||null;');
 const advance=slice('  let at=drop(),age=0;','  if(now()>=lineEnd)return incomplete(\'lines\',n,rays,\'timeout \'+rayMs+\' ms\');\n  const post=');
 const input=key===side?null:json(dir+'/'+side+'-rays.json');
 const walker=input?'for(const [seed,...values] of input){s=seed;const o=values.slice(0,3),d=values.slice(3,6);'+check+'}':advance;
 const f=new Function('B','V','V2','solid','input',init+step+
  'const spots=[[60.41,6807.64],[61.3,6797.2]],spread=13,now=()=>performance.now(),lineEnd=now()+180000,rays=3000;'+
  'const holes=[],ghosts=[],lines=[],log=(list,type,p)=>list.push({ray:n,type,p});let n=0,H=0,G=0;'+
  walker+'return {lines,holes,ghosts};');
 const r=f(B,V,V2,solid,input);
 assert.equal(r.lines.length,3000);
 // Cross-replays keep the exact inputs, but a visible new object may
 // legitimately change the recorded hit distances at the end of a row.
 assert.equal(createHash('sha256').update(JSON.stringify(input??r.lines)).digest('hex'),cases[side].solid.hash);
 if(input)assert.deepEqual(r.lines.map(row=>row.slice(0,7)),input.map(row=>row.slice(0,7)));
 if(!input)save(dir+'/'+side+'-rays.json',r.lines);
 console.log(JSON.stringify({holes:r.holes,ghosts:r.ghosts}));
}else{
 const report={};
 assert.equal(digest(roots.source+'/../pages/city.html'),cases.before.page);
 assert.equal(digest(roots.root+'/../pages/city.html'),cases.after.page);
 for(const side of ['before','after']){
  const pair=report[side]={};
  for(const key of [side,side==='before'?'after':'before']){
   hold();const env={...process.env,ROOT:key==='before'?roots.source:roots.root,GOMAXPROCS:'2'};
   pair[key]=JSON.parse(execFileSync(process.execPath,[process.argv[1],key,side],{env,encoding:'utf8'}));
   console.log('stream',side,'page',key,'holes',pair[key].holes.length,'ghosts',pair[key].ghosts.length);
  }
  assert.equal(pair[side].ghosts.length,cases[side].solid.G);
  assert.equal(pair[side].holes.length,cases[side].solid.H);
  assert.deepEqual(pair.before,pair.after);
 }
 save(out+'/island-replay.json',report);
}
