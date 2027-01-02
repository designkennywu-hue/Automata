// Visual motion only. Never use a camera held for readback for timing.
// Restore the original draw hook even on a failed screenshot.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {readFileSync,writeFileSync} from 'node:fs';
import {installSurvey} from './skin-sweep.mjs';
import {digest,json} from './idle-city-base.mjs';
export function path(straight=false){
 const {eye,rows}=json('/tmp/astra-b29/paper/survey.json'),a=rows[1].g;
 return Array.from({length:401},(_,i)=>{
  // Keep the original eyes and lens. Bend into the open pavement
  // between piers 13514 and 13504, with zero lateral speed at each end.
  const s=i/4,v=straight||s<=80?0:1.65*(1+Math.cos(Math.PI*(s-90)/10));
  return {...eye,s,x:eye.x+Math.cos(a)*s+Math.sin(a)*v,z:eye.z-Math.sin(a)*s+Math.cos(a)*v};
 });
}
export function verifyPiers(steps){
 const {columns}=JSON.parse(readFileSync(new URL('../../research/viaduct-survey.json',import.meta.url)));
 let min=Infinity,at,pier;
 for(const p of steps)for(const r of columns){
  const dx=p.x-r.position[0],dz=p.z-r.position[1],s=Math.sin(r.yaw),c=Math.cos(r.yaw);
  const gap=Math.hypot(Math.max(0,Math.abs(c*dx-s*dz)-Math.max(r.foot[0],r.shaft[0])/2),
   Math.max(0,Math.abs(s*dx+c*dz)-Math.max(r.foot[1],r.shaft[1])/2));
  if(gap<min){min=gap;at=p.s;pier=r.id}
 }
 assert(min>1.3,'Approach too close to pier '+pier+' at '+at+' m');
 return {min,at,pier};
}
export async function paperFlight({ev,S,out,pages,name}){
 const data=json(pages.startsWith('/tmp/astra-b36/kiln/shop-')?'/tmp/astra-b36/kiln/built.json':
  pages.startsWith('/tmp/astra-b31/kiln/shop-')?'/tmp/astra-b31/kiln/built.json':'/tmp/astra-b30/lamps/built.json');
 assert.equal(pages,data.pages);assert.equal(digest(pages+'/city.html'),data.hash);
 assert(data.terms.includes(name)&&name.startsWith('c09-'));
 const steps=path(),clearance=verifyPiers(steps),shots=[],rows=[],mood=name.split(',').at(-1);
 const start=a=>ev('__sweep.start('+JSON.stringify(a)+')');
 assert.equal(await ev('('+installSurvey.toString()+')(false,false,true)'),true);
 try{
  const warm=await start(Array(32).fill(steps[0]));
  assert.equal(warm.length,32);
  for(let i=0;i<=400;i+=20){
   const part=steps.slice(rows.length,i+1),batch=await start(part);
   assert.deepEqual(batch.map(b=>b[0]),part.map(p=>p.s));
   rows.push(...batch);
   const capture=await ev('({mood:document.querySelector("#hour").textContent.toLowerCase(),inner:Array.from(__cap.E.inner),errors:Array.from(__cap.E.errs)})');
   capture.passes=batch.at(-1)[6];
   for(const [,calls,tris,,,,counts] of batch)assert.deepEqual(counts.totals,[tris,calls]);
   assert.deepEqual(capture.inner,[1920,1080]);assert.deepEqual(capture.errors,[]);assert.equal(capture.mood,mood);
   const file=mood+'-'+String(i/4).padStart(3,'0')+'.jpg';
   const frame=await S('Page.captureScreenshot',{format:'jpeg',quality:91});
   assert(frame.data?.length>5000);
   writeFileSync(join(out,file),Buffer.from(frame.data,'base64'));
   shots.push({file,pose:steps[i],...capture});
  }
  assert.equal(rows.length,401);assert.equal(shots.length,21);
  writeFileSync(join(out,'approach-'+mood+'.json'),JSON.stringify({page:data.hash,clearance,shots,frames:rows.map(([s,draws,triangles,,,,passes])=>({s,draws,triangles,passes}))},null,2)+'\n');
  console.log(mood,rows.length,'moving poses and',shots.length,'samples. No timing.');
 }finally{await ev('__sweep.restore()')}
}
if(process.argv.includes('--self-test')){
 const steps=path(),end=steps.at(-1),[,x,y,z]=json('/tmp/astra-b29/paper/built.json').terms[2].split(',');
 assert.equal(steps.length,401);
 assert.deepEqual([steps[160].x,steps[160].y,steps[160].z],[+x,+y,+z]);
 assert(Math.abs(Math.hypot(steps[0].x-end.x,steps[0].z-end.z)-100)<1e-6);
 for(let i=1;i<steps.length;i++)assert(Math.hypot(steps[i].x-steps[i-1].x,steps[i].z-steps[i-1].z)<.283);
 assert.throws(()=>verifyPiers(path(true)),/pier 13504/);
 console.log(verifyPiers(steps));
 console.log('Paper route joins both original views on a 100 m segment.');
}
