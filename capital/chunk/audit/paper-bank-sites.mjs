// T-094. Project the actual pavement and forecourt before selecting
// targets. Exclude all traffic surfaces, trees, parked cars and buildings.
import './passage-dom.mjs';
import {hold,json,save,digest} from './idle-city-base.mjs';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
hold();
const base=json('/tmp/astra-b36/kiln/built.json'),dir='/tmp/astra-b40/bank';
assert.equal(digest(base.pages+'/city.html'),base.hash);
mkdirSync(dir,{recursive:true});
process.env.ROOT=base.root;
process.argv.splice(2,Infinity,'city',dir,'seed=8','size=1920x1080','range=110');
const {world:w,instance,depth,render,width,height}=await import('./geometry.mjs');
const term=base.terms.find(s=>s.startsWith('paper20-night,'));
const [,x,y,z,dist,yaw,pitch,fov]=term.split(',').map(Number);
render({x,y,z,dist,yaw,pitch,fov});
const byId=[];
for(const d of w.draws)if(!d.mover)for(let i=d.first;i<d.first+d.count;i++)byId[i]=d.mesh;
const mask=new Uint8Array(width*height),totals={};
for(let k=0;k<mask.length;k++){
 const mesh=byId[instance[k]];
 if(!['walk','pad'].includes(mesh))continue;
 totals[mesh]=(totals[mesh]??0)+1;
 mask[k]=1;
}
writeFileSync(dir+'/floor.mask',mask);
save(dir+'/floor.json',{control:base.hash,term,totals});
console.log('Pavement and pad pixels',totals);
