// Use nonnegative local height for shared flight physics. Never change global wind tuning.
import {step as integrate,windAt as sample} from '../../drone/src/sim.js';
import {layerAt} from './layers.js';
function exposureHeight(x,y,z){
  const l=layerAt(x,y,z),agl=Math.max(0,y-l.floor);
  if(l.id==='cave'&&Number.isFinite(l.roof))return Math.min(2,agl*.08);
  return agl;
}
export const windAt=(x,y,z,t)=>sample(x,exposureHeight(x,y,z),z,t);
export function step(d,s,hull,dt,t){
  // Translate the simulation frame only during integration. The collision callback
  // and vehicle state always see world coordinates, including the power-off path.
  const local=exposureHeight(d.x,d.y,d.z);
  if((local>=20&&d.y>=20)||local===d.y)return integrate(d,s,hull,dt,t);
  const shift=d.y-local;
  d.y-=shift; d.ground-=shift;
  try{
    return integrate(d,s,(body,from)=>{
      body.y+=shift;body.ground+=shift;from[1]+=shift;
      try{hull(body,from)}finally{body.y-=shift;body.ground-=shift}
    },dt,t);
  }finally{d.y+=shift;d.ground+=shift}
}
