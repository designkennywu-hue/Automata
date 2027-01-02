// The bookshop forecourt, two market squares and church are separate
// parcels. Only connect them when their surveyed approaches are present.

import {cycleWorks} from './cycle-yard.js';
import {crownFlat} from './crown-flat.js';
import {courtFronts} from './town-fronts.js';
import {dressStalls} from './town-stalls.js';

function anchors(w){
  const b=w.interiors.find(f=>f.paperCourt),s=w.shotsExtra;
  if(!b||!s.churchporch||!s.choir||!s.marketsteps)return;
  const close=(p,x,z)=>Math.hypot(p.x-x,p.z-z)<.012;
  if(!close(s.churchporch,-10.394,6794.544)||!close(s.marketsteps,32.722,7015.608))return;
  return b;
}
const centre=[1.56945,6782.98199],apron=[-9.48765,6789.58766],turn=[-10.394,6794.544];
const market=[-51,6811];

// Sample the walk before opening the bookshop. This is the existing street
// query, and it is discarded after generation. Never retain the whole index
// in a camera callback. Height is in metres above the same zero as the pier.
// Retain every original turn. On straight runs keep only the grade breaks
// needed to interpolate the sampled floor to within 45 mm.
function profile(points,left,right,track){
  let worst=.045,split=0;
  const h=points[left][2],slope=(points[right][2]-h)/(right-left);
  for(let i=left+1;i<right;i++){
    const error=Math.abs(points[i][2]-h-slope*(i-left));
    if(error>worst){worst=error;split=i}
  }
  if(!split){track.push(points[right]);return}
  profile(points,left,split,track);
  profile(points,split,right,track);
}
function survey(w,terrain,stops){
  const points=[],track=[];
  for(let i=0;i<stops.length;i++){
    const [x,z]=stops[i],[a,b]=stops[i-1]||stops[i];
    const span=Math.hypot(a-x,b-z),left=points.length-1;
    const steps=i?Math.ceil(span/(i===stops.length-1?.16:1.1)):1;
    for(let k=1;k<=steps;k++){
      const u=a+(x-a)*k/steps,v=b+(z-b)*k/steps;
      const high=i===stops.length-1;
      const y=terrain.floor(u,v,w.ground(u,v),high?1.76:.3);
      if(!Number.isFinite(y)||y<w.ground(u,v)-.31)return;
      points.push([u,v,y]);
    }
    if(!i)track.push(points[0]);
    else profile(points,left,points.length-1,track);
  }
  return track;
}

export function highStreet(w,terrain,batches,start){
  const book=anchors(w);
  if(!book||!terrain)return start;
  const s=w.shotsExtra;
  const door=book.at(...book.route[0]);
  const main=survey(w,terrain,[door,[52.9,6753.75],[60.05,6792.25],[52.9,6801.05],
    [23,6803.5],[8.35,6809.3],turn,apron,centre]);
  const crossing=survey(w,terrain,[market,[-38,6802.4],[-26,6796.3],apron,centre]);
  const hill=survey(w,terrain,[[s.marketsteps.x,s.marketsteps.z],[30.35,7017.75],[21.55,7013.35],
    [21.55,7005.65],[19.35,7003.45],[18.8,6991.9],[19.9,6977.6],[29.25,6967.15],
    [38.6,6933.6],[41.9,6903.9],[8.9,6853.3],[2.3,6825.8],[2.85,6817.55],turn,apron,centre]);
  if(!main||!crossing||!hill)return start;
  const outside=book.at(-7.6,17.3),pass=book.at(-7,10.8);
  const porch=p=>[...p,terrain.floor(...p,w.ground(...p),.3)];
  const aisle=book.route.slice(1).map(([x,z])=>[...book.at(x,z),book.y]);
  aisle[0][2]-=.091;
  const court=[porch(outside),porch(pass),main[0],...aisle];
  const [x,z]=outside;
  function shot(key,x,y,z,yaw,pitch,fov){
    const look=s[key]={x,y,z,yaw,pitch,fov,mood:'day',dist:0};
    w.walkSpots.push(look);
    if(key!=='crossinghall')book.looks.push({key,id:key});
  }
  shot('bookline',63.405,42.4,6746.607,123,0,64);
  shot('bookreverse',48.6,42.5632,6756.3,-81,-7,64);
  shot('bookcourt',x,court[0][2]+1.65,z,154,-4,67);
  shot('bookbend',53,42.36,6753.75,192,2,68);
  shot('lowerbay',53.5,42.504,6750.12,86,-8,68);
  shot('marketrow',-51,42.222,6811,247,0,66);
  shot('folded',-60.019,42.199,6812.204,-79,5,56);
  shot('earthen',-56.03,42.38,6818.69,-40,12,54);
  const stalls=[[-60.019,6812.204],[-58.025,6815.54],market].map(porch);
  shot('crossinghall',centre[0],main.at(-1)[2]+1.65,centre[1],s.nave.yaw,-11,75);
  w.highStreet=[
    ['Courtyard to Paper & Ink','bookcourt',book.keys[2],court],
    ['Bookshop to nave',book.keys[2],'crossinghall',[...aisle.slice().reverse(),...main]],
    ['Bookstall to fruit stands','folded','marketrow',stalls],
    ['Market Square to choir','marketrow','choir',[...crossing,[s.choir.x,s.choir.z,s.choir.y-1.67]]],
    ['Nave to Garden Market','crossinghall','marketsteps',hill.reverse()]
  ];
  const end=cycleWorks(w,batches,dressStalls(w,batches,courtFronts(w,batches,start,terrain)));
  const f=w.cycleWorks;
  if(!f)return end;
  // The centre line of the loading apron meets the bookshop-to-church
  // walk between its first two street corners. Keep its existing grade
  // breaks on either side. The market route turns at the church apron
  // before the first stair, then follows the crossing in reverse.
  const u=f.route[0][0],junction=porch(f.at(u,5.39339));
  const split=main.findIndex(([x,z],i)=>{
    if(i===0)return false;
    const [a,b]=main[i-1],t=(junction[1]-b)/(z-b);
    return t>0&&t<1&&Math.abs(a+t*(x-a)-junction[0])<.002;
  });
  const corner=([x,z])=>Math.hypot(x-apron[0],z-apron[1])<.001;
  const out=main.findIndex(corner),back=crossing.findIndex(corner);
  if(split<0||out<split||back<1||!Number.isFinite(junction[2]))return end;
  const approach=[junction];
  // Follow the same sixteen sections as the compound slope. The door
  // and workshop aisle beyond the horizontal landing are at floor level.
  for(let i=16;i>=0;i--){
    const v=.38+(4.816-.38)*i/16;
    approach.push([...f.at(u,v),f.y+f.riseAt(v)]);
  }
  for(const [x,z] of f.route)approach.push([...f.at(x,z),f.y]);
  w.highStreet.push(
    ['Paper & Ink to the wheel bench',book.keys[2],'cycleback',
      [...aisle.slice().reverse(),...main.slice(0,split),...approach]],
    ['Wheel bench to the bookstall','cycleback','folded',
      [...approach.slice().reverse(),...main.slice(split,out+1),...crossing.slice(0,back).reverse(),
        ...stalls.slice(0,-1).reverse()]]
  );
  return crownFlat(w,batches,end,porch,junction,approach);
}

