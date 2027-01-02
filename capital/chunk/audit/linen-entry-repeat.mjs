// Explain the raw repeat warnings for the split mass. Keep their complete
// unrestricted inventory. Separate findings from new lenses from those
// on existing camera paths. Neither inspection edits a world record.
import {ready,save,json} from './school-court-base.mjs';
import {audit} from './repeat.mjs';
import {cameras} from './audit-cameras.mjs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const dir='/tmp/astra-b22/linen-rooms',parent='/tmp/astra-b21/linen';
const mode=process.argv[2];
ready();
if(!mode){
  for(const which of ['new','old'])execFileSync(process.execPath,[process.argv[1],which],{stdio:'inherit'});
  const a=json(dir+'/old-matched.json'),b=json(dir+'/new-matched.json');
  const pairs=Object.entries(b.pairs).filter(([key])=>!(key in a.pairs));
  const raw=json(dir+'/layout.json').repeat.added;
  const unchanged=Object.keys(b.witnesses).filter(k=>JSON.stringify(a.witnesses[k])===JSON.stringify(b.witnesses[k]));
  const changed=Object.keys(b.witnesses).filter(k=>!unchanged.includes(k));
  console.log({raw:raw.length,added:pairs.length,changed,unchanged:unchanged.length});
  for(const [key,v] of pairs)console.log(key,v.slice(0,4));
  save(dir+'/repeat-review.json',{raw,pairs,changed,unchanged});
}else{
  const old=mode==='old';
  process.env.ROOT=(old?parent:dir)+'/capital';
  process.env.LINEN_TEST='bench+rail+sign';
  const {load}=await import('./load.mjs'),L=await load('city',8),w=L.world;
  const raw=json(dir+'/layout.json').repeat.added;
  const s=new Set(raw.flatMap(key=>key.split('|').slice(2)));
  const poses=old?json(dir+'/new-matched.json').poses:Object.fromEntries(w.linenRooms.shots.map(k=>[k,w.shotsExtra[k]]));
  if(old)Object.assign(w.shotsExtra,poses);
  const pairs={},witnesses={};
  for(const id of s){
    if(id.startsWith('box#')){
      const k=Number(id.slice(4))*12;
      witnesses[id]=[...w.data.subarray(k,k+12)];
    }else{
      const lease=w.retail.find(v=>v.id===id);assert(lease,id);
      witnesses[id]=[lease.x,lease.z,lease.width,lease.depth,lease.use];
    }
  }
  const onPair=(kind,a,b,view)=>{
    const key=[kind,a.signature,...[a.id,b.id].sort()].join('|');
    (pairs[key]??=[]).push(view);
  };
  ready();await audit(L,{biome:'city',onPair});
  save(dir+'/'+mode+'-matched.json',{poses,pairs,witnesses,eyes:Object.keys(cameras(w,'city')).length});
}
