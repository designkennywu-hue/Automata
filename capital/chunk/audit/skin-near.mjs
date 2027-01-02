// Choose a real unobstructed run 2.2 m off a standing wall. The side
// witness queries the stock collision at each metre as well as the mesh.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {truth} from './truth.mjs';
const dst='/tmp/astra-b19/flight';mkdirSync(dst,{recursive:true});
process.env.ROOT='/tmp/astra-b18/skin/trial/capital';
const {load}=await import('./load.mjs');
const L=await load('wall',8),{world:w,W}=L;
const active=process.argv.includes('--active');
async function forecast(){
 const home=process.env.ROOT;
 const {drawRanges,cameraTest,markRanges}=await import(home+'/src/draw-ranges.js');
 const {crownRanges}=await import(home+'/src/chunk/foliage-lod.js');
 const {skinTest}=await import('./skin-trial-live.mjs');
 const {MESH:M,INDEX:I,VERT:V}=L,draws=drawRanges(w,M,V,I,true);
 crownRanges(draws,w.data,M);
 const {max,tan,sin,cos,PI,hypot}=Math;
 const model=skinTest({world:w,draws,V,I,M});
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

 // Offset and down angle measured on the actual B19 Prowl camera.
 return rec=>{
   const saved=[];
   for(const i of [5,10,16,24]){
     const [x,y,z]=rec.line[i],{yaw}=rec.pose;
     const {cam,keep}=lens({x:x+sin(yaw*PI/180)*4.35,y:y+2.15,z:z+cos(yaw*PI/180)*4.35,yaw,pitch:10.3,fov:58});
     model.begin(cam,keep,i);saved.push(model.frames.at(-1).skipped);
   }
   return saved;
 };
}
const candidates=[];
for(const d of w.draws){
 if(d.mesh!=='box'||d.mover)continue;
 for(let i=d.first;i<d.first+d.count;i++){
  const [x,y,z,a,b,h,g,m]=w.data.slice(12*i,12*i+8);
  if(Math.max(b,g)<35||h<6||y>13||y+h<16||Math.abs(x)>890||!(z>4850&&z<7500)||(m&32)||(m&4096))continue;
  const angle=a+(b<g?Math.PI/2:0),l=Math.max(b,g),width=Math.min(b,g);
  const c=Math.cos(angle),s=Math.sin(angle);
  for(const side of [-1,1]){
   const at=(u,v)=>[x+c*u+side*s*(width/2+v),z-s*u+side*c*(width/2+v)];
   let seq=[];
   for(let j=-l/2+1;j<l/2;j++){
    const [X,Z]=at(j,2.2),level=W.floor(X,Z,12.5,.2),[bx,bz]=at(j,-.12);
    if(!(level>=9.5&&level<12.4&&W.solid(bx,bz,level+.5,level+2.4)&&[1.1,2.2,3.3].every(r=>{
     const [u,v]=at(j,r);
     return Math.abs(W.floor(u,v,level+.5,.2)-level)<.15&&!W.solid(u,v,level+.22,level+3.2);
    })&&(!seq.length||Math.abs(seq.at(-1)[1]-level)<.125))){seq=[];continue;}
    seq.push([X,level,Z]);
    if(seq.length===38){
     for(const dir of [1,-1]){
      const line=dir===1?seq:seq.slice().reverse(),[x,y,z]=line[5],yaw=angle*180/Math.PI-90*dir;
      const pose={x,y:y+1.65,z,yaw,pitch:0,dist:0,fov:65};
      candidates.push({i,pose,line,ray:[-side*s,0,-side*c],size:[l,h,width],score:Math.abs(line[37][2]-6360)-Math.abs(z-6360)+Math.abs(x)/70+Math.abs(z-6360)/64});
     }
     seq=[];
    }
   }
  }
 }
}
console.log('Potential corridors',candidates.length);
const V=truth(L),counts=active?await forecast():null;
for(const rec of candidates.sort((a,b)=>a.score-b.score)){
 if(active){
   rec.model=counts(rec);
   if(Math.min(...rec.model)<8)continue;
 }
 const distances=rec.line.map(([x,y,z])=>V.ray([x,y+1.15,z],rec.ray,3)?.t);
 if(!distances.every(t=>t>2.10&&t<2.30))continue;
 const ground=rec.line.map(([x,y,z])=>V.ray([x,y+1.15,z],[0,-1,0],1.4)?.t);
 if(!ground.every(t=>Math.abs(t-1.15)<.08))continue;
 const {pose}=rec;
 const spawn=L.dropSpot({W,cam:pose,eye:[pose.x,pose.y,pose.z],land:(x,z)=>L.height(x,z)});
 assert.deepEqual(spawn.p,[pose.x,pose.y,pose.z]);
 console.log(rec.i,pose,rec.size,rec.model);
 writeFileSync(dst+(active?'/active.json':'/near.json'),JSON.stringify({...rec,spawn,distances,ground},null,2)+'\n');
 process.exit();
}
throw Error('No continuous wall');
