// Station lights. Verify the emitted table and hit the named work
// surfaces with rays independent of the lighting equation. The optional
// pictures are diffuse estimates with static geometry only.
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {eyes} from './station-finish.mjs';
const dir='/tmp/astra-b15/station',get=p=>JSON.parse(readFileSync(p));
const src=resolve(process.env.CAP||fileURLToPath(new URL('../../',import.meta.url)));
const {after}=get(join(dir,'paths.json'));
process.env.ROOT=after.root;
const {workLights:L,groups,views}=get(join(after.root,'src/chunk/exchange.json'));
const {min,max,hypot,sqrt,PI,abs,sin,cos,sign,floor}=Math;
const dst=join(after.base,'light');
mkdirSync(dst,{recursive:true});
const save=(n,data)=>writeFileSync(join(dst,n+'.json'),JSON.stringify(data,null,2)+'\n');
const flag=process.argv[2];
if(flag==='--rays'){
  const {load}=await import(join(src,'chunk/audit/load.mjs'));
  const {truth}=await import(join(src,'chunk/audit/truth.mjs'));
  const scene=await load('wall',8),w=scene.world,r=truth(scene,[6,8,10,15],true);
  // Four reserved room lamps follow the static exterior lamps.
  const end=w.lights.length-Math.max(0,...w.interiors.map(f=>f.lights.length));
  assert.deepEqual([...w.lights.slice(end-12*L.length,end)],L.flatMap(l=>l.packed.map(Math.fround)));
  const traps=[];
  for(const {id,packed:p,target} of L){
    const o=p.slice(0,3),d=p.slice(8,11);
    const original=hypot(...target.map((a,i)=>a+[0,10,6360][i]-o[i]));
    const hit=r.ray(o,d,p[3]);
    assert(hit,'Unlit target '+id);
    const {t,n}=hit,drift=abs(original-t);
    const q=max(0,-d.reduce((a,b,i)=>a+b*n[i],0));
    const fall=q*(1-(t/p[3])**2)**2/PI/(t*t+p[7]);
    const direct=p.slice(4,7).map(v=>v*fall);
    traps.push({id,original,t,drift,cos:q,direct,mesh:hit.b.name,delta:hit.p.map((a,i)=>a-[0,10,6360][i]-target[i])});
  }
  save('rays',traps);
  console.table(traps.map(a=>({id:a.id,error_m:a.drift.toFixed(5),R:a.direct[0].toFixed(3),mesh:a.mesh})));
  assert(traps.every(a=>a.drift<.032&&a.direct[0]>.025),'Check work-light placement');
  process.exit(0);
}
if(flag!=='--views'){
  assert(!flag,'Use --rays or --views');
  for(const k of ['--rays','--views'])execFileSync(process.execPath,[fileURLToPath(import.meta.url),k],{stdio:'inherit'});
  process.exit(0);
}
// Diffuse footprint diagnostics for neutral white and coloured walls.
// Camera reconstruction follows court-light-check.mjs. Evaluate the
// analytic cone and inverse-square term in shaders.js on the closest
// visible box face only. Keep ambient constant. No wetness, occlusion,
// material texture, atmospheric scattering, specular light or bloom.
process.argv.splice(2,Infinity,'wall',dst,'size=960x540','range=2200','seed=8');
const {render,world,paint,png,instance,depth,width:W,height:H}=await import(join(src,'chunk/audit/geometry.mjs'));
const row=3*W+1,D=world.data,first=world.exchange.first,last=first+world.exchange.instances;
const start=last-groups.gx07Finish.boxes.length;
const isBox=new Set();
for(const batch of world.draws)if(batch.mesh==='box'&&batch.first>=first&&batch.first<last)
  for(let i=0;i<batch.count;i++)isBox.add(batch.first+i);
const summary={};
function aces(x){
  const a=max(0,x*1.45);
  return Math.round(255*sqrt(min(1,a*(2.51*a+.03)/(a*(2.43*a+.59)+.14))));
}
for(const eye of eyes){
  const cam=views[eye],a=cam.yaw*PI/180,p=cam.pitch*PI/180;
  const ca=cos(a),sa=sin(a),cp=cos(p),sp=sin(p),du=2*Math.tan(cam.fov*PI/360)/H;
  assert.equal(cam.dist,0);
  render(cam);
  const {raw}=paint(),white=Buffer.alloc(row*H),night=Buffer.alloc(row*H);
  const stats={changedPixels:0,newGlow:0,litFaces:0,covered:Object.fromEntries(L.map(l=>[l.id,0]))};
  for(let i=0;i<W*H;i++){
    const id=instance[i],y=floor(i/W),k=1+3*i+y;
    for(let c=0;c<3;c++)night[k+c]=white[k+c]=Math.round(raw[k+c]*[.25,.31,.409][c]);
    if(id<first||id>=last)continue;
    const j=id*12;
    if(id>=start||D[j+7]===65||D[j+7]===194)stats.changedPixels++;
    if(!isBox.has(id)){
      // The bridge top receives the beam, the sloped facing and custom
      // rails are outside this box-only count. See the independent ray.
      continue;
    }
    const dist=1/depth[i],dx=(i%W+.5-W*.5)*dist*du,dy=(H*.5-y-.5)*dist*du;
    const x=cam.x+dx*ca+sa*(dy*sp-dist*cp),h=cam.y+dy*cp-dist*sp,z=cam.z-dx*sa+ca*(dy*sp-dist*cp);
    const X=x-D[j],Y=h-D[j+1]-D[j+5]/2,Z=z-D[j+2];
    const A=abs(abs(X)-D[j+4]/2),B=abs(abs(Y)-D[j+5]/2),C=abs(abs(Z)-D[j+6]/2);
    const nx=A<min(B,C)?sign(X):0,ny=B<=min(A,C)?sign(Y):0,nz=C<=A&&C<B?sign(Z):0;
    const direct=[0,0,0];
    for(const {packed:l,id:name} of L){
      const u=l[0]-x,v=l[1]-h,w=l[2]-z,r2=u*u+v*v+w*w,rr=l[3]*l[3];
      if(r2>=rr||r2===0)continue;
      const r=sqrt(r2),cosine=(u*nx+v*ny+w*nz)/r;
      if(cosine<=0)continue;
      const t=min(1,max(0,(-(u*l[8]+v*l[9]+w*l[10])/r-l[11])/(min(1,l[11]+.35)-l[11])));
      const gain=cosine*(1-r2/rr)**2*t*t*(3-2*t)/(PI*(r2+l[7]));
      for(let c=0;c<3;c++)direct[c]+=l[4+c]*gain;
      if(max(...l.slice(4,7))*gain>.025)stats.covered[name]++;
    }
    const glow=D[j+7]===23;
    if(glow)stats.newGlow++;
    if(max(...direct)>.025)stats.litFaces++;
    for(let c=0;c<3;c++){
      const ambient=[.033,.053,.104][c]*(1+.4*ny);
      white[k+c]=aces(.65*(ambient+direct[c]));
      night[k+c]=aces(D[j+8+c]*(glow?D[j+11]:ambient+direct[c]));
    }
  }
  summary[eye]=stats;
  png(join(dst,eye+'-white.png'),white);png(join(dst,eye+'-diffuse.png'),night);
  console.log(eye,stats.newGlow,stats.litFaces,stats.covered);
}
save('diffuse',summary);
assert(eyes.every(k=>summary[k].newGlow>0),'No visible lens');
const count=k=>Object.values(summary).reduce((n,r)=>n+r.covered[k],0);
for(const label of ['bay1','bay2','locker','underpass','stair0','stair1','platform'])assert(count(label)>0,'Spot missed '+label);
