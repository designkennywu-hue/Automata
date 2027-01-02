// Offline regression, same rasterizer as other biome audits. The only
// mutation is in this isolated Node world, never the build or source.
import assert from 'node:assert/strict';
import {mkdirSync,readdirSync} from 'node:fs';
import {control,read,save} from './idle-fleet-base.mjs';
import {farRails} from './stack-rails.mjs';
assert(!readdirSync('../Plan/collab').some(k=>/^B\d+\.(ready|reviewing)$/.test(k)));
const root='/tmp/astra-b21/stack',home=process.env.ROOT=control+'/capital';
const {choice,views}=JSON.parse(read(root+'/choice.json')),one=choice.f.i;
process.argv.splice(2,Infinity,'wall',root+'/control-qa','seed=8','range=1800','size=1920x1080');
const {paint,png,render,world,VERT:V,INDEX:I,MESH:M,depth,instance}=await import('./geometry.mjs');
const draws=world.draws;
const rails=farRails({D:world.data,M,V,I,draws,one});
const d=draws.find(d=>d.first<=one&&one<d.first+d.count);
assert.equal(d.mesh,'wshome0r');
const before=I.length;
for(let i=before;i<rails.indices.length;i++)I.push(rails.indices[i]);
mkdirSync(root+'/one-qa',{recursive:true});
const audit={};
for(const dist of [150,300,600]){
 const q=views['stack'+dist+'-day'];
 const name='wall-stack'+dist+'.png';
 world.draws=draws;
 render(q);
 const raw=paint().raw,ids=instance.slice(),z=depth.slice();
 png(root+'/control-qa/'+name,raw);
 rails.begin([q.x,q.y,q.z]);
 const parts=[];
 assert(rails.emit(d,(m,count,first)=>{
   const mesh=m===M[d.mesh]?d.mesh:'testFar'+m.first;
   M[mesh]=m;parts.push({...d,first,mesh,count});
 }));
 assert(rails.copies===1&&rails.saved>0);
 world.draws=draws.flatMap(t=>t===d?parts:[t]);
 render(q);
 const next=paint().raw;
 png(root+'/one-qa/'+name,next);
 let hits=0,changed=0;
 for(let k=0;k<ids.length;k++){
   if(ids[k]===one)hits++;
   if(z[k]!==depth[k]||ids[k]!==instance[k])changed++;
 }
 const row=audit[dist]={hits,changed,saved:rails.saved,identical:raw.equals(next)};
 console.log(dist,row);
 assert(hits>0&&changed===0&&row.identical);
}
save(root+'/pixels.json',audit);
