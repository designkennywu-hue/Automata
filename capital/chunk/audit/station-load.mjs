// Real Rover against the generated collision world and the separate drawn skins.
// Hold one stock prop, drive by stick input only, stop on the opposite landing.
import {fileURLToPath} from 'node:url';
import {join,resolve} from 'node:path';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const src=resolve(process.env.CAP||fileURLToPath(new URL('../../',import.meta.url)));
const dir='/tmp/astra-b12/station';
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const {after:{root,base}}=read(join(dir,'paths.json'));
const plan=read(join(src,'research/wall-exchange.json'));
process.env.ROOT=root;
const {load}=await import(join(src,'chunk/audit/load.mjs'));
const {truth}=await import(join(src,'chunk/audit/truth.mjs'));
const {stepProps,createProp,turn}=await import(join(src,'../drone/src/props.js'));
const scene=await load('wall',8);
const {W,B,rover:{rove,wheels,createRover,ROVER},solid:{block}}=scene;
const V=truth(scene);
const {hypot,abs,min,max,cos,sin,atan2,sqrt}=Math,dt=1/120;
const errors=[],test=(ok,...args)=>{if(!ok&&errors.length<20)errors.push(args)};
const [U,H,Z]=plan.frame.originXYZ;
function run(key,P,target,kind='crate'){
  const S=[0],rows=[],legs=[];
  for(let i=1;i<P.length;i++)S.push(S.at(-1)+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  const L=S.at(-1),cuts=[],payload=[],decks=[];
  let k=0;
  const at=(i,t)=>P[i].map((x,j)=>x+(P[i+1][j]-x)*t);
  function closest(x,z){
    let best;
    for(let i=max(0,k-1);i<min(P.length-1,k+6);i++){
      const [a,b]=P[i],[u,v]=P[i+1];
      const t=max(0,min(1,((x-a)*(u-a)+(z-b)*(v-b))/(S[i+1]-S[i])**2)),q=at(i,t);
      const d=hypot(q[0]-x,q[1]-z);
      if(!best||d<best.d)best={s:S[i]+(S[i+1]-S[i])*t,d,q,i};
    }
    k=best.i;return best;
  }
  function look(s){
    let i=k;
    while(i<P.length-2&&S[i+1]<s)i++;
    return at(i,min(1,(s-S[i])/(S[i+1]-S[i])));
  }
  const yaw=atan2(P[0][0]-P[1][0],P[0][1]-P[1][1]);
  const [u,z,y]=P[0];
  const h=W.floor(U+u,Z+z,H+y+.2,.2);
  const c=createRover([U+u,h+ROVER.ride,Z+z],[0,0,0],yaw);
  const x0=U+u-1.5*sin(yaw),z0=Z+z-1.5*cos(yaw);
  const o=createProp(kind,[x0,z0],W.floor(x0,z0,h+.2,.2),yaw);
  const tick=(f,r,grab=false)=>{
    stepProps([o],B,dt);B.select(c.p);
    const was=[...c.p];
    rove(c,{f,r,look:c.yaw,slide:false,jump:false,sport:false,grab},B,[o],dt);
    const collision=block(B,was,c.p,c.v);
    if(collision){c.p=collision.p;c.v=collision.v;if(collision.hit>2)c.hit=max(c.hit,collision.hit)}
    wheels(c,B,dt);
    return collision;
  };
  for(let i=0;i<160;i++)tick(0,0,i===12);
  assert(c.load===o&&o.held&&c.hands==='hold','Cannot grip '+key);
  let worstTrack=0,hard=0,bump=0,lost=0,noGrip=0,peak=0,dist=0;
  let cargo=Infinity,body=Infinity,maxDiff=0,minWheels=4,maxLift=0,allWheelsUp=0;
  let elapsed=0,s=0,jam=0,finished=false;
  const down=[0,-1,0],up=[0,1,0];
  for(let i=0;i<Math.ceil((L/target+55)/dt);i++){
    const p=[...c.p],before=s;
    const {s:progress,d,q}=closest(p[0]-U,p[2]-Z);
    s=progress;
    const goal=look(s+4),heading=atan2(p[0]-U-goal[0],p[2]-Z-goal[1]);
    const error=atan2(sin(heading-c.yaw),cos(heading-c.yaw));
    const steer=min(1,max(-1,-error*1.12));
    const f=min(target,sqrt(max(0,(L-s-.08)*10)))/ROVER.speed;
    const blocked=tick(f,steer);
    const speed=hypot(c.v[0],c.v[2]),travel=hypot(...c.p.map((x,k)=>x-p[k]));
    elapsed+=dt;dist+=travel;peak=max(peak,speed);
    hard=max(hard,c.hit,blocked?.hit||0);bump=max(bump,c.bump);
    if(!c.grip)noGrip++;if(!c.legs.some(j=>j.down))allWheelsUp++;
    if(c.load!==o||!o.held||c.hands!=='hold')lost++;
    if(blocked)cuts.push([i,p,blocked.p]);
    minWheels=min(minWheels,c.legs.filter(j=>j.down).length);
    for(const j of c.legs)maxLift=max(maxLift,abs(j.foot[1]-j.ground));
    worstTrack=max(worstTrack,d);
    if(i%6===0){
      const h=V.ray(p,down,2);
      const dy=h?abs(p[1]-h.t-(q[2]+H)):10;
      maxDiff=max(maxDiff,dy);
      if(dy>.002&&decks.length<5)decks.push([s,q,p,h?.b?.name,dy]);
      body=min(body,h?.t??0);
      for(const X of [-1,1])for(const z of [-1,1]){
        const a=turn(o.q,[X*o.size[0],-o.size[1],z*o.size[2]]).map((x,k)=>x+o.p[k]);
        const foot=V.ray(a,down,2),roof=V.ray(a,up,o.size[1]*2);
        if(!foot||roof){
          if(payload.length<6)payload.push([s,a,roof?.b?.name]);
        }
        cargo=min(cargo,foot?.t??0);
      }
      const n=plan.ramp.tangents.findIndex(t=>abs(q[1]-t.v)<.0001&&abs(q[0])>=96&&abs(q[0])<=296);
      if(n>=0){
        const leg=legs[n]??={u:[296,96],ticks:0,min:Infinity,max:0,sum:0};
        leg.u=[min(leg.u[0],abs(q[0])),max(leg.u[1],abs(q[0]))];
        leg.ticks++;leg.min=min(leg.min,speed);leg.max=max(leg.max,speed);leg.sum+=speed;
      }
      if(i%24===0)rows.push([elapsed,s,...p,...o.p,speed,d,c.hands]);
    }
    if(L-s<.24&&speed<.1){finished=true;break}
    if(s-before<.0001)jam++;else jam=0;
    if(jam>180||d>3.65||c.p.some(q=>!Number.isFinite(q)))break;
  }
  for(const leg of legs)if(leg){leg.mean=leg.sum/leg.ticks;delete leg.sum}
  const summary={key,kind,mass:o.m,fullSize:o.size.map(q=>2*q),command:target,elapsed,dist,mean:dist/elapsed,peak,finished,
    length:L,progress:s,end:c.p,rise:c.p[1]-h-ROVER.ride,lost,noGrip,hard,bump,cuts:cuts.length,examples:cuts.slice(0,2),
    minWheels,allWheelsUp,maxLift,worstTrack,maxDiff,body,cargo,legs,payload,decks};
  test(finished&&lost===0&&noGrip===0&&hard<1&&bump<1&&!cuts.length&&worstTrack<1.65&&maxDiff<.002&&
    body>.31&&cargo>.02&&!payload.length,key,summary);
  if(key==='east'||key==='west')test(legs.filter(x=>x?.u[0]<97&&x.u[1]>295).length===4,key,'incomplete flights');
  console.log(key,JSON.stringify(summary));
  writeFileSync(join(base,key+'-trace.json'),JSON.stringify({fields:['seconds','path metres','body x','body y','body z','load x','load y','load z','speed','offset','arm'],rows}));
  return summary;
}
const P=plan.ramp.halfPath,cut=P.findIndex(([x,v])=>x===59&&v===-518.1);
const east= P.slice(0,cut),west=east.map(([x,v,h])=>[-x,v,h]).reverse();
east.push([59,-529,70.12]);west.unshift([-59,-529,70.12]);
// Control with wheels at walking pace, on the same uninterrupted
// 9.508% grade, 16 m long, with real crate pickup and braking.
const slow=run('slow',P.filter(([x,v])=>v===-625.6&&x>=140&&x<=156),.4);
test(slow.minWheels===4,'slow wheels',slow.minWheels);
const up=run('east',east,7.5),down=run('west',west,7.5),bridge=run('bridge',plan.bridge.points,7.5);
writeFileSync(join(base,'load.json'),JSON.stringify({up,down,bridge,slow,errors},null,2)+'\n');
process.exitCode=errors.length?1:0;
