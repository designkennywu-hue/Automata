// Visibility through the actual shop opening and upper sashes. Restrict
// only static main-pass draws, leaving casters, moving props and glazing
// alone. Intersect a conservative box in house axes with each opening's
// four side planes. An opening that grazes any part of a box keeps it.
import {height} from './crown-stair.js';

function intersects(distance,near,far,x,X,y,Y,left,right,bottom,top){
  if(far<distance)return false;
  const n=Math.max(distance,near);
  return X*distance>=left*(left<0?far:n) && x*distance<=right*(right<0?n:far) &&
    Y*distance>=bottom*(bottom<0?far:n) && y*distance<=top*(top<0?n:far);
}

export function crownVisibility(w,f){
  const c=Math.cos(f.a),s=Math.sin(f.a),C=Math.abs(c),S=Math.abs(s);
  const ground=w.cycleWorks.y;
  let ex,ey,ez,u,v,h,room;
  function hidden(d,x,y,z){
    if(x!==ex||y!==ey||z!==ez){
      ex=x;ey=y;ez=z;
      u=(x-f.x)*c-(z-f.z)*s;
      v=(x-f.x)*s+(z-f.z)*c;
      h=y-f.y-height;
      room=0;
      // Stay inside the closed volume, clear of near-plane cuts at the
      // envelope. The stair landing, thresholds and pavement stay uncropped.
      if(h>.42&&h<2.49&&u> -5.17&&u< -.42&&v> -8.69&&v< -.69)room=1;
      else if(y>ground+.42&&y<ground+3.11&&u> -5.17&&u<.53&&v> -8.05&&v< -.69){
        h=y-ground;room=2;
      }
    }
    if(!room||d.rx===undefined)return false;
    const du=(d.x-x)*c-(d.z-z)*s,dv=(d.x-x)*s+(d.z-z)*c,dy=d.y-y;
    const ru=d.rx*C+d.rz*S,rv=d.rx*S+d.rz*C;
    const a=du-ru,b=du+ru,l=dv-rv,r=dv+rv,p=dy-d.ry,q=dy+d.ry;
    // Always draw anything that may occupy the volume itself.
    if(room===2){
      if(a+u<1.15&&b+u> -5.88&&l+v<.15&&r+v> -8.76&&p+h<3.75&&q+h> -.17)return false;
      return !intersects(-.12-v,l,r,a,b,p,q,-4.26-u,-.26-u,-.14-h,3.12-h);
    }
    if(a+u<.28&&b+u> -5.88&&l+v<.15&&r+v> -9.38&&p+h<3.17&&q+h> -.22)return false;
    return !intersects(-.16-v,l,r,a,b,p,q,-5.1-u,-3.32-u,.44-h,2.84-h) &&
      !intersects(-.16-v,l,r,a,b,p,q,-2.3-u,-.51-u,.44-h,2.84-h) &&
      !intersects(v+9.19,-r,-l,a,b,p,q,-4.87-u,-3.04-u,.7-h,2.84-h) &&
      !intersects(.087-u,a,b,l,r,p,q,-6.33-v,-4.82-v,-.11-h,2.26-h);
  }
  for(const d of w.draws){
    if(d.near&&d.r&&!d.hiddenFrom&&!d.fixed&&!d.mover&&d.live===undefined&&!d.mesh.startsWith('drone'))
      d.hiddenFrom=hidden;
  }
}
