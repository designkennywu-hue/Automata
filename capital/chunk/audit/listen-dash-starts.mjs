// T-086. Private scan policy. Check all four Dash collision discs before
// a simulated launch. This file has no runtime or movement hook.
import {place as stock,supported} from './solid-starts.mjs';
import {Triangle,Vector3,Box3} from 'three';
const {cos,sin,PI,hypot,max,abs}=Math;
const add=(a,b,t=1)=>a.map((x,i)=>x+t*b[i]);
const dot=(a,b)=>a.reduce((sum,x,i)=>sum+x*b[i],0);
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const unit=d=>d.map(x=>x/hypot(...d)),tangent=(d,n)=>add(d,n,-dot(d,n));
export const discs=[[-1.55,.62],[-.7,.75],[.3,.85],[1.35,1.05]];
export function contacts({dash,solid,B},pose,low=pose.p[1]-.42){
 const out=[],y=pose.p[1];
 for(const [offset,r] of discs){
  const [x,z]=dash.flat(pose,0,offset);
  for(const b of solid.close(B,x,z)){
   const hit=solid.bar(b,x,z,r,low,y+.6);
   if(hit)out.push({offset,r,x,z,deep:hit.deep,n:hit.n,bounds:[b.x0,b.x1,b.z0,b.z1,b.y0,b.y1]});
  }
 }
 return out;
}

// Same neutral envelope + 2 mm tolerance as solid-starts. Check actual
// transformed triangles around the replacement, independent of the discs.
export function hull(V,p,yaw){
 const a=cos(yaw),b=sin(yaw);
 const volume=new Box3(new Vector3(-1.033,-.30,-2.024),new Vector3(1.033,.93,2.48)).expandByScalar(.002);
 for(const s of V.list(p[0],p[2])){
  if(s.y1<p[1]-.302||s.y0>p[1]+.932||s.x1<p[0]-2.7||s.x0>p[0]+2.7||s.z1<p[2]-2.7||s.z0>p[2]+2.7)continue;
  const {V:verts,I,order}=s.skin;
  const vertex=k=>{
   const i=I[k]*6,X=verts[i]*s.w,Z=verts[i+2]*s.d;
   const x=s.px+s.co*X+s.si*Z-p[0],z=s.pz+s.co*Z-s.si*X-p[2];
   return new Vector3(a*x-b*z,s.py+verts[i+1]*s.h-p[1],b*x+a*z);
  };
  for(const i of order)if(volume.intersectsTriangle(new Triangle(vertex(i),vertex(i+1),vertex(i+2))))
   return s.name;
 }
 return null;
}

// A pallet apron can be narrower than a car, so allow another piece of
// the continuous pavement. Preserve height within the scanner's 15 cm
// support tolerance and verify every transition at 10 cm intervals.
export function locate(w,V,h,p,yaw,origin){
 const {solid,B,dash}=w,down=[0,-1,0];
 const test=[p[0],h.p[1]+.20,p[2]],seen=V.ray(test,down,.40);
 if(!seen||seen.n[1]<=.97||abs(seen.p[1]-h.p[1])>=.15||!supported(w,seen.p))return null;
 const contact=solid.ray(B,test,down,.40);
 if(!contact||abs(contact.t-seen.t)>.002)return null;
 const centre=add(seen.p,[0,1,0],dash.DASH.ride),pose={p:centre,yaw};
 if(contacts(w,pose).length)return null;
 for(const [u,v] of dash.AXLE){
  const [x,z]=dash.flat(pose,u,v);
  if(abs(solid.under(B,x,z,seen.p[1]+.25)-seen.p[1])>=.15)return null;
 }
 const d=add(centre,origin,-1),l=hypot(...d);
 if(l>1e-7&&(V.ray(origin,unit(d),l)||solid.ray(B,origin,unit(d),l)))return null;
 if(hull(V,centre,yaw)||stock(w,V,seen,centre,'dash',yaw).issue)return null;
 const count=Math.ceil(l/.1);
 let previous=h.p[1];
 for(let j=1;j<=count;j++){
  const [x,,z]=add(origin,d,j/count),o=[x,h.p[1]+.20,z],q=V.ray(o,down,.40);
  if(!q||q.n[1]<=.97||abs(q.p[1]-previous)>=.15||abs(q.p[1]-h.p[1])>=.15)return null;
  if(abs(solid.under(B,x,z,o[1])-q.p[1])>=.15)return null;
  previous=q.p[1];
 }
 return {p:centre,support:seen.b.name};
}
export function place(w,V,h,p,kind,yaw){
 const result=stock(w,V,h,p,kind,yaw);
 if(kind!=='dash'||!result.p)return result;
 const origin=result.p,conflicts=contacts(w,{p:origin,yaw});
 if(!conflicts.length)return result;
 const [,nearest]=V.near(origin),n=h.n;
 const away=nearest?w.skin.near(nearest,origin)[1]:conflicts[0].n;
 const along=tangent(away,n),a=unit(hypot(...along)>1e-6?along:tangent([1,0,0],n)),b=cross(n,a);
 const spokes=Array.from({length:16},(_,i)=>a.map((x,j)=>x*cos(i*PI/8)+b[j]*sin(i*PI/8)));
 const issue={reason:'Dash disc overlap at rest',discs:new Set(conflicts.map(q=>q.offset)).size,
  contacts:conflicts.length,maxDepth:max(...conflicts.map(q=>q.deep))};
 for(let j=1;j<=80;j++){
  let best;
  for(const axis of spokes){
   const check=t=>locate(w,V,h,add(origin,axis,t),yaw,origin);
   let lo=.1*(j-1),hi=.1*j,chosen=check(hi);
   if(!chosen)continue;
   for(let k=0;k<12;k++){
    const mid=(lo+hi)/2,tryHere=check(mid);
    if(tryHere){hi=mid;chosen=tryHere;}else lo=mid;
   }
   if(!best||hi<best.d)best={...chosen,d:hi};
  }
  if(best)return {issue:{...issue,supportTo:best.support},p:best.p,metres:hypot(...add(best.p,p,-1))};
 }
 // Preserve the stock incomplete-run failure. Never mark a skip as a pass.
 return {issue,p:null};
}

// T-091. Keep the unbounded B27 trial above reproducible. Reject any
// proposed Dash start farther than 3 m from the original sampled point.
function limit(result,kind){
 if(kind!=='dash'||!result.p||!(result.metres>3))return result;
 return {...result,p:null,issue:{...result.issue,proposed:result.p,
  rejected:'over 3 m from sampled start'}};
}
export function scanPlacement(w,V,h,p,kind,yaw){
 const result=place(w,V,h,p,kind,yaw);
 if(kind==='dash'&&result.p&&result.issue){
  result.issue.supportTo??=V.ray(add(result.p,[0,.1,0]),[0,-1,0],3)?.b.name;
 }
 return limit(result,kind);
}
export function testLimit(){
 const at={p:[0,0,3],metres:3,issue:{supportTo:'floor'}};
 const beyond={...at,p:[0,0,3.001],metres:3.001};
 const rejected=limit(beyond,'dash');
 if(limit(at,'dash')!==at||limit(beyond,'rover')!==beyond||rejected.p!==null||
  rejected.issue.proposed!==beyond.p||rejected.issue.supportTo!=='floor')
  throw Error('Dash start limit');
 console.log('PASS Dash starts: accept 3 m, skip 3.001 m and keep the rejected position and surface');
}
