// B29 and B30 share one City seed, identical collision data and draw order.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {hold,json,digest,save,src} from './idle-city-base.mjs';
import './passage-dom.mjs';
const prior=json('/tmp/astra-b29/paper/built.json'),stage=json('/tmp/astra-b30/lamps/built.json');
const probes=[102102,102103,105574,105576,105578],eye=[157.095,11.82,6808.726];
hold();
if(process.argv[2]==='measure'){
 const {load}=await import('./load.mjs'),L=await load('city',8),w=L.world,D=w.data.slice();
 const hash=v=>createHash('sha256').update(v).digest('hex');
 const changed=probes.map(i=>{const row=Array.from(D.slice(12*i,12*(i+1)));D.fill(0,12*i,12*(i+1));return row});
 const active=Array.from(w.lights.slice(218*12)),writes=[],baseWrites=[];
 for(const sky of [1.75,1.75,1.45,.55,.55,1.75]){
  const settings={sky};w.air?.(settings);
  const call=[];
  w.lamps(eye,(offset,data)=>{
   if(offset===218*48){active.splice(0,data.length,...data);call.push(data.length)}
   else {assert(offset+data.byteLength<=218*48);baseWrites.push([offset,hash(data)])}
  });
  writes.push({sky,call,rgb:active.filter((x,i)=>i%12>=4&&i%12<=6)});
 }
 const result={copies:w.copies,ranges:w.draws.length,lights:w.lights.length/12,instances:hash(D),solids:hash(JSON.stringify(w.solids)),draws:hash(JSON.stringify(w.draws)),bank:hash(w.lights.subarray(0,218*12)),baseWrites,writes,changed};
 console.log(JSON.stringify(result));
}else{
 const compare={};
 for(const [key,data] of [['before',prior],['after',stage]]){
  hold();assert.equal(digest(data.pages+'/city.html'),data.hash);
  const value=execFileSync(process.execPath,[process.argv[1],'measure'],{env:{...process.env,ROOT:data.root,GOMAXPROCS:'2'},encoding:'utf8'});
  const r=compare[key]=JSON.parse(value);
  console.log(key,r.copies,r.ranges,r.lights,r.writes.map(v=>v.call));
 }
 const {before:a,after:b}=compare;
 for(const k of ['copies','ranges','instances','solids','draws','bank','baseWrites'])assert.deepEqual(a[k],b[k],k);
 assert.equal(a.lights,221);assert.equal(b.lights,223);
 for(let i=0;i<5;i++){
  const x=a.changed[i],y=b.changed[i];
  if(i<2){assert.deepEqual(x.slice(0,8),y.slice(0,8));assert.equal(x[11],y[11]);continue}
  assert.deepEqual(x.slice(0,3),y.slice(0,3));
  assert(Math.abs(x[3]-y[3]-Math.PI/2)<1e-6);
  assert.deepEqual(x.slice(4,7).reverse(),y.slice(4,7));assert.equal(y[7],71);
 }
 assert.deepEqual(b.writes.map(r=>r.call),[[],[],[60],[60],[],[60]]);
 const night=b.writes[3].rgb;
 assert(night.length===15&&night.every(n=>n>0));
 for(const k of [0,1,5])assert(b.writes[k].rgb.every(n=>n===0));
 assert(b.writes[2].rgb.every((n,i)=>Math.abs(n-night[i]*.25)<.001));
 assert.deepEqual(b.writes[4].rgb,night);
 console.log('Same collision and draw lists, sign extents, tree phases and previous light uploads. Day off, dawn 25%, night full, stable on hold.');
 save(src+'/chunk/shots/city/B30/paper-check.json',{control:prior.hash,candidate:stage.hash,...compare});
}
