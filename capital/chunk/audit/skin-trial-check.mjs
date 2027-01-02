// From capital: node chunk/audit/skin-trial-check.mjs one|all
// Independent ray/box witnesses in double precision on both routes.
// Submission costs here are CPU estimates. Browser evidence is separate.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pause,dir,source,control,trial,write,json,verify} from './skin-trial.mjs';
import {skinTest} from './skin-trial-live.mjs';
import {cameras} from './audit-cameras.mjs';
pause();verify();
const one=process.argv[2]==='one',mode=one?'one':'all';
const home=trial+'/capital';
process.env.ROOT=home;process.env.TMPDIR=dir;
const {drawRanges,cameraTest,markRanges}=await import(home+'/src/draw-ranges.js');
const {crownRanges}=await import(home+'/src/chunk/foliage-lod.js');
const {load}=await import('./load.mjs');
const L=await load('wall',8),{world:w,MESH:M,INDEX:I,VERT:V}=L,D=w.data;
const shots=cameras(w,'wall'),draws=drawRanges(w,M,V,I,true);
crownRanges(draws,D,M);
const {min,max,abs,tan,sin,cos,PI,hypot}=Math;
const model=skinTest({world:w,draws,V,I,M,mode,debug:true});
const plan=json(source+'/research/wall-exchange.json'),B=plan.bridge,origin=plan.frame.originXYZ;
const baseInfo={mode,setupMs:model.setupMs,targets:model.targetCount,cores:model.coreCount,
  world:w.copies,station:w.exchange,box:M.box.count,bbox:!!M['box~']};
console.log('setup',baseInfo);
function lens(q){
 const h=q.fov??64,p=q.pitch*PI/180,a=q.yaw*PI/180;
 const ty=tan(h*PI/360),tx=ty*16/9,reach=max(.6,.36/ty);
 const fwd=[-sin(a)*cos(p),-sin(p),-cos(a)*cos(p)],r=[cos(a),0,-sin(a)],up=[-sin(a)*sin(p),cos(p),-cos(a)*sin(p)];
 const eye=[q.x,q.y,q.z].map((n,i)=>n-fwd[i]*(q.dist||0)),vp=[];
 for(let i=0;i<3;i++)vp.push(r[i]/tx,up[i]/ty,0,fwd[i]);
 for(let i=0;i<4;i++)vp.push(-eye[0]*vp[i]-eye[1]*vp[4+i]-eye[2]*vp[8+i]);
 markRanges(draws,...eye,reach);
 const keep=cameraTest(vp,hypot(1,1/tx),hypot(1,1/ty));
 return {cam:{eye,fwd},keep};
}
// Transform each ray to the actual nominal box axes, independent of the
// inner-face selection and slope inequalities used by the live trial.
function witness(eye,t,id){
 const i=id*12,x=D[i],y=D[i+1]+D[i+5]/2,z=D[i+2],a=D[i+3],c=cos(a),s=sin(a);
 const local=(u,v)=>[(u-x)*c-(v-z)*s,(u-x)*s+(v-z)*c];
 const [ex,ez]=local(eye[0],eye[2]),o=[ex,eye[1]-y,ez];
 const h=[D[i+4]/2-.045,D[i+5]/2-.045,D[i+6]/2-.045];
 let least=Infinity;
 for(let j=0;j<8;j++){
  const [u,v]=local(t.b[(j&1)?3:0],t.b[(j&4)?5:2]),d=[u-o[0],t.b[(j&2)?4:1]-y-o[1],v-o[2]];
  let start=0,end=1;
  for(let k=0;k<3;k++){
   if(abs(d[k])<1e-15){assert(abs(o[k])<h[k]);continue;}
   const a=(h[k]-o[k])/d[k],b=(-h[k]-o[k])/d[k];
   start=max(start,min(a,b));end=min(end,max(a,b));
  }
  assert(end>start&&start>0&&start<1,'Missing solid witness for '+t.d.mesh+' via '+id+' from '+eye);
  least=min(least,(end-start)*hypot(...d));
 }
 return least;
}
function stats(samples){
 const a=[...samples].sort((x,y)=>x-y),at=f=>a[Math.floor((a.length-1)*f)];
 return {n:a.length,min:at(0),median:at(.5),p95:at(.95),max:at(1)};
}
const result={...baseInfo,poses:{},times:{},routes:{},controls:{}};
let index=0;
function check(name,q,record=true){
 const {cam,keep}=lens(q),tick=model.begin(cam,keep,index++),row={...model.frames.at(-1)};
 const ids=new Set(),by=new Map();let triangles=0,n=0,shortest=Infinity;
 if(tick)for(const t of model.targets)if(t.d.skinTick===tick){
  assert.equal(t.tick,tick);assert(/^wmskin_/.test(t.d.mesh));
  assert(!t.d.r||keep(t.d));n++;triangles+=t.triangles;
  shortest=min(shortest,witness(cam.eye,t,t.by));ids.add(t.d.mesh);
  by.set(t.by,(by.get(t.by)??0)+1);
 }
 assert(!model.invalid);assert.equal(n,row.skipped);assert.equal(triangles,row.triangles);
 assert(!one||by.size<=1);
 row.nearestChord=Number.isFinite(shortest)?shortest:null;
 row.used=by.size;row.common=[...by.entries()].sort((a,b)=>b[1]-a[1]).slice(0,3).map(([id,count])=>({id,count,pose:Array.from(D.subarray(id*12,id*12+8))}));
 if(record){
  result.poses[name]=row;
  console.log(name,n+'/'+row.tested,triangles,'used',by.size,row.common.slice(0,1));
 }
 return {row,ids};
}
function runPath(name,camera){
 let prior=null,changed=0,crossings=0;
 const rows=camera.map(([v,q])=>{
  const {ids,row}=check(name+v,q,false);
  if(prior){
   const delta=[...ids].filter(id=>!prior.has(id)).length+[...prior].filter(id=>!ids.has(id)).length;
   changed+=delta;crossings+=+(delta>0);
  }
  prior=ids;
  return {...row,v};
 });
 result.routes[name]={changed,crossings,rows};
 console.log(name,rows.length,'samples',stats(rows.map(q=>q.skipped)),changed,'skin membership changes');
}
for(const key of ['neon','gate','exchangeGate'])check(key,shots[key]);
if(!one){
 const bridge=[];
 for(let u=80;u>=-80;u--){
  const p=[...B.points].sort((a,b)=>a[0]-b[0]),n=p.findIndex(a=>a[0]>=u);
  assert(n>=0);
  const a=p[max(n-1,0)],b=p[n],y=origin[1]+(a===b?a[2]:a[2]+(b[2]-a[2])*(u-a[0])/(b[0]-a[0]));
  bridge.push([u,{x:origin[0]+u,y:y+1.65,z:origin[2]+B.v,dist:0,yaw:90,pitch:0,fov:64}]);
 }
 runPath('gate',Array.from({length:151},(_,i)=>[970-i,{...shots.gate,z:shots.gate.z-i}]));
 runPath('bridge',bridge);
 runPath('turn',Array.from({length:36},(_,i)=>[10*i,{...shots.neon,yaw:10*i}]));
 for(const key of ['neon','gate','exchangeGate']){
  const {cam,keep}=lens(shots[key]);
  model.reset();
  for(let i=0;i<155;i++)model.begin(cam,keep,index++);
  const times=model.frames.slice(35).map(q=>q.ms);
  result.times[key]={...stats(times),samples:times};console.log('decision ms',key,stats(times));
 }
}
const {cam,keep}=lens(shots.neon);
model.enabled=false;
assert.equal(model.begin(cam,keep,index++),0);
assert.equal(model.frames.at(-1).enabled,false);
model.enabled=true;
const sample=check('resumed',shots.neon,false).row;
assert.equal(sample.skipped,result.poses.neon.skipped);
assert.equal(model.begin(cam,d=>d.mesh!=='box',index++)!==0&&model.candidates.every(o=>o.d.r),false);
assert.equal(model.begin({...cam,eye:[NaN,14,7300]},keep,index++),0);
const pivot=sample.common[0]?.id??model.candidates[0]?.id;
if(pivot!==undefined){
 model.write(pivot,12);assert(model.invalid);assert.equal(model.begin(cam,keep,index++),0);
}
result.controls={resumed:sample.skipped,invalid:model.invalid};
write(mode,result);
