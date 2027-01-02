// T-050. Read actual last/peak indexed submissions. Preserve index and instance domains.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {fileURLToPath} from 'node:url';
import {cameras} from './audit-cameras.mjs';
const here=fileURLToPath(new URL('../../',import.meta.url)),base='/tmp/astra-b15/station/after-SepjMF',out='/tmp/astra-b17/wall-probe';
mkdirSync(out,{recursive:true});
process.env.ROOT=base+'/capital';process.env.TMPDIR=out;
const {load}=await import('./load.mjs');
const views=['neon','gate','exchangeGate'],modes=['last','peak'],passes=['eye','nearShadow','farShadow','bounce','other'];
const dump=(name,v)=>writeFileSync(out+'/'+name+'.json',JSON.stringify(v,null,2)+'\n');
const ledger=here+'chunk/shots/wall/B16-ledger/';
const frames=Object.fromEntries(views.map(v=>[v,JSON.parse(gunzipSync(readFileSync(ledger+v+'.passes.json.gz')))]));
const L=await load('wall',8),{world:w,MESH:M}=L,D=w.data;
const shots=cameras(w,'wall');
const di=w.draws.findIndex(d=>d.mesh==='dronegrit'),start=w.draws[di].first;

import {nodeFirst,motionMask,surfaceDistance} from './wall-probe-ranges.mjs';
const body=readFileSync(base+'/pages/city.html','utf8'),source=k=>readFileSync(base+'/capital/src/'+k+'.js','utf8');
const fingerprints=['.03,.01,.03','7.313+dot','"dronegrit",140','"dronering",1','"droneskid",420','drone parts are out of order','drone-${','dronestreak','drawIndexed'];
for(const key of fingerprints)assert(body.includes(key),key);
const dress=source('chunk/dress'),fleet=source('fleet'),engine=source('engine'),models=source('models');
for(const [s,patterns] of [
 [dress,['0, -900, 0','p of PARTS','p of DRONE']],
 [fleet,["grit = pool('dronegrit')",'d.live = d.back = 0','junk.step','createRows']],
 [engine,['if (d.live !== undefined)','put(MESH[d.mesh], d.live, d.first)','solids(p, k ? []']],
 [models,['LOOSE.map','draws[i].live = on ? 1 : 0','E.moveMany(first, rows)']],
 [source('main'),['pilot ??= createFleet','d.live = live','away < 320','away > 3400']],
 [source('draw-ranges'),["d.mesh.startsWith('drone')"]]
])for(const key of patterns)assert(s.includes(key),key);
const captures=[];
for(const v of views)for(const mode of modes){
 const trace=frames[v][mode],records=[];
 for(const p of passes){
  const a=trace.ranges[p];let tri=0;
  assert.equal(a.length%5,0);
  for(let i=0;i<a.length;i+=5){
   const [k,n,b,count,o]=a.slice(i,i+5);assert.equal(o,0);assert.equal(n%3,0);
   records.push({p,k,n,b,count,t:n*count/3});tri+=n*count/3;
  }
  assert.deepEqual([tri,a.length/5],trace[p]);
 }
 const hud=records.filter(q=>q.p!=='other');
 assert.deepEqual([hud.reduce((a,r)=>a+r.t,0),hud.length],trace.totals);
 if(mode==='last')assert.deepEqual(frames[v].engine,trace.totals);
 captures.push({v,mode,records});
}
// Verify index and instance insertion intervals independently. The first
// omitted index is anchored immediately after dronestreak on both sides.
const fixed=M.dronestreak.first+M.dronestreak.count;
assert.equal(M.dronegrit.first,fixed);
const anchor=captures[0].records.filter(r=>r.p==='eye'&&r.b>=start).sort((a,b)=>a.b-b.b);
let endIndex=fixed,parts=0;
for(const q of anchor){
 if(q.k!==endIndex||q.count!==1)break;
 assert.equal(q.b,start+parts);assert(q.n>0);
 endIndex+=q.n;parts++;
}
const bounds={parts,firstInstance:start,indexShift:endIndex-fixed,firstIndex:fixed,endIndex};
assert.deepEqual(bounds,{parts:404,firstInstance:162750,indexShift:1965144,firstIndex:7134,endIndex:1972278});
assert.throws(()=>nodeFirst(start-1,2,bounds));
assert.equal(nodeFirst(start+parts,1,bounds),start);
const catalogue=new Map(),overlaps=[];
for(const [label,mesh] of Object.entries(M)){
 if(!mesh.count&&label==='glider')continue; // Shared zero-index placeholders are counted as walker by the ledger.
 const sig=(mesh.first+(mesh.first<fixed?0:bounds.indexShift))+':'+mesh.count;
 if(!catalogue.has(sig))catalogue.set(sig,{mesh,labels:[]});
 catalogue.get(sig).labels.push(label);
}
const {first:firstStatic}=w.draws[di+18];
assert.equal(firstStatic,163423);
for(let i=start;i<firstStatic;i++)assert.deepEqual([D[i*12],D[i*12+1],D[i*12+2]],[0,-900,0]);
const owners=new Array(w.copies);
for(const d of w.draws)for(let j=d.first;j<d.first+d.count;j++)owners[j]=d;
const move=motionMask(w),controls=[],claims=[];
function family(label){
 const keys=[['arms_','equipment'],['wlow','low city'],['wmblock','upper blocks'],['wmbig','landmarks'],
  ['wk','back wall'],['ws','stacked housing'],['wh','hall'],['wf','front wall'],['drone','drones'],
  ['person','crowd'],['clump','crowd'],['dot','crowd'],['speck','crowd'],['exchange','station'],['wall','wall']];
 return keys.find(([p])=>label.startsWith(p))?.[1]??label.replace(/[0-9]+.*$/,'').replace(/~$/,'');
}
function summarize(rows){return {calls:rows.length,triangles:rows.reduce((a,b)=>a+b.t,0)};}
for(const {v,mode,records} of captures){
 for(const q of records){
  const {p,k,n,b,count}=q,first=q.first=nodeFirst(b,count,bounds);
  if(first===null){
   assert.equal(count,1);assert.equal(k,anchor[b-start].k);assert.equal(n,anchor[b-start].n);
   q.label='drone browser part';q.name='drones';q.group='fleet + loose';continue;
  }
  const piece=catalogue.get(k+':'+n);assert(piece,'Unknown mesh '+[k,n]);
  const labels=piece.labels;
  q.label=labels.find(l=>l.replace(/~$/,'')===owners[first]?.mesh)??labels[0];
  const same=new Set(labels.map(family));
  q.name=same.size>1?'shared '+labels.join(' / '):family(q.label);
  if(q.name==='drones'){
   assert(first>=start&&first+count<=firstStatic);
   assert.equal(owners[first].mesh,q.label);
   q.group=/^drone(grit|dot|ring|skid|streak)/.test(q.label)?'effects':'Scout';
   continue;
  }
  if(first!==b)overlaps.push({v,mode,p,label:q.label,b,first,count,t:q.t});
  assert(first>=0&&first+count<=w.copies);
  if(!q.n||q.name==='crowd'){q.motion=true;continue;}
  q.motion=move.subarray(first,first+count).includes(1);
  for(let i=first;i<first+count;i++){
   const d=owners[i];
   if(!d||!labels.some(l=>l===d.mesh||l===d.mesh+'~'||l.replace(/(Far|Middle|Close)\d*$/,'')===d.mesh)){
    if(claims.length<15)claims.push([q.label,b,first,count,i,d?.mesh]);break;
   }
  }
 }
 const bypass={};
 for(const pass of passes){
  const fleet=records.filter(q=>q.p===pass&&q.name==='drones');
  if(!fleet.length)continue;
  const sum=summarize(fleet);
  assert.deepEqual(sum,{calls:422,triangles:683748});
  const pool=fleet.slice().sort((a,b)=>a.b-b.b);
  let at=start;for(const q of pool){assert.equal(q.b,at);at+=q.count;}assert.equal(at,firstStatic+parts);
  bypass[pass]=Object.fromEntries(['fleet + loose','Scout','effects'].map(k=>[k,summarize(fleet.filter(q=>q.group===k))]));
 }
 controls.push({v,mode,bypass,off:summarize(records.filter(q=>q.name==='drones'))});
}
console.log('mapping mismatches',claims,'range count',overlaps.length);
console.log('fleet',JSON.stringify(controls[0]),'index bounds',bounds);
dump('fleet',{bounds,overlaps,controls,claims});

const saved=JSON.parse(readFileSync(ledger+'groups.json'));
const result={bounds,overlaps,controls,views:{}};
const target=['stacked housing','low city','equipment','drones','car','back wall','box','wmskin_','landmarks','hall','wmrig_'];
const cuts=[100,150,200,250,400,600,1000];
const pct=(d,r)=>{
 if(!d.length)return null;
 const total=d.reduce((a,v)=>a+v.t,0),sorted=[...d].sort((a,b)=>a.d-b.d);
 let at=0;for(const v of sorted)if((at+=v.t)>=r*total)return v.d;
};
for(const {v,mode,records} of captures){
 const frame=saved[v][mode];
 for(const p of passes){
  const totals={};
  for(const c of records.filter(c=>c.p===p)){
   const t=totals[c.name]??={calls:0,triangles:0};t.calls++;t.triangles+=c.t;
  }
  assert.deepEqual(totals,Object.fromEntries(Object.entries(frame.groups[p]??{}).map(([k,r])=>[k,r.total])));
 }
 if(mode!=='last'||v==='exchangeGate')continue;
 const s=shots[v];assert.equal(s.dist,0);
 const eye=[s.x,s.y,s.z],probe=surfaceDistance(L,eye),cache=new Map(),top={},detail={};
 const groups=[...new Set(records.map(c=>c.name))].map(name=>({name,...summarize(records.filter(c=>c.name===name))})).sort((a,b)=>b.triangles-a.triangles);
 const eyeGroups=[...new Set(records.map(c=>c.name))].map(name=>({name,...summarize(records.filter(c=>c.p==='eye'&&c.name===name))})).sort((a,b)=>b.triangles-a.triangles);
 for(const name of [...groups.slice(0,10),...eyeGroups.slice(0,10)].map(q=>q.name))assert(target.includes(name),name);
 for(const name of target){
  const all=records.filter(c=>c.name===name),e=all.filter(c=>c.p==='eye');
  const near=all.filter(c=>c.p==='nearShadow'),fixed=e.filter(c=>!c.motion&&c.name!=='drones');
  const ds=[],placed={},flags={},moving={};
  for(const c of e.filter(c=>c.motion&&c.name!=='drones'))(moving[c.label]??=[]).push([c.b,c.count,c.t]);
  for(const c of fixed){
   const mesh=M[c.label],tri=mesh.count/3;
   let min=Infinity;const lengths=[];
   for(let i=c.first;i<c.first+c.count;i++){
    const o=i*12,m=D[o+7]|0;
    if(m&(32|256|1024|4194304)||[6,8,10].includes(m&15)||(D[o+4]<=0||D[o+5]<=0||D[o+6]<=0)){
     flags[m]=(flags[m]||0)+tri;min=-1;continue;
    }
    const key=mesh.first+':'+mesh.count+'@'+i;
    if(!cache.has(key))cache.set(key,probe(mesh,i));
    const d=cache.get(key);
    lengths.push(d);ds.push({d,t:tri});min=Math.min(min,d);
    const group=c.label.replace(/[0-9]+.*$/,'');
    const pts=placed[group]??={t:0,m:Infinity,far:0};
    pts.t+=tri;pts.m=Math.min(pts.m,d);if(d>=200)pts.far+=tri;
   }
   c.closest=min;c.lengths=lengths;
  }
  const chosen={};
  for(const d of cuts){
   const ranges=fixed.filter(c=>c.closest>=d&&isFinite(c.closest)),parts=ds.filter(q=>q.d>=d);
   let changes=0,split=0;
   for(const c of fixed)if(c.closest>=0)for(let i=0;i<c.count;i++){
    const far=c.lengths[i]>=d;
    if(i&&(c.lengths[i-1]>=d)!==far)changes++;
    if(far)split+=Math.floor(c.n/6);
   }
   chosen[d]={changes,split,...summarize(ranges),cap:parts.reduce((a,v)=>a+v.t,0),half:ranges.reduce((a,c)=>a+Math.floor(c.n/6)*c.count,0)};
  }
  top[name]={hud:summarize(all),eye:summarize(e),near:summarize(near),motion:summarize(e.filter(c=>c.motion)),flags,
   submitted:ds.reduce((a,v)=>a+v.t,0),p0:pct(ds,0),p10:pct(ds,.1),p50:pct(ds,.5),p90:pct(ds,.9),max:pct(ds,1),chosen};
  detail[name]={moving,placed};
 }
 result.views[v]={eye,groups,eyeGroups,top,detail};
 console.log('eye',v,eye);
 for(const [name,t] of Object.entries(top))console.log(name,t.eye.calls,t.eye.triangles,'moving',t.motion.triangles,t.flags,'dist',[t.p0,t.p10,t.p50,t.p90,t.max].map(d=>d===null?'-':Math.round(d)).join(' '),'far calls',cuts.map(d=>t.chosen[d].triangles).join(' '));
}

// Opening pooled rows never participate in pile-up debris. Damage,
// landing aids and props all follow createFleet. This is a dry replay of
// the proposed first-use condition, not an engine path or a pilot test.
assert.equal(claims.length,0);
assert(source('main').includes('sunAngle: [-62'));
assert(fleet.includes("grit = pool('dronegrit')")&&fleet.includes("rows['loose' + i]")&&fleet.includes('grit.send(n)'));
assert(models.includes('d.live = 0; d.back = 0;'));
assert(source('cardboard').includes('E.move(o.g.ids[j], r)'));
assert(source('drone').includes('E.moveMany'));
assert(fleet.includes('R.show()')&&fleet.includes('junk.step'));
for(const q of w.draws.slice(di,di+18))assert(q.live===undefined&&q.mesh.startsWith('drone'));
const replay=[];
for(const {v,mode,records} of captures){
 const parked=records.filter(q=>q.name==='drones');
 const indexSet=new Set(parked.map(c=>c.b));
 assert.equal(indexSet.size,422);
 for(const trial of ['unused','Scout','switched','damage','loose','left','unknown']){
  // The grit object's presence and live state are established from guarded
  // source above. An unknown or missing pool must continue to draw.
  const grit=trial==='unknown'?null:trial==='unused'?{}:{live:trial==='damage'?9:0};
  const considered=records.filter(c=>!grit||grit.live!==undefined||!indexSet.has(c.b));
  if(trial==='unused'){
   assert(considered.every(c=>c.name!=='drones'));
   assert.equal(considered.length,records.length-parked.length);
  }else assert.deepEqual(considered,records);
  replay.push({v,mode,trial,...summarize(considered)});
 }
}
result.replay=replay;
// Check the static line to the storage location using only submitted eye
// triangles. Use an intentionally broad +/-20 m target cube around it.
import {truth} from './truth.mjs';
for(const {v,mode,records} of captures){
 if(mode!=='last'||v==='exchangeGate')continue;
 const q=result.views[v],eye=q.eye;
 const draws=records.filter(c=>c.p==='eye'&&c.n&&!c.motion&&c.name!=='drones').map(c=>({mesh:c.label,first:c.first,count:c.count}));
 const geo=truth({...L,world:{...w,draws}},[6,8,10,15],true);
 const checks=[];
 for(const x of [-20,0,20])for(const y of [-920,-900,-880])for(const z of [-20,0,20]){
  const p=[x,y,z],u=p.map((n,i)=>n-eye[i]),d=Math.hypot(...u);
  const h=geo.ray(eye,u.map(t=>t/d),d);
  assert(h&&h.t<500,'No nearby witness on ray to pool');
  checks.push({p,d,t:h.t,name:h.b.name,mat:h.b.mat,point:h.p});
 }
 const az=w.moods[shots[v].mood].sunAngle??-62;
 const margin=(eye[2]-1200)*Math.abs(Math.sin(az*Math.PI/180))-Math.SQRT2*20;
 assert(margin>990+49.5);
 q.park={checks,az,margin};
 console.log('park',v,checks[13],margin);
}

// Assess the two separate budget scenarios. Do not add an avoided hidden
// triangle again as a lower-detail triangle. Costs are illustrative only.
for(const [view,v] of Object.entries(result.views)){
 const [t,c]=frames[view].engine;
 const hidden=family=>{
  const s=modes.map(mode=>family.reduce((s,name)=>{
   const g=saved[view][mode].groups.eye[name];
   if(g?.hidden){
    s.calls+=g.hidden.calls;s.triangles+=g.hidden.triangles;
   }
   return s;
  },{calls:0,triangles:0}));
  return {calls:Math.min(...s.map(q=>q.calls)),triangles:Math.min(...s.map(q=>q.triangles))};
 };
 const pool=controls.find(r=>r.v===view&&r.mode==='last').off;
 const skin=hidden(['wmskin_']),low=hidden(['low city','equipment']),large=hidden(['landmarks','wmrig_','wmspan_','wmcable_','wmplant_','back wall','hall']);
 const ws=v.top['stacked housing'].chosen[250],targets=['low city','equipment','back wall','landmarks','hall','wmrig_'];
 const far=targets.reduce((a,k)=>a+v.top[k].chosen[400].half,0);
 const q=v.budget={pool,skin,low,large,far,home:ws.half,
  initial:[c-pool.calls,t-pool.triangles],
  reduction:[c-pool.calls-skin.calls,t-pool.triangles-skin.triangles-far-ws.half],
  hidden:[c-pool.calls-skin.calls-low.calls-large.calls,t-pool.triangles-skin.triangles-low.triangles-large.triangles-ws.half]};
 console.log('budget',view,q);
}
dump('distances',result);
