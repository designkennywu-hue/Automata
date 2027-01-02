// Stains follow a single irregular perimeter. Wicking darkens fabric without
// giving it a shiny rim. Pooled liquid gets a shallow meniscus on hard floors.
import {lay,MESH} from '../meshes.js';
import {linen,china} from './room-kit.js';

function outline(key,index,carpet){
  if(MESH[key+'0'])return;
  const count=42,phase=index*2.367,up=[0,1,0];
  const angles=Array.from({length:count},(_,i)=>2*Math.PI*i/count);
  const radii=angles.map(t=>.33+.095*Math.sin(3*t+phase)+.061*Math.cos(5*t+phase*.3)+
    .046*Math.cos(2*t-phase)+.026*Math.sin(9*t+phase*1.5)+.012*Math.sin(17*t));
  const scale=.49/Math.max(...radii);
  const profile=carpet?[[0,.95],[.68,.88],[.88,.73],[1,.59]]:
    [[0,1],[.77,.98],[.96,.82],[1,.24]];
  let last;
  for(const [j,[f,y]] of profile.entries()){
    const ring=angles.map((t,i)=>{
      const r=radii[i]*scale*f,dx=Math.cos(t),dz=-Math.sin(t);
      const slope=carpet?0:[0,.012,.32,2.2][j];
      const n=Math.hypot(1,slope);
      return {p:[dx*r,y,dz*r],normal:slope?[dx*slope/n,1/n,dz*slope/n]:up};
    });
    if(last){
      const faces=angles.map((_,i)=>{
        const k=(i+1)%count;
        const a=j===1?[last[i],ring[i],ring[i],ring[k]]:[last[i],ring[i],ring[k],last[k]];
        return {P:a.map(v=>v.p),N:a.map(v=>v.normal)};
      });
      lay(key+(j-1),faces);
    }
    last=ring;
  }
}
export function spill(K,x,y,z,w,d,tint,{carpet=false,angle=0,seed=1,base,coating=0}={}){
  if(K.films){
    K.films.push({x,y,z,w,d,tint,carpet,angle,seed,coating});
    return;
  }
  const index=Math.abs(Math.floor(seed))%5,key=(carpet?'inWick':'inSpill')+index+'-';
  outline(key,index,carpet);
  for(let j=0;j<3;j++){
    const colour=carpet?tint.map((v,i)=>v+((base?.[i]??v*1.47)-v)*[0,.28,.75][j]):
      tint.map(v=>Math.min(.93,v*[.95,1,1.16][j]));
    K.emit(key+j,x,y+.0008,z,w,carpet?.0019:.004,d,colour,carpet?linen:china,angle,.39,62);
  }
}
