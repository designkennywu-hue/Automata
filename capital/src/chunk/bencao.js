// Bencao Hall, local frame faces the lane across from Camellia. Replace
// one confirmed, empty lot, keeping both the gable and its neighbours.
// This infill is specific to the surveyed Capital block on map 8.
import {frame} from './room-sites.js';
import {roomEnvelope} from '../room-camera.js';
import {register} from './property.js';
import {stairs} from './public-halls.js';
import {kit,wood,metal,brass,stone,tile,linen,parquet,plaster,walnut,honey,bronze,ink,paper,steel,mist,porcelain,shade} from './room-kit.js';
import {bencaoTrade} from './bencao-trade.js';
import {bencaoFlat} from './bencao-flat.js';
import {bencaoFront} from './bencao-front.js';
import {camelliaVerge} from './camellia-verge.js';
import {laneMopeds} from './bencao-lane.js';

const {PI,abs}=Math, red=[.442,.109,.056],pine=[.019,.091,.084],cream=[.748,.669,.54],brick=stone|64,
  floor=3.924,ceiling=3.704,crown=7.284,foot=-4.836,turn=-8.087,lo=-2.222,hi=-3.78;
function survey(w,lane){
  const D=w.data;
  let host,roof,sign;
  const bikes=[];
  for(const d of w.draws){
    if(d.tenant||d.mover||d.mesh!=='box'&&d.mesh!=='gable')continue;
    for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
      if(abs(D[i]-lane.x)>31||abs(D[i+2]-lane.z)>31)continue;
      const [u,v]=lane.local(D[i],D[i+2]),h=D[i+1]-lane.y,W=D[i+4],H=D[i+5],B=D[i+6];
      const near=(x,s,t,y,w,b)=>abs(u-x)<.019&&abs(v-s)<.019&&abs(h-t)<.006&&abs(H-y)<.01&&abs(W-w)<.025&&abs(B-b)<.01;
      if(d.mesh==='gable'&&near(-10.213,18.8,8.7,2.2,9.963,14.6))roof=i;
      if(d.mesh!=='box'||abs(Math.sin(D[i+3]-lane.a))>.001)continue;
      if(near(-10.213,18.8,0,8.7,9.463,14)&&D[i+7]===9)host=i;
      if(near(-10.213,11.1,2.9,.9,6.974,1))sign=i;
      if([-20.191,-18.491,1.959,4.509].some(x=>near(x,10.1,-.05,1.05,.50,1.70)))bikes.push({i,u,v});
    }
  }
  if(host==null||roof==null||sign==null||w.retail?.some(t=>{
    const [x,z]=lane.local(t.x,t.z);
    return abs(x+10.213)<4.74&&z>10.42&&z<25.84;
  }))return;
  const W=D[host+4],a=lane.a-PI,[x,z]=frame(D[host],0,D[host+2],a).at(0,7);
  const f=frame(x,lane.y,z,a);
  // Original wall becomes the foundation. Its colour flags must also
  // change or the automatic elevation pass would tile the footings.
  D[host+1]=f.y-.211;D[host+5]=.19;
  D.set([stone,.272,.251,.186,.45],host+7);
  const [X,Z]=f.at(0,-.108);
  D.set([X,f.y+3.494,Z,a,W,.202,.383,brick,...red,.371],sign);
  return {f,W,bikes};
}

function building(f,K,R){
  const {b,lit}=K;
  const span=(l,r,z,Z,y,h,c,m)=>b((l+r)/2,y,(z+Z)/2,r-l,h,Z-z,c,m);
  // Flush granite threshold to the arcade. The gallery stays open on
  // both ends and private residents enter without passing the till.
  span(-R,R,-14,-2.621,-.028,.028,[.474,.453,.377],tile);
  span(-R,R,-2.62,1.016,-.082,.082,[.512,.491,.411],stone|192);
  for(const x of [-R+.092,R-.092]){
    b(x,0,-8.219,.184,8.697,11.202,cream,plaster);
    b(x,floor,-1.305,.184,8.697-floor,2.61,red,brick);
    for(const y of [0,floor])b(x-Math.sign(x)*.102,y+.004,-8.261,.024,.118,10.985,pine,tile);
  }
  // Terrazzo panels follow the counter run. Brass dividers in the centre
  // pick up the arcade axis. Narrow bands continue to the packing desk.
  const warm=[.603,.489,.347],dark=[.071,.114,.098];
  for(let j=0;j<9;j++){
    const z=-3.256-j*1.231;
    for(const [x,w] of [[-.625,.364],[.1,1.064],[.825,.364]])
      b(x,.002,z,w,.01,1.22,shade(warm,.85+.065*((j+(x<0?2:0))%4)),stone|192);
    for(const s of [-1,1]){
      b(.1+.966*s,.002,z,.101,.013,1.22,dark,tile);
      b(.1+.54*s,.003,z,.012,.012,1.215,bronze,brass);
    }
  }
  b(0,.005,-13.792,2*R-.419,.21,.076,pine,tile);
  b(0,.215,-13.789,2*R-.416,.037,.081,walnut);
  // Shared back wall with high ground light and a pair of domestic windows.
  const rear=(x,w,y,h,c=cream)=>b(x,y,-13.909,w,h,.182,c,plaster);
  rear(0,2*R,0,1.768);rear(0,2*R,3.174,floor+1.083-3.174);
  rear(0,2*R,floor+2.853,8.697-floor-2.853);
  for(const [y,h] of [[1.768,1.406],[floor+1.083,1.77]]){
    rear(0,2.21,y,h);
    for(const s of [-1,1]){
      const X=s*2.45;
      rear(s*(R+3.795)*.5,R-3.795,y,h);
      for(const t of [-1.318,-.432,.432,1.318])b(X+t,y,-13.908,.052,h,.133,pine,metal);
      for(const a of [0,h-.414,h-.061])b(X,y+a,-13.911,2.691,.059,.16,pine,metal);
      b(X,y-.064,-13.89,2.784,.06,.312,mist,stone);
    }
  }
  // The floor and the stair enclosure share a single rectangular cutout.
  const slab=(l,r,z,Z)=>span(l,r,z,Z,ceiling,floor-ceiling,honey,parquet);
  slab(-R,R,-14,-9.647);slab(-1.472,R,-9.647,-1.207);
  slab(-R,-1.472,foot,-1.207);slab(-R,R,-1.207,.062);
  span(-R,R,-14,.08,crown,.174,cream,plaster);
  b(0,7.457,-.127,2*R,1.243,.247,red,brick);
  b(0,7.457,-13.907,2*R,1.243,.179,red,brick);
  // Private stair to the front landing. The public shop also reaches a
  // stock alcove behind it, through a different opening at the rear.
  const divider=(a,b0,y,h)=>span(-1.526,-1.379,a,b0,y,h,cream,plaster);
  divider(-13.818,-12.84,0,ceiling);divider(-12.84,-11,2.542,ceiling-2.542);
  divider(-11,-2.675,0,ceiling);
  divider(-9.665,-4.415,floor,3.36);divider(-4.415,-2.785,floor+2.37,.99);
  divider(-2.785,-2.548,floor,3.36);
  for(const z of [-4.42,-2.782])b(-1.446,floor,z,.198,2.409,.074,walnut);
  b(-1.446,floor+2.334,-3.6,.198,.083,1.69,walnut);
  span(-R+.182,-1.52,-9.737,-9.577,0,crown,cream,plaster);
  span(-R+.182,-1.522,-2.814,-2.676,floor,3.36,cream,plaster);
  span(-R+.182,-1.522,-9.59,turn,1.769,.193,mist,stone);
  stairs(f,K,lo,0,foot,1.497,1.962,foot-turn,-1);
  stairs(f,K,hi,1.962,turn,1.497,1.962,foot-turn,1);
  // This is a single U-stair. A machine completes one flight at the
  // centre of the shared landing and turns there for the next flight.
  f.flightPath=[[lo,foot+.874],[lo,turn],[lo,-8.745],[hi,-8.745],[hi,turn],[hi,foot+1.193]];
  for(let j=0;j<11;j++)b(-2.95+.136*j,floor,foot,.028,1.051,.039,steel,metal);
  b(lo,floor+1.047,foot,1.503,.054,.078,walnut);
  b(-3.032,1.966,-9.54,2.993,1.048,.051,pine,tile);
  for(const y of [3.021,3.104])b(-3.032,y,-9.535,2.993,.051,.053,bronze,brass);
  b(-3.032,4.105,-9.478,1.491,.227,.189,ink,metal);
  lit(-3.032,4.128,-9.376,1.425,.155,.033,[1,.8,.492],2);
  for(const x of [lo,hi])lit(x,ceiling-.067,-3.819,.597,.065,.176,[.949,.79,.555],1.9);
  // Stack and tie flat kraft boxes in pairs in the delivery nook.
  for(const z of [-13.723,-10.359]){
    for(const x of [-4.168,-1.925])b(x,0,z+.181,.073,2.291,.414,pine,metal);
    for(let k=0;k<5;k++){
      const y=k*.499+.132;
      b(-3.041,y,z+.198,2.496,.046,.493,walnut);
      for(let i=0;i<4;i++){
        const x=-3.872+i*.559,h=.219+.045*((k+2*i)%4);
        b(x,y+.046,z+.203,.52,h,.398,[honey,mist,paper,red][(i+k)%4],linen);
        b(x,y+.046+h,z+.203,.531,.041,.41,pine,linen);
        const v=z===-13.723?z+.409:z-.003;
        b(x,y+.116,v,.192,.087,.014,cream,linen);
        for(const s of [-1,1])b(x+s*.157,y+.045,v,.024,h+.052,.021,bronze,linen);
      }
    }
  }
  f.mark('sealed returns',-3.02,-13.315,1.23);
  for(const z of [-4.076,-8.643,-12.609])for(const x of [.111,3.509]){
    b(x,3.568,z,.177,.141,1.189,pine,metal);
    lit(x,3.535,z,.154,.032,1.135,[1,.827,.632],2.11);
  }
}

function views(w,f,lane){
  const views={
    bencao:[.1,4.28,1.65,0,-9,78],
    bencaoshop:[.1,-1.422,1.641,-8,3,76],
    bencaopack:[.1,-11.856,1.65,-69,7,69],
    bencaoarch:[-4.132,4.286,2.182,-29,-19,75,'The three arches'],
    bencaostand:[2.063,-.965,1.422,-74,8,56,'Arcade stall'],
    bencaolane:[3.947,-1.345,1.58,90,1,77,'Under the vaults'],
    bencaosign:[3.75,4.539,2.015,4,-29,52,'Trade sign'],
    bencaoentry:[lo,3.257,1.65,0,0,67,'Private entrance'],
    bencaostair:[lo,-3.317,1.41,9,-13,77,'Half landing'],
    bencaostock:[-2.147,-11.946,1.548,36,15,79,'Return boxes'],
    bencaoprints:[.55,-6.997,1.484,73,-7,63,'Botanical prints'],
    bencaowall:[-.025,-3.79,1.63,-42,3,69,'The apothecary'],
    bencaoscale:[.805,-5.622,1.473,-65,11,51,'Brass balance'],
    bencaodrawers:[2.987,-8.665,1.518,-129,16,64,'Open drawers'],
    bencaoginger:[.181,-4.18,1.517,-110,21,62,'Window baskets'],
    bencaopaper:[.345,-10.89,1.547,-56,19,65,'Folding paper'],
    bencaoliving:[.13,-4.89,floor+1.439,-127,9,67,'Sitting room'],
    bencaotable:[.104,-4.29,floor+1.57,-37,11,65,'Dining table'],
    bencaodesk:[-1.28,-2.27,floor+1.421,109,17,64,'Window desk'],
    bencaopilot:[-2.93,-2.28,floor+1.253,180,9,78,'Operator view'],
    bencaorest:[-1.62,-10.483,floor+1.452,42,14,67,'Bedroom'],
    bencaostudy:[1.58,-10.61,floor+1.53,-46,15,68,'Second room'],
    bencaowash:[.13,-10.189,floor+1.483,4,13,64,'Washroom'],
    bencaoporch:[.15,-.715,floor+1.58,-102,9,79,'Balcony']
  };
  const gallery={
    camelliacover:[-11.4,4.41,1.59,-91,6,72,'Under the arcades'],
    camelliarow:[2.98,4.53,1.588,91,2,78,'Laundry to Camellia'],
    camelliastreet:[-7.821,7.844,1.587,18,-4,89,'Covered entries'],
    camelliaboard:[-6.695,3.791,1.284,-63,4,62,'Community notices'],
    camelliatile:[-5.942,4.62,1.257,-142,37,60,'Mosaic and drain'],
    bencaoscooters:[-16.091,7.01,1.359,133,8,69,'Bakery scooters'],
    bencaoline:[-19.12,7.788,1.62,-107,-7,69,'Arcade street']
  };
  for(const [site,list] of [[f,views],[lane,gallery]])for(const [key,[u,v,h,yaw,pitch,fov,label]] of Object.entries(list)){
    const [x,z]=site.at(u,v);
    const eye=w.shotsExtra[key]={x,y:site.y+h,z,dist:0,yaw:yaw+site.a*180/PI,pitch,fov,mood:'day',
      indoor:site===f&&v<(h>floor?-1.24:-2.54)};
    w.walkSpots.push(eye);
    if(!f.keys.includes(key))f.looks.push({key,id:({bencaoentry:'entryhall',bencaodesk:'windowdesk'})[key]||key,label});
  }
}

export function bencao(w,batches,start){
  const lane=w.interiors.find(f=>f.type==='laundry'&&w.linenCourt===f.property.id);
  if(!lane||!w.breakfastShop)return start;
  const fit=survey(w,lane);
  if(!fit)return start;
  const {f,W,bikes}=fit;
  const S={biome:'city',type:'herbalist',offset:.1,wall:cream,accent:pine,variant:0,flip:1,frontEdge:-2.537,H:ceiling};
  const K=kit(f,252,S);
  const [X,Z]=f.at(0,-6.367);
  const clip=roomEnvelope(frame(X,f.y,Z,f.a),W+.1,15.296,8.7),prior=w.cameraRadius;
  w.cameraRadius=p=>Math.min(clip(p),prior?.(p)??.72);
  Object.assign(f,{type:S.type,title:'Bencao Hall · Herb shop',layout:'Dispensary and a family flat above the arcade',
    keys:['bencao','bencaoshop','bencaopack'],looks:[],volume:{w:W,d:14,back:-14,center:-7,H:8.7},upperFloor:floor});
  register(f,'city',f.title,S);
  const p=f.property;
  p.footprint={width:W,depth:14,storeys:2};
  p.note='The shop faces Camellia studio. The upstairs home has its own stair under the west arch.';
  p.housing=['Arcade flat','Rent'];
  [p.x,p.z]=f.at(.1,-2.62);Object.assign(p.fixtures[0],{x:p.x,z:p.z});
  f.mark('private stair',lo,-2.68);f.mark('balcony',.15,-.73,floor);
  f.route=[[.1,4.28],[.1,-1.37],[.1,-3.843],[.1,-6.31],[.1,-9.835],[.1,-11.856]];
  f.alternate=[...f.route,[-2.949,-11.856]];
  f.upperRoute=[[lo,3.257,0],[lo,-3.61,0],[lo,foot,0],[lo,turn,floor/2],[lo,-8.745,floor/2],
    [hi,-8.745,floor/2],[hi,turn,floor/2],[hi,foot,floor],[hi,-3.6,floor],[.15,-3.6,floor],[.15,-.896,floor]];
  building(f,K,W/2);bencaoFront(K,f,W);bencaoTrade(K,f);
  const upper=kit(frame(f.x,f.y+floor,f.z,f.a),253,{...S,frontEdge:-1.218,H:3.36});
  bencaoFlat(upper,f);
  for(const [x,z] of [[.498,-4.014],[2.583,-7.316],[-2.733,-10.993],[2.178,-11.562]])
    K.point(x,2.911,z,5.091,[1,.808,.556],2.54);
  for(const [x,z] of [[-2.603,-2.24],[2.481,-4.117],[1.991,-8.744],[-1.44,-11.864]])
    upper.point(x,2.612,z,4.97,[1,.824,.593],2.158);
  f.lights=new Float32Array(K.lamps);
  (w.lampZones??=[]).push({x:f.x,y:f.y+floor,z:f.z,volume:f.volume,local:f.local,lights:new Float32Array(upper.lamps)});
  delete f.mark;
  views(w,f,lane);
  w.places.push([f.title,...f.at(.1,4.28),'bencao']);
  w.interiors.push(f);
  const outside=kit(lane,254,{...S,H:0,frontEdge:2.3});
  camelliaVerge(w,lane,outside);
  const street=kit(lane,255,{...S,H:0,frontEdge:-Infinity});
  laneMopeds(w,lane,street,bikes);
  function submit(k,site,u,v,h,r){
    const [x,z]=site.at(u,v);
    for(const {mesh,near,rows} of k.groups.values()){
      w.draws.push({mesh,near,first:start/12,count:rows.length/12,x,z,y:site.y+h,r,tenant:true});
      batches.push(rows);start+=rows.length;
    }
  }
  submit(K,f,0,-6.19,4.35,10.86);
  submit(upper,f,0,-7.67,5.61,8.535);
  submit(outside,lane,-4.341,4.466,3.884,12);
  submit(street,lane,-7.84,10.1,.571,13.86);
  return start;
}

