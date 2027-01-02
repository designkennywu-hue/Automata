// Inspection camera for the mail flight. Coordinates in route.track use
// the district convention [east, south, datum], eye 1.65 m above datum.
// No ground contacts, simulated cargo or vehicle state are implied.
const RAD=180/Math.PI;
function slope(a,b){
  // Stop at a reversal. The harmonic mean keeps a slow landing from
  // overshooting the tray when the preceding segment is much faster.
  return a*b>0?2*a*b/(a+b):0;
}

export function mailFlight(w,f){
  const shots=w.shotsExtra, start=shots.pickup,end=shots.skycargo;
  if(!start||!end||!w.skyBay)return;
  const {site}=w.skyBay,Y=f.upperFloor;
  const frames=[];
  function add(t,x,z,y,yaw,pitch,fov){
    const previous=frames.at(-1);
    if(previous)yaw-=360*Math.round((yaw-previous[4])/360);
    frames.push([t,x,z,y-1.65,yaw,pitch,fov]);
  }
  const visit=(t,s)=>add(t,s.x,s.z,s.y,s.yaw,s.pitch,s.fov);
  const at=(t,u,v,h,yaw,pitch,fov=68)=>add(t,...f.at(u,v),f.y+h,site.a*RAD+yaw,pitch,fov);
  // Back away from the locker along the clear bay, under the transfer
  // deck, before gaining height outside its edge. Look back at the tower.
  visit(0,shots.cloudcourt);
  at(2,1.81,9.02,1.58,270,7,62);
  at(5,-5.3,8.07,1.77,324,2,68);
  at(9,-5.3,19.74,1.89,392,7,68);
  visit(11,start);
  at(14,-10,21.88,4.677,83,13,67);
  at(19,-39,22.475,9.63,40,2);
  at(21,-44,22.475,12.51,7,-18);
  at(25,-44,22.475,38.4,1,-23);
  at(28,-44,23.12,57.9,2,4,62);
  at(33,-44,25.38,111.43,4,4,62);
  at(39,-44,29.16,183.99,8,4,66);
  at(43,-44,31.01,218.15,14,3,65);
  at(49,-44,34.7,287.03,16,3,62);
  at(53,-44,37.734,Y-16.66,17,-18,68);
  // Level off in front of the glazing. The last two keys are both
  // outside. The approach stops before the protruding amber receiving lip.
  at(56,-39.8,37.1,Y-.82,1,-7,66);
  visit(59,shots.landing);
  visit(62,end);
  return flightCurve(frames,'Courier flight to the corner flat','cloudcourt','skycargo');
}

// Monotone cubic motion shared by library flights. Each key uses
// [seconds, east, south, datum, unwrapped yaw, pitch, field of view].
export function flightCurve(frames,name,origin,target){
  const track=frames.map(p=>p.slice(1,4));
  const tangents=frames.map((p,i)=>p.slice(1).map((v,k)=>{
    if(!i||i===frames.length-1)return 0;
    const l=frames[i-1],r=frames[i+1];
    return slope((v-l[k+1])/(p[0]-l[0]),(r[k+1]-v)/(r[0]-p[0]));
  }));
  const duration=frames.at(-1)[0];
  function sample(time){
    const i=Math.max(1,frames.findIndex(p=>p[0]>=Math.min(duration,time)));
    const a=frames[i-1],b=frames[i],span=b[0]-a[0],k=(Math.max(0,Math.min(duration,time))-a[0])/span;
    const k2=k*k,k3=k2*k;
    const [x,z,datum,yaw,pitch,fov]=tangents[i].map((v,j)=>a[j+1]+
      (b[j+1]-a[j+1])*(3*k2-2*k3)+span*((k3-2*k2+k)*tangents[i-1][j]+(k3-k2)*v));
    return {x,y:datum+1.65,z,yaw,pitch,fov,dist:0};
  }
  let metres=0,last=sample(0);
  for(let k=1;k<=duration*10;k++){
    const p=sample(k/10);
    metres+=Math.hypot(p.x-last.x,p.y-last.y,p.z-last.z);last=p;
  }
  return {name,origin,target,track,metres,duration,sample,airborne:true};
}
