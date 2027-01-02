// Replay only static submissions from the B27 join. The saved WebGPU
// captures, not this count, determine the measured change per view.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {hold,save,json,digest,src} from './idle-city-base.mjs';
import {current} from './quarter-fleet.mjs';
import './passage-dom.mjs';
const spec=json(join(current,'paths.json')),folder=join(src,'chunk/shots/city/B27');
const checks=json(folder+'/checks.json'),lenses=json(spec.folder+'/b27-lenses.json').all;
const targets=['schoolair','schoolLane','stage07-day','lnMain-day','lnEntry-day','junction-day','drumCourt-day'];
const group=process.argv[2];
hold();
function visible(draws,lens,markRanges,cameraTest){
 const {yaw,pitch,x,y,z,dist,fov}=lens;
 const {sin,cos,PI,tan,hypot}=Math;
 const a=yaw*PI/180,b=pitch*PI/180,sy=sin(a),cy=cos(a),sp=sin(b),cp=cos(b);
 const fwd=[-sy*cp,-sp,-cy*cp],up=[-sy*sp,cp,-cy*sp],right=[cy,0,-sy];
 const eye=[x,y,z].map((v,i)=>v-fwd[i]*(dist||0)),ty=tan(fov*PI/360),tx=ty*16/9;
 const vp=[];
 for(let i=0;i<3;i++)vp.push(right[i]/tx,up[i]/ty,0,fwd[i]);
 for(let j=0;j<4;j++)vp.push(-eye[0]*vp[j]-eye[1]*vp[4+j]-eye[2]*vp[8+j]);
 markRanges(draws,...eye,Math.max(.6,.36/ty));
 return cameraTest(vp,hypot(1,1/tx),hypot(1,1/ty));
}
if(group){
 assert(['school','city'].includes(group));
 const candidate=group==='city',root=candidate?spec.root:spec.source;
 assert.equal(digest(join(root,'../pages/city.html')),checks.pages[group]);
 process.env.ROOT=root;
 const {load}=await import('./load.mjs');
 const {world:w,MESH,VERT,INDEX}=await load('city',8);
 const {drawRanges,markRanges,cameraTest,visibleRoomSpan}=await import(root+'/src/draw-ranges.js');
 const cutoff=checks.proof.earlier;
 assert.equal(candidate?w.listen.first:w.copies,cutoff);
 const draws=drawRanges(w,MESH,VERT,INDEX);
 const data={},schoolList=[];
 for(const view of targets){
  const keep=visible(draws,lenses[view],markRanges,cameraTest);
  const counts={original:0,volumes:0,rails:0,patches:0,boxes:0,windowGroups:0,other:0};
  let last,limit;
  const details=candidate?json(root+'/src/chunk/listen.json'):{};
  for(const d of draws){
   if(!d.count||d.r&&!keep(d)||d.live!==undefined||d.room&&!visibleRoomSpan(d.room,keep))continue;
   const merged=last===d.mesh&&limit===d.first;
   last=d.mesh;limit=d.first+d.count;
   if(merged)continue;
   const name=d.mesh;
   if(candidate&&view==='schoolair'&&d.first>=cutoff){
    const materials=Array.from({length:d.count},(_,j)=>{
     const off=12*(d.first+j);
     return Array.from(w.data.slice(off+7,off+12));
    });
    schoolList.push({name,first:d.first,count:d.count,materials});
   }
   if(d.first<cutoff){counts.original++;continue}
   if(name==='box'){counts[d.first>=cutoff+565?'windowGroups':'boxes']++;continue}
   const family=['volumes','rails','patches'].find(key=>Object.hasOwn(details[key],name));
   counts[family||'other']++;
  }
  data[view]=counts;
 }
 if(candidate){
  assert.equal(schoolList.length,104);
  const custom=schoolList.filter(row=>row.name!=='box');
  const signatures=new Set(custom.flatMap(row=>row.materials.map(m=>JSON.stringify(m))));
  save(join(folder,'../B28/school-draws.json'),{page:checks.pages.city,view:'schoolair',columns:'instance slots 7 through 11',custom:custom.length,signatures:signatures.size,schoolList});
 }
 console.log(JSON.stringify(data));
}else{
 const run=k=>JSON.parse(execFileSync(process.execPath,[process.argv[1],k],{encoding:'utf8',env:{...process.env,GOMAXPROCS:'2'}}));
 const school=run('school'),city=run('city'),summary={};
 for(const id of targets){
  const count=k=>json(join(folder,k,id+'.passes.json')).last.eye[1];
  const measured=count('city')-count('school'),model={...city[id],original:city[id].original-school[id].original};
  const residual=measured-Object.values(model).reduce((a,b)=>a+b);
  assert.equal(residual,0,id);
  summary[id]={measured,model,residual};
  console.log(id,measured,JSON.stringify(model),residual);
 }
 save(folder+'/range-check.json',summary);
}
