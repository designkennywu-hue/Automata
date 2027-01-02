// T-041/42. Compare the real controller's address columns and main camera costs.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const out='/tmp/astra-b15/';
const dirs={windows:'/tmp/astra-b16/windows/after',termini:'/tmp/astra-b16/passages/after',shop:'/tmp/astra-b14/shops/after',before:'/tmp/astra-b14/passages/before',after:'/tmp/astra-b14/passages/after',walls:out+'walls/after'};
const k=process.argv[2],dir=dirs[k];
assert(dir);
process.env.ROOT=dir+'/capital';
const json=p=>JSON.parse(readFileSync(p));
const {load}=await import('./load.mjs'),{profile}=await import('./view-cost.mjs');
const L=await load('city',8),{W,world}=L;
const {leases}=json('research/campus-register.json');
const ids=leases.map(q=>{
 const list=world.retail.filter(t=>t.id===q.lease);
 assert.equal(list.length,1);
 const {id,x,y,z,work,use,type,width,depth}=list[0];
 return {id,x,y,z,work,use,type,width,depth};
});
const addresses=ids.map(({id,x,y,z})=>({id,floor:W.floor(x,z,y+.16,.05),occupied:!!W.solid(x,z,y+.08,y+1.91)}));
const expected=json(out+'tenants/'+(['windows','walls'].includes(k)?'shop':k==='termini'?'after':k)+'.json');
assert.equal(ids.length,117);
assert.deepEqual(ids,expected.identities);
const changed=addresses.filter((a,i)=>{
 const b=expected.addresses[i];
 if((['before','after','termini'].includes(k))&&a.id==='bay--6087-58496'){
  assert.equal(a.id,b.id);assert.equal(a.occupied,b.occupied);
  assert(Math.abs(a.floor-b.floor)<1e-8);
  console.log('1674 floor difference in metres',a.floor-b.floor);
  return false;
 }
 return JSON.stringify(a)!==JSON.stringify(b);
});
const key=/^(diner(Court|Lane|Counter)|drum(Court|Lane|Garden)|((surface10|courtTurn|kitLong|stage07|arcadeNear|arcadeBend|fitDiner)-(day|night)))$/;
const eyes={};
const stats=profile(L,'city',{breakdown:({view,triangles,calls})=>{if(key.test(view))eyes[view]={triangles,calls};}});
console.log(k,ids.length,'IDs,',changed.length,'changes,',Object.keys(eyes).length,'views');
const base=['windows','termini'].includes(k)?'/tmp/astra-b16/':out;
writeFileSync(base+k+'-columns.json',JSON.stringify({eyes,bytes:stats.bufferBytes,occupied:addresses.filter(t=>t.occupied).length,changed},null,2)+'\n');
if(changed.length)console.log(changed.slice(0,3));
assert(!changed.length);
