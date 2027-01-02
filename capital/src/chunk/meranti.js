// A clinic beside the residential pickup point, White Gardens. A covered
// public path follows the old paving. Deliveries turn around the east wall.
// Dimensions are local design decisions, not surveyed specifications.
import {roomEnvelope} from '../room-camera.js';
import {frame} from './room-sites.js';
import {register} from './property.js';
import {kit,metal,stone,parquet,wood,bronze,brass,tile,steel,paper,china,ink} from './room-kit.js';
import {glazing} from './vale-glass.js';
import {kopiSite,kopi} from './kopi.js';
import {opposite} from './meranti-lane.js';
import {envelope} from './meranti-court.js';
import {supplies} from './meranti-stores.js';
import {consultation} from './meranti-consult.js';
import {reception} from './meranti-desk.js';
import {ivory,jade,bottle,celadon,slate} from './fern-materials.js';

const {abs,PI}=Math;
const lime=[.76,.769,.672],sea=[.055,.245,.237],oak=[.431,.233,.108],
  clay=[.678,.26,.106],light=[.971,1,.923];

// Floor is continuous at the partitions. Inlay lines along the central
// route stop at the waiting area instead of crossing furniture plinths.
function interior(K,G){
  const {b,lit}=K;
  b(0,-.228,-1.4,12,.194,10,slate,stone);
  b(0,-.034,-1.40,2.444,.034,9.998,[.594,.627,.512],tile|128);
  for(const s of [-1,1]){
    b(1.248*s,-.034,-1.4,.049,.034,9.998,bronze,brass);
    b(3.635*s,-.034,-3.82,4.722,.034,5.155,[.382,.484,.442],tile|128);
    b(3.635*s,-.034,1.184,4.722,.034,4.85,[.573,.387,.19],parquet|128);
    // Staff and consultation rooms get their own closed return walls.
    b(s*1.71,0,-3.774,.166,3.301,4.86,lime,metal|192);
    b(s*1.605,0,-3.775,.049,.134,4.855,jade,metal);
    b(s*1.614,1.045,-3.775,.039,.096,4.82,oak,wood);
    // Deep ceiling wells either side of the planted ridge.
    b(s*3.767,3.291,-1.4,4.492,.254,10.014,ivory,metal|192);
    b(s*1.508,3.216,-1.4,.094,.466,10.016,oak,wood);
    b(s*1.46,3.217,-1.4,.022,.031,9.971,bronze,brass);
    for(const v of [1.144,-3.689]){
      b(3.72*s,3.218,v,2.895,.08,.161,steel,metal);
      lit(3.72*s,3.202,v,2.781,.023,.123,light,2.14);
      for(let j=0;j<3;j++)b(3.71*s,3.27,v+.824+j*.045,2.384,.027,.022,ink,metal);
      for(let j=0;j<5;j++)b((1.733+j*.185)*s,3.233,v,.048,.071,4.671,oak,wood);
    }
  }
  for(const [left,right] of [[-5.806,-3.922],[-2.362,-1.627],[1.627,3.205],[4.715,5.806]]){
    const x=(left+right)/2,w=right-left;
    b(x,0,-1.25,w,3.307,.18,ivory,metal|192);
    b(x,.017,-1.152,w-.016,.124,.033,sea,metal);
  }
  for(const [x,w,accent,n] of [[-3.142,1.56,clay,1],[3.96,1.51,jade,2]]){
    b(x,2.39,-1.25,w,.916,.18,ivory,metal|192);
    for(const s of [-1,1]){
      b(x+s*(w*.5-.025),.002,-1.25,.074,2.39,.217,oak,wood);
      b(x+s*(w*.5-.061),.018,-1.251,.023,2.34,.171,bottle,metal);
    }
    b(x,2.334,-1.25,w+.059,.081,.226,oak,wood);
    b(x,2.525,-1.116,.463,.416,.111,accent,metal);
    for(let j=0;j<n;j++)b(x+(j-(n-1)*.5)*.081,2.636,-1.053,.044,.183,.021,paper,china);
    // Slotted grille above each door, with trim to conceal fixings.
    for(let j=0;j<5;j++)b(x,3.009+j*.035,-1.148,w-.082,.017,.032,slate,metal);
  }
  // Pocketed privacy leaf, shown slid to one side of the open doorway.
  b(-4.055,2.347,-1.082,3.513,.107,.157,bottle,metal);
  b(-4.055,2.362,-.998,3.451,.03,.026,bronze,brass);
  b(-4.809,.021,-1.065,1.631,2.329,.078,jade,metal);
  b(-4.824,.238,-1.018,1.413,1.989,.03,celadon,metal);
  for(let j=0;j<6;j++)b(-4.856,1.403+j*.126,-.994,1.188,.015,.02,ivory,china);
  for(const y of [.847,1.345])b(-4.126,y,-.961,.045,.052,.139,steel,metal);
  b(-4.126,.838,-.886,.049,.573,.048,bronze,brass);
  b(0,0,-6.301,11.606,3.3,.198,lime,metal|192);
  // Initial consultation at the end of the glazed axis. A scale, upright
  // height gauge, wipes and handwash counter are visible from the lobby.
  b(-.879,.023,-5.818,1.406,.849,.703,celadon,metal);
  b(-.879,.865,-5.812,1.453,.064,.738,ivory,stone);
  b(-.88,.923,-6.161,1.438,.401,.073,ivory,tile);
  for(const x of [-1.199,-.556]){
    b(x,.117,-5.449,.63,.718,.048,oak,wood);
    b(x,.747,-5.411,.201,.023,.043,bronze,metal);
  }
  b(-.88,.926,-5.829,.567,.025,.39,steel,metal);
  for(const s of [-1,1]){
    b(-.88+s*.293,.927,-5.829,.046,.108,.465,ivory,china);
    b(-.88,.927,-5.829+s*.213,.541,.106,.042,ivory,china);
  }
  K.cyl(-.873,.948,-5.829,.063,.011,ink);
  K.cyl(-.873,.957,-5.829,.038,.005,steel);
  b(-1.264,1.388,-6.119,.397,.392,.171,ivory,metal);
  b(-1.264,1.399,-6.026,.316,.036,.035,bottle,metal);
  b(-1.264,1.333,-6.023,.196,.079,.016,paper,china);
  b(-.88,.926,-6.068,.052,.254,.056,steel,metal);
  b(-.88,1.159,-5.985,.052,.044,.212,steel,metal);
  b(-.88,1.12,-5.899,.049,.061,.043,steel,metal);
  b(-.196,1.395,-6.139,.198,.319,.119,ivory,china);
  b(-.196,1.427,-6.075,.164,.053,.021,jade,metal);
  b(.794,.002,-5.573,.677,.074,.783,steel,metal);
  b(.794,.073,-5.54,.622,.018,.674,slate,metal);
  for(let k=-3;k<=3;k++)b(.794+k*.069,.088,-5.532,.011,.006,.581,ink,metal);
  b(.794,0,-5.993,.136,2.185,.114,ivory,metal);
  b(.794,1.772,-5.882,.311,.075,.356,jade,metal);
  b(.794,1.066,-5.925,.258,.167,.067,bottle,metal);
  lit(.794,1.092,-5.887,.189,.081,.012,[.181,.721,.643],1.33);
  for(let j=0;j<25;j++) b(.795,1.311+j*.033,-5.93,j%5?.042:.095,.006,.015,j%5?slate:clay,metal);
  // The cross passage stays clear for the turn into the exam room.
  for(const s of [-1,1]){
    b(s*1.584,1.495,-3.531,.08,.993,1.356,oak,wood);
    b(s*1.531,1.528,-3.531,.032,.92,1.283,ivory,china);
    for(let j=0;j<6;j++){
      const x=s*1.501,z=-3.958+j*.173;
      b(x,1.64,z,.021,.076+.044*(j%4),.109,j%3?jade:clay,metal);
      b(x,2.244,z,.028,.012,.121,slate,metal);
    }
  }
  // Real glazed high lights above the couch on the left, and clear
  // public windows along the waiting benches, facing the home.
  b(-5.903,0,-1.347,.194,3.32,.343,ivory,stone);
  for(const [a,c,y] of [[-6.392,-1.52,1.75],[-1.175,3.392,.647]]){
    const z=(a+c)/2,d=c-a;
    b(-5.903,0,z,.194,y,d,ivory,stone);
    b(-5.903,2.862,z,.194,.443,d,ivory,stone);
    G.side(-5.915,a,c,y,2.862,-1);
    for(let i=0;i<=5;i++)b(-5.921,y,a+d*i/5,.148,2.862-y,.063,bottle,metal);
    for(const h of [y,2.806])b(-5.917,h,z,.264,.063,d,jade,metal);
  }
  // Service entrance through the right wall with lintel and roll grille.
  for(const [a,c] of [[-6.392,-5.193],[-3.272,3.394]]){
    b(5.903,0,(a+c)/2,.194,3.3,c-a,ivory,metal|192);
    b(5.999,0,(a+c)/2,.056,.464,c-a-.012,sea,tile);
  }
  b(5.902,2.44,-4.233,.194,.861,1.921,ivory,stone);
  for(const z of [-5.163,-3.303])b(5.902,0,z,.26,2.452,.077,bottle,metal);
  b(5.90,2.391,-4.232,.27,.086,1.977,sea,metal);
  for(let j=0;j<4;j++)b(5.912,2.208+j*.047,-4.236,.058,.043,1.764,steel,metal);
}

const views={
  gate:[0,7.82,1.65,0,-5,84,'Public entrance'],
  hall:[.04,2.904,1.641,-11,5,93,'Reception lobby'],
  exam:[-3.14,-1.896,1.51,24,11,67,'Consultation'],
  arrival:[-6.916,8.333,1.55,-38,-5,79,'Arrival under cover'],
  front:[1.2,12.44,2.1,5,-7,82,'Garden frontage'],
  sign:[-3.421,9.01,2.491,-28,-8,63,'Clinic sign'],
  wing:[8.785,8.181,1.688,39,1,88,'Corner garden'],
  home:[-15.332,8.529,1.616,-81,-3,69,'The residential path'],
  path:[-7.809,5.86,1.477,148,2,73,'The way home'],
  west:[-8.018,-4.851,1.716,-159,-4,85,'Privacy screen'],
  gardens:[-7.59,8.22,5.891,-41,18,70,'Planted eaves'],
  roof:[5.133,1.86,8.928,32,47,78,'Roof monitor'],
  sky:[6.884,11.794,21.86,12,56,73,'The street block'],
  desk:[1.36,2.425,1.55,-47,6,66,'Registration'],
  counter:[3.62,2.87,1.52,0,3,72,'Collection desk'],
  bench:[-2.24,.035,1.26,143,12,63,'Waiting room'],
  kiosk:[-.556,2.637,1.32,39,4,55,'Check in'],
  art:[2.03,2.847,1.408,-67,-7,64,'Botanical print'],
  puzzle:[-3.008,.883,.962,138,23,58,'Waiting game'],
  wash:[-3.05,-4.364,1.457,13,8,57,'Consultation basin'],
  arbor:[7.4,2.517,1.37,15,1.2,87,'Side garden'],
  bay:[7.514,-1.494,1.465,91,6,68,'Supplies locker'],
  ridge:[.13,-3.263,1.633,182,-24,81,'Light well'],
  walk:[-.14,-4.764,1.694,179,2,76,'Public corridor'],
  gauge:[.12,-3.663,1.42,9,16,78,'Height and weight'],
  light:[-2.629,-3.724,1.514,57,11,63,'Consultation light'],
  work:[-3.14,-4.73,1.44,125,14,67,'Consultation desk'],
  supply:[8.893,3.988,1.65,17,5,71,'Delivery lane'],
  side:[10.998,-2.601,1.686,69,0,77,'Supply entrance'],
  dock:[7.531,-4.219,1.552,83,5,73,'Goods threshold'],
  stores:[5.531,-4.232,1.524,81,12,74,'Stockroom'],
  receive:[3.96,-2.688,1.543,69,13,79,'Receiving bench'],
  rack:[3.916,-3.473,1.553,6,11,79,'Supply racks'],
  label:[3.167,-3.794,1.449,115,21,61,'Parcel scale'],
  cart:[4.174,-3.318,1.374,-125,17,57,'Return trolley'],
  kopitiam:[7.571,6.51,1.638,-81,-4,67,'Coffee house'],
  plant:[8.349,-2.006,1.483,-59,-1,74,'Fan room'],
  lane:[11.063,11.43,1.973,6,4,77,'Clinic lane']
};

export function meranti(w,batches,start){
  const home=w.interiors.find(f=>f.seedlingRoute);
  if(!home||w.meranti||abs(home.x+427.411)>.012||abs(home.z-6374.48)>.012||abs(home.a-4.503893)>.001)return start;
  // The paved promenade is 25 m across. Leave a walking aisle on the
  // viaduct side and an uninterrupted seven-metre lane to the east.
  const [X,Z]=home.at(16.75,0),f=frame(X,home.y-.012,Z,home.a);
  Object.assign(f,{type:'clinic',title:'Meranti Clinic',layout:'Family clinic, screening hall and supply entrance',
    volume:{w:12,d:10,center:-1.4,back:-6.4,H:4.77},keys:['merantigate','merantihall','merantiexam'],looks:[],
    route:[[0,7.82],[0,3.5],[0,-.177],[-3.14,-.177],[-3.14,-2.47],[-3.14,-4.52]],
    alternate:[[0,7.82],[0,3.5],[0,.46],[0,-2.98],[0,-4.626]],
    freightEntry:'merantisupply',freightRoute:[[8.893,3.988],[7.89,-4.233],[5.92,-4.233],[3.96,-4.233],[3.96,-2.688]]});
  const S={H:3.297,offset:0,frontEdge:3.57,wall:ivory,accent:jade,biome:'future',type:'clinic'};
  const K=kit(f,493,S),E=kit(f,494,{...S,frontEdge:-Infinity}),G=glazing(w,f);
  const [cx,cz]=f.at(0,-1.4),prior=w.cameraRadius;
  const clip=roomEnvelope(frame(cx,f.y,cz,f.a),12,10,4.77);
  w.cameraRadius=p=>Math.min(clip(p),prior?.(p)??.72);
  register(f,'future',f.title,S);
  Object.assign(f.property,{note:'Waiting room on the garden walk · stock deliveries on the east lane',
    footprint:{width:12,depth:10,storeys:1},rearAccess:f.at(5.91,-4.233)});
  interior(K,G);envelope(E,K,G);G.finish(-1.4);
  consultation(K,f);reception(K,f);supplies(K,f);
  f.mark('height gauge',.794,-5.887,1.15);f.mark('delivery threshold',5.91,-4.233);
  delete f.mark;
  for(const [x,z,r] of [[-2.47,1.38,4.86],[3.2,1.532,4.834],[-3.68,-3.601,4.67],[3.891,-3.714,4.391]])
    K.point(x,2.931,z,r,z>0?[1,.901,.715]:[.91,.971,1],3.214);
  f.lights=new Float32Array(K.lamps);
  for(const [suffix,[u,v,y,yaw,pitch,fov,label]] of Object.entries(views)){
    const key='meranti'+suffix,[x,z]=f.at(u,v);
    const shot=w.shotsExtra[key]={x,y:f.y+y,z,dist:0,yaw:yaw+f.a*180/PI,pitch,fov,mood:'day',
      indoor:abs(u)<6&&v<3.6&&v>-6.4&&y<3.29};
    w.walkSpots.push(shot);
    if(!f.keys.includes(key))f.looks.push({key,id:suffix==='receive'?'receiving':key,label});
  }
  const cafe=kopiSite(w,f);
  for(const [part,u,v,y,r] of [[K,0,-1.4,1.86,8.96],[E,-2.15,.82,2.68,14.86],...opposite(w,f,!!cafe)]){
    const [x,z]=f.at(u,v);
    for(const {mesh,near,rows} of part.groups.values()){
      w.draws.push({mesh,near,first:start/12,count:rows.length/12,x,y:f.y+y,z,r,tenant:true});
      batches.push(rows);start+=rows.length;
    }
  }
  w.meranti=true;w.interiors.push(f);w.places.push([f.title,...f.at(0,3.65),f.keys[0]]);
  return kopi(w,cafe,batches,start);
}
