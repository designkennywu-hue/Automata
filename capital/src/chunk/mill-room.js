// Ferragens do Moinho. Historic shell and walk gate belong to the Mill Road
// generator. The local origin is the centre of the street door, not the lot.
import {frame} from './room-sites.js';
import {kit,wood,stone,metal,brass,plaster,tile,china,steel,honey,walnut,ink,shade,bronze,paper,porcelain} from './room-kit.js';
import {register} from './property.js';
import {roomEnvelope} from '../room-camera.js';
import {LEVEL} from './flat.js';
import {millBench} from './mill-bench.js';
import {millSign} from './mill-sign.js';
import {millCounter} from './mill-counter.js';
import {millCollection} from './mill-collection.js';
import {millService} from './mill-service.js';

const {PI,min,max}=Math;
const ivory=[.733,.665,.505],smoke=[.254,.263,.219],pine=[.026,.132,.114],terracotta=[.476,.166,.067];
const H=3.397;
function shell(K,L,D){
  const {b,lit}=K,R=L*.5;
  const floor=(x,X,z,Z,y,d,c,m)=>b((X+x)/2,y-d,(Z+z)/2,X-x,d,Z-z,c,m);
  // Shallow rebate at the sill. The original garden walk and door stone
  // stay outside the new surface. Two finishes share a flush brass joint.
  floor(-R,R,-D,-.109,-.021,.198,smoke,stone);
  floor(-R,R,-4.592,-.109,0,.021,[.646,.506,.342],tile);
  floor(-R,R,-4.63,-4.592,0,.021,bronze,brass);
  floor(-R,R,-D,-4.63,0,.021,[.306,.335,.31],stone);
  // Pocket the ceiling into the 194 mm wall. A full-width slab left
  // duplicate outer faces visible from Casa das Varandas. Keep the same
  // soffit height and bury the top edge under the next course.
  floor(-R+.084,R-.084,-D+.084,-.084,H-.009,.180,[.821,.773,.666],plaster);
  for(const x of [-R+.314,R-.314])floor(x-.058,x+.058,-4.59,-.255,.004,.003,pine,tile);
  for(const v of [-.48,-4.29])floor(-R+.372,R-.372,v-.048,v+.048,.004,.003,pine,tile);
  // Front, side and rear walls are pierced completely. The pre-existing
  // street face retains its timber surrounds, transom and tool displays.
  function wall(x,z,a,l,c,openings,front=false){
    const C=Math.cos(a),S=Math.sin(a);
    const piece=(u,y,v,w,h,d,col=c,m=plaster)=>{
      if(w>.0001&&h>.0001)b(x+u*C+v*S,y,z+v*C-u*S,w,h,d,col,m,a,.537,640);
    };
    const strip=(u,U,y,Y)=>piece((u+U)*.5,y,0,U-u,Y-y,.194);
    const panel=(l,r)=>{
      strip(l,r,0,H);
      piece((l+r)*.5,.003,-.108,r-l,.142,.031,smoke,stone);
      piece((l+r)*.5,H-.335,-.112,r-l,.119,.048,ivory,wood);
    };
    let end=-l*.5;
    for(const [u,w,y,Y] of openings){
      const left=u-w*.5,right=u+w*.5;
      panel(end,left);strip(left,right,0,y);strip(left,right,Y,H);end=right;
      if(front&&y>0){
        piece(u,y-.071,-.286,w+.063,.07,.395,walnut,wood);
        for(const k of [-1,1])piece(u+k*(w*.5-.062),y+.025,-.188,.041,.706,.046,pine,metal);
        continue;
      }
      for(const k of [-1,1]){
        piece(u+k*(w*.5-.032),y,.001,.064,Y-y,.235,pine,wood);
        piece(u+k*(w*.5+.029),y,-.119,.089,Y-y+.067,.05,walnut,wood);
      }
      piece(u,Y-.067,.001,w-.129,.067,.235,pine,wood);
      if(!y)continue;
      piece(u,y-.098,-.016,w+.126,.096,.373,ivory,stone);
      piece(u,y,0,w-.13,.062,.203,pine,wood);
      piece(u,y+.063,.002,.042,Y-y-.132,.111,walnut,wood);
      piece(u,Y-.388,-.008,w-.13,.052,.131,pine,wood);
    }
    panel(end,l*.5);
  }
  const wx=.284*L,ww=min(L*.302,3.172);
  wall(0,-.104,0,L,ivory,[[-wx,ww,.557,2.442],[0,1.326,0,2.429],[wx,ww,.557,2.442]],true);
  // The cutter station fits against a thick rear service partition on
  // the shallow plots. On deeper plots the same wall backs onto stores.
  wall(0,-D+.097,PI,L,ivory,[[-2.87,1.886,1.58,2.884]]);
  wall(-R+.097,-D/2,-PI/2,D-.411,[.709,.562,.375],[[D/2-2.32,1.616,1.254,2.662]]);
  wall(R-.097,-D/2,PI/2,D-.411,[.761,.689,.561],
    [[1.341-D/2,1.293,1.049,2.534],[3.328-D/2,1.908,0,2.615],[6.755-D/2,1.843,1.638,2.752]]);
  // Corner stops close the narrow returns between intersecting leaves.
  for(const s of [-1,1])for(const v of [-.204,-D+.197])
    b(s*(R-.096),0,v,.19,H,.045,ivory,plaster);
  b(-2.429,0,-7.958,3.654,3.19,.136,[.614,.578,.461],plaster);
  b((-R-4.256)/2,0,-7.958,R-4.256,3.19,.136,ivory,plaster);
  for(const s of [-1,1])b(-2.429+1.84*s,0,-7.852,.104,3.19,.081,walnut,wood);
  // Large section timbers follow the original span. The rear light is
  // cooler than the milk-glass tubes over the public counter.
  for(const z of [-.963,-3.814,-6.671,-D+.674])
    b(0,3.02,z,L-.387,.185,.163,walnut,wood);
  for(const x of [-2.412,2.176])for(const v of [-2.235,-5.918]){
    for(const q of [-.545,.545])K.cyl(x+q,2.779,v,.018,.441,steel);
    b(x,2.739,v,1.55,.092,.304,pine,metal);
    for(const q of [-1,1])lit(x,2.683,v+q*.065,1.428,.054,.063,v<-4?[1,.888,.691]:[1,.684,.373],2.779);
  }
}
function landing(K,h){
  const {b}=K,R=h.width*.5,m=h.setback,d=h.gate;
  // Deliveries no longer have to pass the public steps. The granite
  // deck follows the uphill edge and turns into the right return.
  function slab(l,r,z,Z,top,col,thick=.61){
    b((l+r)*.5,top-thick,(z+Z)*.5,r-l,thick,Z-z,col,stone);
  }
  const L=d+.32,U=R+1.75;
  slab(L,U,.563,m-1.94,.069,[.41,.405,.334]);
  slab(R+.007,U,-4.625,.58,.071,[.415,.443,.393]);
  slab(R-.198,R+.006,-4.249,-2.413,.025,[.693,.622,.505]);
  // A ramp of long treads spans the dropped verge. Only the loading
  // gate width projects forward to avoid the original fence on the right.
  const stop=d+2.398;
  for(let j=0;j<4;j++){
    const a=m+.536-j*.624;
    slab(L,stop,a-.641,a,-.126+j*.051,smoke);
  }
  for(const v of [-4.425,-2.132,.322,2.764]){
    K.cyl(U-.112,.07,v,.112,.708,pine);
    K.cyl(U-.112,.756,v,.114,.058,paper);
  }
  for(const z of [-4.35,-2.351]){
    b(R+.128,.084,z,.201,.935,.205,pine,metal);
    b(R+.128,.838,z,.208,.173,.209,[.883,.487,.051],metal);
  }
  for(const u of [L+.1,stop-.124])b(u,.072,(m-1.97+.623)/2,.057,.006,m-1.97-.623,ivory,tile);
}

export function millRoom(w,batches,first){
  const h=w.mill?.find(h=>h.kind==='store');
  if(!h)return first;
  const {width:L,depth:D,t,n,at:F,setback:m}=h;
  const f=frame(F[0]+m*n[0],LEVEL+h.base+.043,F[1]+m*n[1],Math.atan2(-t[1],t[0]));
  const S={type:'ferragens',H,offset:0,frontEdge:-.03,biome:'oldtown',variant:0,flip:1,accent:pine,wall:ivory};
  Object.assign(f,{type:S.type,title:'Ferragens do Moinho · Tool repair',layout:'Hardware counter, scoring bench and side intake',
    volume:{w:L,d:D,H,center:-D/2,back:-D},keys:['moinho','moinhofloor','millrepair'],looks:[]});
  const [cx,cz]=f.at(.836,-D*.5+1.726);
  const eye=roomEnvelope(frame(cx,f.y,cz,f.a),L+1.672,D+3.452,H),before=w.cameraRadius;
  w.cameraRadius=p=>Math.min(eye(p),before?.(p)??.72);
  register(f,S.biome,f.title,S);
  f.property.note='Tile cutters and hand tools · customers use the garden steps, deliveries use the uphill bay';
  [f.property.x,f.property.z]=f.at(0,.4);
  Object.assign(f.property.fixtures[0],{x:f.x,z:f.z});
  f.mark('parts counter',-2.422,-2.86,.97);
  f.mark('service opening',L/2,-3.328);
  const K=kit(f,107,S);
  shell(K,L,D);landing(K,h);millCounter(K,f);millBench(K,f);millService(K,f,L,D);millCollection(K,f,L);millSign(K,L);
  const d=h.gate+1.454,R=L/2,x=R+.888;
  f.route=[[0,1.104],[0,-1.59],[0,-3.88],[0,-6.074],[-2.41,-6.074]];
  f.alternate=[[0,1.104],[0,-1.729],[-2.272,-1.729],[-.078,-1.729],[0,-3.36],[1.914,-3.36],[1.914,-5.745]];
  f.freightEntry='moinhoload';
  f.freightRoute=[[d,2.297],[x,2.297],[x,-3.328],[R-.915,-3.328],[1.914,-3.328],[1.914,-5.745]];
  const views={
    moinho:[0,1.104,1.65,0,3,79],
    moinhofloor:[.14,-1.142,1.626,20,6,82],
    millrepair:[-2.41,-5.784,1.49,0,4,65],
    millscore:[-2.056,-6.441,1.424,21,24,40,'Ceramic sample'],
    millvise:[-3.113,-6.493,1.412,31,29,42,'Bench vice'],
    millkeys:[-3.66,-2.16,1.34,-19,16,50,'Cutting keys'],
    millparts:[-1.58,-4.01,1.442,47,18,70,'Parts drawers'],
    millbill:[-1.32,-2.14,1.362,22,17,53,'Claim check'],
    millgoods:[-2.228,-.832,1.533,6,14,71,'Service counter'],
    moinhoload:[d,2.297,1.65,-60,9,83,'Loading bay'],
    moinhopath:[x,1.15,1.693,5,6,71,'Side approach'],
    moinhoreceive:[x+.062,-3.328,1.653,90,5,83,'Service door'],
    moinhoout:[1.808,-3.342,1.58,-89,4,75,'Freight exit'],
    moinhoaisle:[-.184,-3.739,1.52,-12,10,88,'Workshop aisle'],
    moinhowet:[1.771,-5.569,1.629,-57,10,72,'Wet bench'],
    moinhoorder:[2.17,-3.18,1.47,-150,16,65,'Order collection'],
    moinholedger:[2.596,-2.72,1.385,154,25,52,'Order book'],
    moinhowrap:[3.277,-2.809,1.359,154,10,49,'Returned tools'],
    moinhowheel:[R-1.37,-6.722,1.32,-69,21,45,'Water wheel'],
    moinhojar:[R-1.542,-5.877,1.449,-118,26,51,'Wash bowl'],
    moinhoret:[1.41,-D+2.41,1.538,18,8,63,'Tile returns'],
    moinhoturn:[-.16,-6.077,1.516,58,14,68,'Repair room'],
    moinhostreet:[0,-2.031,1.432,180,4,75,'Street sightline'],
    millfront:[-.28,3.18,1.763,7,-12,61,'Sharpening sign'],
    milldisplay:[-L*.284+.215,.687,1.316,12,16,47,'Window vice'],
    millcross:[...f.local(-101.831,6658.08),11.73-f.y,-89.5-f.a*180/PI,8,69,'Studio crossing'],
    moinhogate:[d,m+1.324,1.37,-8,-5,78,'Goods entrance']
  };
  for(const [key,[u,v,y,yaw,pitch,fov,label]] of Object.entries(views)){
    const [x,z]=f.at(u,v);
    const view=w.shotsExtra[key]={x,y:f.y+y,z,dist:0,yaw:f.a*180/PI+yaw,pitch,fov,mood:'day',indoor:v<-.07&&u<R};
    w.walkSpots.push(view);
    if(!f.keys.includes(key))f.looks.push({id:key==='moinhoreceive'?'receiving':key,key,label});
  }
  for(const u of [-2.41,2.17])for(const v of [-2.24,-5.92])K.point(u,2.574,v,5.008,v<-4?[1,.879,.691]:[1,.725,.433],3.153);
  f.lights=new Float32Array(K.lamps);delete f.mark;
  w.places.push([f.title,...f.at(0,1.104),'moinho']);
  w.interiors.push(f);
  for(const {mesh,near,rows} of K.groups.values()){
    w.draws.push({mesh,near,first:first/12,count:rows.length/12,x:f.x,y:f.y+1.3,z:f.z,r:14.5,tenant:true});
    batches.push(rows);first+=rows.length;
  }
  return first;
}
