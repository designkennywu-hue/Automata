import {frame} from './room-sites.js';
import {kit} from './room-kit.js';
import {register} from './property.js';
import {roomEnvelope} from '../room-camera.js';
import {bottle,ivory} from './fern-materials.js';
import {fitMerchant,publicWalk} from './teahaus-arcade.js';
import {hall} from './teahaus-hall.js';
import {tasting} from './teahaus-counter.js';
import {teaPacking} from './teahaus-pack.js';

const H=3.77,PI=Math.PI;
const views={
  door:[-2.16,7.72,1.65,0,1,70,'Tasting entrance'],
  room:[-1.188,2.704,1.603,-9,4,73,'Merchant hall'],
  till:[-.816,-2.821,1.59,99,6,71,'Service side'],
  cross:[.373,11.714,1.613,1,-7,66,'Across the lane'],
  walk:[-13.56,8.17,1.58,-69,1,73,'Four shop walk'],
  roots:[-14.512,7.877,1.471,13,5,65,'Hanging nursery'],
  kino:[-8.192,7.983,1.529,13,3,65,'Camera rental'],
  cells:[7.635,7.941,1.652,-27,5,62,'Cell exchange'],
  sign:[-6.523,10.292,1.583,-44,-12,62,'Garden estate'],
  awning:[-3.337,5.971,1.584,-31,6,68,'Open shutters'],
  stand:[-1.545,5.603,1.419,-37,17,46,'Free tea'],
  pot:[-1.295,5.43,1.35,-34,15,33,'Porcelain and cane'],
  goods:[2.16,7.72,1.65,0,2,66,'Goods door'],
  sales:[2.617,2.796,1.616,25,4,74,'Merchant floor'],
  wall:[1.683,1.917,1.585,-52,4,73,'Wholesale tins'],
  tins:[2.879,-.918,1.548,-113,4,49,'Seasonal stock'],
  cakes:[1.521,.856,1.331,62,19,51,'Wrapped tea cakes'],
  tea:[-.588,1.736,1.553,28,8,67,'Tea tasting'],
  aroma:[-1.127,.726,1.27,55,19,44,'Leaf samples'],
  pour:[-1.36,-1.355,1.275,81,20,39,'First pour'],
  tasting:[-.589,-1.33,1.482,90,6,71,'Gongfu tea'],
  boiler:[-.76,-3.02,1.50,60,11,51,'Hot water station'],
  staff:[-3.274,-4.445,1.604,-173,8,72,'Counter aisle'],
  counter:[-2.867,1.69,1.578,15,10,58,'Service shelves'],
  mark:[-2.82,-1.734,1.97,90,-9,84,'Hand cut lettering'],
  hall:[2.196,-4.721,1.622,157,2,73,'Street light'],
  moon:[.021,-2.609,1.549,0,-3,77,'Packing room'],
  packing:[-.751,-5.674,1.572,-14,8,88,'Two workbenches'],
  balance:[-2.18,-6.9,1.45,0,11,50,'Beam balance'],
  pan:[-3.52,-7.43,1.611,2,29,55,'Blending tray'],
  wrap:[2.27,-6.9,1.44,0,13,57,'Wrapping bench'],
  pink:[2.417,-7.366,1.581,-8,26,60,'Pink paper'],
  cart:[1.78,-7.68,1.44,-148,22,66,'Handcart'],
  receive:[0,-7.15,1.65,-87,7,73,'Tea chests'],
  return:[.151,-7.826,1.56,177,1,69,'Back to the shop']
};

export function teahaus(w,kopi,batches,start,hatchLights){
  const [x,z]=kopi.at(2.7389,-24),f=frame(x,kopi.y,z,kopi.a);
  if(w.teahaus||!fitMerchant(w,f))return start;
  Object.assign(f,{type:'teahaus',title:'Teahaus',layout:'Tasting counter, merchant hall and wholesale tea packing',
    volume:{w:9.1566,d:13.2,center:-3,back:-9.6,H},keys:['baydoor','bayroom','baytill'],looks:[],
    route:[[-2.16,7.72],[-2.16,3.46],[-2.16,2.181],[-1.12,1.87],[-.816,1.318],[-.816,-2.821]],
    alternate:[[-2.16,7.72],[-2.16,3.46],[-2.16,2.366],[-3.468,2.22],[-3.254,.98],[-3.254,-2.76],[-3.274,-4.445]],
    freightEntry:'baygoods',freightRoute:[[2.16,7.72],[2.16,3.46],[2.16,-3.27],[1.707,-3.915],[.467,-4.073],[0,-4.538],[0,-7.15]]});
  const S={type:f.type,variant:1,biome:'future',offset:-2.16,H,frontEdge:3.59,wall:ivory,accent:bottle};
  register(f,'future',f.title,S);
  Object.assign(f.property,{note:'Taste on the left. Wrapped tea for Kopi House leaves through the blue curtain.',
    footprint:{width:9.1566,depth:13.2,storeys:1},goodsAccess:f.at(2.16,3.46)});
  const [cx,cz]=f.at(0,-3),clip=roomEnvelope(frame(cx,f.y,cz,f.a),9.1566,13.2,H),prior=w.cameraRadius;
  // Project through the sheltered walk at the same near plane as the
  // rooms it links. A full flight camera would not fit past a line pole.
  const [px,pz]=kopi.at(.108,-18.16),porch=roomEnvelope(frame(px,f.y,pz,f.a),30.621,2.45,3.45);
  w.cameraRadius=p=>Math.min(clip(p),porch(p),prior?.(p)??.72);
  const K=kit(f,507,S),E=kit(kopi,508,{...S,frontEdge:-Infinity});
  hall(w,K,E,f);tasting(K,f);teaPacking(K,f);publicWalk(w,E,kopi);
  f.mark('stock entry',2.16,3.46);delete f.mark;
  for(const [u,v,r,p] of [[-1.931,-.351,5.95,7.95],[2.377,1.013,5.742,7.291],[.262,-3.311,5.781,6.674],[.171,-7.511,6.198,7.839]])
    K.point(u,3.141,v,r,v< -5?[1,.93,.823]:[1,.812,.591],p);
  f.lights=new Float32Array(K.lamps);
  // Light selection is by distance to an anchor. Place the anchors along
  // one axis so the light changes line up with the door and the curbs.
  // At mid-lane, share two lights from each shop. No extra lamp slots.
  // Only shift the coffee house zone when both shops have been built.
  const anchor=v=>{
    const [x,z]=kopi.at(1,v);return {x,z,y:f.y+2};
  };
  const pickup=w.lampZones.find(q=>q.lights===hatchLights);
  Object.assign(pickup,anchor(-13.66));
  const street=f.lights.slice();
  street.set(hatchLights.subarray(0,12),24);
  street.set(hatchLights.subarray(36),36);
  w.lampZones.push({...anchor(-5.54),lights:kopi.lights},
    {...anchor(-15.16),lights:street},{...anchor(-18.65),lights:f.lights});
  for(const [suffix,[u,v,h,yaw,pitch,fov,label]] of Object.entries(views)){
    const key='bay'+suffix,[x,z]=f.at(u,v);
    const p=w.shotsExtra[key]={x,y:f.y+h,z,dist:0,yaw:yaw+f.a*180/PI,pitch,fov,mood:'day',
      indoor:v<3.6&&v>-9.6&&h<H&&Math.abs(u)<4.39};
    w.walkSpots.push(p);
    if(!f.keys.includes(key))f.looks.push({key,id:suffix==='receive'?'receiving':key,label});
  }
  for(const [part,[x,z],r] of [[K,[cx,cz],10.351],[E,kopi.at(0,-18.5),16.987]]){
    for(const {mesh,near,rows} of part.groups.values()){
      // The entire room is under 17 m corner to corner. Retain the
      // shell at skyline distance and retire tabletop pieces a street
      // beyond the door. Leave signboards and task lighting on their own
      // longer ranges. Keep the public pavement visible independently.
      const limit=near===62?28:near===148&&part===K?78:near;
      w.draws.push({mesh,first:start/12,count:rows.length/12,near:limit,x,y:f.y+1.937,z,r,tenant:true});
      batches.push(rows);start+=rows.length;
    }
  }
  w.teahaus=true;w.interiors.push(f);w.places.push([f.title,...f.at(-2.16,3.7),f.keys[0]]);
  return start;
}
