// T-058. Find a real occupied facade with unobstructed long perspectives.
// Each lens looks at the same housing patch, not an isolated prop.
// Run from capital. Do not compute this during live timing.
import {mkdirSync,writeFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {truth} from './truth.mjs';
import {control} from './idle-fleet-base.mjs';
assert(!readdirSync('../Plan/collab').some(k=>/^B\d+\.(ready|reviewing)$/.test(k)));
const root='/tmp/astra-b21/stack';
mkdirSync(root,{recursive:true});
process.env.ROOT=control+'/capital';
const {load}=await import('./load.mjs');
const L=await load('wall',8),D=L.world.data;
const {ray}=truth(L,[],true);
const {sin,cos,hypot,PI}=Math,rad=PI/180,faces=[];
const add=(p,v,t)=>p.map((x,i)=>x+t*v[i]);
for(const d of L.world.draws)if(d.mesh==='wshome0r'){
 for(let i=d.first;i<d.first+d.count;i++){
  const [x,y,z,a,w,h,l,m]=D.slice(12*i,12*i+8);
  faces.push({i,at:[x,y+h/2,z],a,w,h,l,m});
 }
}
const lenses=(f,yaw,pitch)=>{
 const n=[sin(yaw*rad)*cos(pitch*rad),sin(pitch*rad),cos(yaw*rad)*cos(pitch*rad)];
 return [150,300,600].map(r=>{
  const [x,y,z]=add(f.at,n,r);
  return {x,y,z,dist:0,yaw,pitch,fov:53};
 });
};
const candidates=[];
for(const f of faces.sort((a,b)=>b.w*b.h-a.w*a.h)){
 for(const yawOffset of [27,-27,12,-12])for(const pitch of [8,22,39]){
  const yaw=f.a/rad+yawOffset;
  const set=lenses(f,yaw,pitch);
  function hit({x,y,z},u,v){
    const p=add(f.at,[cos(f.a),0,-sin(f.a)],u*f.w);
    p[1]+=v*f.h;
    const eye=[x,y,z],d=p.map((a,i)=>a-eye[i]),len=hypot(...d);
    const b=ray(eye,d.map(q=>q/len),len+4);
    return b&&Math.abs(b.t-len)<4&&/^wshome0[rs]?$/.test(b.b.name)?1:0;
  }
  if(!hit(set[2],0,0))continue;
  const hits=set.map(lens=>{
    let n=0;
    for(const u of [-.38,-.19,0,.19,.38])for(const v of [-.4,-.2,0,.2,.4])n+=hit(lens,u,v);
    return n;
  });
  if(Math.min(...hits)<9)continue;
  const quality=Math.min(...hits)*f.w*f.h*cos(pitch*rad)*cos(yawOffset*rad);
  candidates.push({quality,f,set,hits});
 }
 if(candidates.length>=24)break;
}
console.log('candidates',candidates.length,'of',faces.length,'cages',faces[0]);
assert(candidates.length,'No clear real stack');
const choice=candidates.sort((a,b)=>b.quality-a.quality)[0],views={};
for(const mood of ['day','night'])choice.set.forEach((v,j)=>views['stack'+[150,300,600][j]+'-'+mood]={...v,mood});
console.log('selected',choice.f,choice.hits,choice.set[0]);
writeFileSync(root+'/choice.json',JSON.stringify({choice,views,alternates:candidates.slice(1,4)},null,2)+'\n');
