// A circle around the oriented lot also covers eaves, sign brackets and
// rooftop plant. CAVE.dist has slope <= 1.42 (distance plus two sine fields).
// Bound its shallowest roof over that circle, refining only near the rock edge.
import {CAVE,caveAt,caveGround,edgeN} from './land.js';
export function roofLimit(x,z,w,d,a) {
  const r=Math.hypot(w/2+4,d/2+4);
  const distance=CAVE.dist(x,z);
  const shallow=distance+1.42*r;
  if(shallow<0 && z+r<edgeN(x)-r && x-r>=-4700 && x+r<=-300 && z-r>=150){
    return CAVE.floor+66+196*Math.sqrt(Math.min(1,-shallow/420))-14-5;
  }
  // A lot in daylight beyond the mouth is open to the sky. Do not
  // confuse that with a point outside the excavated side or back wall.
  const c=Math.cos(a),s=Math.sin(a),nx=Math.ceil((w+8)/4),nz=Math.ceil((d+8)/4);
  let top=Infinity;
  for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
    const u=(i/nx-.5)*(w+8),v=(j/nz-.5)*(d+8);
    const X=x+u*c+v*s,Z=z+v*c-u*s;
    if(Z>=edgeN(X)-4)continue;
    const section=caveAt(X,Z);
    if(!section||CAVE.dist(X,Z)>-4.2)return null;
    top=Math.min(top,section.roof);
  }
  // The gradient of the square-root lip grows at the edge. Use the
  // lowest possible rise over the final half-cell, not a nominal ceiling.
  return top===Infinity ? Infinity :
    Math.min(top-.8,CAVE.floor+52+196*Math.sqrt(Math.min(1,Math.max(0,-shallow/420))))-5;
}

export function storeyLimit(x,z,w,d,a,deck,base){
  const roof=roofLimit(x,z,w,d,a);
  if(roof===null)return null;
  const height=roof-caveGround(x,z)-base;
  // A tower includes the podium and crown in addition to occupied floors.
  const tower=w>19.9&&d>18;
  const levels=Math.floor((height-12)/4);
  const capacity=tower&&levels>12 ? Math.max(12,Math.floor((height-34)/4.2)) : levels;
  return Math.min(deck?9:99,capacity);
}

// The court includes the rain collectors. Reserve the daylight itself, not the
// whole well block. Tests against the oriented plot preserve corner buildings.
export function occupiesCourt(x,z,w,d,a) {
  for(const [X,Z,R] of CAVE.wells) {
    const u=X-x,v=Z-z;
    if(Math.abs(u)+Math.abs(v)>R+w+d) continue;
    const c=Math.cos(a),s=Math.sin(a);
    if(Math.hypot(Math.max(0,Math.abs(c*u-s*v)-w/2),Math.max(0,Math.abs(s*u+c*v)-d/2))<R*.34+2)return true;
  }
  return false;
}
