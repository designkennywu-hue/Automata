// Scout uses the same City wind integration and the same 19-column hull
// as the flight pilot. The fixed orientation looks toward the inner door.
import assert from 'node:assert/strict';
import {site,dir} from './bencao-proof-stage.mjs';
const {create,TUNE}=await import(dir+'/drone/src/sim.js');
const {step}=await import(site+'/src/atmosphere.js');
const {keepOut}=await import(site+'/src/hull.js');
const {sin,cos,abs,max,min,hypot}=Math;
export function fly(L,f,{hz=60,t0=0,debug=false,geo}={}){
  const dt=1/hz,H=f.y+f.upperFloor,W=L.W,hull=keepOut(W),start=[.15,3.26],hover=[.15,-.48];
  const [x,z]=f.at(...start),floor=W.floor(x,z,f.y+.3);
  const p=create(x,floor+TUNE.clear,z);
  p.ground=floor;p.yaw=f.a;
  assert(hull.free(p.x,p.y,p.z),'Street launch is obstructed');
  const point=()=>[...f.local(p.x,p.z),p.y-H];
  const report={hz,t0,spots:[],crossings:[],frames:[],steps:0,distance:0,peakHit:0,
    parapetAbove:100,headroom:100,leastSpoke:100,hullRadius:TUNE.radius};
  const S=sin(f.a),C=cos(f.a),clamp=(a,k)=>min(k,max(-k,a));
  let fr=0,rt=0,up=0;
  function quant(e){
    if(abs(e)<.105)return 0;
    return clamp(e,1);
  }
  function inspect(){
    assert(hull.free(p.x,p.y,p.z),'Hull not free at '+point());
    const [a,b,h]=point();
    if(abs(b+.084)<.90){
      report.parapetAbove=min(report.parapetAbove,h-.33-1.091);
      report.headroom=min(report.headroom,2.421-h-.30);
      if(geo&&report.steps%6===0){
        for(let j=0;j<32;j++)for(const dy of [-.33,0,.30]){
          const w=2*Math.PI*j/32;
          const hit=geo.ray([p.x,p.y+dy,p.z],[sin(w),0,cos(w)],1.6);
          if(hit)report.leastSpoke=min(report.leastSpoke,hit.t);
        }
      }
    }
    if(report.steps%Math.round(hz*.1)===0)report.frames.push([report.steps/hz,a,b,h]);
  }
  function move(key,[u,v],height,land=false){
    const [X,Z]=f.at(u,v);let settle=0,limit=hz*16;
    while(limit-->0){
      // A pulse train with the pilot's 0.1 deadband. The simulation gets
      // either zero or a genuine stick deflection, never a pose change.
      const vx=p.vx*C-p.vz*S,vz=p.vx*S+p.vz*C,[a,b,h]=point();
      // Use the last frame’s wind as feed-forward for native drag.
      const [wx,wy,wz]=p.wind;
      const drag=TUNE.drag/TUNE.grip;
      const r=clamp((u-a)*1.7-.64*vx-drag*(wx*C-wz*S),1.35);
      const fwd=clamp((b-v)*1.7+.64*vz+drag*(wx*S+wz*C),1.35);
      const climb=land?-.73:clamp((height-h)*1.7-.16*p.vy-wy*.25,2.25);
      rt+=r/TUNE.normal.speed;fr+=fwd/TUNE.normal.speed;
      up+=climb/(climb>0?TUNE.normal.climb:TUNE.normal.sink);
      const s={r:quant(rt),f:quant(fr),up:quant(up),look:f.a,sport:false};
      rt-=s.r;fr-=s.f;up-=s.up;
      const prev=[p.x,p.y,p.z];
      report.steps++;
      step(p,s,hull,dt,t0+report.steps*dt);
      report.distance+=hypot(p.x-prev[0],p.y-prev[1],p.z-prev[2]);
      report.peakHit=max(report.peakHit,p.hit);
      if(p.hit>0)throw Error('Hit '+p.hit+' at '+point());
      inspect();
      const [A,B,H0]=point();
      if((B+.084)*(b+.084)<0)report.crossings.push({key,u:A,v:B,h:H0,time:report.steps*dt});
      const horizontal=hypot(p.x-X,p.z-Z),velocity=hypot(p.vx,p.vy,p.vz);
      const close=horizontal<.11&&abs(H0-height)<.08&&velocity<.19;
      settle=close?settle+1:0;
      if(land?p.landed:settle>=hz*.38)break;
    }
    const at=point();
    report.spots.push({key,at,landed:p.landed,time:report.steps*dt,off:hypot(at[0]-u,at[1]-v)});
    if(debug)console.log(key,point(),p.landed,report.crossings.length,report.peakHit);
    if(limit<0)throw Error('Timeout on '+key+' at '+at);
  }
  move('rise',start,1.80);
  move('loggia',hover,1.80);
  move('depart',[.15,4.14],1.80);
  move('return',hover,1.80);
  move('clear',start,1.80);
  move('land',start,floor-H+TUNE.clear,true);
  report.seconds=report.steps/hz;
  if(!geo)delete report.leastSpoke;
  assert(p.landed&&report.crossings.length===4&&report.spots.at(-1).off<.25);
  return report;
}
import {pathToFileURL} from 'node:url';
if(import.meta.url===pathToFileURL(process.argv[1]??'').href){
  process.env.ROOT=site;process.env.TMPDIR=dir;
  const {verify,write}=await import('./bencao-proof-stage.mjs');
  verify();
  const {load}=await import('./load.mjs'),{truth}=await import('./truth.mjs');
  const L=await load('city',8),f=L.world.interiors.find(a=>a.type==='herbalist'),geo=truth(L,[],true);
  const result=fly(L,f,{geo,debug:true});
  write(dir+'/scout.json',result);
  console.log('Flight seconds, parapet and lintel gap, least radial clearance', result.seconds,
    result.parapetAbove,result.headroom,result.leastSpoke-result.hullRadius);
}
