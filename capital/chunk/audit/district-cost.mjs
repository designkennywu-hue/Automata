// B29. Run from capital, append --verify to check saved tables without writes.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {src,json,read} from './idle-city-base.mjs';
import {capture} from './quarter-capture.mjs';
const shots=src+'/chunk/shots/',verify=process.argv.includes('--verify');
const format=pair=>pair.map(n=>n.toLocaleString('en-US')).join(' / ');
const diff=(a,b)=>format(b.map((n,i)=>n-a[i]));
const groups={
 city:[
  ['Paper and Ink','control','paper',['c09-day','c09-night','paper40-day','paper40-night'],[0,5]],
  ['Print stall','control','island',['viaductDay','viaductNight'],[20,1]]
 ],
 wall:[
  ['Studio and Cross','../B28/new','new',['studioEntry-day','studioEntry-night','studioDesk-day','studioDesk-night','crossSeat','crossSeatNight','crossStand','crossStandNight'],[0,0]]
 ]
};
assert.equal(json(shots+'city/B29/paper/starts.json').slots.paperStart,239);
for(const [zone,sets] of Object.entries(groups)){
 const base=zone+'/B29/',dest=shots+base+'passes.md';
 const lines=['# B29 · '+(zone==='city'?'City':'Garrison Wall'),'',
  'Each pair is triangles / calls at fixed internal 1920 × 1080 with adaptive resolution off. Each link opens a picture or the separate main, near shadow, wide shadow and bounce counters. The table uses settled passes. Moving traffic can change the counts. Timing and memory remain unverified.'];
 for(const [name,before,after,keys,budget] of sets){
  lines.push('','## '+name,'','| View | Before | After | Camera change | Near shadow change | Separate passes |','|---|---:|---:|---:|---:|---|');
  let inventory;
  for(const k of keys){
   const [a,b]=[before,after].map(f=>capture(base+f,k));
   inventory??=[a.copies,b.copies,a.ranges,b.ranges];
   assert.deepEqual([a.copies,b.copies,a.ranges,b.ranges],inventory);
   assert.deepEqual([b.copies-a.copies,b.ranges-a.ranges],budget);
   if(after==='paper'){
    assert(b.last.eye[0]<=a.last.eye[0],k+' triangles');
    assert(b.last.eye[1]-a.last.eye[1]<=60,k+' calls');
   }
   const l=before+'/'+k,r=after+'/'+k;
   lines.push('| '+k+' | ['+format(a.last.eye)+']('+l+'.jpg) | ['+format(b.last.eye)+']('+r+'.jpg) | '+diff(a.last.eye,b.last.eye)+' | '+diff(a.last.nearShadow,b.last.nearShadow)+' | [Before]('+l+'.passes.json) · [After]('+r+'.passes.json) |');
  }
  const [x,y,m,n]=inventory;
  lines.push('','Live instances '+x+' → '+y+'. Draw ranges '+m+' → '+n+'.');
  if(after==='paper'){
   lines.push('','Additional static views, with no matched control or motion test','');
   for(const k of ['paper10','paper20','paper20-night','paper30']){
    const b=capture(base+after,k);
    assert.equal(b.copies,y);assert.equal(b.ranges,n);
    lines.push('- ['+k+'](paper/'+k+'.jpg) · ['+format(b.last.eye)+'](paper/'+k+'.passes.json)');
   }
  }
  console.log(name,keys.length,'pairs',inventory);
 }
 const table=lines.join('\n')+'\n';
 if(verify)assert.equal(read(dest),table);
 else writeFileSync(dest,table);
}
