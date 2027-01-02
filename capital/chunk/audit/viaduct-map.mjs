// B26 survey numbers are not an address space for a later world.
// Match whole static records and verify uniqueness before changing one.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {json,save,src} from './idle-city-base.mjs';
const raw=json('/tmp/astra-b26/viaduct/raw.json'),fit=json(src+'/research/viaduct-fit.json');
const band=(i,n)=>Array.from({length:n},(_,k)=>i+k);
const targets=[...band(13568,4),...band(26124,6),...band(26136,6),...band(78458,6),...band(278893,7),
 431685,431723,431702,431740,15050,13493];
export function match(loaded){
 return targets.map(id=>{
  const {mesh,r}=raw.rows.find(row=>row.id===id);
  const tag=Buffer.from(new Float32Array(r).buffer);
  const offset=loaded.indexOf(tag);
  assert(offset>=0&&offset%48===0&&loaded.indexOf(tag,offset+1)<0,'ambiguous survey row '+id);
  return {id,mesh,current:offset/48,r};
 });
}
if(process.argv[1].endsWith('viaduct-map.mjs')){
 const dir='/tmp/astra-b40/join/';
 const rows=match(readFileSync(dir+'plain.rows'));
 for(const name of ['common','island','paper'])assert.deepEqual(match(readFileSync(dir+name+'.rows')),rows);
 console.log(rows.length,'unique in each of four inputs',rows.filter(x=>x.id!==x.current).map(x=>x.current));
 save(dir+'sites.json',{origin:fit.origin,axes:fit.axes,rows});
}
