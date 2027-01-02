// T-049. Test the full oriented vehicle body against the measured kerbs.
// Rear axle follows a line, a tangent circular arc, then a line.
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {X,Z,A,B,world,local,theta,plan,utils,work,save} from './junction-block-base.mjs';
const {add,sub,mul,cross,pairs,dot}=utils;
const {sin,cos,atan2,tan,PI,abs,min,max,hypot,ceil,sign}=Math;
const turns=plan.fillets.map(({curve,sign})=>[[B,Z+sign*130],...curve,world([120,3*sign])]);
const segs=[...turns.flatMap(pairs),[[A,Z-130],[A,Z+130]]];
const rotate=a=>[cos(a),sin(a)],left=([x,y])=>[-y,x];

function test({approach:s,arriving,off,w,l,rear,r,slot,step=.02}){
  const a=arriving?-s*PI/2:theta+PI,b=arriving?theta:s*PI/2;
  const start=arriving?[X+s*slot,Z]:world([0,-off]),end=arriving?world([0,off]):[X-s*slot,Z];
  const da=rotate(a),db=rotate(b),yaw=atan2(sin(b-a),cos(b-a)),side=sign(yaw);
  const tangent=r*tan(abs(yaw)/2),joint=add(start,mul(da,cross(sub(end,start),db)/cross(da,db)));
  const A=add(joint,mul(da,-tangent)),B=add(joint,mul(db,tangent));
  const centre=add(A,mul(left(da),r*side));
  let gap=Infinity,conflict=false,bad=null,other=0,queue=0,steps=0;
  const front=l-rear,half=w/2;
  function check(p,h,t){
    const xaxis=rotate(h),zaxis=left(xaxis);
    steps++;
    const uv=q=>[dot(sub(q,p),xaxis),dot(sub(q,p),zaxis)];
    const corners=[-rear,front].flatMap(x=>[-half,half].map(z=>[x,z]));
    const boxGap=([x,z])=>hypot(max(0,-rear-x,x-front),max(abs(z)-half,0));
    for(const [a,b] of segs){
      const u=uv(a),v=uv(b),dx=v[0]-u[0],dz=v[1]-u[1];
      if(min(u[0],v[0])>front+gap||max(u[0],v[0])< -rear-gap||min(u[1],v[1])>half+gap||max(u[1],v[1])< -half-gap)continue;
      const dots=corners.map(q=>cross(sub(q,u),[dx,dz]));
      if(min(...dots)<=0&&max(...dots)>=0&&min(u[0],v[0])<=front&&max(u[0],v[0])>=-rear&&min(u[1],v[1])<=half&&max(u[1],v[1])>=-half)conflict=true;
      let d=min(boxGap(u),boxGap(v));
      for(const [x,z] of corners){
        const k=((x-u[0])*dx+(z-u[1])*dz)/(dx*dx+dz*dz);
        if(k>0&&k<1)d=min(d,hypot(x-u[0]-dx*k,z-u[1]-dz*k));
      }
      if(d<gap){gap=d;bad={p,h,t,a,b}}
    }
    // Include intersections at the check plane even if both corners
    // lie on opposite sides of it.
    const q=[0,1,3,2,0].map(i=>{
      const [x,z]=corners[i];
      return local(add(p,add(mul(xaxis,x),mul(zaxis,z))));
    });
    const across=u=>{
      let intrusion=0;
      for(const [[a,h],[b,k]] of pairs(q)){
        if(a>=u)intrusion=max(intrusion,arriving?-h:h);
        if((a-u)*(b-u)<0){
          const y=h+(k-h)*(u-a)/(b-a);
          intrusion=max(intrusion,arriving?-y:y);
        }
      }
      return intrusion;
    };
    other=max(other,across(16.31));
    queue=max(queue,across(23.34));
  }
  const length=24,n=ceil(length/step),m=ceil(abs(yaw)*(r+hypot(half,front))/step);
  for(let j=-n;j<0;j++)check(add(A,mul(da,length*j/n)),a,j/n);
  for(let j=0;j<=m;j++){
    const h=a+yaw*j/m;
    check(add(centre,mul(left(rotate(h)),-r*side)),h,j/m);
  }
  for(let j=1;j<=n;j++)check(add(B,mul(db,length*j/n)),b,1+j/n);
  return {label:(arriving?'from ':'to ')+(s<0?'north':'south'),w,l,r,slot,off,conflict,gap,lower:(conflict?0:gap)-step/2,other,queue,steps,bad,centre,entry:A,exit:B};
}
const run=(options)=>[true,false].flatMap(arriving=>[-1,1].map(approach=>test({...options,arriving,approach})));
const van={w:2.5,l:8,rear:1.75,slot:5.3,r:10,off:1.5},car={w:1.85,l:4.8,rear:1,slot:8.6,r:7.5,off:1.5};
const tight=run({...van,slot:8.6}),vans=run(van),cars=run(car);
console.table([...vans,...cars,...tight].map(({label,l,r,slot,conflict,lower,other})=>({label,l,r,slot,conflict,lower,other})));
assert(tight[1].conflict&&tight[2].conflict);
assert(cars.every(t=>!t.conflict&&t.lower>.55&&t.queue===0));
assert(vans.every(t=>!t.conflict&&t.lower>.23&&t.queue===0));
mkdirSync(work,{recursive:true});
save(join(work,'turns.json'),{vans,cars,tight});
