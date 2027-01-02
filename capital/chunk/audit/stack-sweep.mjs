// T-058. Sub-metre approaches using the previous Wall depth-query path.
// Photograph first. Then replay the original, full cage against each
// identically positioned simplified eye pass using its own depth state.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {readFileSync,writeFileSync} from 'node:fs';
import {installSurvey} from './skin-sweep.mjs';

export function approach(choice,mood){
 const start=choice.set[0];
 assert.equal(start.dist,0);
 return Array.from({length:301},(_,i)=>{
  const s=165-i*.25;
  const [x,y,z]=choice.f.at.map((v,k)=>v+([start.x,start.y,start.z][k]-v)*s/150);
  return {...start,x,y,z,s,mood};
 });
}
export async function checkApproach({ev,S,out,trial,all}){
 const {choice}=JSON.parse(readFileSync('/tmp/astra-b21/stack/choice.json'));
 const check=async expression=>{
  const v=await ev(expression);
  if(typeof v==='string'&&v.startsWith('ERR '))throw Error(v);
  return v;
 };
 assert.equal(await check('('+installSurvey.toString()+')('+trial+',true)'),true);
 const start=poses=>check('__sweep.start('+JSON.stringify(poses)+')');
 const save=(k,v)=>writeFileSync(join(out,k+'.json'),JSON.stringify(v)+'\n');
 try{
  for(const mood of ['day','night']){
   const route=approach(choice,mood);
   const settle=async ()=>{
    assert.equal(await check('__cap.go("stack150-'+mood+'",true)'),true);
    await check('__cap.E.cut()');await start(Array(20).fill(route[0]));
   };
   await settle();
   const rows=[];
   // Closely spaced readings around the 120 m plus radius threshold.
   for(const stop of [165,150,140,135,134,133,132,131,130,129,128,127,126,125,124,123,120,110,90]){
    const i=(165-stop)*4,part=route.slice(rows.length,i+1),r=await start(part);
    assert.equal(r.length,part.length);
    rows.push(...r);
    const shot=await S('Page.captureScreenshot',{format:'jpeg',quality:93});
    assert(shot.data?.length>5000);
    writeFileSync(join(out,'approach-'+mood+'-'+stop+'.jpg'),Buffer.from(shot.data,'base64'));
   }
   assert.equal(rows.length,route.length);
   save('approach-'+mood,{route,rows});
   if(!trial)continue;
   await settle();
   await check('__sweep.arm('+route.length+')');
   const again=await start(route),proof=await check('__sweep.resolve()');
   save('proof-'+mood,{proof,rows:again});
   assert.equal(proof.frames,route.length);
   assert(again.length===route.length&&proof.total>0&&proof.total===again.reduce((n,r)=>n+r[3],0));
   assert.deepEqual(proof.empty,[]);
   assert.deepEqual(proof.visible,[],'Full cage changed visible depth');
   assert.deepEqual(again.map(r=>r.slice(3,5)),rows.map(r=>r.slice(3,5)));
   if(!all){
     const i=rows.findIndex(r=>r[3]===0);
     assert(i>0&&rows.slice(0,i).every(r=>r[3]===1&&r[4]>0)&&rows.slice(i).every(r=>r[3]===0));
     console.log(mood,'returned to full at',rows[i][0],proof);
   }
  }
  assert.deepEqual(await check('window.__cap.E.errs||[]'),[]);
 }catch(e){
  await ev('if(window.__farRails)window.__farRails.enabled=false;true');
  throw e;
 }finally{await ev('window.__sweep.restore()')}
}
