// CPU preflight of the play.mjs routes. Native keys and fixed simulation
// steps use launch-check unchanged. No live sound, pictures or depth.
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {read,src,ids,save,hold,replaceOnce} from './idle-city-base.mjs';
import {launch} from './idle-all-pilot.mjs';
import {root} from './idle-all-stage.mjs';
export function drive({biome,W,MESH,models,shots,createFleet,w,dropSpot}){
 const script=read(import.meta.dirname+'/launch-check.mjs');
 const harness=script.slice(script.indexOf('const play=read'),script.indexOf('const report={site'));
 assert(harness.includes('function controls()')&&harness.includes('function trial('));
 const FLEET=ids.map(id=>[id]);
 const env={src,ids,assert,W,MESH,models,shots,createFleet,w,dropSpot,biome,read,runInNewContext,replaceOnce,hold,FLEET};
 const check=new Function(...Object.keys(env),harness+';return check;')(...Object.values(env));
 const k=process.argv[4]||launch[biome],parks=new Set(w.interiors?.length?w.parkStops?.map(([n])=>n):[]);
 const buttons=Object.keys(shots).filter(n=>!shots[n].indoor&&!parks.has(n));
 const slot=buttons.indexOf(k);assert(slot>=0);
 const result=check(k);
 save(root+'/'+biome+'-'+k+'-'+(process.argv[3]==='baseline'?'baseline':'drive')+'.json',{biome,k,slot,buttons,result});
 console.log('Predicted start',biome,k,slot);
 assert(result.ok);
}
