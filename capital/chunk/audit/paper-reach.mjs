// T-097. Read existing meshes, never install the trial outside City.
import './passage-dom.mjs';
import {hold,json,digest,src,save} from './idle-city-base.mjs';
import {cameras} from './audit-cameras.mjs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdirSync,existsSync} from 'node:fs';
const dir='/tmp/astra-b33/reach';
mkdirSync(dir,{recursive:true});
const base=json('/tmp/astra-b30/lamps/built.json');
assert.equal(digest(base.pages+'/city.html'),base.hash);
const root=process.env.ROOT=base.root;
const {load}=await import('./load.mjs'),{drawRanges}=await import(root+'/src/draw-ranges.js');
const {crownRanges,closeStart}=await import(root+'/src/chunk/foliage-lod.js');
const {GROUND}=await import(root+'/src/chunk/foliage-pass.js');
const result={control:base.hash,plants:{}};
for(const k of ['city','wall','town','suburb','oldtown','square','future','under','coast','monument']){
 hold();
 const cache=dir+'/'+k+'.json';
 if(process.argv[2]!==k){
  if(process.argv[2])continue;
  if(!existsSync(cache))execFileSync(process.execPath,[process.argv[1],k],{stdio:'inherit'});
  const file=json(cache);
  assert.equal(file.control,base.hash);
  result.plants[k]=file.result;
  continue;
 }
 const {world:w,VERT,INDEX,MESH}=await load(k,8),D=w.data,types={};
 const draws=drawRanges(w,MESH,VERT,INDEX,true);
 crownRanges(draws,D,MESH);
 const eyes=Object.entries(cameras(w,k)).filter(([,c])=>Number.isFinite(c.fov)).map(([name,c])=>{
  const r=Math.PI/180,a=c.yaw*r,p=c.pitch*r,f=[-Math.sin(a)*Math.cos(p),-Math.sin(p),-Math.cos(a)*Math.cos(p)];
  return {name,f,at:[c.x,c.y,c.z].map((v,i)=>v-c.dist*f[i]),scale:540/Math.tan(c.fov*r*.5),hits:0};
 });
 for(const d of draws){
  if(!d.crown)continue;
  for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
   if(D[i+7]&GROUND)continue;
   types[d.mesh]=(types[d.mesh]||0)+1;
   const h=Math.abs(D[i+5]);
   for(const eye of eyes){
    const x=D[i]-eye.at[0],y=D[i+1]+h*.55-eye.at[1],z=D[i+2]-eye.at[2];
    const r=x*x+y*y+z*z;
    if(r>(h*eye.scale/closeStart)**2||x*eye.f[0]+y*eye.f[1]+z*eye.f[2]<Math.sqrt(r)*.78)continue;
    eye.hits++;
   }
  }
 }
 const likely=eyes.sort((a,b)=>b.hits-a.hits).filter(e=>e.hits).slice(0,3).map(e=>[e.name,e.hits]);
 result.plants[k]={types,likely};
 save(cache,{control:base.hash,result:result.plants[k]});
 console.log(k,JSON.stringify({types,likely}));
}
if(!process.argv[2])save(src+'/chunk/shots/city/B33/plants.json',result);
