// T-048, native steering only. The controller turns to face its direction of travel.
import {dir,site,keys,write,verify} from './linen-survey-stage.mjs';
import {truth} from './truth.mjs';
import assert from 'node:assert/strict';
const {PI,atan2,cos,sin,max,min,hypot,abs}=Math,rad=PI/180,deg=a=>atan2(sin(a),cos(a))/rad;
process.env.ROOT=site;process.env.TMPDIR=dir;
verify();
const {load}=await import('./load.mjs'),L=await load('city',8),{world:w,W,B,prowl:P}=L;
const f=w.interiors.find(q=>q.property.id===w.linenCourt),unit=f.property.units.find(q=>q.level===5&&q.side==='A'),H=f.y+unit.rise;
assert.equal(unit.id,'city-laundry-2385-69878-5A');
const bay=[-3.06,-9.565];
const forward=[[-16,7.32],[.867,7.32],[.867,2.464]];
for(let i=0;i<4;i++){
 forward.push([.867,-2.647],[-.867,-2.647],[-.867,2.464]);
 if(i!==3) forward.push([.867,2.464]);
}
const gallery=forward.length;
forward.push([-3.336,2.464],[-3.336,1.451],[-3.02,-4.1],[-3.06,-6.74],bay);
const path=[...forward,...forward.slice(0,-1).reverse()];
function drive(hz){
 const [x,z]=f.at(...forward[0]),base=W.floor(x,z,f.y+.10,.19),dt=1/hz;
 const p=P.createProwl([x,base+P.PROWL.stand,z],[0,0,0],f.a-PI/2,true);
 const loc=()=>f.local(p.p[0],p.p[2]),speed=()=>hypot(p.v[0],p.v[2]);
 const r={hz,steps:0,m:0,pushes:0,worstPush:0,residual:0,peak:0,halts:[],base};
 function tick(look,go,i){
  const [u,,v]=p.p;
  B.select(p.p);
  P.prowl(p,{f:go,r:0,low:true,look,sport:false,jump:false},B,dt);
  assert(p.grip&&!p.climb&&!p.hit&&p.p.every(Number.isFinite),'contact or lost support at '+loc());
  const dx=p.p[0]-u,dz=p.p[2]-v,push=hypot(dx-dt*p.v[0],dz-dt*p.v[2]);
  r.steps++;r.m+=hypot(dx,dz);
  if(push>.00001){r.pushes++;r.worstPush=max(r.worstPush,push); r.first??={i,at:loc(),push};}
  for(const off of [.62,-.45]){
   const q=p.p.map((v,k)=>v+off*P.ahead(p)[k]),o=P.wall(B,q,.40,p.floor);
   if(o?.deep>.001){
    r.residual++;
    if(o.deep>r.peak){r.peak=o.deep;r.worst={i,at:loc(),floor:p.floor,yaw:deg(p.yaw-f.a),off};}
   }
  }
 }
 for(let i=1;i<path.length;i++){
  const [X,Z]=f.at(...path[i]),range=()=>hypot(X-p.p[0],Z-p.p[2]),park=i===forward.length-1;
  const k=min(i,path.length-1-i),tol=park?.015:k<gallery&&k>=2?.35:.048;
  let n=Math.ceil((7+range())/dt);
  while(n-->0){
   const d=range(),look=atan2(p.p[0]-X,p.p[2]-Z),go=d<tol?0:park?min(.7,max(.08,1.7*d)):min(1,.12+2.5*d);
   const settle=i===forward.length&&abs(deg(look-p.yaw))>22;
   tick(settle&&abs(deg(p.yaw-f.a))<32?f.a+2.76:look,settle?min(.115,go):go,i);
   if(range()<tol&&speed()<.04)break;
  }
  if(park)for(let k=0;k<hz;k++)tick(f.a,0,i);
  const halt={i,at:loc(),floor:p.floor,offset:range(),yaw:deg(p.yaw-f.a),speed:speed()};
  if(process.argv.includes('--trace'))console.log(i,...halt.at.map(q=>q.toFixed(3)),halt.floor.toFixed(3),halt.yaw.toFixed(2),r.pushes,r.residual);
  if(n<0){r.stuck=halt;break;}
  r.halts.push(halt);
  if(park){
   let side=1,end=2;
   for(const d of [.62,-.45]){
    const [u,v]=f.local(p.p[0]+d*P.ahead(p)[0],p.p[2]+d*P.ahead(p)[2]);
    side=min(side,.525-abs(u-bay[0])-.4);end=min(end,1.2-abs(v-bay[1])-.4);
   }
   r.park={...halt,side,end,ok:halt.offset<=.05&&abs(halt.yaw)<=5&&halt.speed<.001&&abs(p.floor-H)<.015&&side>0&&end>0};
  }
 }
 r.seconds=r.steps/hz;r.back=r.halts.at(-1);
 r.reached=!r.stuck&&r.park?.ok&&r.back?.offset<.05&&abs(r.back.floor-base)<.14;
 r.clean=r.reached&&r.residual===0;
 console.log({...r,halts:undefined});return r;
}
const results={unit,H,bay,path,drives:[drive(120)]};
if(process.argv.includes('--drive')){write(dir+'/drive.json',results);process.exit(results.drives[0].clean?0:1);}

results.drives.push(drive(60));
const geo=truth(L,[6,8,10,15],true),move=L.cameraCollision(W);
function ground(cx,cz,w=.525,d=1.20){
 let blocked=0,under=0,span=0,n=0;
 for(let i=0;i<=Math.ceil(40*w);i++)for(let j=0;j<=Math.ceil(40*d);j++){
  const [x,z]=f.at(cx-w+2*w*i/Math.ceil(40*w),cz-d+2*d*j/Math.ceil(40*d));
  const y=W.floor(x,z,H+.06,.09),hit=geo.ray([x,H+.067,z],[0,-1,0],.114);
  if(abs(y-H)>.05||W.solid(x,z,H+.05,H+1.55))blocked++;
  if(!hit||abs(hit.p[1]-y)>.03)under++;
  span=max(span,abs(y-H));n++;
 }
 return {n,blocked,span,under};
}
results.reservation=ground(...bay);
results.shifted=ground(bay[0]+.25,bay[1]);
results.aisle=ground(-3.92,-9.25,.32,1.35);
console.log('bay',results.reservation,'control',results.shifted,'aisle',results.aisle);
function shot(key){
 const p=w.shotsExtra[key+'Day'],night=w.shotsExtra[key+'Night'],eye=[p.x,p.y,p.z];
 assert.deepEqual({...p,mood:'night'},night);
 const shift=hypot(...move(eye,eye).map((q,i)=>q-eye[i]));
 const dist=(yaw,pitch,far)=>{
  const a=yaw*rad,b=pitch*rad;return geo.ray(eye,[-sin(a)*cos(b),sin(b),-cos(a)*cos(b)],far)?.t??far;
 };
 const horizon=[];let open=0;
 for(let i=-20;i<=20;i++)for(let j=-6;j<=6;j++)horizon.push(dist(p.yaw+i,j,100));
 horizon.sort((a,b)=>a-b);
 for(let i=-40;i<=40;i+=2)for(let j=2;j<=70;j+=2)if(dist(p.yaw+i,j,120)===120)open++;
 // Pinhole grid, count first surfaces beyond the workspace by material class.
 const a=p.yaw*rad,b=p.pitch*rad,s=Math.tan(p.fov*rad/2)/45,far={};
 for(let i=-79;i<=79;i+=2)for(let j=-44;j<=44;j+=2){
  const d=cos(b)+sin(b)*j*s,v=[cos(a)*i*s-sin(a)*d,cos(b)*j*s-sin(b),-sin(a)*i*s-cos(a)*d];
  const q=geo.ray(eye,v.map(q=>q/hypot(...v)),120);
  if(q&&q.t>=6){const m=q.b.mat&15;far[m]=(far[m]||0)+1;}
 }
 const row={shift,at10:horizon.filter(t=>t>=10).length,median:horizon[266],open,far};
 console.log(key,row);return {...row,p,night};
}
results.poses=Object.fromEntries(keys.map(k=>[k,shot(k)]));
const [cx,cz]=f.at(-4.111,.274),chair=[cx,H+1.34,cz];
results.chairShift=hypot(...move(chair,chair).map((q,i)=>q-chair[i]));
results.original=ground(-2.88,-9.565);
results.gates={lobby:1.668-.032-(.008+.032),entry:4.249-2.423-.049,bedroom:4.652-.814/2-(1.228+2.311/2)};
results.area=(5.059-.071)*(11.1135-3.883)+(5.059-1.87)*(1.379+3.883);
results.flights=f.flights;
results.registeredHomes=w.interiors.map(g=>({title:g.title,base:g.y,upper:g.upperFloor,units:g.property?.units?.map(u=>[u.id,u.rise])}));
console.log('study',results.chairShift,results.original,results.gates,results.area);

// A next survey, not a unit in the register. Cast from just *outside*
// each facade of the standing 28 m shell. No opening, deck or access is assumed.
{
 const i=14245,k=540,[x,y,z,a,width,height,depth,material]=w.data.slice(i*12,i*12+8);
 assert(hypot(x-w.log.plots[k][0],z-w.log.plots[k][1])<.05&&height===28&&(material&15)===9);
 const floor=y+7*3.5;
 const frontages=[];
 for(const dir of [0,1,2,3]){
  const A=a+dir*PI/2,R=(dir%2?width:depth)/2;
  const eye=[x-sin(A)*(R+.16),floor+1.34,z-cos(A)*(R+.16)],values=[],faces={};
  for(let i=-20;i<=20;i++)for(let j=-6;j<=6;j++){
   const k=A+i*rad,e=j*rad;
   const h=geo.ray(eye,[-sin(k)*cos(e),sin(e),-cos(k)*cos(e)],120);
   if(h){const m=h.b.mat&15;faces[m]=(faces[m]??0)+1;}
   values.push(h?.t??120);
  }
  values.sort((a,b)=>a-b);
  frontages.push({eye,yaw:A/rad,median:values[266],at30:values.filter(t=>t>=30).length,faces});
 }
 const places=w.places.filter(([,X,Z])=>hypot(X-x,Z-z)<65),leases=w.retail.filter(p=>hypot(p.x-x,p.z-z)<16);
 results.reserve={i,k,x,y,z,a,width,height,depth,material,floor,frontages,places,leases};
 console.log('reserve',frontages);
}
write(dir+'/report.json',results);

assert.equal(f.flights.length,8);
assert.equal(f.flights.reduce((n,q)=>n+q.n,0),88);
for(const q of [results.reservation,results.aisle])assert(q.blocked===0&&q.under===0&&q.span<.001);
assert(results.shifted.blocked>0&&results.original.blocked>0);
assert(results.drives.every(q=>q.clean),'Review residuals and turn clearance');
assert(Object.values(results.poses).every(q=>q.shift<=.025),'Camera moved');
for(const [k,n] of [['tlSeat',199],['tlStand',273],['tlOut',129]])assert.equal(results.poses[k].at10,n,'B15 control changed');
