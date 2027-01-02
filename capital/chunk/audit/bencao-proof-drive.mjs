// Direct native Prowl at its low gait with stick inputs. The machine
// always turns to face its travel vector. No hidden reversal or recenter.
import assert from 'node:assert/strict';
const {atan2,sin,cos,hypot,abs,PI,min,max}=Math;
const ang=a=>atan2(sin(a),cos(a)),rad=PI/180;
export const bay=[1.25,-3.08],approach=[1.25,-5.12];
export function routes(f){
  const lobby=[.15,-3.6],hub=[.15,-5.12],hall=[.10,-10.616];
  return {
    lounge:[[1.28,-4.48]],
    landing:[hub,lobby],
    desk:[hub,[.15,-3.3],[-.31,-2.445]],
    loggia:[hub,lobby,[.15,-1.114]],
    loggiaDoor:[hub,lobby,[.15,-2.102]],
    dining:[hub,[.15,-6.78]],
    kitchen:[[2.578,-5.085]],
    double:[hub,hall,[-1.837,-10.91]],
    single:[hub,hall,[2.22,-10.958]],
    wash:[[.194,-5.12],[.194,-10.60],[.194,-11.93]],
    washDoor:[hub,[.13,-10.70]],
    stair:[hub,...f.upperRoute.slice(0,10).reverse().map(([x,y])=>[x,y])]
  };
}
export function drive(L,f,name,stops,{hz=120,shift=0,angle=0,trace=false,trial=false}={}){
  const {W,B,prowl:P}=L,T=f.upperFloor,H=f.y+T,dt=1/hz;
  const v=[approach[0]+shift,approach[1]],pt=f.at(...v),base=W.floor(...pt,H+.06,.09);
  const P0=P.createProwl([pt[0],base+P.PROWL.stand,pt[1]],[0,0,0],f.a+PI+angle*rad,true);
  const p=P0,xy=()=>f.local(p.p[0],p.p[2]),speed=()=>hypot(p.v[0],p.v[2]);
  const visits=Array.isArray(stops)?[[name,stops]]:Object.entries(stops);
  const legs=visits.flatMap(([room,pts])=>[...pts,...pts.slice(0,-1).reverse(),approach].map((xy,j)=>({
    room,xy,arrive:j===pts.length-1,
    slow:(room==='double'||room==='single')&&j===pts.length,
    stair:room==='stair'&&j>0&&j<pts.length*2-2
  })));
  const path=[v,bay,approach,...legs.map(t=>t.xy),bay];
  const report={name,hz,shift,angle,visited:{},steps:0,metres:0,maxPush:0,contacts:0,low:base,high:base,halts:[],parks:[],path};
  const last=path.length-1;
  function tick(look,go,i){
    const [x,,z]=p.p;
    B.select(p.p);P.prowl(p,{f:go,r:0,low:true,look,sport:false,jump:false},B,dt);
    if(!p.grip||p.climb||p.hit||!p.p.every(Number.isFinite))throw Error('Loss of contact near '+xy());
    const dx=p.p[0]-x,dz=p.p[2]-z;
    const push=hypot(dx-dt*p.v[0],dz-dt*p.v[2]);
    for(const off of [.62,-.45]){
      const front=P.ahead(p),q=p.p.map((v,j)=>v+off*front[j]),contact=P.wall(B,q,.40,p.floor);
      if(contact?.deep>.001){
         report.overlapTicks=(report.overlapTicks??0)+1;
         if(!report.deepest||contact.deep>report.deepest)
           report.worst={at:xy(),i,off,heading:ang(p.yaw-f.a)/rad,depth:contact.deep};
         report.deepest=max(report.deepest??0,contact.deep);
      }
    }
    if(push>.00001){
      report.contacts++;
      report.firstPush??={i,at:xy(),push};
    }
    report.metres+=hypot(dx,dz);report.steps++;
    report.maxPush=max(report.maxPush,push);
    report.low=min(report.low,p.floor);report.high=max(report.high,p.floor);
  }
  for(let i=1;i<=last;i++){
    const point=path[i],[x,z]=f.at(...point),range=()=>hypot(p.p[0]-x,p.p[2]-z);
    const park=i===1||i===last;
    const leg=legs[i-3],tolerance=park?.015:leg?.stair?.35:.048;
    let left=Math.ceil((7+range())/dt);
    while(left-->0){
      const d=range(),look=atan2(p.p[0]-x,p.p[2]-z);
      const go=d<tolerance?0:park?min(.7,max(.08,1.7*d)):min(1,.12+2.5*d);
      const bedroom=leg?.slow;
      // Guide the turn toward the wider end of the doorway instead of
      // sweeping through the bed. Only the stick heading and amount change.
      const steer=bedroom&&abs(ang(look-p.yaw))>.34;
      const toward=steer&&leg.room==='double'&&ang(p.yaw-f.a)>0&&ang(p.yaw-f.a)<2.6?f.a+2.905:look;
      tick(toward,steer?min(.105,go):go,i);
      if(range()<tolerance&&speed()<.04)break;
    }
    if(left<0){
      report.stall={i,at:xy(),point,floor:p.floor};
      if(trial)return report;
      throw Error(name+' stalled '+JSON.stringify(report.stall));
    }
    if(park)for(let k=0;k<hz;k++)tick(f.a+PI,0,i);
    const halt={i,at:xy(),offset:range(),floor:p.floor,yaw:ang(p.yaw-f.a)/rad,speed:speed()};
    report.halts.push(halt);
    if(leg?.arrive)report.destination=report.visited[leg.room]=halt;
    if(park){
      const short=[],long=[];
      for(const s of [.62,-.45]){
        const [u,v]=f.local(p.p[0]+s*P.ahead(p)[0],p.p[2]+s*P.ahead(p)[2]);
        short.push(.525-abs(u-bay[0])-.40);
        long.push(1.20-abs(v-bay[1])-.40);
      }
      const err=abs(ang(p.yaw-f.a-PI))/rad;
      const success=halt.offset<=.05&&err<=5&&min(...short,...long)>0&&
        halt.speed<.001&&abs(p.floor-H)<.015;
      report.parks.push({...halt,headingError:err,side:min(...short),end:min(...long),success});
    }
    if(trace)console.log(name,i,halt.at.map(x=>x.toFixed(2)),halt.floor.toFixed(3),halt.yaw.toFixed(1),report.contacts);
  }
  report.seconds=dt*report.steps;
  report.motion=report.parks.every(t=>t.success)&&visits.every(([room])=>
    abs(report.visited[room].floor-(room==='stair'?f.y:H))<.14);
  report.clear=report.motion&&!report.overlapTicks;
  return report;
}
