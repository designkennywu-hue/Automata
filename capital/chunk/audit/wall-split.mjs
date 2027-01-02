// T-045. Pair the GPU's firstIndex + indexCount with the meshes created by
// the exact same private builder. Never change a shader, draw or game page.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {nodeFirst} from './wall-probe-ranges.mjs';
const area='/tmp/astra-b15/station/after-SepjMF',base='/tmp/astra-b15/attribution';
const modes=['eye','nearShadow','farShadow','bounce','other'];
const json=p=>JSON.parse(readFileSync(p));
const family=l=>{
 const keys=[['arms_','equipment'],['wlow','low city'],['wmblock','upper blocks'],['wmbig','landmarks'],
  ['wk','back wall'],['ws','stacked housing'],['wh','hall'],['wf','front wall'],['drone','drones'],
  ['person','crowd'],['clump','crowd'],['dot','crowd'],['speck','crowd'],['exchange','station'],['wall','wall']];
 return keys.find(([p])=>l.startsWith(p))?.[1]??l.replace(/[0-9]+.*$/,'').replace(/~$/,'');
};
function opaque(label,flags,w,h,d){
 if((flags&~16)===195)return 'tower';
 if(/^wlow.*(wall|pale)$/.test(label)&&![7,15,6,8,10,14,11].includes(flags&15))return 'architecture';
 if(label==='box'&&Math.min(w,d)>=6&&h>=18&&[0,1,65,129,193,194].includes(flags&~16))return 'architecture';
}
const entry=()=>({calls:0,triangles:0});
function add(q,t,n=1){q.calls+=n;q.triangles+=t;}
function same(q,p){assert.equal(q.triangles,p[0]);assert.equal(q.calls,p[1]);}
function decode(trace,catalog,offsets){
 const calls=[],passes={},visible=entry(),all=entry(),unmatched=[];
 for(const p of modes){
  const a=trace.ranges[p],tot=entry();assert.equal(a.length%5,0);
  for(let i=0;i<a.length;i+=5){
   const [index,n,first,count,offset]=a.slice(i,i+5);
   assert.equal(offset,0);assert.equal(n%3,0);
   const pick=catalog.get(index+':'+n),t=n/3*count;
   if(!pick)unmatched.push([index,n]);
   // The browser inserts one instance per optional drone part. Later
   // world-space visibility tests use the offline instance buffer.
   const local=offsets?nodeFirst(first,count,offsets):first;
   if(local===null)assert.equal(pick?.label,'drone browser part');
   calls.push({p,first:local??first,count,triangles:t,label:pick?.label??'unknown',mesh:pick?.mesh});
   if(p!=='other')add(visible,t);
   add(tot,t);add(all,t);
  }
  same(tot,trace[p]);passes[p]=tot;
 }
 same(visible,trace.totals);
 const d=trace.ranges.screen,s=entry();
 assert.equal(d.length%2,0);
 for(let i=0;i<d.length;i+=2){const t=d[i]/3*d[i+1];add(s,t);add(all,t);}
 passes.screen=s;
 return {calls,passes,hud:visible,all,unmatched};
}
function test(){
 const empty={eye:[30,2],nearShadow:[9,1],farShadow:[0,0],bounce:[0,0],other:[2,1],totals:[39,3],
 ranges:{eye:[31,15,10,2,0,61,30,20,2,0],nearShadow:[81,9,80,3,0],farShadow:[],bounce:[],other:[61,6,1,1,0],screen:[3,1,6,5]}};
 const decoded=decode(empty,new Map());
 assert.deepEqual(decoded.all,{calls:6,triangles:52});
 assert.equal(decoded.unmatched.length,4);
 assert.throws(()=>decode({...empty,totals:[39,2]},new Map()));
 console.log('Checked merged ranges, instancing, missing far and bounce, separate motion and screen work');
}
test();
const bounds={firstInstance:8,parts:4};
assert.equal(nodeFirst(6,2,bounds),6);
assert.equal(nodeFirst(8,1,bounds),null);
assert.equal(nodeFirst(12,2,bounds),8);
assert.throws(()=>nodeFirst(7,2,bounds));
if(process.argv.includes('--self-test'))process.exit(0);
process.env.ROOT=area+'/capital';
const {load}=await import('./load.mjs'),{submissions,evaluate}=await import('./park-occlusion.mjs');
const L=await load('wall',8),catalog=new Map();
for(const [label,mesh] of Object.entries(L.MESH)){
 const key=mesh.first+':'+mesh.count;
 const existing=catalog.get(key);
 if(mesh.count&&existing){
  (existing.aliases??=[existing.label]).push(label);
  if(family(label)!==family(existing.label))existing.label='shared '+existing.aliases.join(' / ');
 }else catalog.set(key,{label,mesh});
}
console.log('Shared ranges',[...catalog.values()].filter(x=>x.aliases).map(x=>x.aliases.join('/')).slice(0,6));
// models.js appends the seven other drivable models and loose pieces only
// when a canvas exists. The Node loader omits this contiguous block between
// dronestreak and dronegrit. Recover the exact extent from the live spans,
// not a guessed displacement. Require consecutive single-part instance IDs,
// gap-free index intervals, both anchors and every remaining mesh to match.
function browserCatalogue(paths){
 const first=L.MESH.dronegrit.first;
 assert.equal(first,L.MESH.dronestreak.first+L.MESH.dronestreak.count);
 const landmark=L.world.draws.find(t=>t.mesh==='dronegrit').first;
 const spans=new Map(),hits=[];
 for(const path of paths){
  const raw=json(path);
  for(const snap of [raw.last,raw.peak])for(const pass of modes){
   const a=snap.ranges[pass];
   for(let i=0;i<a.length;i+=5){
    const [k,n,f,c]=a.slice(i,i+4);hits.push([k,n,f,c]);
    if(f>=landmark&&c===1){
     const prev=spans.get(f);
     if(prev)assert.deepEqual(prev,[k,n]);
     spans.set(f,[k,n]);
    }
   }
  }
 }
 const gpu=new Map(),parts=[];
 let at=first;
 for(let f=landmark;spans.has(f);f++){
  const [k,n]=spans.get(f);
  if(k!==at)break;
  assert(n>0&&n%3===0);
  parts.push({k,n,f});gpu.set(k+':'+n,{label:'drone browser part',mesh:{first:k,count:n}});
  at+=n;
 }
 assert(parts.length&&hits.some(([k,n,f])=>k===at&&f===landmark+parts.length&&n===L.MESH.dronegrit.count));
 const shift=at-first;
 for(const q of catalog.values()){
  const {first:k,count:n}=q.mesh;
  const index=k<first?k:k+shift;
  gpu.set(index+':'+n,q);
 }
 let matched=0;
 for(const [k,n,f,c] of hits){
  const m=gpu.get(k+':'+n);
  if(!m)throw Error('Unmatched live mesh '+[k,n,f,c]);
  if(k>=first&&k<at){
   assert.equal(c,1);assert.equal(parts[f-landmark]?.k,k);
  }
  matched++;
 }
 const evidence={firstIndex:first,firstInstance:landmark,parts:parts.length,shift,followingIndex:at,matched};
 console.log('Index and instance boundaries',evidence);
 return {gpu,evidence};
}

const dynamic=new Uint8Array(L.world.copies);
for(const d of L.world.draws)if(d.mover||d.live!==undefined)dynamic.fill(1,d.first,d.first+d.count);
const input=process.argv[2],dir=join(base,input?'live':'static');mkdirSync(dir,{recursive:true});
const browser=input?browserCatalogue(['neon','gate','exchangeGate'].map(v=>join(input,v+'.passes.json'))):null;
function report(scene,calls,passes,hud,all,view,mode){
 const groups={},statuses=new Map();
 const labelled=(p,k,status,t)=>{
  const r=((groups[p]??={})[k]??={total:entry()});
  add(r.total,t);add(r[status]??=entry(),t);
 };
 const unique=new Map();
 for(const c of calls){
  const {p,mesh,label,first,count,triangles}=c;
  const key=label+' '+first+' '+count;
  c.key=key;
  if(!mesh||!mesh.count||!count||p==='other'||family(label)==='crowd'||family(label)==='drones'||
      first+count>L.world.copies||dynamic.subarray(first,first+count).includes(1))continue;
  // Group repeated submissions once for camera-relative attribution.
  unique.set(key,c);
 }
 const list=[...unique.values()];
 const total=list.reduce((a,b)=>a+b.triangles,0);
 let i=0,instances=0,out=0,witness=0;
 const stats=evaluate(L,{...scene,calls:list,reference:{...scene.reference,triangles:total}},1,{
  classify:family,opaque,
  onInstance(label,distance,r){instances++;out+=r.entirelyOutside;witness+=r.counts[2];},
  onGroup(label,t,skip){
   const c=list[i++];assert.equal(c.label,label);assert.equal(c.triangles,t);assert.equal(c.count,instances);
   statuses.set(c.key,skip?(out===t?'outside':'hidden'):(witness?'inView':'uncertain'));
   instances=out=witness=0;
  }
 });
 assert.equal(i,list.length);
 for(const c of calls)labelled(c.p,family(c.label),c.p==='other'?'motion':statuses.get(c.key)||'retained',c.triangles);
 if(passes.screen)groups.screen={effects:{total:passes.screen,screenSpace:passes.screen}};
 for(const [name,q] of Object.entries(passes)){
  const r=entry();
  for(const g of Object.values(groups[name]||{}))add(r,g.total.triangles,g.total.calls);
  assert.deepEqual(r,q);
 }
 const output={view,mode,indices:browser?.evidence,hud,all,passes,groups,trianglesInDistinctRanges:stats.total};
 writeFileSync(join(dir,view+'-'+mode+'.json'),JSON.stringify(output,null,2)+'\n');
 console.log(view,mode,hud,'separate from motion and screens',all);
}
for(const v of ['neon','gate','exchangeGate']){
 const scene=submissions(L,v,'wall');
 if(!input){
  const calls=scene.calls.map(c=>({...c,p:'eye',triangles:c.mesh.count*c.count/3}));
  const eye={calls:calls.length,triangles:scene.reference.triangles};
  report(scene,calls,{eye},eye,eye,v,'static');
 }else{
  const raw=json(join(input,v+'.passes.json'));
  assert.equal(raw.biome,'wall');assert.equal(raw.view,v);assert.deepEqual(raw.engine,raw.last.totals);
  for(const mode of ['last','peak']){
   const q=decode(raw[mode],browser.gpu,browser.evidence);
   if(q.unmatched.length)throw Error('Unmatched mesh ranges '+JSON.stringify(q.unmatched.slice(0,8)));
   report(scene,q.calls,q.passes,q.hud,q.all,v,mode);
  }
 }
}
