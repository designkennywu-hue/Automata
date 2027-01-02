// T-083. Controller proof only. All coordinates in the report are x,
// z - 6360 and floor y - 10 unless explicitly marked as world metres.
// From capital, run node chunk/audit/keeper-drive.mjs --control, then
// node chunk/audit/keeper-drive.mjs /tmp/.../capital for the candidate.
import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {home,work,paths} from './wall-rooms-data.mjs';
import {truth} from './truth.mjs';
import {hold,digest,src} from './idle-city-base.mjs';
const {hypot,sin,cos,atan2,PI,abs,min,max,ceil}=Math;
const dt=1/120,degree=PI/180,z0=6360,y0=10;
const angle=x=>atan2(sin(x),cos(x))/degree;
const round=x=>Math.round(x*1e6)/1e6;
const control='/tmp/astra-b16/station/after-f03esT/capital',output=process.argv.includes('--post')?'/tmp/astra-b30/keeper/drive':process.argv.includes('--opening')?'/tmp/astra-b29/keeper/drive':'/tmp/astra-b27/drive';
const route={
 work:paths.station.concat(paths.job.slice(1)),
 home:paths.station.concat(paths.crew.slice(1),paths.climb.slice(1))
};
const level=x=>{
 const a=home.ramp;
 return y0+a.y0+(a.y1-a.y0)*min(1,max(0,(x-a.toe)/(a.end-a.toe)));
};

// Check the ramp footprint on the visible skin and the two floor paths.
// Do not turn a flat approach into an apparent climb by adjusting c.p.
function profile({B,W,prowl:P},G){
 const a=home.ramp,rows=[],miss=[],over=[];
 let worst=0,agreement=0;
 for(let i=0;i<=75;i++)for(const side of [-.36,0,.36]){
  const x=a.toe+(a.end-a.toe)*i/75,z=z0+a.axis+side,y=level(x);
  B.select([x,y+1,z]);
  const walk=P.under(B,x,z,y+.25),floor=W.floor(x,z,y+.25,.08);
  const seen=G.ray([x,y+.33,z],[0,-1,0],1.6);
  const dy=max(abs(walk-y),abs(floor-y),seen?abs(seen.p[1]-y):999);
  const sample={x:round(x),side,plan:round(y-y0),walk:round(walk-y0),floor:round(floor-y0),
   drawn:seen?round(seen.p[1]-y0):null,mesh:seen?.b.name};
  worst=max(worst,dy);agreement=max(agreement,seen?abs(walk-seen.p[1]):999);
  if(side===0)rows.push(sample);
  if(dy>.01)miss.push(sample);
  if(W.solid(x,z,y+.04,y+2.44))over.push(sample);
 }
 return {samples:228,maxPlanDelta:round(worst),maxDrawnDelta:round(agreement),
  missing:miss.length,firstMiss:miss[0],obstructions:over.length,firstBlocked:over[0],centre:rows};
}

function trip(L,key,cam,G){
 const {W,B,prowl:P,solid}=L,target=key==='work'?work:home,points=route[key];
 const scale=P.PROWL.radius/.42;
 assert(scale>0&&abs(P.PROWL.stand-.95*scale)<1e-8);
 const arms=[.62*scale,-.45*scale],disc=.4*scale;
 const [x,z]=points[0],ground=W.floor(x,z+z0,cam.y),startYaw=cam.yaw*degree;
 assert.deepEqual([x,z+z0],[cam.x,cam.z]);assert(abs(ground-10.14)<.001);
 B.select([x,ground+P.PROWL.stand,z+z0]);
 const p=P.createProwl([x,ground+P.PROWL.stand,z+z0],[0,0,0],startYaw,true);
 const to=([u,v])=>hypot(p.p[0]-u,p.p[2]-z0-v);
 const speed=()=>hypot(...p.v);
 const r={key,points,ok:false,ticks:0,metres:0,peak:0,corrections:0,contacts:0,
  worstPush:0,residual:0,maxSide:0,reverseTicks:0,reverseMotion:0,retreat:0,
  waypoints:[],track:[],ramp:{arrive:[],depart:[]}};
 const at=()=>({tick:r.ticks,x:round(p.p[0]),v:round(p.p[2]-z0),floor:round(p.floor-y0),
  yaw:round(angle(p.yaw)),speed:round(speed())});
 const step=(f,look)=>{
  if(r.ticks%1200===0)hold();
  const was=[...p.p];
  B.select(p.p);
  P.prowl(p,{f,r:0,look,low:true,sport:false,jump:false},B,dt);
  const collision=solid.block(B,was,p.p,p.v);
  if(collision)throw Error('Body swept into solid');
  r.ticks++;
  if(r.ticks%2===0)P.feet(p,B,2*dt);
  if(!p.grip||p.hit||p.climb||p.charge||p.edge||!p.p.every(Number.isFinite))
    throw Error('Lost support, impact or edge');
  const dx=p.p[0]-was[0],dz=p.p[2]-was[2],d=hypot(dx,dz);
  const push=hypot(dx-p.v[0]*dt,dz-p.v[2]*dt);
  r.worstPush=max(r.worstPush,push);
  if(push>.00001){r.corrections++;throw Error('Controller corrected centre');}
  if(d>P.PROWL.stalk*dt+.00001)throw Error('Uncommanded displacement');
  r.peak=max(r.peak,speed());r.metres+=d;
  for(const arm of arms){
   const q=p.p.map((x,i)=>x+arm*P.ahead(p)[i]),w=P.wall(B,q,disc,p.floor);
   if(w?.deep>0){r.contacts++;r.residual=max(r.residual,w.deep);throw Error('Body disc touches wall');}
  }
  if(f<0){r.reverseTicks++;r.reverseMotion+=d;}
  if(r.ticks%30===0)r.track.push([...Object.values(at()),f,round(angle(look))]);
 };
 function wait(ticks){for(let j=0;j<ticks;j++)step(0,p.yaw);}
 function align(want,reverse){
  // Pulses of low gait with no jump, charge, pose reset or sidestep.
  // Prowl turns to face velocity, including when S is held.
  const begin=at(),centre=[p.p[0],p.p[2]-z0];
  let sweep=0;
  for(let j=0;j<360;j++){
   const error=abs(angle(want-p.yaw));
   if(error<.35&&abs(p.spin)<.055&&speed()<.001)
    return {begin,end:at(),maxDrift:round(sweep)};
   const f=j%3===0&&error>.12?(reverse?-1:1):0;
   step(f,reverse?want+PI:want);
   sweep=max(sweep,to(centre));
  }
  throw Error('Could not turn at stop');
 }
 function stop(goal,want,localHeight){
  wait(120);
  const error=to(goal),degrees=abs(angle(p.yaw-want)),height=abs(p.floor-y0-localHeight);
  const out={...at(),error:round(error),heading:round(degrees),heightError:round(height),
    feet:p.legs.filter(l=>l.down).length};
  if(error>.05||degrees>5||height>.02||speed()>.001||out.feet!==4)throw Error('Stationary position or heading outside tolerance '+JSON.stringify(out));
  return out;
 }
 function run(a,b,reverse,phase){
  const dx=b[0]-a[0],dz=b[1]-a[1],dist=hypot(dx,dz);
  const direction=atan2(-dx,-dz),axis=key==='home'&&a[1]===home.ramp.axis&&b[1]===a[1];
  if(dist===0)return;
  if(abs(angle(p.yaw-direction))>1){
   const turn=align(direction,reverse);
   if(reverse&&!r.pivot)r.pivot=turn;
  }
  const began=r.ticks;
  let target=axis?(phase==='arrive'?home.ramp.toe:home.ramp.end)+Math.sign(dx)*.25*r.ramp[phase].length:null;
  for(let i=0;i<ceil((dist+8)*120);i++){
   const u=p.p[0],v=p.p[2]-z0,du=b[0]-u,dv=b[1]-v;
   const d=(du*dx+dv*dz)/dist,cross=(du*dz-dv*dx)/dist;
   r.maxSide=max(r.maxSide,abs(cross));
   if(abs(cross)>.06)throw Error('Off route line');
   if(d<.011&&speed()<.001){
    if(to(b)>.03)throw Error('Stop off line');
    r.waypoints.push({...at(),goal:b,reverse,phase,began});
    return;
   }
   if(axis){
    const expected=level(u),actual=P.under(B,u,v+z0,p.floor+.50);
    if(abs(actual-expected)>.012)throw Error('Ramp support absent at '+round(u));
    if(abs(p.floor-expected)>.052)throw Error('Unexpected foot level');
    if((u-target)*Math.sign(dx)>=0&&target>=home.ramp.toe-.001&&target<=home.ramp.end+.001){
     const q=G.ray([u,expected+.3,v+z0],[0,-1,0],.60);
     if(!q||abs(q.p[1]-expected)>.012)throw Error('Body over missing ramp skin');
     r.ramp[phase].push({...at(),drawn:round(q.p[1]-y0),actual:round(actual-y0)});
     target+=Math.sign(dx)*.25;
    }
   }
   const span=max(d,.45),look=atan2(-dx/dist*span-dz/dist*cross,-dz/dist*span+dx/dist*cross);
   // Brake with the actual commanded release. At walking speed the last
   // 60 mm are inertial. Finish with individual forward or reverse taps.
   const brake=speed()**2/(2*P.PROWL.brake);
   const go=d<.011||d<=brake+.008?0:1;
   const prior=[u,v];
   step(reverse?-go:go,reverse?look+PI:look);
   if(reverse)r.retreat+=(p.p[0]-prior[0])*dx/dist+(p.p[2]-z0-prior[1])*dz/dist;
  }
  throw Error('Travel timed out');
 }
 try{
  wait(120);r.start=at();
  for(let j=1;j<points.length;j++)run(points[j-1],points[j],false,'arrive');
  const [U,V]=target.dockCentre,heading=key==='work'?PI:-PI/2;
  r.park=stop([U,V],heading,target.origin[2]);
  const [l,t,R,T]=target.lower.dock,[X,Z]=target.origin;
  const gaps=arms.map(arm=>{
   const [dx,,dz]=P.ahead(p),a=p.p[0]+arm*dx-X,b=p.p[2]+arm*dz-z0-Z;
   return min(a-l,R-a,b-t,T-b)-disc;
  });
  r.park.discMargin=round(min(...gaps));
  if(min(...gaps)<0)throw Error('Parked collision disc beyond pad');
  for(let j=points.length-1;j>0;j--){
   const rev=key==='work'?j===points.length-1:points[j][1]===home.ramp.axis&&points[j-1][1]===home.ramp.axis;
   run(points[j],points[j-1],rev,'depart');
  }
  r.realign=align(startYaw,false);
  r.back=stop(points[0],startYaw,ground-y0);
  if(r.retreat<(key==='work'?6.35:14.0)||r.reverseTicks===0||!r.pivot)throw Error('Incomplete reverse departure');
  if(key==='home'&&[r.ramp.arrive,r.ramp.depart].some(s=>s.length<27))throw Error('Incomplete ramp');
  r.ok=true;
 }catch(error){
  r.failure={...at(),message:error.message};
 }
 for(const k of ['metres','peak','maxSide','reverseMotion','retreat'])r[k]=round(r[k]);
 return r;
}

export function keeperDrive(L,{geometry=null}={}){
 hold();
 const w=L.world,cam=w.shots?.exchangeStart||w.shotsExtra?.exchangeStart;
 assert(cam&&cam.x===172.3&&cam.z===5254&&cam.yaw===90&&cam.dist===0,'Expected approved exchangeStart');
 const G=geometry||truth(L);
 hold();
 const ramp=profile(L,G),intake=trip(L,'work',cam,G);
 hold();
 const crew=trip(L,'home',cam,G);
 return {ok:!ramp.missing&&!ramp.obstructions&&intake.ok&&crew.ok,
  cam,dt,ramp,intake,crew,trackFields:['tick','x','v','height','yawDegrees','speed','f','lookDegrees'],
  departure:'S input. Stock Prowl pivots to face movement before walking back.'};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 hold();
 const baseline=process.argv[2]==='--control';
 assert(process.argv[2],'Give the private capital root or --control');
 process.env.ROOT=baseline?control:resolve(process.argv[2]);
 mkdirSync(output,{recursive:true});process.env.TMPDIR=output;
 const {load}=await import('./load.mjs');
 const L=await load('wall',8);
 hold();
 const result=keeperDrive(L),file=join(output,baseline?'control.json':'candidate.json');
 const controller='../drone/src/prowl.js';
 const identity={root:process.env.ROOT,prowl:digest(join(process.env.ROOT,controller)),project:digest(join(src,controller))};
 writeFileSync(file,JSON.stringify({...identity,...result})+'\n');
 const brief=({ok,failure,park,back,pivot,metres,retreat,maxSide,waypoints})=>({ok,failure,park,back,pivot,metres,retreat,maxSide,last:waypoints.at(-1)});
 console.log({file,identity,missing:result.ramp.missing,first:result.ramp.firstMiss,blocked:result.ramp.obstructions,
  intake:brief(result.intake),crew:brief(result.crew)});
 if(baseline){
  assert(result.intake.ok&&!result.crew.ok&&result.crew.failure?.message.startsWith('Ramp support absent')&&result.ramp.missing>0,'Control must show missing ramp only');
 }else assert(result.ok,'See '+file);
}
