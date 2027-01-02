// T-054. Keep the two matching Wall snapshots private.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,cpSync,existsSync,symlinkSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
export const dir='/tmp/astra-b20/idle',prior='/tmp/astra-b18/skin/control',src=resolve(process.env.CAP||join(import.meta.dirname,'../..'));
export const read=f=>readFileSync(f,'utf8'),save=(f,v)=>writeFileSync(f,JSON.stringify(v,null,2)+'\n');
export const digest=f=>createHash('sha256').update(readFileSync(f)).digest('hex');
export function hold(){
  for(const b of ['B18','B19','B20'])for(const state of ['ready','reviewing'])
    assert(!existsSync(join(src,'../Plan/collab/'+b+'.'+state)),'Hold for '+b+' timing');
}
export const control=dir+'/control',trial=dir+'/trial';
export function copy(destination){
  hold();
  assert(!existsSync(destination),'Use a new scratch destination for a new freeze');
  mkdirSync(destination,{recursive:true});
  for(const name of ['capital','drone'])
    cpSync(join(prior,name),join(destination,name),{recursive:true,verbatimSymlinks:true});
  symlinkSync(join(src,'node_modules'),join(destination,'node_modules'),'dir');
}
export const ids=['scout','crawl','strike','prowl','rover','dash','valkyrie','car','vacuum','delivery','palm','taxi'];
