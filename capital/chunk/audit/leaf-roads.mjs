// No relocation. Trace the surface directly underneath every B35
// roadside plant and collect the true vertical order including markings.
import './passage-dom.mjs';
import {hold,digest,json,save} from './idle-city-base.mjs';
import {truth} from './truth.mjs';
import assert from 'node:assert/strict';
hold();
const name=process.argv[2],probe=process.argv.includes('--red');
const page=probe?json('/tmp/astra-b38/leaves/red.json'):json('/tmp/astra-b35/leaves/pair.json').control;
assert.equal(digest(page.pages+'/city.html'),page.hashes.city);
process.env.ROOT=page.root;
const {load}=await import('./load.mjs'),L=await load(name,8),{world:w}=L;
const V=truth(L,[6,8,10,15],true),D=w.data;
const plants=json('/tmp/astra-b37/leaves/'+name+'-inventory.json').plants,rows=[],labels={};
for(const p of plants){
 const {x,y,z,id}=p;
 const row=Array.from(D.slice(id*12,id*12+12));
 assert.deepEqual(row.slice(0,3),[x,y,z]);
 const hits=[],o=[x,y+2.25,z];
 for(const b of V.list(x,z)){
  if(b.name==='leaf')continue;
  const h=L.skin.hit(b,o,[0,-1,0],4.5);
  if(h&&Math.abs(h[1][1])>.65)hits.push([b.name,+(o[1]-h[0]).toFixed(4),b.mat]);
 }
 hits.sort((a,b)=>b[1]-a[1]);
 const k=hits.map(t=>t[0]).join('/')||'none';
 labels[k]=(labels[k]||0)+1;
 const up=V.ray([x,y+2.3,z],[0,1,0],140);
 rows.push({id,x,y,z,rgb:row.slice(8,11),flag:row[7],hits,overhead:up?[up.b.name,up.t]:null});
}
const test=rows.find(o=>o.id===(name==='wall'?2235:485614));
if(probe){
 const old=json('/tmp/astra-b38/leaves/wall.json').rows;
 assert.deepEqual(test.rgb,[1,0,0]);assert.deepEqual(rows.filter(p=>p!==test),old.filter(p=>p.id!==test.id));
}
console.log(name,rows.length,JSON.stringify(test),Object.entries(labels).sort((a,b)=>b[1]-a[1]).slice(0,12));
save('/tmp/astra-b38/leaves/'+name+(probe?'-test':'')+'.json',{hash:page.hashes.city,rows,labels});
