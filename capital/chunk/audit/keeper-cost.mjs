// From capital, node chunk/audit/keeper-cost.mjs [--verify] [--dry|--rain]
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {src,json,read} from './idle-city-base.mjs';
import {capture} from './quarter-capture.mjs';
const flag=a=>process.argv.includes(a), shots=src+'/chunk/shots/';
const rooms=['studioEntry','studioDesk','boothEntry','boothDesk'];
const cross=['crossSeat','crossSeatNight','crossStand','crossStandNight'];
const stops=['exchangePlatform','exchangeGround','exchangeLink','exchangeRoof'];
const pair=x=>x.map(t=>t.toLocaleString('en-US')).join(' / ');
const delta=(a,b)=>pair(b.map((x,i)=>x-a[i]));
const save=(f,s)=>flag('--verify')?assert.equal(read(f),s):writeFileSync(f,s);
for(const [zone,before,keys,slot] of [['city','old',['lnStreet'],{lnStreet:216}],
 ['wall','control',[...rooms.flatMap(k=>[k+'-day',k+'-night']),...cross,...stops],{exchangeStart:36}]]){
 const dest=zone+'/B28/',root=shots+dest;
 assert.deepEqual(json(root+'new/starts.json').slots,slot);
 const lines=['# B28 · Live '+(zone==='city'?'launch views':'station comparisons'),'',
 'Each pair gives triangles / draw calls at fixed 1920 × 1080. Links open the pictures and per-pass records, including wide shadows, bounce and the sampled peak. These are counts. Timing and memory remain unverified.','',
 zone==='city'?'The start moved. The same 70° lens now looks across the pavement from a different position.':'All 16 pairs use the same eye, time of day and vehicle support on both builds.','',
 '| View | Before | After | Camera change | Near shadow change | Separate passes |',
 '|---|---:|---:|---:|---:|---|'];
 let baseline,peakDraw,peakTri;
 for(const name of keys){
  const paths=[before,'new'].map(x=>x+'/'+name);
  const [a,b]=paths.map(path=>capture(dest+path.split('/')[0],name));
  const inv=[a.copies,b.copies,a.ranges,b.ranges];
  baseline??=inv;assert.deepEqual(inv,baseline);
  if(!peakDraw||peakDraw[1]<b.last.eye[1])peakDraw=[name,b.last.eye[1]];
  if(!peakTri||peakTri[1]<b.last.eye[0])peakTri=[name,b.last.eye[0]];
  const [l,r]=paths;
  lines.push('| '+name+' | ['+pair(a.last.eye)+']('+l+'.jpg) | ['+pair(b.last.eye)+']('+r+'.jpg) | '+delta(a.last.eye,b.last.eye)+' | '+delta(a.last.nearShadow,b.last.nearShadow)+' | [Before]('+l+'.passes.json) · [After]('+r+'.passes.json) |');
 }
 console.log(zone,keys.length,baseline,peakDraw,peakTri);
 const [x,y,d,e]=baseline;
 lines.push('','Instances '+x+' → '+y+'. Draw ranges '+d+' → '+e+'. Highest sampled main pass by draws was '+peakDraw.join(' at ')+' calls. Highest by geometry was '+peakTri.join(' at ')+' triangles.','');
 save(root+'passes.md',lines.join('\n'));
}
for(const wet of [false,true]){
 if(!flag(wet?'--rain':'--dry'))continue;
 const {jobs,pageHash}=json(src+'/research/quarter-eyes/captures.json');
 assert.equal(pageHash,json(shots+'city/B28/stage.json').pageHash);
 const group=jobs.filter(j=>j.wet===wet);
 assert.equal(new Set(group.map(j=>j.name)).size,wet?80:90);
 const rows=group.map(j=>{
  const r=capture('city/B28/survey/'+j.set,j.name);
  return {id:j.name,set:j.set,eye:r.last.eye,near:r.last.nearShadow,wide:r.last.farShadow,bounce:r.last.bounce};
 });
 for(const k of [0,1])console.log('Peak',rows.toSorted((a,b)=>b.eye[k]-a.eye[k])[0]);
 save(shots+'city/B28/'+(wet?'rain':'dry')+'.json',JSON.stringify(rows,null,2)+'\n');
}
