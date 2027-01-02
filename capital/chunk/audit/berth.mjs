// Run from capital with node chunk/audit/berth.mjs. No change to Prowl, inputs
// or the game. This drives one continuous body per trial at the low gait.
import {strict as assert} from 'node:assert';
import {pathToFileURL} from 'node:url';
import {load} from './load.mjs';

const radians=Math.PI/180;
const error=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function flatOf(w){
  const f=w.interiors.find(o=>o.property.id===w.threadLane?.shop);
  assert(f?.property.above?.bay&&f?.pickup&&f?.upperRoute,'Thread Lane changed, recheck the address');
  return f;
}
export function trial(scene,{to='locker',dt=1/120,shift=0,angle=0,stop,debug=false}={}){
  const {W,B,world,prowl:{createProwl,prowl,PROWL,ahead}}=scene;
  const f=flatOf(world),bay=f.property.above.bay;
  const [u,v]=f.local(...bay.centre);
  const depart=[u,v],line=[.10,v],hall=[1.954,2.574];
  const route=to==='locker'?[line,...f.upperRoute.slice(0,8).reverse(),...f.pickup]:
    [line,hall,[1.954,.506],[-2.312,.489],stop??[-3.61,.239]];
  const path=[depart,...route,...route.slice(0,-1).reverse(),depart];
  const yaw=f.a+Math.PI*.5,start=f.at(u,v+shift),base=W.floor(...start,bay.floor+.1,.19);
  const p=createProwl([start[0],base+PROWL.stand,start[1]],[0,0,0],yaw+angle*radians,true);
  const local=()=>f.local(p.p[0],p.p[2]),speed=()=>Math.hypot(p.v[0],p.v[2]);
  let steps=0,metres=0,minY=base,maxY=base,turn=null,contacts=0,peakPush=0;
  const tick=(look,s)=>{
    const prev=[...p.p];
    B.select(p.p);
    prowl(p,{f:s,r:0,look,low:true,sport:false,jump:false},B,dt);
    assert(p.grip&&!p.climb&&!p.hit&&p.p.every(Number.isFinite),'Prowl lost contact or registered a hit');
    const dx=p.p[0]-prev[0],dz=p.p[2]-prev[2];
    const push=Math.hypot(dx-p.v[0]*dt,dz-p.v[2]*dt);
    if(push>.0001)contacts++;
    peakPush=Math.max(peakPush,push);
    metres+=Math.hypot(dx,dz);steps++;
    minY=Math.min(minY,p.floor);maxY=Math.max(maxY,p.floor);
  };
  for(const [index,pt] of path.entries()){
    if(!index)continue;
    const [x,z]=f.at(...pt),last=index===path.length-1,approach=index===path.length-2;
    const r=()=>Math.hypot(p.p[0]-x,p.p[2]-z),tol=last?.015:approach?.065:.35;
    let left=Math.ceil((7+r())/dt);
    while(left-->0){
      const d=r(),look=Math.atan2(p.p[0]-x,p.p[2]-z);
      const stick=last||approach?Math.min(.7,Math.max(.08,1.7*d)):Math.min(1,.43+1.28*d);
      tick(look,d<tol?0:stick);
      if(r()<tol&&speed()<.04)break;
    }
    assert(left>=0,'Stalled at '+local()+' heading for '+pt);
    if(index===route.length)turn={at:local(),floor:p.floor,offset:r()};
    if(debug)console.log(index,local().map(x=>x.toFixed(3)),p.floor.toFixed(3),((p.yaw-f.a)/radians).toFixed(2),contacts);
  }
  for(let i=0;i<Math.ceil(1/dt);i++)tick(yaw,0);
  const at=local(),offset=Math.hypot(at[0]-u,at[1]-v),yawError=Math.abs(error(p.yaw-yaw))/radians;
  const slack=[Infinity,Infinity];
  for(const s of [.62,-.45]){
    const [a,b]=f.local(p.p[0]+s*ahead(p)[0],p.p[2]+s*ahead(p)[2]);
    slack[0]=Math.min(slack[0],bay.width/2-Math.abs(a-u)-.4);
    slack[1]=Math.min(slack[1],bay.depth/2-Math.abs(b-v)-.4);
  }
  const success=offset<=.05&&yawError<=5&&Math.min(...slack)>0&&speed()<.001&&
    Math.abs(p.floor-bay.floor)<.05&&Math.abs(turn.floor-(to==='locker'?f.y:bay.floor))<.15;
  return {to,hz:Math.round(1/dt),shift,angle,metres,seconds:steps*dt,minY,maxY,turn,at,
          offset,yawError,slack,speed:speed(),contacts,peakPush,success,path:path.map(([x,z])=>[x,z])};
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
  const scene=await load('city',8);
  for(const to of ['locker','desk']){
    const result=trial(scene,{to,debug:true});
    console.log(JSON.stringify(result));
    if(!result.success)process.exitCode=1;
  }
}
