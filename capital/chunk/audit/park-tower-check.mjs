// Compare the distant-display selector with the approved full study on the same
// exact camera paths. CPU pictures diagnose a change, they cannot certify light.
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {collect,distant} from './park-tower-stage.mjs';
const base='/tmp/astra-b13/tower';
process.env.ROOT=base+'/proposal/capital';
process.argv.splice(2,Infinity,'monument',base,'seed=8','size=1920x1080','range=5300','fountain','pondfront');
const {views,world,render,paint,png,MESH,instance,depth}=await import('./geometry.mjs');
const {load}=await import('./load.mjs');
const {submissions}=await import('./park-occlusion.mjs');
const {profile}=await import('./view-cost.mjs');
const L=await load('monument',8),D=world.data;
assert.deepEqual(D,L.world.data);
const baseDraws=world.draws,match=s=>/^mtinside[012]$/.test(s);
const farKey=k=>k+'Distant';
const sizes={};
for(const label of ['mtinside0','mtinside1','mtinside2']){
 const normal=MESH[label],simple=MESH[farKey(label)];
 assert(simple.count>0&&simple.count<normal.count);
 sizes[label]=[normal.count/3,simple.count/3];
}
const counts=profile(L,'monument',{parkStudy:true}),eyes={},approaches=[];
for(const key of ['fountain','pondfront']){
 for(const mood of ['day','night'])assert.deepEqual(views[key+'-'+mood],{...views[key],mood});
 const scene=submissions(L,key),{C}=scene;
 const report={calls:0,farCalls:0,t:0,t2:0,near:0,far:0,base:scene.reference};
 const split=(label,first,count,score)=>{
  const runs=[];let index=first;
  collect(D,first,count,...C.eye,C.pixels,(far,i,n)=>{
   assert.equal(index,i);assert(n>0);index+=n;
   runs.push({first:i,count:n,mesh:far?farKey(label):label});
   if(far)for(let j=i;j<i+n;j++)assert(distant(D,j,...C.eye,C.pixels));
   if(score){
    report[far?'far':'near']+=n;
    report.farCalls++;
    report.t2+=n*sizes[label][+far];
   }
  });
  assert.equal(first+count,index);return runs;
 };
 for(const {label,count,first} of scene.calls)if(match(label)){
  report.calls++;report.t+=count*sizes[label][0];
  split(label,first,count,true);
 }
 report.saved=report.t-report.t2;
 assert(report.saved>0);
 for(const side of ['reference','proposal']){
  const out=base+'/'+side+'/cpu';
  mkdirSync(out,{recursive:true});
  world.draws=side==='reference'?baseDraws:baseDraws.flatMap(d=>match(d.mesh)?split(d.mesh,d.first,d.count,false).map(q=>({...d,...q})):d);
  render(views[key]);
  const {raw}=paint();
  png(out+'/'+key+'.png',raw);
  if(side==='reference'){report.ids=instance.slice();report.depth=depth.slice();continue;}
  let changed=0,depthChanged=0;
  for(let i=0;i<instance.length;i++){
    changed+=report.ids[i]!==instance[i]?1:0;
    depthChanged+=report.depth[i]!==depth[i]?1:0;
  }
  report.changed=changed;report.depthChanged=depthChanged;
  delete report.ids;delete report.depth;
 }
 eyes[key]=report;world.draws=baseDraws;
}
for(const label of Object.keys(sizes)){
 const candidates=baseDraws.filter(d=>d.mesh===label).flatMap(b=>Array.from({length:b.count},(_,i)=>b.first+i));
 candidates.sort((a,b)=>D[b*12+4]-D[a*12+4]);
 for(const ratio of [0,.2,.5,.86]){
  const i=candidates[Math.floor(candidates.length*ratio)],j=i*12;
  const focal=540/Math.tan(Math.PI/5),size=Math.max(D[j+4],D[j+5],D[j+6]);
  const cut=size*1.4+.1+Math.max(200,(size+.04)*focal/13);
  let switches=0,last;
  for(let d=cut+4;d>=cut-4;d-=.05){
   const far=distant(D,i,D[j],D[j+1],D[j+2]+d,focal);
   if(last!==undefined&&last!==far)switches++;
   if(d<cut-.01)assert(!far);
   last=far;
  }
  assert.equal(switches,1);assert.equal(last,false);
  approaches.push({label,i,size,cut,switches});
 }
}
writeFileSync(base+'/diagnostic.json',JSON.stringify({sizes,eyes,approaches,counts},null,2)+'\n');
console.log({sizes,eyes,approaches:approaches.length});
