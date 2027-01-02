// Executed only by the hidden review command. Real floor, collision grid,
// suspension and drivetrain. After placement the controller has two inputs.
import {createCar,driveCar,RIDE} from '../drone/src/car.js';
import {createRover,rove,ROVER,wheels} from '../drone/src/rover.js';
import {block,bar} from '../drone/src/solid.js';
import {grounds} from '../capital/src/ground.js';
const clamp=x=>Math.min(1,Math.max(-1,x));
import {createCrawl,crawl,limbs,CRAWL} from '../drone/src/crawl.js';
function climb(W,job){
 const {points:p,name,kind}=job,dt=1/120;
 const [x,z]=p[0],y=W.floor(x,z,job.y,.45),b=grounds(W);
 const c=createCrawl([x,y+CRAWL.height,z],[0,0,0],[p[1][0]-x,0,p[1][1]-z]);
 const away=i=>Math.hypot(c.p[0]-p[i][0],c.p[2]-p[i][1]);
 const trace=[];let i=0,t=0,dist=0,maxSide=0,lost=0,hit=0,still=0;
 for(;t<120*180&&i<p.length-2;t++){
  const last=i;
  while(i<p.length-1&&away(i+1)<away(i))i++;
  if(i!==last)still=0;else if(++still>600)break;
  maxSide=Math.max(maxSide,away(i));if(away(i)>3.5)break;
  const a=p[Math.min(i+4,p.length-1)],look=Math.atan2(c.p[0]-a[0],c.p[2]-a[1]);
  const prev=c.p.slice();b.select(c.p);
  crawl(c,{look,f:.75,r:0,jump:false,drop:false,sport:false},b,dt);
  if(t%2===0)limbs(c,b,dt*2,t*dt);
  dist+=Math.hypot(...c.p.map((v,j)=>v-prev[j]));
  if(t>30&&!c.grip)lost++;if(t>30)hit=Math.max(hit,c.hit);
  if(t%120===0)trace.push([i,...c.p]);
 }
 return {name,kind,finished:i>=p.length-2,at:i,count:p.length,position:c.p,seconds:t*dt,dist,maxSide,lost,hit,trace};
}
export function drive(W,job){
 if(job.kind==='crawl')return climb(W,job);
 const {points:p,name,kind,targets}=job,L=p.length,rover=kind==='rover',ride=rover?ROVER.ride:RIDE;
 const yaw=Math.atan2(p[0][0]-p[4][0],p[0][1]-p[4][1]);
 const x=p[0][0],z=p[0][1],y=W.floor(x,z,job.y,.35);
 const c=(rover?createRover:createCar)([x,y+ride,z],[0,0,0],yaw),B=grounds(W);
 const obstruction=[];
 const trace=[],closest={},impacts=[],airborne=[],dt=1/120;
 let i=0,t=0,last=0,dist=0,maxGap=0,minGap=0,maxSide=0,stalled=0,minSpeed=1e3,hit=0,lost=0,worst=null;
 const away=j=>Math.hypot(p[j][0]-c.p[0],p[j][1]-c.p[2]);
 for(;t<L*32 && i<L-3;t++){
  while(i<L-2&&away(i+1)<away(i))i++;
  if(i>last){last=i;stalled=0}else if(++stalled>360)break;
  const speed=Math.hypot(c.v[0],c.v[2]),side=away(i);
  if(side>maxSide){maxSide=side;worst=[i,...c.p]}
  if(side>5.5||!Number.isFinite(c.p[1]))break;
  const target=Math.min(p[i][2],rover?10:16);
  const look=rover?Math.max(5,speed*.55):Math.max(3.8,Math.min(target,speed)*.46);
  const q=p[Math.min(L-1,i+Math.ceil(look/.8))];
  const dx=q[0]-c.p[0],dz=q[1]-c.p[2],offset=dx*Math.cos(c.yaw)-dz*Math.sin(c.yaw);
  const curvature=2*offset/Math.max(1,dx*dx+dz*dz);
  const lock=.029+.568/(1+(speed/17)**1.67);
  const steering=rover?curvature*speed/Math.min(2.4,24/Math.max(6,speed)):Math.atan(2.9*curvature)/lock;
  const ctrl={f:rover?target/15:clamp((target-speed)*.35+.023),r:clamp(steering),sport:false,slide:false,look:0,grab:false,jump:false};
  B.select(c.p);const was=c.p.slice();
  if(rover)rove(c,ctrl,B,[],dt);else driveCar(c,ctrl,B,[],dt);
  const s=block(B,was,c.p,c.v);if(s){c.p=s.p;c.v=s.v}
  if(rover&&t%2===1)wheels(c,B,dt*2);
  if(Math.max(s?.hit||0,c.bump||0)>hit)impacts.push([i,...c.p,s?.hit||0,c.bump||0,c.floor]);
  if(job.name==='galleryBot'&&c.bump>.1&&!obstruction.length){
   const x=c.p[0],z=c.p[2];
   for(let j=0;j<=2;j+=.25){
    const a=x-j*Math.sin(c.yaw),d=z-j*Math.cos(c.yaw);
    const blocks=B.list(a,d).filter(k=>bar(k,a,d,.72,c.floor+1.25,c.p[1]+1.5)).map(k=>[k.cliff?'cliff':'mesh',k.y0,k.y1]);
    obstruction.push({j,layer:B.layer,h:B.land(a,d),ground:W.ground(a,d),solid:W.solid(a,d,c.floor+.35,c.floor+2.3),blocks});
   }
  }
  hit=Math.max(hit,c.bump||0,s?.hit||0);
  const gap=c.p[1]-ride-c.floor;
  maxGap=Math.max(maxGap,gap);minGap=Math.min(minGap,gap);
  if(dist>10)minSpeed=Math.min(minSpeed,speed);
  if(dist>10&&!c.grip){lost++;if(airborne.length<6)airborne.push([i,...c.p,gap,c.floor])}
  dist+=Math.hypot(c.p[0]-was[0],c.p[2]-was[2]);
  if(t%24===0){
   for(const [mark,[east,north]]of Object.entries(targets))
    closest[mark]=Math.min(closest[mark]??Infinity,Math.hypot(c.p[0]-east*1000,c.p[2]+north*1000));
   if(t%120===0)trace.push([i,...c.p,speed,gap,c.bump].map(x=>Math.round(x*1000)/1000));
  }
 }
 return {name,kind,finished:i>=L-3,at:i,count:L,seconds:t*dt,dist,maxSide,maxGap,minGap,minSpeed:minSpeed<1e3?minSpeed:null,lost,hit,worst,closest,impacts,airborne,obstruction,position:c.p,trace};
}
