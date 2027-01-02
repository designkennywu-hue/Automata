import {flightServices} from './flight-services.js';
import {flightOffice} from './flight-office.js';
// Collection store off the museum passage. The workshop roofline and
// loading lane retain the older industrial scale under the imperial wall.
import {frame} from './room-sites.js';
import {kit,stone,metal,brass,bronze,steel,ink,wood,walnut} from './room-kit.js';
import {roomEnvelope} from '../room-camera.js';
import {register} from './property.js';
import {flightHall} from './flight-hall.js';
import {sailDisplay} from './flight-sail.js';
import {mountBench} from './mount-bench.js';
import {mountCrate} from './mount-crate.js';

const views={
  door:[0,10.134,1.65,0,-3,73],
  room:[.12,5.733,1.625,-27,-6,82],
  kit:[.384,-2.235,1.65,11,14,59],
  walk:[20.329,17.256,1.61,48,-6,61,'Museum passage'],
  avenue:[-3.011,36.566,1.91,-6,-4,46,'Three gables'],
  roof:[-19.842,26.15,14.56,-37,20,61,'Roof seams'],
  hall:[1.612,19.416,1.65,6,-10,63,'Entrance canopy'],
  window:[10.253,13.11,1.65,13,-13,57,'Glider window'],
  truss:[-2.682,6.043,1.65,-37,-31,77,'Roof frame'],
  glider:[6.56,6.1,2.0,-22,-13,66,'Timber glider'],
  seat:[6.39,2.97,2.64,-28,-9,57,'Pilot seat'],
  cable:[10.783,4.686,3.378,35,-5,71,'Wing rigging'],
  blade:[9.24,-.764,1.53,-1,3,59,'Propeller stand'],
  study:[1.635,5.08,1.57,-90,12,55,'Drafting table'],
  plan:[2.952,5.105,1.927,-90,32,48,'Wing drawing'],
  desk:[1.3,2.47,1.52,-90,17,61,'Plan desk'],
  bench:[1.97,-2.314,2.13,47,17,45,'Racer cradle'],
  jig:[1.05,-2.7,1.53,34,10,41,'Exposed ribs'],
  tools:[-1.085,-5.167,1.614,-18,1,67,'Bench tools'],
  drill:[4.85,-5.79,1.6,102,4,60,'Fitting aisle'],
  goods:[-8.6,12.56,1.65,0,-2,67,'Crating door'],
  freight:[-8.623,5.73,1.689,3,5,63,'Loading rails'],
  trolley:[-8.45,-.88,1.56,23,13,51,'Transfer trolley'],
  receive:[-8.56,-5.46,1.65,17,19,56,'Engine cowl'],
  padding:[-9.276,-5.6,1.23,0,11,47,'Fitted padding'],
  post:[.365,6.176,1.628,179,-4,59,'View toward the post'],
  lane:[15.521,-6.022,1.681,183,-8,62,'Museum side lane'],
  gate:[-17.001,14.933,2.19,-46,-5,66,'Delivery apron']
};

function grounds(A,R){
  // Continue the museum apron across the side passage. It lies 20 mm
  // below the workshop slab and 69 mm below the old ministry kerb.
  const {b}=A;
  b(1.003,-.158,2.75,33.986,.138,31.95,[.259,.25,.224],stone);
  A.emit('inRamp',1.003,-.026,19.086,33.986,.075,.722,[.35,.333,.286],stone,Math.PI);
  for(let i=0;i<=11;i++){
    const x=-14.886+i*2.89;
    b(x,-.019,14.085,.019,.003,8.726,ink,stone);
    for(const v of [12.449,15.847,18.156])b(x+1.403,-.019,v,2.755,.003,.017,ink,stone);
  }
  for(const s of [-1,1]){
    b(1.001,-.019,17.554+s*.059,33.689,.007,.034,bronze,metal);
    b(-8.6+s*1.512,-.019,12.729,.081,.007,7.497,steel,metal);
    b(-8.6+s*2.334,-.019,12.741,.102,.006,7.467,[.784,.44,.061],metal);
    for(let j=0;j<5;j++)b(-8.6+s*2.666,-.019,9.721+j*1.253,.501,.006,.155,[.773,.436,.061],metal,.315*s);
  }
  for(const x of [-12.994,-4.316,4.314,12.94]){
    A.cyl(x,-.02,12.013,.279,.134,ink,metal);
    A.cyl(x,.114,12.013,.189,.799,[.044,.072,.064],metal);
    A.cyl(x,.752,12.013,.198,.082,bronze,brass);
    A.cyl(x,.917,12.013,.222,.054,steel,metal);
  }
  // Existing colonnade back at world X=398. Its service grilles belong
  // to the wall, leaving the museum lane and the old structure untouched.
  for(let j=0;j<5;j++){
    const u=16.25-j*8.45;
    R.b(u,0,-30.773,.682,35.516,.967,[.212,.183,.165],stone);
    R.b(u,1.116,-30.247,.371,32.65,.143,[.215,.132,.066],metal);
    if(j===4)continue;
    const x=u-4.225;
    for(const y of [10.214,25.873]){
      R.b(x,y,-31.01,6.734,4.198,.521,ink,metal);
      for(let i=0;i<12;i++)R.b(x,y+.174+i*.337,-30.617,6.604,.187,.353,[.121,.158,.147],metal);
      for(const k of [-1,0,1])R.b(x+k*3.269,y,-30.411,.131,4.239,.105,steel,metal);
      R.b(x,y-.305,-30.739,6.971,.314,1.259,[.341,.341,.308],stone);
    }
  }
  for(const y of [18.55,35.43])R.b(-.61,y,-30.457,34.628,.584,1.632,[.241,.23,.217],stone);
}

export function flightWorkshop(w,batches,start){
  const f=frame(429.25,.071,252,Math.PI/2);
  const S={type:'mount',variant:0,offset:0,frontEdge:8.691,H:5.563,
    accent:[.047,.126,.098],wall:[.479,.327,.225]};
  const route=[[0,10.134],[0,8.5],[0,5.733],[0,1.056],[.384,-2.235]];
  const freightRoute=[[-8.6,12.56],[-8.6,7.911],[-8.6,1.125],[-8.56,-5.46]];
  Object.assign(f,{type:'mount',title:'Flight Workshop',layout:'Exhibit mounts, public study and crating',
    volume:{w:25.47,d:17.2,center:0,back:-8.6,H:5.563},entryPlane:8.736,route,freightRoute,
    keys:['fwdoor','fwroom','fwkit'],looks:[],freightEntry:'fwgoods',
    alternate:[...route.slice(0,4),[0,.49],[5.251,.49],[5.251,-5.615],[0,-5.615]]});
  register(f,'square',f.title,S);f.property.fixtures.length=0;
  const [x,z]=f.at(0,8.771);
  Object.assign(f.property,{x,z,id:'square-workshop-flight',district:'Museum Passage',
    footprint:{width:25.47,depth:17.2,storeys:1},goodsAccess:f.at(-8.6,8.744),
    note:'Keep exhibition work clear of the roller door. Padded crates travel in the left-hand aisle.'});
  f.mark('threshold',0,8.764);f.mark('freight door',-8.6,8.764);
  const prior=w.cameraRadius,clip=roomEnvelope(f,25.81,17.56,7.64);
  w.cameraRadius=p=>Math.min(clip(p),prior?.(p)??.72);
  const [K,E,A,R]=[662,663,664,665].map((id,i)=>kit(f,id,i?{...S,frontEdge:-Infinity}:S));
  flightHall(w,K,E,f);flightServices(E);grounds(A,R);sailDisplay(K,f);mountBench(K,f);mountCrate(K,f);flightOffice(K,f);
  delete f.mark;
  for(const [u,v,h,r,c,p] of [
    [0,-3.883,3.332,9.152,[1,.872,.718],22.4],[8.422,.275,4.493,10.462,[1,.887,.758],26.63],
    [-9.541,-4.844,4.358,10.885,[.856,.903,1],29.32],[.015,4.926,4.327,11.204,[1,.898,.749],29.513]
  ])K.point(u,h,v,r,c,p);
  f.lights=new Float32Array(K.lamps);
  for(const [id,[u,v,h,a,pitch,fov,label]] of Object.entries(views)){
    const key='fw'+id,[x,z]=f.at(u,v);
    const pose=w.shotsExtra[key]={x,y:f.y+h,z,dist:0,yaw:a+90,pitch,fov,mood:'day',
      indoor:Math.abs(v)<8.701&&Math.abs(u)<12.808&&h<7.37};
    w.walkSpots.push(pose);
    if(label)f.looks.push({key,id:id==='receive'?'receiving':key,label});
  }
  const path=q=>q.map(([x,z])=>[...f.at(x,z),f.y]);
  const museum=[[433.02,201.767,.077],[442.334,202,.051],[443.37,202.542,.051],[443.37,236.328,.051]];
  const post=w.highStreet.find(l=>l[2]==='pstroom')[3];
  const crossing=post.slice(1).reverse();
  w.highStreet.push(['Museum to Flight Workshop','exhibition','fwroom',
    [...museum,[443.37,252,.051],...path(route.slice(0,3)),[429.25+5.733,251.88,.071]]]);
  w.highStreet.push(['Central Post to crating','pstroom','fwreceive',
    [...crossing,[443.37,205,.051],[443.37,260.6,.051],...path(freightRoute)]]);
  for(const [part,u,v,r] of [[K,0,0,16.99],[E,0,1,17.98],[A,0,3,25.665],[R,-.613,-30.657,26.4]]){
    const [x,z]=f.at(u,v);
    for(const {mesh,near,rows} of part.groups.values()){
      const range=near===62?36:near===148?89:near;
      w.draws.push({mesh,near:range,first:start/12,count:rows.length/12,x,y:f.y+(part===R?17.89:2.826),z,r,tenant:true});
      batches.push(rows);start+=rows.length;
    }
  }
  w.interiors.push(f);w.flightWorkshop=f;w.places.push([f.title,x,z,'fwdoor']);
  return start;
}
