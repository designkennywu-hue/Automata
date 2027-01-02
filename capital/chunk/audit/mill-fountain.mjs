// From capital, run node chunk/audit/mill-fountain.mjs [8 21 47].
import {strict as assert} from 'node:assert';
import {load} from './load.mjs';
import {access} from './walk-access.mjs';

const requested=process.argv.slice(2).map(Number);
for(const seed of requested.length?requested:[8,21,47]){
  const scene=await load('oldtown',seed),{world:w,W,height}=scene;
  const keys=['millfont','millbasin','millwalk'];
  const x=-94.91,z=w.shotsExtra.millfont.z+.71;
  const floor=(x,z)=>W.floor(x,z,height(x,z)+.89,.19);
  const y=floor(x,z);
  assert(keys.every(k=>w.shotsExtra[k]));
  const station={keys,looks:[],y,at:(a,b)=>[a,b],local:(a,b)=>[a,b]};
  const {test,finish}=access(scene,station);
  const from=([u,v])=>floor(u,v);
  const apron=[[x,z+5.14],[x,z+3.38],[x,z+1.05],[x,z]];
  const upper=[[-95.49,z-3.45],[-95.34,z-2.04],[-95.29,z-.93],[x,z]];
  const route=[[-96.34,z+25.13],[-96.05,z-24.31]];
  const gate=w.shotsExtra.cvgate;
  const approach=[[gate.x,gate.z],[-102.09,gate.z],[-99,z-3.62],[-96.66,z-3.62],...upper];
  console.log('Old Town',seed,'landing',y,'survey',z);
  test('Step flight from downhill',apron,{from:from(apron[0])});
  test('Uphill entry',upper,{from:from(upper[0])});
  test('Continuous bypass',route,{from:from(route[0]),to:from(route.at(-1))});
  test('House gate across Mill Road',approach,{from:from(approach[0])});
  finish();
}
