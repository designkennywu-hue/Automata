// T-064. Compare matched captures of all three scanners from two
// separately loaded snapshots. Supply the same new lenses to the control.
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {json,save,ready,repo} from './school-court-base.mjs';
import {lanes,file} from './school-steps-stage.mjs';

const {root,source,folder}=json(file), names=['overlap','repeat','streets'];
const part=process.argv[2],opts={biome:'city',seed:8,limit:30000,all:true};
const path=(tag,scan)=>join(folder,tag+'-'+scan+'.json');
if(['before','after'].includes(part)){
 ready();
 process.env.ROOT=part==='before'?source:root;
 const {load}=await import('./load.mjs');
 const L=await load(opts.biome,opts.seed);
 for(const [key,v] of Object.entries(lanes)){
   if(part==='before')L.world.shotsExtra[key]=v;
   else assert.deepEqual(L.world.shotsExtra[key],v);
 }
 for(const scan of names){
   ready();
   const {audit}=await import('./'+scan+'.mjs');
   const pairs=new Set();
   const onPair=(kind,a,b)=>pairs.add([kind,a.signature,...[a.id,b.id].sort()].join('|'));
   const result=await audit(L,{...opts,onPair});
   if(scan==='repeat')result.pairs=[...pairs].sort();
   save(path(part,scan),result);
   console.log(part,scan,result.counts);
 }
}else{
 if(part!=='--reuse')for(const tag of ['before','after']){
   ready();
   execFileSync(process.execPath,[fileURLToPath(import.meta.url),tag],{cwd:repo,stdio:'inherit'});
 }
 const summary={};
 for(const scan of names){
   const [a,b]=['before','after'].map(tag=>json(path(tag,scan)));
   const rec=summary[scan]={before:a.counts,after:b.counts,changes:{}};
   if(scan==='repeat'){
     const before=new Set(a.pairs),after=new Set(b.pairs);
     assert(before.size>0&&after.size>0);
     rec.pairs={before:before.size,after:after.size};
     rec.changes.inventory={added:b.pairs.filter(p=>!before.has(p)),lost:a.pairs.filter(p=>!after.has(p))};
     console.log(scan,rec.pairs,rec.changes.inventory.added.slice(0,8));continue;
   }
   const key=t=>scan==='repeat'?[t.signature,...t.pair.map(q=>q.id).sort()].join('|')
                 :scan==='overlap'?[t.kind,t.id,t.other?.id].join('|'):JSON.stringify(t);
   for(const type of Object.keys(b.samples)){
     const index=tags=>new Set(tags.map(key));
     const from=index(a.samples[type]),to=index(b.samples[type]);
     const added=b.samples[type].filter(t=>!from.has(key(t))),lost=a.samples[type].filter(t=>!to.has(key(t)));
     if(added.length||lost.length)rec.changes[type]={added,lost};
   }
   console.log(scan,rec.before,rec.after,Object.entries(rec.changes).map(([k,c])=>[k,c.added.length,c.lost.length]));
 }
 save(join(folder,'scans.json'),summary);
 const regressions=[];
 for(const [k,v] of Object.entries(summary)){
   for(const type of Object.keys(v.after))if(v.after[type]>v.before[type])regressions.push(k+' '+type);
   for(const [type,r] of Object.entries(v.changes))if(r.added.length)regressions.push(k+' '+type+' witnesses');
 }
 if(regressions.length){console.warn('Review differences',regressions);process.exitCode=1}
}
