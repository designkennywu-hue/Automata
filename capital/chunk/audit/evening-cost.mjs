// Reconcile archived B30 pictures with separate WebGPU pass totals. No times.
import {capture} from './quarter-capture.mjs';
import {read,src} from './idle-city-base.mjs';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const pair=a=>a.map(n=>n.toLocaleString('en-US')).join(' / ');
const change=(a,b)=>pair(b.map((n,i)=>n-a[i]));
const both=keys=>keys.flatMap(k=>[k+'-day',k+'-night']);
const groups={
 wall:[...both(['studioEntry','studioDesk']),'crossSeat','crossStand','crossSeatNight','crossStandNight','exchangePlatform','exchangeGround','exchangeLink','exchangeRoof'],
 city:both(['c09','paper10','paper20','paper30','paper40'])
};
for(const [biome,keys] of Object.entries(groups)){
 const dir=biome+'/B30/',file=src+'/chunk/shots/'+dir+'passes.md';
 const lines=['# B30 · '+(biome==='city'?'City':'Garrison Wall'),'',
  'Settled triangles / calls at fixed internal 1920 × 1080 with adaptive resolution off. Each row links to the picture and its main, near shadow, wide shadow and bounce records. Moving traffic can shift the counts. Times and GPU memory are unverified.','',
  '| View | Control | Trial | Main change | Near shadow change | Separate passes |','|---|---:|---:|---:|---:|---|'];
 let inventory;
 for(const k of keys){
  const b=capture(dir+'new',k);
  inventory??=[b.copies,b.ranges];assert.deepEqual([b.copies,b.ranges],inventory);
  const wall=biome==='wall',prior=wall?(k.startsWith('exchange')?'../B28/new':'../B29/new'):'../B29/paper';
  const name=wall?k:k.replace(/^(paper[123]0)-day$/,'$1');
  const a=/^paper[13]0-night$/.test(k)?null:capture(dir+prior,name);
  const l=prior+'/'+name,r='new/'+k;
  const image=(path,stats)=>'['+pair(stats.last.eye)+']('+path+'.jpg)';
  const link=(path,label)=>'['+label+']('+path+'.passes.json)';
  lines.push('| '+[k,a?image(l,a):'—',image(r,b),a?change(a.last.eye,b.last.eye):'—',a?change(a.last.nearShadow,b.last.nearShadow):'—',(a?link(l,'Control')+' · ':'')+link(r,'Trial')].join(' | ')+' |');
  if(k.startsWith('studioEntry'))assert(b.last.eye[1]<=3052);
  if(k.startsWith('c09')||k.startsWith('paper40')){
   const limit=capture('city/B29/control',k).last.eye;
   assert(b.last.eye[1]<=limit[1]+60&&b.last.eye[0]<=limit[0]);
  }
 }
 console.log(biome,keys.length,inventory);
 lines.push('','Live instances '+inventory[0]+'. Draw ranges '+inventory[1]+'.',
 biome==='city'?'B29 is the lighting control. The two unpaired night shots have no earlier equivalent. Compare the four endpoint costs separately against [B28 on the same route](../B29/passes.md).':'B29 is the entrance, desk and Cross control. The four station comparisons use B28.','');
 if(process.argv.includes('--verify'))assert.equal(read(file),lines.join('\n'));
 else writeFileSync(file,lines.join('\n'));
}
