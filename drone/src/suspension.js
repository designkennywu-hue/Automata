// The suspension extends relative to the road. Its vertical speed is separate
// from the speed gained by travelling along a slope.
import { close, floorAt, under } from './solid.js';

function sample(c, boxes, axles, ride, step) {
  const [x,y,z]=c.p, co=Math.cos(c.yaw), si=Math.sin(c.yaw);
  // Allow the nose to enter a ramp before the front axle reaches its foot.
  const ramps=close(boxes,x,z).filter(b=>b.ramp && x>=b.x0-2.7 && x<=b.x1+2.7 && z>=b.z0-2.7 && z<=b.z1+2.7);
  if (!boxes.land && !ramps.length) return null;
  const base=floorAt(boxes,x,z);
  const height=(X,Z)=>{
    let h=floorAt(boxes,X,Z);
    for(const r of ramps) {
      if(X>=r.x0 && X<=r.x1 && Z>=r.z0 && Z<=r.z1) h=Math.max(h,r.tilt(X,Z));
    }
    return boxes.wheelDeck ? boxes.wheelDeck(X,Z,h,y-ride+step) : h;
  };
  const center=ramps.length || boxes.wheelDeck ? height(x,z) : base;
  // Discrete steps, platforms and walls still use the original obstacle solver.
  if(Math.abs(under(boxes,x,z,y-ride+step)-center)>.01 && center===base) return null;
  const ground=axles.map(([a,b])=>height(x+co*a+si*b,z+co*b-si*a));
  if (!ramps.length && !base && ground.every(h=>!h)) return null;
  const [fl,fr,rl,rr]=ground;
  const slope=(fl+fr-rl-rr)/(2*(axles[2][1]-axles[0][1]));
  const bank=(fr+rr-fl-rl)/(axles[1][0]-axles[0][0]+axles[3][0]-axles[2][0]);
  if(Math.hypot(slope,bank)>.9 || ground.some(h=>Math.abs(h-center)>1.8)) return null;
  return {center,ground,pitch:Math.atan(slope),roll:Math.atan(bank)};
}

export function beginRide(c,boxes,axles,ride,step) {
  const road=sample(c,boxes,axles,ride,step);
  if(road && c.grip) c.v[1]-=c.roadSpeed || 0;
  c.roadSpeed=0;
  return road;
}

// Run after horizontal integration. Follow continuous grades without forcing
// a jumping vehicle down or projecting it onto the far side of a drop.
export function finishRide(c,boxes,road,axles,ride,step,dt) {
  c.onGrade=false;
  if(!road || !c.grip) return null;
  const next=sample(c,boxes,axles,ride,step);
  const [vx,,vz]=c.v, distance=Math.hypot(vx,vz)*dt;
  const delta=next ? next.center-road.center : floorAt(boxes,c.p[0],c.p[2])-road.center;
  if((!next && Math.abs(delta)>.02) || Math.abs(delta)>distance*.9+.01) {
    c.grip=false;
    return null;
  }
  c.p[1]+=delta;
  c.floor=road.center+delta;
  c.roadSpeed=next && dt>0 ? delta/dt : 0;
  c.v[1]+=c.roadSpeed;
  if(next) {
    c.onGrade=true;
    // Carry the road rotation through the step, preserving body dive and roll.
    c.pitch+=next.pitch-road.pitch;
    c.roll+=next.roll-road.roll;
  }
  return next;
}
