import {flightCurve} from './mail-flight.js';

// A small inspection camera leaves Folio at the actual tray, follows
// the west avenue, then descends past the expressway to the goods ramp.
// Heights here are absolute eye heights. No cargo or autopilot.
export function riverFlight(w){
  const shots=w.shotsExtra,frames=[];
  function key(t,x,z,y,a,p,fov=68,id,label){
    const last=frames.at(-1);
    if(last)a-=360*Math.round((a-last[4])/360);
    frames.push([t,x,z,y-1.65,a,p,fov]);
    if(id){
      shots[id]={x,z,y,yaw:a,pitch:p,fov,dist:0,mood:'day'};
      w.naru.looks.push({key:id,id,label});
    }
  }
  const visit=(t,q)=>key(t,q.x,q.z,q.y,q.yaw,q.pitch,q.fov);
  visit(0,shots.rwinside);visit(1.6,shots.rwpad);
  key(3,-79.587,6783.31,15.14,4,2,74);
  key(6,-82,6777,20,20,-7);
  key(10,-103,6762,35,40,10,72,'rwlift','Above Folio');
  key(16,-154,6714,66,25,25);
  key(21,-165,6650,76,2,19,67,'rwavenue','Avenue canyon');
  key(32,-165,6490,58,-8,14);
  key(41,-165,6350,53,0,20,73,'rwrail','Rail crossing');
  key(52,-165,6190,55,9,18);
  key(65,-165,5992,45,0,15,64,'rwwater','River skyline');
  key(71,-146,5910,43,-34,15);
  key(78,-72,5870,43,-22,26);
  key(82,-41.46,5830,33,-10,29,75,'rwspan','Over the embankment');
  key(86,-36,5794,23,-8,22);
  key(90,-30,5775,12,10,24,64,'rwlawn','Over the grove');
  key(93,-27,5764,7,27,12);
  visit(96,shots.nrquay);
  return flightCurve(frames,'Folio launch to Naru service bridge','rwinside','nrquay');
}
