// T-068. Count original Wall 8 records only. No mesh generation for a proposal,
// page build, screen render, or change to draw order. Run from capital.
// node chunk/audit/wall-far-estimate.mjs [--write] [--b21]
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join,resolve} from 'node:path';
import {surfaceDistance,motionMask} from './wall-probe-ranges.mjs';
const here=resolve(import.meta.dirname,'../..'),shots=join(here,'chunk/shots/wall');
const frozen='/tmp/astra-b18/skin/control/capital',other='/tmp/astra-b21/stack/control/capital';
const record=join(here,'research/wall-far-estimate.json');
const read=p=>JSON.parse(readFileSync(p));
const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
const t050=read(join(shots,'B17-bank/distances.json')).views;
const standing=read(join(shots,'timeCost21/standing.json')),live=read(join(shots,'B18-wall/timings.json'));
const hold=()=>assert(!readdirSync(join(here,'../Plan/collab')).some(k=>/^B\d+\.(ready|reviewing)$/.test(k)),'Wait for live tests');
const sum=(a,read)=>a.reduce((v,t)=>v+read(t),0);
const mini=a=>a.reduce((n,r)=>Math.min(n,r.metres),Infinity);
const rounded=x=>Number(x.toFixed(5));
const ws='stacked housing',city='low city',arms='equipment';
const family=label=>{
 const l=label.replace(/~$/,'');
 return [
 ['ws',ws],['wlow',city],['arms_',arms],['wk','back wall'],['wmbig','landmarks'],
 ['wh','hall'],['wmrig_','wmrig_'],['wmskin_','wmskin_'],['box','box'],['car','car']
 ].find(([prefix])=>l===prefix||!['car','box'].includes(prefix)&&l.startsWith(prefix))?.[1];
};
function totals(rows){
 const sorted=rows.toSorted((a,b)=>a.metres-b.metres),triangles=sum(rows,t=>t.tri);
 if(!rows.length)return {copies:0,triangles:0};
 let cost=0;
 const median=sorted.find(t=>(cost+=t.tri)*2>=triangles);
 return {copies:rows.length,triangles,min:rounded(sorted[0].metres),weightedMedian:rounded(median.metres),max:rounded(sorted.at(-1).metres)};
}
// A row is a submitted mesh copy. A block contains many finishes, e.g.
// a home can submit a separate shell, cage and awning at one transform.
const blocks=[21,22,23,27,28,29],pilot=28;
function owner(label,x,z){
 if(!label.startsWith('ws')||Math.abs(x)>=180||z<6468||z>=7030)return;
 // Through-street wires, the bridge and its two pipe drops cross the boundary.
 if(Math.abs(x)<1||label.startsWith('wswire')||
   /^wspipes/.test(label)&&Math.abs(Math.abs(x)-8)<.01&&Math.abs(z-6721.36)<10)return;
 return (x<0?21:27)+(z<6660?0:z<6840?1:2);
}
// One far treatment per whole block. These are design caps, not measured
// output. All colour-bearing transforms keep their own original row.
// Retain procedural window surfaces, signs, light geometry, overhead
// cross-street work, roofs and silhouettes such as antennae.
function proxy({label:l,mat:m,tri:n}){
 if(![0,193].includes(m&~16))return n;
 const budget=/^ws(?:band|pod|mach|deck)\d$/.test(l)?96:
   /^ws(?:home\dr|pipes\d)$/.test(l)?72:
   /^ws(?:band|deck|pod|mach|shop|junk|pipes)\dk$/.test(l)||l==='wscoolk'?36:n;
 return Math.min(n,budget);
}
function examine(draws,ids){
 const picked=new Set(ids),all=draws.flatMap(t=>t.rows).filter(r=>picked.has(r.block));
 const changed=all.filter(r=>proxy(r)<r.tri);
 let original=0,after=0,mixed=0;
 // In the original order, each change of mesh within a current draw
 // requires a split. No cross-draw merges credited.
 for(const {rows} of draws){
   const bits=rows.map(r=>picked.has(r.block)&&proxy(r)<r.tri);
   if(!bits.includes(true))continue;
   original++;after+=1+bits.filter((bit,j)=>j&&bit!==bits[j-1]).length;
   if(bits.includes(false))mixed++;
 }
 const full=totals(all),saved=sum(changed,t=>t.tri-proxy(t));
 const costs={};
 for(const r of changed){
   const s=costs[r.label]??={copies:0,from:r.tri,to:proxy(r)};
   s.copies++;
 }
 return {ids,full,after:full.triangles-saved,saved,changed:changed.length,
   calls:{touched:original,mixed,after,extra:after-original},costs};
}
// Separate alternative. Allow an index change only where the entire
// existing range qualifies. No culling credit, no extra splits.
function alternative(draws,share){
 const rows={},freight={};
 for(const {family:key,label,rows:group} of draws){
   if(key!==arms&&key!==city)continue;
   if(mini(group)<=(key===arms?700:400))continue;
   if(group.some(r=>(r.mat&15)===7))continue;
   if(key===arms&&!/^arms_\w+_(body|dark|gear|stencil)$/.test(label))continue;
   const cap=({arms_crate_body:60,arms_crate_dark:24,arms_crate_stencil:12,
     arms_truck_body:96,arms_truck_dark:192})[label];
   const q=rows[key]??={calls:0,copies:0,before:0,after:0,freight:0};
   const n=group[0].tri,target=cap??Math.ceil(share*n/2)*2;
   if(n<=target)continue;
   q.calls++;q.copies+=group.length;q.before+=n*group.length;
   q.after+=target*group.length;
   if(cap){
     q.freight+=(n-target)*group.length;
     const part=freight[label]??={copies:0,from:n,to:target};
     part.copies+=group.length;
   }
 }
 return {share,groups:rows,freight,saved:sum(Object.values(rows),g=>g.before-g.after),extraCalls:0};
}
// Distinguish a whole alternate range from an isolated alternate instance.
const a={label:'wshome0r',mat:16,tri:708,block:28,metres:480},b={...a,block:29};
assert.equal(examine([{rows:[b,a,b]}],[28]).calls.extra,2);
assert.equal(examine([{rows:[b,a,b]}],[28,29]).calls.extra,0);
for(const mat of [23,210,213])assert.equal(proxy({...a,mat}),a.tri);
assert.equal(owner('wspipes1',-8,6726.66),undefined);
assert.equal(owner('wswire0',17,6738),undefined);
hold();
const b21=process.argv.includes('--b21');
assert(!(b21&&process.argv.includes('--write')));
process.env.ROOT=b21?other:frozen;
for(const f of ['draw-ranges.js','chunk/foliage-lod.js','chunk/foliage-lawn.js','chunk/foliage-models.js'])
 assert.equal(hash(join(process.env.ROOT,'src',f)),hash(join(here,'src',f)),f+' drift');
// Dynamic imports bind the fixed source before the load utility is evaluated.
const {load}=await import('./load.mjs'),{submissions}=await import('./park-occlusion.mjs');
const L=await load('wall',8),{world:w}=L,D=w.data,moving=motionMask(w);
const result={source:frozen,secondary:other,seed:8,resolution:[1920,1080],unit:'metres to nearest submitted surface',blocks:{},views:{}};
for(const id of blocks){
 const p=w.T.P[id],xs=p.lot.map(([x])=>x),zs=p.lot.map(([,z])=>z);
 result.blocks[id]=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
 for(const [x,z] of p.lot)assert.equal(owner('wshome0',x,z),id);
}
for(const key of ['neon','gate']){
 hold();
 const {calls,C,s,reference}=submissions(L,key,'wall');
 assert.deepEqual(s,{x:0,y:14,z:key==='neon'?7300:7330,dist:0,yaw:0,pitch:-14,fov:64,mood:key==='neon'?'night':'day'});
 const target=t050[key],distance=surfaceDistance(L,C.eye);
 assert.deepEqual(C.eye,target.eye);
 const fixed=[],old=live.find(r=>r.name===key).before,hud=standing[key].off;
 assert.deepEqual(old.resolution,result.resolution);assert.equal(old.medianCalls,hud.calls);
 for(const {mesh,label,first,count} of calls){
   const name=family(label);if(!name||!mesh.count)continue;
   const rows=[];
   for(let i=first;i<first+count;i++){
     const k=12*i,mat=D[k+7],x=D[k],z=D[k+2];
     if(moving[i]||mat&(32|256|1024|4194304)||[6,8,10].includes(mat&15)||Math.min(D[k+4],D[k+5],D[k+6])<=0)continue;
     rows.push({i,label,mat,tri:mesh.count/3,block:owner(label,x,z),metres:distance(mesh,i)});
   }
   if(rows.length===count)fixed.push({family:name,label,first,rows});
   else assert(![ws,arms,city].includes(name),'ambiguous '+label);
 }
 const groups={};
 for(const name of new Set(fixed.map(c=>c.family))){
   const draws=fixed.filter(t=>t.family===name),rows=draws.flatMap(c=>c.rows);
   const all=totals(rows),far=totals(rows.filter(t=>t.metres>300));
   if([ws,arms,city].includes(name)){
     const old=target.top[name];
     assert.equal(all.triangles,old.submitted,name);
     assert.equal(draws.length,old.eye.calls-old.motion.calls);
     assert.equal(all.weightedMedian,rounded(old.p50));
   }
   groups[name]={calls:draws.length,all,far,
     boundary:totals(rows.filter(t=>Math.abs(t.metres-300)<=.05)),
     wholeFar:totals(draws.filter(d=>mini(d.rows)>300).flatMap(c=>c.rows))};
 }
 const ranking=Object.keys(groups).sort((a,b)=>groups[b].far.triangles-groups[a].far.triangles);
 assert.deepEqual(ranking.slice(0,3),[city,arms,ws]);
 const housing=fixed.filter(d=>d.family===ws);
 const model=Object.fromEntries(blocks.map(id=>[id,examine(housing,[id])]));
 const eligible=blocks.filter(id=>model[id].full.min>310);
 assert(eligible.includes(pilot));
 const combined=examine(housing,eligible);
 assert.equal(combined.saved,sum(eligible,id=>model[id].saved));
 assert(combined.full.triangles<=groups[ws].far.triangles);
 for(const p of Object.values(model))delete p.costs;
 const alternativeCosts=[.4,.5,.6].map(k=>{
   const p=alternative(fixed,k);
   return {...p,remaining:hud.triangles-p.saved,withBlocksSaved:p.saved+combined.saved};
 });
 const totalsFor=p=>({calls:hud.calls+p.calls.extra,triangles:hud.triangles-p.saved});
 result.views[key]={camera:s,staticReplay:reference,baseline:{b18:[old.medianCalls,old.medianTriangles],b21:[hud.calls,hud.triangles]},
   ranking,groups,model,pilot:{id:pilot,...totalsFor(model[pilot])},combined,estimated:totalsFor(combined),alternativeCosts};
 console.log(key,ranking.slice(0,3).map(n=>[n,groups[n].far]),'pilot',model[pilot],'eligible',eligible,'saved',combined.saved,
  'calls',combined.calls,'alternative',alternativeCosts.map(p=>p.saved),alternativeCosts[0].groups);
}
if(process.argv.includes('--write'))writeFileSync(record,JSON.stringify(result,null,2)+'\n');
else assert.deepEqual(read(record),result);
