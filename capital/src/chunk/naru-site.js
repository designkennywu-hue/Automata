// Ferry house at the existing -60 m berth. The deck follows the local
// bank tangent. Values are in metres relative to the middle of the hall.
import {RIVER} from './monument-plan.js';
import {frame} from './room-sites.js';

const a=Math.atan((RIVER.south(-40)-RIVER.south(-80))/40);
const shore=frame(-60,0,6800-RIVER.south(-60),a);
const [X,Z]=shore.at(2,-15.5);
export const naruFrame=()=>frame(X,1.576,Z,a);
export const walkway=[[22.121,29.984],[-14.064,29.984],[-14.064,24.819]];
export const shoreHeight=3.0;
export function naruApproach(w){
  const f=naruFrame();
  for(const [key,[u,v],angle] of [['nrpath',walkway[0],39],['nrbank',walkway.at(-1),-43]]){
    const [x,z]=f.at(u,v);
    const pose=w.shotsExtra[key]={x,y:shoreHeight+1.65,z,yaw:angle+a*180/Math.PI,pitch:3,dist:0,fov:68,mood:'day'};
    w.walkSpots.push(pose);
  }
  (w.highStreet??=[]).push(['River walk to Naru','nrpath','nrbank',walkway.map(p=>[...f.at(...p),shoreHeight])]);
}
