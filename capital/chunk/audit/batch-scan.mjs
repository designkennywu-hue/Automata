// node chunk/audit/batch-scan.mjs city B1 [8] [--profile]
// One world build per process. Results live alongside the pictures.
import {load} from './load.mjs';
import {audit as overlap} from './overlap.mjs';
import {audit as repeat} from './repeat.mjs';
import {audit as streets} from './streets.mjs';
import {mkdirSync,writeFileSync} from 'node:fs';
import {cameras} from './audit-cameras.mjs';
const [biome,batch,number]=process.argv.slice(2).filter(x=>!x.startsWith('--'));
const seed=Number(number??(['town','suburb'].includes(biome)?7:8));
if(!/^(city|suburb|town|wall|future|square|towers|oldtown|monument|under|coast)$/.test(biome)||
  !/^B[0-9]+[a-z0-9_-]*$/i.test(batch)||!Number.isSafeInteger(seed))throw Error('Expected biome, batch ID and optional integer seed');
const out=new URL('../shots/'+biome+'/'+batch+'/',import.meta.url);
const L=await load(biome,seed),{world:w}=L,options={biome,seed};
const save=(name,data)=>writeFileSync(new URL(name+'.json',out),JSON.stringify(data,null,2)+'\n');
mkdirSync(out,{recursive:true});
const data={...options,instances:w.copies,sites:w.interiors.length,views:Object.keys(cameras(w,biome)).length};
for(const check of [overlap,repeat,streets]){
  const id=check===overlap?'overlap':check===repeat?'repeat':'streets';
  data[id]=await check(L,options);
  console.log(biome,id,JSON.stringify(data[id].counts));
}
save('scan',data);
if(process.argv.includes('--profile')){
  const {profile}=await import('./view-cost.mjs');
  save('cost',profile(L,biome));
}
