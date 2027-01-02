// Arcade jet. Inputs request heading and climb angle. The airframe banks
// into the turn, then levels as its flight path catches the aim direction.
import { close, nearest, floorAt } from './solid.js';
import { dot } from './crawl.js';

export const VALKYRIE={belly:.65, cruise:50, full:124, fast:245};
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const ease=(rate,dt)=>1-Math.exp(-rate*dt);
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
const approach=(x,y,step)=>x+clamp(y-x,-step,step);

export function createValkyrie(p=[0,VALKYRIE.belly,0],yaw=0,v=[0,0,0],landed=true) {
  return {p:[...p],v:landed?[0,0,0]:[...v],yaw,pitch:0,roll:0,landed,
    speed:landed?0:Math.hypot(...v),thrust:0,brake:0,fast:false,hit:0,
    launch:0,launchAngle:0,turn:0,elevator:0,stun:0,
    burning:false,boost:0,ignition:0,loop:0};
}

// Overlapping contact spheres include the nose, swept wings and both fins.
const probes=[[0,0,-4.33,.24],[0,0,-3.76,.38],[0,0,-3.03,.48],
  [0,0,-2.2,.56],[0,0,-1.25,.61],[0,0,-.2,.65],[0,0,.87,.64],
  [0,0,1.9,.62],[0,0,2.91,.56],[0,0,3.8,.47],[0,0,4.33,.24]];
for(const e of [-1,1]) {
  for(let i=0;i<10;i++){
    const x=.7+i*.36;
    probes.push([e*x,.04,.31+.5*x,.46-.058*x]);
  }
  probes.push([e*.8,.45,3.25,.41],[e*1.16,.88,3.52,.32],[e*1.5,1.26,3.76,.27],[e*1.69,1.57,3.99,.23]);
}

function contacts(c,boxes) {
  const cy=Math.cos(c.yaw),sy=Math.sin(c.yaw),cp=Math.cos(c.pitch),sp=Math.sin(c.pitch);
  const cr=Math.cos(c.roll),sr=Math.sin(c.roll);
  let touching=false;
  for(const [x,y,z,r] of probes) {
    const a=x*cr-y*sr,b=x*sr+y*cr,h=cp*b-sp*z,l=sp*b+cp*z;
    const p=[c.p[0]+cy*a+sy*l,c.p[1]+h,c.p[2]+cy*l-sy*a];
    const ground=floorAt(boxes,p[0],p[2]);
    function push(depth,n) {
      if(depth<=0)return;
      const into=Math.max(0,-dot(c.v,n));
      for(let k=0;k<3;k++) {
        c.p[k]+=depth*n[k];
        p[k]+=depth*n[k];
        c.v[k]+=into*n[k];
      }
      if(n[1]>.72) touching=true;
      if(into>c.hit) c.hit=into;
    }
    if(p[1]<ground+r) push(ground+r-p[1],[0,1,0]);
    for(const box of close(boxes,p[0],p[2])) {
      if(p[0]+r<box.x0 || p[0]-r>box.x1 || p[1]+r<box.y0 || p[1]-r>box.y1 ||
         p[2]+r<box.z0 || p[2]-r>box.z1)continue;
      const [dist,n]=nearest(box,p);
      push(r-dist,n);
    }
  }
  return touching;
}

export function flyValkyrie(c,input,boxes,dt) {
  c.hit=0;
  const count=Math.max(1,Math.ceil(dt*120),Math.ceil((c.speed+10)*dt/.27));
  const step=dt/count;
  for(let i=0;i<count;i++) integrate(c,input,boxes,step);
  return c;
}
function integrate(c,input,boxes,dt) {
  c.stun=Math.max(0,c.stun-dt);
  const brake=input.brake, W=input.air ?? {lift:1,roll:0,thrust:1,yaw:0}, power=input.power && !brake && !c.stun && W.thrust>.05 && !(c.landed && W.lift<.62);
  if(c.landed && power) {
    // Assist by distance so boost and normal launches clear the same terrain.
    const [x,y,z]=c.p;
    const rise=floorAt(boxes,x-60*Math.sin(c.yaw),z-60*Math.cos(c.yaw))-y;
    c.launchAngle=clamp(.16+Math.max(0,rise)/46,.16,.66);
    c.launch=rise>5?75:52;
    c.landed=false;
  }
  if(brake)c.launch=0;
  const flying=!c.landed;
  const burning=!!(power && c.fast && W.thrust>.8);
  c.ignition=burning && !c.burning ? 1 : c.ignition*Math.exp(-7*dt);
  c.burning=burning;
  c.boost+=(Number(burning)-c.boost)*ease(burning?13:9,dt);
  c.brake+=((brake?1:0)-c.brake)*ease(9,dt);
  c.thrust+=((power?(burning?1:.78):brake||!flying?0:.28)*W.thrust-c.thrust)*ease(7,dt);
  const speed=Math.hypot(...c.v);
  const aim=wrap(input.look-c.yaw);
  const limit=clamp(165/Math.max(1,speed),.62,2.35);
  c.turn+=(clamp(aim*5,-limit,limit)*(input.steer??1)-(flying?W.yaw*.35:0)-c.turn)*ease(9,dt);
  c.yaw=wrap(c.yaw+c.turn*dt);
  const bank=flying?Math.atan2(c.turn*speed,38):0;
  if(flying && Math.abs(W.roll)>.6) c.roll+=((input.roll||0)*5-W.roll*3.4)*dt; // a wing is gone: it rolls that way unless held
  else if(input.roll && flying) c.roll+=input.roll*5*dt; // free roll, all the way round
  else { c.roll=wrap(c.roll); c.roll+=(clamp(bank-W.roll*.7,-1.18,1.18)-c.roll)*ease(6,dt); }
  if(input.loop && W.lift>.62 && W.thrust>.5 && flying && !c.loop && !c.launch && speed>45) c.loop=1e-6;
  if(c.loop) return looping(c,input,boxes,dt,power,speed);
  const climb=c.launch>0?Math.max(c.launchAngle,input.tilt):W.lift<.62?Math.min(input.tilt,-.12):input.tilt;
  const angle=flying?clamp(climb,-1.19,1.05)*clamp((speed-4)/14,0,1):0;
  c.elevator=clamp((angle-c.pitch)*3,-1,1);
  c.pitch=approach(c.pitch,angle,dt*clamp(135/Math.max(1,speed),.6,1.65));
  // Height is paid for in speed: a climb slows it, a dive gives it back.
  const slant=Math.sin(c.pitch), trade=c.launch>0?1:slant>0?1-.35*slant:1-(power?.3:1.1)*slant;
  const push=W.thrust<.05?(flying&&!brake?Math.max(0,-slant)*VALKYRIE.cruise*2.2:0):(power?(burning?VALKYRIE.fast:VALKYRIE.full):brake||!flying?0:VALKYRIE.cruise)*(.35+.65*W.thrust), target=W.thrust<.05?push:push*trade; // with no thrust only a dive gives speed
  const force=brake?110:power?(burning?82:52):speed>target?18:12;
  const horizontal=Math.hypot(c.v[0],c.v[2]);
  const forward=approach(horizontal,target*Math.cos(c.pitch),force*dt);
  const sink=flying && !c.launch ? 5*clamp(1-forward/17,0,1)*(W.thrust<.05?2.4:1)+(W.lift<.98?18*(1-W.lift):0) : 0;
  const lift=forward*Math.tan(c.pitch)-sink;
  if(!c.stun) {
    c.v[0]=-Math.sin(c.yaw)*forward;
    c.v[2]=-Math.cos(c.yaw)*forward;
  }
  c.v[1]=approach(c.v[1],lift,dt*(power?165:110));
  const airspeed=Math.hypot(...c.v);
  if(airspeed>VALKYRIE.fast) {
    for(let k=0;k<3;k++) c.v[k]*=VALKYRIE.fast/airspeed;
  }
  c.launch=Math.max(0,c.launch-Math.hypot(c.v[0],c.v[2])*dt);
  for(let k=0;k<3;k++) c.p[k]+=c.v[k]*dt;
  const down=contacts(c,boxes);
  c.speed=Math.hypot(...c.v);
  if(down && !power && c.speed<1) {
    c.landed=true; c.launch=0; c.v.fill(0); c.speed=0;
  }
  if(c.hit>12 && !c.stun) {c.stun=.2;c.launch=0;}
}

// A loop: the nose keeps coming up until it has gone right round.
function looping(c,input,boxes,dt,power,speed) {
  const rate=clamp(150/Math.max(45,speed),.75,2.4)*(Math.sin(c.pitch)<0?1.65:1), /* tighter on the way down, so it comes out no lower than it went in */ turned=rate*dt;
  c.loop+=turned; c.pitch+=turned; c.elevator=1; c.yaw=wrap(c.yaw-c.turn*dt);
  const s=Math.max(38,speed-(Math.sin(c.pitch)*18-(power?(c.fast?30:14):0))*dt), flat=s*Math.cos(c.pitch);
  c.v=[-Math.sin(c.yaw)*flat,s*Math.sin(c.pitch),-Math.cos(c.yaw)*flat];
  for(let k=0;k<3;k++) c.p[k]+=c.v[k]*dt;
  if(boxes.top!==undefined && c.p[1]>boxes.top-3) c.p[1]=boxes.top-3;
  contacts(c,boxes); c.speed=Math.hypot(...c.v);
  if(c.loop>=Math.PI*2-.05 || c.hit>6) { c.pitch=wrap(c.pitch); c.loop=0; if(c.hit>6) c.pitch=clamp(c.pitch,-1.19,1.05); }
}
