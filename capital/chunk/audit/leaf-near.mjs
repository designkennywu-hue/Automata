// T-100. Find actual foreground crowns on the frozen B35 control.
// No browser or timing. The first pass finds botanical instances only.
import './passage-dom.mjs';
import {json,save,digest,hold,read,src} from './idle-city-base.mjs';
import {readdirSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const active=readdirSync(src+'/../Plan/collab').filter(x=>/\.(ready|reviewing)$/.test(x));
if(active.length!==1||active[0]!=='B36.reviewing'||!read(src+'/BIOME-LOG.md').split('# B35')[0].includes('No timing in this batch'))hold();
const dir='/tmp/astra-b37/leaves',q=json('/tmp/astra-b35/leaves/pair.json').control;
mkdirSync(dir,{recursive:true});
assert.equal(digest(q.pages+'/city.html'),q.hashes.city);
process.env.ROOT=q.root;
const name=process.argv[2];
assert(['wall','monument','oldtown'].includes(name));
const inventory=process.argv.includes('--count');
process.argv.splice(2,Infinity,name,dir,'seed=8','size=320x180','range=65');
const {world:w,VERT,INDEX,MESH,render,width,height,instance,depth,views}=await import('./geometry.mjs');
const {drawRanges}=await import(q.root+'/src/draw-ranges.js');
const {crownRanges,closeEnd}=await import(q.root+'/src/chunk/foliage-lod.js');
const D=w.data,draws=drawRanges(w,MESH,VERT,INDEX,true);
crownRanges(draws,D,MESH);
const counts={},plants=[];
for(const d of draws)if(d.crown){
 counts[d.mesh]=(counts[d.mesh]||0)+d.count;
 for(let id=d.first;id<d.first+d.count;id++){
  const [x,y,z,yaw,a,h,b]=D.subarray(id*12,id*12+7);
  plants.push({id,mesh:d.mesh,x,y,z,yaw,a,h,b,first:d.first});
 }
}
const trees=plants.filter(p=>p.mesh==='leaf'||p.mesh==='pine').sort((a,b)=>b.h-a.h);
const ref={page:q.hashes.city,name,counts,trees:trees.length,total:plants.length};
console.log(ref,trees[0]||plants[0],Object.keys(views).filter(s=>/park|pond|fountain|garden|azul/i.test(s)).slice(0,14));
save(dir+'/'+name+'-inventory.json',{...ref,plants,views});
if(inventory||!plants.length)process.exit(0);
// Static, reduced raster at the live 1080p LOD. Sample the botanical
// mask at level zero, excluding temporal wind and MSAA. The pictures
// in the actual renderer are the final test of scale and occlusion.
const {botanicalLayer,SIZE}=await import(q.root+'/src/chunk/foliage-atlas.js');
const masks=Array.from({length:6},(_,i)=>botanicalLayer(i));
const {sin,cos,tan,PI,hypot,abs,min,max,ceil,floor}=Math;
const leafId=new Set(plants.map(p=>p.id)),park=new Map();
for(const d of w.draws)if(/^monpark(slim)?leaf\d$/.test(d.mesh)){
 for(let id=d.first;id<d.first+d.count;id++)park.set(id,d.mesh);
}
const refView=views[name==='monument'?'fountain':name==='wall'?'gate':'azulcourt'];
const radius=p=>hypot(p.x-refView.x,p.z-refView.z);
const all=w.draws;
const rigid=all.filter(d=>!leafId.has(d.first));
const close=new Map(draws.filter(d=>d.crown).map(d=>[d.first,d.crown.levels[0]]));
function screen(pose,plain=false){
 const {x,y,z,yaw,pitch,fov}=pose;
 const a=yaw*PI/180,b=pitch*PI/180,ca=cos(a),sa=sin(a),cb=cos(b),sb=sin(b);
 const f=height/(2*tan(fov*PI/360));
 w.draws=plain?all:rigid;
 try{render(pose)}finally{w.draws=all}
 const mark=new Uint8Array(instance.length);
 if(plain){
  for(let j=0;j<mark.length;j++)if(park.has(instance[j])&&depth[j]>.04)mark[j]=1;
 }else for(const p of plants){
  const dx=p.x-x,dy=p.y-y,dz=p.z-z,dist=hypot(dx,dy,dz);
  if(dist>26||1080*f*p.h/(height*dist)<closeEnd)continue;
  const u=cos(p.yaw),v=sin(p.yaw),m=close.get(p.first);
  const point=k=>{
   const n=INDEX[k]*6;
   const X=dx+VERT[n]*p.a*u+VERT[n+2]*p.b*v,Y=dy+VERT[n+1]*p.h,Z=dz+VERT[n+2]*p.b*u-VERT[n]*p.a*v;
   const ahead=-sa*X-ca*Z,inv=1/(cb*ahead-sb*Y);
   return [width/2+f*inv*(ca*X-sa*Z),height/2-f*inv*(sb*ahead+cb*Y),inv,inv*VERT[n+3],inv*VERT[n+4],floor(VERT[n+5])-8];
  };
  for(let k=m.first;k<m.first+m.count;k+=3){
   const A=point(k),B=point(k+1),C=point(k+2),tex=masks[A[5]];
   if(min(A[2],B[2],C[2])<=0||max(A[2],B[2],C[2])>4||A[5]>=6)continue;
   const dx=B[0]-A[0],dy=B[1]-A[1],ex=C[0]-A[0],ey=C[1]-A[1],det=dx*ey-dy*ex;
   if(abs(det)<1e-7)continue;
   const l=max(0,ceil(min(A[0],B[0],C[0])-.5)),r=min(width-1,floor(max(A[0],B[0],C[0])-.5));
   const top=max(0,ceil(min(A[1],B[1],C[1])-.5)),bottom=min(height-1,floor(max(A[1],B[1],C[1])-.5));
   for(let row=top;row<=bottom;row++)for(let col=l;col<=r;col++){
    const x=col+.5-A[0],y=row+.5-A[1],u=(x*ey-y*ex)/det,v=(y*dx-x*dy)/det,w=1-u-v;
    if(min(u,v,w)<0)continue;
    const idx=row*width+col,zz=w*A[2]+u*B[2]+v*C[2];
    if(zz<=depth[idx])continue;
    const uv=j=>max(0,min(SIZE-1,floor((w*A[j]+u*B[j]+v*C[j])*SIZE/zz)));
    if(tex&&tex[(uv(4)*SIZE+uv(3))*4+3]<104)continue;
    depth[idx]=zz;mark[idx]=tex?1:0;
   }
  }
 }
 return {fraction:mark.reduce((a,b)=>a+b,0)/mark.length,near:depth.reduce((a,b)=>a+(b>2),0)/mark.length};
}
function explore(list,plain=false){
 const results=[];
 for(const p of list){
  const flat=p.mesh==='leaf'&&p.h<=2.3,range=plain?8.5:flat?2.4:2.5;
  const order=plain?[0,90,180,270]:flat?[180,90,12,-12]:[20,115,185,275];
  for(const yaw of order){
   const a=yaw*PI/180;
   const pose={x:p.x+range*sin(a),y:p.y+(plain?4.6:flat?1.65:1.15),z:p.z+range*cos(a),dist:0,yaw,pitch:plain?-24:flat?5:9,fov:plain?34:48};
   const r={id:p.id,mesh:p.mesh,pose,...screen(pose,plain)};
   results.push(r);
   if(r.fraction>.33&&r.fraction<.63&&r.near===0)break;
  }
  if(results.some(r=>r.fraction>.33&&r.fraction<.63&&r.near===0))break;
 }
 return results.sort((a,b)=>(10*a.near+abs(a.fraction-.445))-(10*b.near+abs(b.fraction-.445)));
}
const options=plants.filter(p=>name!=='oldtown'||p.mesh==='ringbush').sort((a,b)=>radius(a)-radius(b)).slice(0,4);
const selected=explore(options);
const parkPlants=Array.from(park,([id,mesh])=>({id,mesh,x:D[id*12],y:D[id*12+1],z:D[id*12+2]})).sort((a,b)=>radius(a)-radius(b));
const ordinary=parkPlants.length?explore(parkPlants.slice(0,3),true):[];
console.log('Closest tagged to reference',radius(options[0]),selected[0],park.size,parkPlants[0],ordinary[0]);
save(dir+'/'+name+'-screen.json',{...ref,selected,ordinary,nearest:radius(options[0]),park:park.size});
