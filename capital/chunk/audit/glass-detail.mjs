// T-042 on the frozen B16 view. Only the stage window surround,
// lamp strength at night and the large corner curtain change.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const json=p=>JSON.parse(readFileSync(p));
const at=(s,i)=>s.data.slice(12*i,12*i+12);
const F=Math.fround,fract=t=>t-Math.floor(t);
export function roomKey(x,z,seed){
 const offset=t=>F(Math.floor(F(t)*F(.24))+F(F(seed)*87));
 const phase=F(F(offset(x)*F(127.1))+F(offset(z)*F(311.7)));
 return fract(F(F(Math.sin(phase))*F(43758.5453)));
}
// The lamp material uses the emission coefficient to seed the room.
// Find lower powers with exactly the same float32 reference pattern.
function lamp(row){
 const [x,,z]=row,id=roomKey(x,z,row[11]),matches=[];
 for(let i=5000;i<=26000;i++){
  const e=i/1e6;
  if(roomKey(x,z,e)===id)matches.push(e);
 }
 const chosen=matches.sort((a,b)=>Math.abs(a-.012)-Math.abs(b-.012))[0];
 assert(chosen&&id>.42&&id<.67);
 return {before:row[11],power:chosen,id,choices:matches.length};
}
function frame(spec,original){
 // Keep the four B16 jamb and spandrel solids. Give them the continuous
 // local coordinates and scanned concrete finish of the original panel.
 const slab=at(original,5563),[X,Y,Z,a,w,h,d,flag]=slab;
 assert.equal(flag,66);
 const host=spec.draws[5132],source=spec.rails[host.mesh],saved=original.rails[host.mesh];
 assert(source.length===saved.length+24);
 assert.deepEqual(source.slice(0,saved.length),saved);
 const q=source.splice(saved.length),c=Math.cos(a),s=Math.sin(a);
 const local=([x,y,z])=>[c*x-s*z,y,s*x+c*z];
 const faces=q.map(({P,N})=>({
  P:P.map(([x,y,z])=>local([x+host.x-X,y+host.y-Y,z+host.z-Z]).map((t,i)=>t/slab[i+4])),
  N:N.map(local)
 }));
 for(const f of faces)for(const [x,y,z] of f.P){
  assert(Math.abs(x)<=.500001&&y>=-1e-6&&y<=1.000001&&Math.abs(z)<=.500001);
  assert(Math.abs(x*w)>=1.455-1e-5||Math.abs(y*h-h/2)>=.91-1e-5);
 }
 const mesh='cwLunaReveal',first=spec.draws.length;
 assert(!spec.rails[mesh]);spec.rails[mesh]=faces;
 spec.draws.push({...original.draws[5563],mesh,first});spec.data.push(...slab);
 return {mesh,first,quads:faces.length,material:flag,width:w,height:h};
}
function curtain(spec){
 // Split the same pane at its upper sash and hang the fabric below.
 // Both meshes retain the original daytime material and mesh origin.
 const name='07ArcadecwKit_stone_0_',a=spec.rails[name+'warm'],b=spec.rails[name+'linen'];
 const host=spec.draws.find(t=>t.mesh===name+'warm');
 const linen=spec.draws.find(t=>t.mesh===name+'linen');
 assert.deepEqual(at(spec,host.first),at(spec,linen.first));
 const matches=a.filter(({P})=>Math.hypot(P[0][0]+host.x+533.15424,P[0][1]+host.y-16.742,P[0][2]+host.z-5995.75295)<.01);
 assert.equal(matches.length,1);
 const {P,N}=matches[0],idx=a.indexOf(matches[0]);
 const point=(u,v)=>P[0].map((x,j)=>x+(P[3][j]-x)*u+(P[1][j]-x)*v);
 const rect=(u,v,s,t)=>({P:[point(u,v),point(u,t),point(s,t),point(s,v)],N});
 const top=.69;
 const sections=[0,.37,.384,.451,.465,.548,.566,.672,.69,.784,.795,.884,.894,1];
 // Alternating narrow lit folds along the screen-left two thirds.
 a.splice(idx,1,rect(0,top,1,1));
 let shade=0;
 for(let i=0;i<sections.length-1;i++){
  const u=sections[i],v=sections[i+1],dim=i===1||i===2||i===4||i===6||i===8||i===10||i===12;
  if(dim)shade+=(v-u)*top;
  (dim?b:a).push(rect(u,0,v,top));
 }
 assert(shade>.35&&shade<.60);
 return {pane:idx,shade,extraTriangles:2*(sections.length-1),host:host.first,linen:linen.first};
}
export function revise(spec){
 const prev=json('/tmp/astra-b15/walls/after/capital/src/chunk/campus-mass.json');
 const moon=[];
 for(const mesh of ['10ArcadecwKit_lit_0','10ArcadecwKit_sign_0']){
  const draw=spec.draws.find(d=>d.mesh===mesh);
  assert.deepEqual(at(spec,draw.first),at(prev,draw.first));
  const F=spec.rails[mesh],old=prev.rails[mesh];
  for(let i=0;i<F.length;i+=6){
   const y=F[i].P[0][1]+draw.y,t=Math.round((y-12.8)/.202);
   if(Math.abs(y-12.8-.202*t)>.00001||Math.abs(t)>11||Math.abs(F[i+1].P[0][1]+draw.y-y-.168)>.00001)continue;
   const j=old.findIndex(f=>f.P.every((p,k)=>p.every((v,c)=>v===F[i].P[k][c])));
   assert(j>=0);assert.deepEqual(F.slice(i,i+6),old.slice(j,j+6));
   moon.push({t,y,mesh,firstFace:i,originalFace:j});
  }
 }
 assert.equal(moon.length,23);
 const panel=frame(spec,prev),light=lamp(at(spec,5563)),pleats=curtain(spec);
 spec.roomHours.luna={index:5563,power:light.power};
 return {panel,light,pleats,moon};
}
export function byHour(w,settings){
 const {first,night,luna}=settings;
 const start=w.draws[first].first,end=start+night.length/12,room=w.draws[luna.index].first;
 if(end>w.copies||w.draws[first].count!==1||w.draws[luna.index].mesh!=='box')throw Error('Wrong room offset');
 const day=w.data.slice(start*12,end*12),late=new Float32Array(night);
 const pane=w.data.slice(room*12,room*12+12),low=pane.slice();low[11]=luna.power;
 let active=false;
 w.lightWindows=(engine,hour)=>{
  if((hour==='night')===active)return;
  active=hour==='night';
  engine.moveMany(start,active?late:day);
  engine.moveMany(room,active?low:pane);
 };
}
