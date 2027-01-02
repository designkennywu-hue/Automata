// T-053. Existing east face only. Survey the current seed-8 City before
// inserting eight camera aliases. No geometry, occupancy or access changes.
import {cpSync,existsSync,mkdirSync,readFileSync,writeFileSync,symlinkSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {truth} from './truth.mjs';
const src=resolve(fileURLToPath(new URL('../../',import.meta.url)));
const dir='/tmp/astra-b18/linen',site=dir+'/capital',file='/capital/src/chunk/interiors.js';
const read=f=>readFileSync(f,'utf8'),json=f=>JSON.parse(read(f)),write=(f,v)=>writeFileSync(f,JSON.stringify(v,null,2)+'\n');
const flag=k=>process.argv.includes('--'+k),keys=['ln8Seat','tlSeat','ln8Stand','tlStand'];
const old=json('/tmp/astra-b17/linen/report.json');
const {hypot,abs,sin,cos,max,PI}=Math,rad=PI/180;
const available=()=>{
 const marker=k=>existsSync(join(src,'../Plan/collab/B18.'+k));
 if(!marker('submitted')&&(marker('ready')||marker('reviewing')))throw Error('Pause during B18 timing');
};
const run=(cwd,...args)=>{available();execFileSync(process.execPath,args,{cwd,env:{...process.env,TMPDIR:dir,ROOT:site},stdio:'inherit'});};
const anchor="  if(name==='city')threadDusk(world);";
const extra=shots=>"\n  if(name==='city')Object.assign(world.shotsExtra,"+JSON.stringify(shots)+");";
function freeze(){
 available();
 assert(!existsSync(dir+'/source.json'),'Already frozen');
 mkdirSync(dir,{recursive:true});
 const paths=['capital/src','capital/chunk/library','drone/src','capital/package.json','drone/package.json',
  ...['build.mjs','ui.js','ui.css','drones.mjs','rooms.mjs','audit/load.mjs','audit/shaders.mjs'].map(p=>'capital/chunk/'+p)];
 for(const p of paths)cpSync(resolve(src,'..',p),join(dir,p),{recursive:true});
 for(const sub of ['','capital','drone']){
  const dep=join(dir,sub,'node_modules');
  if(!existsSync(dep))symlinkSync(resolve(src,sub==='drone'?'../drone':'','node_modules'),dep,'dir');
 }
 const text=read(dir+file);assert.equal(text.split(anchor).length,2);
 writeFileSync(dir+'/original.txt',text);
}
async function scene(){
 available();process.env.ROOT=site;process.env.TMPDIR=dir;
 const {load}=await import(pathToFileURL(site+'/chunk/audit/load.mjs'));return load('city',8);
}
function fingerprint(w){
 const hash=d=>createHash('sha256').update(d).digest('hex');
 return {copies:w.copies,draws:w.draws.length,leaseCount:w.retail.length,
   data:hash(w.data),lamps:hash(w.lights),leases:hash(JSON.stringify(w.retail.map(p=>[p.id,p.use,p.x,p.z,p.y]))),
   ranges:hash(JSON.stringify(w.draws.map(t=>[t.mesh,t.first,t.count]))),
   fleet:w.draws.filter(t=>t.mesh.startsWith('drone')).map(t=>[t.mesh,t.first,t.count])};
}
function measure(L){
 const {world:w,W}=L,move=L.cameraCollision(W);
 const {i,k}=old.reserve,[x,y,z,a,width,height,depth,mat]=w.data.slice(12*i,12*i+8);
 assert.equal(i,14245);assert.equal(k,540);assert.equal(mat&15,9);assert.equal(height,28);
 assert(w.draws.some(d=>d.mesh==='box'&&d.first<=i&&i<d.first+d.count));
 assert(hypot(x-w.log.plots[k][0],z-w.log.plots[k][1])<.05);
 const lease=w.retail.find(t=>t.id==='bay-2657-69024');
 assert.equal(lease?.use,'linen');assert(hypot(x-lease.x,z-lease.z)<16);
 const H=y+7*3.5,A=a+PI/2,face=[x-sin(A)*width*.5,z-cos(A)*width*.5],axis=[-sin(A),-cos(A)];
 assert(abs(H-34.68)<.001&&axis[0]>.99);
 const trials=[],heights=[1.34,1.65];
 for(const gap of [.16,.40,.60,.75,.80,.95,1.1,1.3]){
  const X=face[0]+axis[0]*gap,Z=face[1]+axis[1]*gap;
  const shifts=heights.map(h=>{const p=[X,H+h,Z];return hypot(...move(p,p).map((v,i)=>v-p[i]));});
  trials.push({gap,X,Z,shifts});
 }
 const choice=trials.find(t=>max(...t.shifts)<.001);
 assert(choice&&choice.gap<=1.3,'blocked outside east face');
 const shots={};
 for(const mood of ['day','night'])for(const [j,pose] of ['Seat','Stand'].entries()){
   const thread=w.shotsExtra['deskB-'+pose.toLowerCase()+'-'+mood];
   assert.deepEqual(thread,old.poses['tl'+pose][mood==='night'?'night':'p']);
   shots['ln8'+pose+'-'+mood]={x:choice.X,z:choice.Z,y:H+heights[j],yaw:A/rad,pitch:thread.pitch,fov:thread.fov,dist:0,mood,indoor:false};
   shots['tl'+pose+'-'+mood]={...thread};
 }
 return {shell:{i,k,x,y,z,a,width,height,depth,mat,H,face,axis},lease,trials,choice,shots};
}
if(flag('freeze')){
 freeze();const L=await scene(),p=measure(L);
 write(dir+'/source.json',{original:fingerprint(L.world),...p});
 writeFileSync(dir+file,read(dir+'/original.txt').replace(anchor,anchor+extra(p.shots)));
 console.log('Outside wall',p.choice,p.shots['ln8Seat-day']);
}
if(flag('verify')){
 const data=json(dir+'/source.json');
 assert.equal(read(dir+file).replace(extra(data.shots),''),read(dir+'/original.txt'));
 const L=await scene(),{world:w,W}=L,measurements=measure(L);
 assert.deepEqual(fingerprint(w),data.original);assert.deepEqual(measurements.shots,data.shots);
 const geo=truth(L,[6,8,10,15],true),move=L.cameraCollision(W),report={};
 for(const k of keys){
  const shot=w.shotsExtra[k+'-day'],night=w.shotsExtra[k+'-night'],eye=[shot.x,shot.y,shot.z];
  assert.equal(shot.mood,'day');assert.deepEqual({...shot,mood:'night'},night);
  assert.deepEqual(shot,data.shots[k+'-day']);
  const shift=hypot(...move(eye,eye).map((v,i)=>v-eye[i]));assert(shift<.001,k);
  const ray=(yaw,tilt)=>{
   const a=yaw*rad,b=tilt*rad;return geo.ray(eye,[-sin(a)*cos(b),sin(b),-cos(a)*cos(b)],120);
  };
  const horizon=[];let open=0;
  for(let i=-20;i<=20;i++)for(let j=-6;j<=6;j++)horizon.push(ray(shot.yaw+i,j)?.t??120);
  for(let i=-40;i<=40;i+=2)for(let j=2;j<=70;j+=2)if(!ray(shot.yaw+i,j))open++;
  horizon.sort((a,b)=>a-b);
  const a=shot.yaw*rad,b=shot.pitch*rad,s=Math.tan(shot.fov*rad/2)/45;
  let lit=0,empty=0;
  for(let i=-79;i<=79;i+=2)for(let j=-44;j<=44;j+=2){
    const d=cos(b)+sin(b)*j*s,v=[cos(a)*i*s-sin(a)*d,cos(b)*j*s-sin(b),-sin(a)*i*s-cos(a)*d];
    const hit=geo.ray(eye,v.map(q=>q/hypot(...v)),120);
    if(!hit)empty++;else if(hit.t>=6&&(hit.b.mat&15)===7)lit++;
  }
  report[k]={shift,median:horizon[266],at30:horizon.filter(q=>q>=30).length,open,lit,empty};
 }
 console.log(report);write(dir+'/checks.json',report);
}
if(flag('build')){
 run(site,'chunk/build.mjs','city',dir);
 run(site,join(src,'chunk/audit/check-study.mjs'),dir,'city');
 assert(statSync(dir+'/city.html').size>1000000);
}
if(flag('images'))run(src,'chunk/audit/geometry.mjs','city',dir+'/cpu','size=960x540','range=620','seed=8',...keys.map(k=>k+'-day'));
