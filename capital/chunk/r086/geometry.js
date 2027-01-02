import {planting} from './planting.js'
// Metres. X east, Y up, Z away from the camera. All faces are double-sided.
export const eye={x:0,y:1.65,z:0,pitch:29.46,yaw:0,fov:70.15}
export const grid={size:32, bounds:[-64,-32,64,160],ports:[
 ['forecourt',0,0,-32,12],['concourse',9,0,96,12],['produce',-64,0,32,10],['tram',64,0,32,10],
 ['gallery-west',3,22,56,5],['gallery-east',16,22,56,5]]}
export const glow=c=>c+0x1000000
export function kit(seed){
 let arr=new Float32Array(1<<20),idx=0
 const solids=[],uses=[]
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const R=(a,b)=>a+(b-a)*rand(), pick=list=>list[Math.floor(rand()*list.length)]
 function tri(a,b,c,col){
  if(idx+10>arr.length){let old=arr;arr=new Float32Array(old.length*2);arr.set(old)}
  for(const p of [a,b,c]){arr[idx++]=p[0];arr[idx++]=p[1];arr[idx++]=p[2]}arr[idx++]=col>0xffffff?-(col-0x1000000)-1:col
 }
 function quad(a,b,c,d,t){tri(a,b,c,t);tri(c,d,a,t)}
 function block(x,y,z,w,h,d,tag){solids.push([x-w/2,y,z-d/2,x+w/2,y+h,z+d/2]);if(tag)uses.push({tag,x,y,z,w,h,d})}
 function box(x,y,z,w,h,d,t,solid=false){
  if(solid)block(x,y,z,w,h,d,solid===true?'':solid)
  let l=x-w/2,r=x+w/2,f=z-d/2,k=z+d/2,u=y+h
  let a=[l,y,f],b=[r,y,f],c=[r,u,f],e=[l,u,f],A=[l,y,k],B=[r,y,k],C=[r,u,k],E=[l,u,k]
  quad(a,e,c,b,t);quad(A,B,C,E,t);quad(a,A,E,e,t);quad(b,c,C,B,t);quad(e,E,C,c,t);quad(a,b,B,A,t)
 }
 function bar(a,b,w,t){
  let [x,y,z]=a,[X,Y,Z]=b, dx=X-x,dy=Y-y,dz=Z-z,l=Math.hypot(dx,dy,dz)||1,h=Math.hypot(dx,dz)
  const u=h?dz/h:1,v=h?-dx/h:0
  function pt(p,s,r){let k=w*.5;return [p[0]+k*(u*s+dy*v/l*r),p[1]+k*(dz*u-dx*v)/l*r,p[2]+k*(v*s-dy*u/l*r)]}
  const q=[a,b].map(p=>[pt(p,1,1),pt(p,-1,1),pt(p,-1,-1),pt(p,1,-1)])
  for(let i=0;i<4;i++)quad(q[0][i],q[1][i],q[1][(i+1)%4],q[0][(i+1)%4],t)
 }
 const {bush,palm,tree,vine}=planting(tri,quad,bar,block,seed+527)
 function orientCrown(){
  for(let i=0;i<idx;i+=10)for(let k=i;k<i+9;k+=3){
   let a=arr[k]-6,b=arr[k+2]-138
   arr[k]=a*.8-b*.6+6;arr[k+2]=a*.6+b*.8+138
  }
  for(let b of solids)b.push(6,138,.8,.6)
  for(let u of uses)u.crown=true
 }
 return {orientCrown,tree,vine,tri,quad,block,box,bar,bush,palm,rand,R,pick,solids,uses,finish:()=>({mesh:arr.slice(0,idx),solids,uses})}
}
