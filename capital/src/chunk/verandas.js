// Restelo-inspired rental in the garden immediately below Ferragens do
// Moinho. Use the real parcel, its profile openings and its original ramp.
import {levelVisibility} from './level-visibility.js';
import {LEVEL,height} from './flat.js';
import {frame} from './room-sites.js';
import {roomEnvelope} from '../room-camera.js';
import {kit,brass,bronze,metal,ink,paper,linen,wood,walnut} from './room-kit.js';
import {register} from './property.js';
import {house,U,foot,heel,turn} from './veranda-house.js';
import {bedroom} from './veranda-bed.js';
import {studio} from './veranda-studio.js';
import {bath} from './veranda-bath.js';
import {lounge} from './veranda-lounge.js';
import {kitchen} from './veranda-kitchen.js';

const blue=[.043,.138,.217],warm=[1,.739,.47],pearl=[1,.907,.754];
function handoff(K,f,m){
  const {b,lit}=K;
  const u=1.14,y=height(...f.at(u,m))-f.y+.801,z=m+.381;
  b(u,y,z-.192,.394,.568,.048,blue);
  b(u,y,z,.418,.067,.371,walnut);
  b(u,y+.543,z,.437,.046,.408,blue);
  for(const q of [-1,1]){
    b(u+.201*q,y+.067,z,.026,.475,.37,blue);
    b(u+.201*q,y+.513,z,.035,.028,.374,bronze,brass);
  }
  b(u,y+.067,z,.294,.228,.244,[.458,.281,.137],linen);
  b(u,y+.171,z,.306,.032,.251,paper,linen);
  b(u-.042,y+.202,z+.124,.139,.067,.009,paper,linen);
  for(let j=0;j<9;j++)b(u-.096+.011*j,y+.216,z+.13,j%3?.003:.006,.037,.004,ink,metal);
  lit(u+.137,y+.553,z+.207,.053,.014,.006,[.27,.89,.617],1.85);
  f.mark('parcel locker',u,z+.129,y+.19);
}

function tours(w,f,h){
  const {width:L,depth:D,setback:m}=h,R=L/2-.2,C=-.25*L-.67,X=.302*L,z=-.46*D;
  const pivot=turn-.624;
  f.route=[[0,1.104],[0,-2.3],[-1.47,-2.3],[C,-2.3],[-2.22,-3.19],[-2.22,-D+2.39],[C,-D+2.39]];
  f.alternate=[[0,1.104],[0,-2.57],[2.05,-2.57],[2.05,-3.23],[X,-3.28],[X,-D+1.62]];
  f.upperFloor=U;
  f.upperRoute=[[-heel,-3.231,0],[-heel,foot,0],[-heel,turn,U/2],[-heel,pivot,U/2],
    [heel,pivot,U/2],[heel,turn,U/2],[heel,foot,U],[heel,-2.9,U],[2.162,-2.9,U],[R-1.683,-2.9,U],[R-1.683,-.205*D,U]];
  f.streetRoute=[[0,1.104,0],[0,-1.682,0],[-heel,-2.793,0],...f.upperRoute];
  f.flightPath=f.streetRoute.slice(2,11).map(([u,v])=>[u,v]);
  const road=height(...f.at(0,m+1.37))-f.y;
  const views={
    cvdoor:[0,1.104,1.65,0,4,72,'Door'],
    cvhall:[0,-1.42,1.59,3,5,83,'Hall'],
    cvliving:[C,-D+2.39,1.44,153,12,71,'Reading room'],
    cvstreet:[.158,m+6.106,road+2.708,1,-9,53,'The blue balconies'],
    cvgate:[.05,m+1.37,road+1.65,-1,-5,73,'Front walk'],
    cvbox:[.604,m+1.473,road+1.345,-25,10,49,'Parcel locker'],
    cvsofa:[-1.284,-2.32,1.41,46,13,75,'Lounge'],
    cvreading:[C+.35,-1.11,1.32,9,10,69,'By the shelves'],
    cvtable:[-2.214,z-.48,1.094,110,23,66,'Reading table'],
    cvchair:[-2.251,-3.18,1.213,137,14,65,'Window seat'],
    cvkitchen:[X,-3.24,1.57,0,6,69,'Kitchen'],
    cvwash:[X,-D+1.62,1.521,6,24,68,'Wash station'],
    cvbreakfast:[X,-3.91,1.56,-170,12,66,'Breakfast'],
    cvplates:[X+.24,-D+1.645,1.81,12,38,51,'Dish rack'],
    cvhob:[X,-D+2.772,1.391,90,21,66,'Cooking wall'],
    cventry:[-.697,-3.231,1.65,-1,-18,69,'Private stair','entryhall'],
    cvstairs:[-.678,-4.994,2.084,-168,15,70,'To the gate'],
    cvturn:[-.711,turn+.48,2.842,-35,-3,74,'Half landing'],
    cvrise:[heel,.545-D,3.156,179,-20,72,'Return flight'],
    cvlanding:[.613,-3.714,U+1.569,169,12,77,'Landing'],
    cvrail:[-.255,-2.04,U+1.445,0,25,76,'Open well'],
    cvstudio:[1.945,-2.905,U+1.523,-94,11,65,'Workroom'],
    cvdesk:[R-1.683,-.205*D,U+1.576,-91,22,68,'Operator desk','windowdesk'],
    cvconsole:[R-1.246,-.205*D-.129,U+1.461,-99,39,49,'Pilot controls'],
    cvuphill:[R-.562,-.205*D-.349,U+1.739,-107,2,52,'Uphill outlook'],
    cvcharge:[2.293,-.411*D-.401,U+1.427,-90,4,53,'Charging cabinet'],
    cvslip:[R-1.315,-.205*D-.59,U+1.184,-71,32,46,'Repair slip'],
    cvpower:[R-1.253,-.411*D-.08,U+1.373,-87,23,54,'Spare cells'],
    cvbath:[2.33,-D+2.774,U+1.548,-29,12,78,'Wash room'],
    cvbasin:[3.105,-D+1.62,U+1.48,68,8,62,'Basin'],
    cvlinen:[2.32,-D+1.136,U+1.342,-123,13,66,'Laundry'],
    cvbed:[-2.093,-2.63,U+1.54,24,15,71,'Bedroom'],
    cvquilt:[-2.94,-D+2.3,U+1.29,148,13,70,'Bed linen'],
    cvbalcony:[-2.031,-3.352,U+1.273,133,13,66,'Balcony seat'],
    cvwardrobe:[-2.48,-D+2.434,U+1.45,39,14,66,'Dressing room'],
    cvcloset:[-3.318,-D+2.323,U+1.414,-51,6,71,'Wardrobe'],
    cvview:[-.253*L,-.762,U+1.61,166,12,64,'Across Mill Road']
  };
  for(const [key,[u,v,y,yaw,pitch,fov,label,id=key]] of Object.entries(views)){
    const [x,z]=f.at(u,v),view=w.shotsExtra[key]={x,z,y:f.y+y,yaw:yaw+f.a*180/Math.PI,pitch,fov,dist:0,mood:'day',indoor:v<0};
    w.walkSpots.push(view);
    if(!f.keys.includes(key))f.looks.push({key,id,label});
  }
}
function lights(w,K,T,f,L,D){
  const x=.302*L;
  K.point(-.25*L-.67,2.31,-.46*D,5.84,warm,4.13);
  K.point(x,2.51,2.65-D,5.28,pearl,3.71);
  K.point(0,2.238,-2.411,4.13,warm,2.34);
  K.point(.06,3.896,-6.866,4.57,warm,2.39);
  T.point(-.25*L-.67,2.15,-.50*D-.41,5.74,warm,3.84);
  T.point(x,2.37,-.271*D,5.04,pearl,3.26);
  T.point(2.949,2.511,1.737-D,3.52,pearl,2.643);
  T.point(0,1.65,-5.681,5.48,warm,2.89);
  f.lights=new Float32Array(K.lamps);
  const [X,Z]=f.at(0,-D/2);
  (w.lampZones??=[]).push({x:X,z:Z,y:f.y+U+1.371,lights:new Float32Array(T.lamps)});
}
export function verandas(w,batches,first){
  const h=w.mill?.find(h=>h.openings);
  if(!h)return first;
  const {width:L,depth:D,at:F,t,n,setback:m}=h;
  const f=frame(F[0]+m*n[0],LEVEL+h.base+.043,F[1]+m*n[1],Math.atan2(-t[1],t[0]));
  const up=frame(f.x,f.y+U,f.z,f.a),H=6.05;
  const S={type:'home',biome:'oldtown',offset:0,approach:.404,sill:0,frontEdge:-.03,accent:blue,flip:1,variant:1,H};
  Object.assign(f,{type:S.type,title:'Casa das Varandas',layout:'Blue balconies · Two-storey garden rental',
    volume:{w:L,d:D,H,center:-D/2,back:-D},keys:['cvdoor','cvhall','cvliving'],looks:[]});
  register(f,'oldtown',f.title,S);
  Object.assign(f.property,{housing:['Casa das Varandas','Rent'],district:'Mill Road',
    work:'Operate upstairs. Receive small parts at the street locker and return a cutter to the repair shop uphill.',
    note:'One bedroom · private stair · balcony studio · garden locker'});
  up.mark=(role,x,v,y=0)=>f.mark(role,x,v,y+U);
  const [cx,cz]=f.at(0,1-D/2),eye=roomEnvelope(frame(cx,f.y,cz,f.a),L,D+2,H),before=w.cameraRadius;
  w.cameraRadius=p=>Math.min(eye(p),before?.(p)??.72);
  const K=kit(f,177,S),T=kit(up,178,{...S,H:2.88});
  house(w,f,h,K);handoff(K,f,m);lounge(K,f,L,D);kitchen(K,f,L,D);
  bedroom(T,up,L,D);studio(T,up,L,D);bath(T,up,L,D);
  tours(w,f,h);lights(w,K,T,f,L,D);
  delete f.mark;delete up.mark;
  w.verandas=f;w.interiors.push(f);w.places.push([f.title,...f.at(0,1.104),'cvdoor']);
  // Batch the two levels together by mesh and distance band.
  for(const [key,g] of T.groups){
    const previous=K.groups.get(key);
    if(previous)previous.rows.push(...g.rows);
    else K.groups.set(key,g);
  }
  for(const {mesh,near,rows} of K.groups.values()){
    w.draws.push({mesh,near,first:first/12,count:rows.length/12,x:cx,y:f.y+3,z:cz,r:11.34,tenant:true});
    batches.push(rows);first+=rows.length;
  }
  // The two habitable wings have uninterrupted floors. Test projected
  // batch bounds at every opening in the enclosing walls. Treat the wet
  // room and studio as one space and leave the stair hall unrestricted.
  const R=L/2-.20,back=.20-D;
  const left=[[-1,-D*.189-.78,-D*.189+.78],[-1,-D*.637-.78,-D*.637+.78],
    [-2,-L*.302-1.05,-L*.302+1.05],[1,-3.66,-1.061]];
  const right=[[1,-D*.205-.78,-D*.205+.78],[1,-D*.524-.58,-D*.524+.58],
    [1,-D*.783-.67,-D*.783+.67],[-2,L*.302-1.05,L*.302+1.05],[-1,-3.66,-1.061]];
  levelVisibility(w,f,[0,U].map(base=>{
    const x=L*(base?.253:.284),half=base?.928:1.216,H=base?2.88:2.97;
    return {base,rooms:[[-R,-1.54,back,-.2,[...left,[2,-x-half,-x+half]],H],
      [1.54,R,back,-.2,[...right,[2,x-half,x+half]],H]]};
  }));
  return first;
}
