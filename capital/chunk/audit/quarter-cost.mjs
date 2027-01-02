// B27. Reconcile settled GPU counters for each matched camera.
// node chunk/audit/quarter-cost.mjs [--verify] from capital. No scene rebuild.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const base=new URL('../shots/',import.meta.url);
const city='city/B27/', wall='wall/B27-frame/';
const read=file=>readFileSync(new URL(file,base));
const json=file=>JSON.parse(read(file));
const n=x=>x.toLocaleString('en-US');
const pair=v=>v.map(n).join(' / ');
const diff=(a,b)=>a.map((x,i)=>x-b[i]);
const signed=v=>v.map(x=>(x>0?'+':'')+n(x)).join(' / ');
import {verify,capture} from './quarter-capture.mjs';
const both=keys=>keys.flatMap(k=>k.startsWith('school')?[k,k+'Night']:[k+'-day',k+'-night']);
const groups=[
 ['Arcade','hall','city',both(['arcade10','arcadeNear','arcadeBend','listenStreet','listenTix'])],
 ['School and Linen Court','school','city',both(['stage07','schoolair','schoolLane','lnMain','lnEntry','junction','drumCourt'])],
 ['Garrison Wall','paired-control','after-BCYNie',['crossSeat','crossSeatNight','crossStand','crossStandNight']]
];
const first=capture(city+'city','arcade10-day');
for(const patch of [{adaptive:true},{inner:[960,540]},{engine:[12,1]},{errors:['device lost']},{last:{...first.last,eye:[1,1]}}])
 assert.throws(()=>verify({...first,...patch},'city','arcade10-day'));
assert.deepEqual(json(city+'city/starts.json').slots,{arcade10:223,schoolLane:217,lnStreet:216});
const lines=['# B27 · Matched WebGPU captures','',
'Each pair shows triangles / draw calls. The last settled frame of each capture ran at 1920 × 1080 with adaptive resolution disabled. Each total reconciles with the engine. The before and after pictures link to both captures. The final column links to the separate near shadow, wide shadow and bounce counts, including the observed peak frame. A peak is a single observation. These counters give no frame-time or GPU memory verdict.',''];
for(const [title,left,right,keys] of groups){
 const prefix=right==='city'?city:wall;
 const rel=right==='city'?'':'../../wall/B27-frame/';
 const pairs=keys.map(key=>({key,l:capture(prefix+left,key),r:capture(prefix+right,key)}));
 const {l,r}=pairs[0];
 const tri=pairs.toSorted((a,b)=>b.r.last.eye[0]-a.r.last.eye[0])[0];
 const calls=pairs.toSorted((a,b)=>b.r.last.eye[1]-a.r.last.eye[1])[0];
 lines.push('## '+title,'',
 'The runtime inventory changed from '+n(l.copies)+' to '+n(r.copies)+' instance rows and '+n(l.ranges)+' to '+n(r.ranges)+' draw ranges. The highest main-camera triangle count was '+n(tri.r.last.eye[0])+' at '+tri.key+'. The highest main-camera draw count was '+n(calls.r.last.eye[1])+' at '+calls.key+'.','',
 '| Camera | Before | After | Main change | Near shadow change | Pass data |','|---|---:|---:|---:|---:|---|');
 for(const {key,l:a,r:b} of pairs){
  for(const [p,q] of [[a,l],[b,r]])assert.deepEqual([p.copies,p.ranges],[q.copies,q.ranges]);
  const ref=rel+left+'/'+key, next=rel+right+'/'+key;
  lines.push('| '+key+' | ['+pair(a.last.eye)+']('+ref+'.jpg) | ['+pair(b.last.eye)+']('+next+'.jpg) | '+signed(diff(b.last.eye,a.last.eye))+' | '+signed(diff(b.last.nearShadow,a.last.nearShadow))+' | [Before]('+ref+'.passes.json) · [After]('+next+'.passes.json) |');
 }
 lines.push('');
 console.log(title,pairs.length,tri.key,tri.r.last.eye,calls.key,calls.r.last.eye);
}
const station=['exchangePlatform','exchangeGround','exchangeLink','exchangeRoof'];
for(const key of station)capture(wall+'station',key);
console.log('Checked 28 matched pairs, four station views, three button IDs, and five invalid capture tests.');
const file=new URL(city+'passes.md',base);
if(process.argv.includes('--verify'))assert.equal(readFileSync(file,'utf8'),lines.join('\n'));
else writeFileSync(file,lines.join('\n'));
