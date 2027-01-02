import {src,json,digest} from './idle-city-base.mjs';
import {existsSync} from 'node:fs';
export function stageSource(b){
 const expected=json(src+'/chunk/shots/'+b+'/B42/recovery.json').hash;
 for(const f of ['/tmp/astra-b41/'+(b==='city'?'island':'portal')+'/built.json','/tmp/astra-b42/'+b+'/recovered.json']){
  if(!existsSync(f))continue;
  const spec=json(f);
  if(spec.hash===expected&&existsSync(spec.root+'/src')&&existsSync(spec.pages+'/city.html')&&digest(spec.pages+'/city.html')===expected)return spec;
 }
 throw Error('Restore first with node chunk/audit/stage-freeze.mjs restore '+b);
}
