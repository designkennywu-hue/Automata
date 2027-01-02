// T-057. Test the unmodified B18 private page during real play. The first
// minute does no extra rendering. Depth replay runs only on two later moves.
import {installSurvey} from './skin-sweep.mjs';
import {writeFileSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';

export function liveFlight(){
 const cap=window.__cap,skin=window.__skinTrial,E=cap.E;
 const key=(code,hold)=>document.body.dispatchEvent(new KeyboardEvent(hold?'keydown':'keyup',{code,bubbles:true}));
 const press=(...keys)=>{for(const k of keys)key(k,true)};
 const lift=(...keys)=>{for(const k of keys)key(k,false)};
 const delay=ms=>new Promise(r=>setTimeout(r,ms));
 const buttons=['Space','KeyW','KeyA','KeyS','KeyD','KeyF','KeyE','KeyQ'];
 const stop=()=>lift(...buttons);
 const start=async (shot,kind)=>{
   stop();
   if(!cap.go(shot,true))throw Error('No shot '+shot);
   document.querySelector('#drones button[value="'+kind+'"]').click();
   await delay(900);
   if(!cap.me.on||cap.pilot.kind!==kind)throw Error('Launch failed '+kind);
   return [...cap.me.home.p];
 };
 async function minute(){
   const home=await start('gate','scout');
   press('Space');await delay(3000);lift('Space');await delay(500);
   const draw=E.draw,rows=[];
   const tick=performance.now();
   E.draw=function(cam,t){
     draw.call(E,cam,t);
     const {x,y,z,landed,off}=cap.pilot.d,r=skin.frames.at(-1);
     rows.push([performance.now()-tick,E.batches,E.tris,r.skipped,r.triangles,r.ms,t,x,y,z,
       ...cam.eye,...cam.fwd,+(r.enabled&&!skin.invalid&&cap.me.on&&cap.pilot.kind==='scout'&&!off&&!landed)]);
   };
   try{
     // Alternating lateral legs keep the gate ahead and leave space for braking.
     for(let i=0;performance.now()-tick<60500;i++){
       const k=['KeyA','KeyD','KeyD','KeyA'][i%4];
       press(k);await delay(1400);lift(k);await delay(650);
     }
     return {home,rows,invalid:skin.invalid,elapsed:performance.now()-tick};
   }finally{E.draw=draw;stop()}
 }
 async function move(label,pose,n){
   const fly=label==='turn',kind=fly?'scout':'prowl';
   let home;
   if(fly){
     home=await start('valley',kind);
     press('KeyF');lift('KeyF');press('Space');
     await delay(9500);lift('Space');press('KeyW');await delay(3700);
     press('KeyQ');
   }else{
     if(cap.me.on)cap.walk(false);
     Object.assign(cap.cam,pose);Object.assign(cap.goal,pose);
     document.querySelector('#drones button[value="prowl"]').click();
     await delay(850);home=[...cap.me.home.p];
     press('KeyW');
   }
   try{
     const s=window.__sweep;
     s.arm(n);
     const rows=await s.start(Array.from({length:n},(_,s)=>({s,pilot:kind})));
     const proof=await s.resolve();
     return {home,rows,proof,invalid:skin.invalid};
   }finally{stop()}
 }
 window.__moves={minute,move,stop};
 return true;
}
export function summarize(event){
 const rows=event.rows;
 assert(rows.length>1&&rows.every(r=>r.length>=16&&r.every(Number.isFinite)&&r[1]>0&&r[2]>0&&r[3]>=0));
 const q=(data,f=.5)=>data.sort((a,b)=>a-b)[Math.ceil(data.length*f)-1];
 const med=(i,f)=>q(rows.map(r=>r[i]),f);
 let length=0,turn=0;
 const speeds=[];
 for(let i=1;i<rows.length;i++){
   const a=rows[i-1],b=rows[i];
   const d=Math.hypot(...[7,8,9].map(k=>b[k]-a[k]));
   length+=d;
   if(b[6]>a[6])speeds.push(d/(b[6]-a[6]));
   turn+=Math.abs(Math.atan2(a[13]*b[15]-b[13]*a[15],a[13]*b[13]+a[15]*b[15]));
 }
 const round=v=>Math.round(v*1000)/1000;
 return {frames:rows.length,simSeconds:round(rows.at(-1)[6]-rows[0][6]),
   elapsedMs:event.elapsed,disabled:rows.filter(r=>r[16]===0).length,invalid:event.invalid,
   medianCalls:med(1),medianWithout:q(rows.map(r=>r[1]+r[3])),medianSaved:med(3),minSaved:Math.min(...rows.map(r=>r[3])),
   savedTriangles:med(4),decisionMs:round(med(5)),p95:round(med(5,.95)),
   metres:round(length),speed95:round(q(speeds,.95)),yawDegrees:round(turn*180/Math.PI),proof:event.proof};
}

export async function recordFlight({ev,S,out,nearOnly=false}){
 const save=(name,data)=>writeFileSync(join(out,name+'.json'),JSON.stringify(data)+'\n');
 const call=async text=>{
   const value=await ev(text);
   if(typeof value==='string'&&value.startsWith('ERR '))throw Error(value.slice(0,700));
   return value;
 };
 const shot=async k=>writeFileSync(join(out,k+'.jpg'),Buffer.from((await S('Page.captureScreenshot',{format:'jpeg',quality:90})).data,'base64'));
 const {pose,line,distances}=JSON.parse(readFileSync(new URL(nearOnly?'../../research/skin-active.json':'../../research/skin-near.json',import.meta.url)));
 assert.equal(line.length,38);
 assert.equal(distances.length,38);
 assert(distances.every(d=>d>2.10&&d<2.30));
 const report={};
 const check=(key,event)=>{
   save(key,event);
   const summary=report[key]=summarize(event);
   save('report',report);console.log(key,summary);
   assert(!summary.invalid&&!summary.disabled&&summary.metres>2,'Pilot stopped or fallback');
   if(key==='minute'){
     assert(summary.elapsedMs>=60000&&event.rows.at(-1)[0]-event.rows[0][0]>=60000);
     assert(summary.medianSaved>0);
   }else{
     const {proof,rows}=event;
     assert.equal(proof.frames,rows.length);
     assert.equal(proof.total,rows.reduce((s,r)=>s+r[3],0));assert(proof.total>0);
     assert.deepEqual(proof.empty,[]);assert.deepEqual(proof.visible,[]);
     if(key==='turn')assert(summary.yawDegrees>=75&&summary.speed95>12);
     if(key==='near'){
       const [dx,,dz]=line[6].map((n,i)=>n-line[5][i]);
       assert(Math.abs(Math.hypot(dx,dz)-1)<.00001);
       assert(rows.every(r=>{
         const x=r[7]-pose.x,z=r[9]-pose.z,t=x*dx+z*dz;
         return Math.abs(x*dz-z*dx)<.25&&t>=-4&&t<=32;
       }),'Prowl left the measured line');
     }
   }
 };
 assert.equal(await call('('+installSurvey.toString()+')(true)'),true);
 assert.equal(await call('('+liveFlight.toString()+')()'),true);
 try{
   if(!nearOnly){
     const result=await call('__moves.minute()');
     await shot('minute');check('minute',result);
   }
   for(const k of nearOnly?['near']:['turn','near']){
     const data=await call('__moves.move('+JSON.stringify(k)+','+JSON.stringify(pose)+','+(k==='turn'?210:126)+')');
     await shot(k);check(k,data);
   }
 }finally{await call('__moves.stop();__sweep.restore()')}
}
