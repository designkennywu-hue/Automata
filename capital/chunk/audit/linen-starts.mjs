// Candidate launch points in the unchanged B27 world. Preflight both the
// walking direction and the front-quarter starting orientations in fleet.js.
import {hold,save,json} from './idle-city-base.mjs';
import './passage-dom.mjs';
const base='/tmp/astra-b27/current/city';
hold();process.env.ROOT=base+'/capital';
const {world:w,W}=await (await import('./load.mjs')).load('city',8);
const f=w.linenEntry, candidates=[],rad=Math.PI/180;
const floor=10.16;
const map=new Map();
function clear(u,v){
 const a=Math.round(u*10),b=Math.round(v*10),k=a*3000+b;
 if(map.has(k))return map.get(k);
 const [x,z]=f.at(a/10,b/10),h=W.floor(x,z,floor+.55);
 const free=Math.abs(h-floor)<.16&&!W.solid(x,z,h+.15,h+2.2);
 map.set(k,free);return free;
}
function street(u,v,yaw,r,dense=false){
 const step=dense?.1:.5,du=-Math.sin(yaw),dv=-Math.cos(yaw);
 const N=dense?Math.ceil(r/.1):1;
 const limit=dense?20:15;
 for(let j=0;j<=limit/step;j++){
  const d=j*step;
  for(let i=-N;i<=N;i++)
   if(!clear(u+d*du-dv*i*r/N,v+d*dv+du*i*r/N))return d-step;
 }
 return limit;
}
for(let v=-4;v<=48;v+=.5)for(let u=-52;u<=52;u+=.5){
 if(!clear(u,v))continue;
 const goal=Math.atan2(u-1.09,v-14.8);
 for(let angle=-180;angle<180;angle+=2){
  const a=angle*rad,d=Math.abs(Math.atan2(Math.sin(goal-a),Math.cos(goal-a)))/rad;
  if(d>53)continue;
  if(street(u,v,a,1.1)<15)continue;
  const taxi=street(u,v,a-2.5,.88),vac=street(u,v,a-2.45,.42);
  const cost=d*.06+Math.hypot(u+8,v-16.5)*.03;
  candidates.push({u,v,angle,taxi,vac,d,cost,rank:Math.min(taxi,vac)-cost})
 }
}
candidates.sort((a,b)=>b.rank-a.rank);
const result=[];
for(const q of candidates.slice(0,4500)){
 const {u,v,angle}=q,a=angle*rad;
 const straight=street(u,v,a,1.05,true);
 if(straight<15)continue;
 const taxi=street(u,v,a-2.5,.82,true),vac=street(u,v,a-2.45,.38,true);
 const [x,z]=f.at(u,v);
 const view={x,z,y:W.floor(x,z,10.64)+1.67,dist:0,yaw:angle+f.a/rad,pitch:0,fov:70,mood:'day'};
 result.push({...q,straight,taxi,vac,view,rank:Math.min(15,taxi,vac)-q.cost});
}
result.sort((a,b)=>b.rank-a.rank);
save('/tmp/astra-b28/linen-points.json',result);
console.log(candidates.length,result.length,result.slice(0,4).map(({u,v,angle,straight,vac,taxi})=>[u,v,angle,straight,vac,taxi]));
