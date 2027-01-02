// T-097. Reconstruct the close-mesh candidates around each target pixel.
// Ignore wind and jitter. A separate emissive ID pass verifies the live leaf.
import assert from 'node:assert/strict';
import './passage-dom.mjs';
import {json,hold,digest,save,src} from './idle-city-base.mjs';
hold();
const b=json('/tmp/astra-b30/lamps/built.json');
assert.equal(digest(b.pages+'/city.html'),b.hash);
process.env.ROOT=b.root;
const {load}=await import('./load.mjs'),{world:w,VERT,INDEX,MESH}=await load('city',8);
const {drawRanges}=await import(b.root+'/src/draw-ranges.js');
const {crownRanges,closeEnd}=await import(b.root+'/src/chunk/foliage-lod.js');
const {botanicalLayer,SIZE}=await import(b.root+'/src/chunk/foliage-atlas.js');
const {relief}=await import(b.root+'/src/chunk/foliage-volume.js');
const D=w.data,draws=drawRanges(w,MESH,VERT,INDEX,true);
crownRanges(draws,D,MESH);
const masks=[0,1,2].map(botanicalLayer);
const dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const diff=(a,b)=>a.map((v,k)=>v-b[k]);
const {sin,cos,tan,hypot,PI,min,max}=Math;
const report={page:b.hash},glint=process.argv.includes('--glint');
const edge=[['paper55-day',914,320],['paper60-day',1038,160]];
const unit=n=>n.map(v=>v/hypot(...n));
const sun=unit([sin(-128*PI/180)*cos(34*PI/180),sin(34*PI/180),cos(-128*PI/180)*cos(34*PI/180)]);
if(glint)assert((await import('node:fs')).readFileSync(b.root+'/src/main.js','utf8').includes('day: { sun: 6.6, sunAngle: -128, sunHeight: 34'));
function lobe(n,dir,red,green,blue,h){
 // Only the dry direct sun response, before shadows, exposure and fog.
 const V=unit(dir.map(v=>-v)),H=unit(sun.map((v,k)=>v+V[k]));
 const smooth=x=>{const q=min(1,max(0,x));return q*q*(3-2*q)};
 const N=unit(n),fold=(green-.5)*.94;
 n=unit([N[0]+fold*N[2],N[1]+.15*fold+.24*(red-.5),N[2]-fold*N[0]]);
 const r=.77-.16*smooth(h/.94)+.09*(blue-.5);
 const a=r*r,nh=max(0,dot(n,H)),k=nh*nh*(a*a-1)+1;
 const nv=dot(n,V),nl=max(0,dot(n,sun)),g=u=>max(.05,max(.05,u)*(1-a*.5)+a*.5);
 const ggx=min(60,a*a/(PI*k*k)*.25/max(.05,nl*(1-a*.5)+a*.5)/g(nv));
 const f=.04+(max(1-r,.04)-.04)*(1-max(nv,0))**5;
 const current=ggx*f*nl*smooth(nv/.18);
 return {nv,current,trial:min(current,.014+.025*nl)};
}

for(const [key,tx,ty] of glint?edge:[['paper20-day',560,230],['paper30-day',400,83]]){
 const terms=glint?['paper55-day,142.14579062636398,11.82,6809.961026182518,0,86.7234,-5,58,day','paper60-day,137.1627715923971,11.82,6810.372755835475,0,86.7234,-5,58,day']:b.terms;
 const [,x,y,z,,yaw,pitch,fov]=terms.find(s=>s.startsWith(key+',')).split(',').map(Number);
 const eye=[x,y,z],a=yaw*PI/180,t=pitch*PI/180,pixels=540/tan(fov*PI/360);
 const F=[-sin(a)*cos(t),-sin(t),-cos(a)*cos(t)],R=[cos(a),0,-sin(a)],U=[-sin(a)*sin(t),cos(t),-cos(a)*sin(t)];
 const candidates=[];
 for(const d of draws){
  if(!d.crown||d.mesh!=='leaf')continue;
  for(let id=d.first;id<d.first+d.count;id++){
   const data=Array.from(D.subarray(12*id,12*id+12)),[X,Y,Z,angle,W,H,B]=data;
   const size=pixels*H/hypot(x-X,y-Y,z-Z);
   if(size<closeEnd||hypot(x-X,y-Y,z-Z)>26)continue;
   const name='leafClose'+d.first%3,m=MESH[name];
   assert.equal(d.crown.levels[0],m);
   const turn=([v,j,k])=>[v*cos(angle)+k*sin(angle),j,k*cos(angle)-v*sin(angle)];
   const point=i=>{
    const j=INDEX[i]*6;
    const p=turn([VERT[j]*W,VERT[j+1]*H,VERT[j+2]*B]).map((q,k)=>q+data[k]-eye[k]);
    const code=VERT[j+5];
    return {p,y:VERT[j+1],u:VERT[j+3],v:VERT[j+4],n:turn(relief(code)),layer:Math.floor(code)-8};
   };
   for(let i=m.first;i<m.first+m.count;i+=3){
    const A=point(i);if(A.layer<0||A.layer>2)continue;
    const B1=point(i+1),C=point(i+2);
    const tri=[A,B1,C];
    if(tri.every(v=>dot(v.p,F)<.02))continue;
    const xs=tri.map(v=>960+pixels*dot(v.p,R)/dot(v.p,F)),ys=tri.map(v=>540-pixels*dot(v.p,U)/dot(v.p,F));
    if(tri.every(v=>dot(v.p,F)>0)&&(max(...xs)<tx-28||min(...xs)>tx+28||max(...ys)<ty-28||min(...ys)>ty+28))continue;
    candidates.push({id,name,size,tri,e:diff(B1.p,A.p),h:diff(C.p,A.p),o:A.p.map(u=>-u)});
   }
  }
 }
 const bright=[];const counts={};let back=0,hits=0,closest=null,delta=Infinity;
 for(let j=-24;j<=24;j+=2)for(let i=-24;i<=24;i+=2){
  const dir=F.map((n,k)=>n+((tx+i+.5-960)*R[k]+(539.5-ty-j)*U[k])/pixels);
  let best=Infinity,hit;
  for(const q of candidates){
   const {id,name,tri,e,h,o}=q,p=cross(dir,h),det=dot(p,e);if(Math.abs(det)<1e-9)continue;
   const b=dot(p,o)/det;if(b<0||b>1)continue;
   const p2=cross(o,e),c=dot(p2,dir)/det;if(c<0||b+c>1)continue;
   const z=dot(p2,h)/det;if(z<.05||z>=best)continue;
   const blend=k=>tri[0][k]*(1-b-c)+tri[1][k]*b+tri[2][k]*c;
   const uv=k=>max(0,min(SIZE-1,Math.floor(SIZE*blend(k))));
   if(masks[tri[0].layer][(uv('v')*SIZE+uv('u'))*4+3]<104)continue;
   const n=tri[0].n.map((v,k)=>(1-b-c)*v+tri[1].n[k]*b+tri[2].n[k]*c);
   best=z;hit={at:[tx+i,ty+j],id,name,z,projectedHeight:q.size,viewDot:-dot(n,dir)/hypot(...n)/hypot(...dir)};
   if(glint){
    const rgb=masks[tri[0].layer],offset=(uv('v')*SIZE+uv('u'))*4;
    Object.assign(hit,lobe(n,dir,rgb[offset]/255,rgb[offset+1]/255,rgb[offset+2]/255,blend('y')));
   }
  }
  if(hit){
   if(glint)bright.push(hit);
   hits++;counts[hit.id]=(counts[hit.id]||0)+1;if(hit.viewDot<0)back++;
   if(hypot(i,j)<delta){closest=hit;delta=hypot(i,j)}
  }
 }
 report[key]={counts,hits,back,closest};
 if(glint){
  assert(hits>20);
  bright.sort((a,b)=>b.current-a.current);
  const changed=bright.filter(q=>q.trial<q.current);
  report[key].highlights={changed:changed.length,unaffected:hits-changed.length,peak:bright[0],strongest10:bright.slice(0,10).map(q=>[q.nv,q.current,q.trial])};
  console.log(key,counts,hits,changed.length,bright[0]);
 }else console.log(key,report[key]);
}
save(src+'/chunk/shots/city/'+(glint?'B33/edge':'B31/canopy')+'.json',report);
