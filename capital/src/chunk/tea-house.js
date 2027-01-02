import {teaCourt} from './tea-court.js';
import {teaTasting} from './tea-tasting.js';
import {teaArcade} from './tea-arcade.js';
import {teaStock} from './tea-stock.js';
// A small merchant's shop on an existing corner along the laundry lane.
// The customer's route continues into the open air, then through the factory.
// Coordinates use the same building frame for paving, stair, rooms and stock.
import {frame,crownClear} from './room-sites.js';
import {register} from './property.js';
import {stairs} from './public-halls.js';
import {kit,wood,parquet,metal,linen,tile,stone,china,brass,steel,lamp,paper,blue,
  porcelain,ink,walnut,honey,rust,bronze,shade} from './room-kit.js';
const {abs,cos,sin,PI}=Math;
const jade=[.036,.148,.125], tea=[.267,.083,.036], umber=[.114,.043,.026],
  flour=[.694,.631,.483], coal=[.039,.043,.046], clay=[.383,.139,.081],
  brick=stone|64, walk=stone|192, ivory=[.797,.689,.492], inkblue=[.03,.091,.173],
  aisle=-.661, step=3.984, riser=1.494, base=-2.445, run=5.79, high=base+run,
  start=7.836, head=4.376, court=-3.516;
function site(w){
  const lane=w.interiors.find(f=>f.type==='laundry');
  if(!lane)return;
  const D=w.data,plots=[];
  for(const d of w.draws){
    if(d.tenant||d.mover||d.mesh!=='box')continue;
    for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
      const W=D[i+4],B=D[i+6],a=D[i+3]+PI;
      if(abs(W-5.148)>.042||abs(B-16.598)>.055||abs(D[i+5]-8.7)>.01||abs(a-lane.a)>.0005)continue;
      const [u,v]=lane.local(D[i],D[i+2]);
      if(abs(v+5.7)>.056||abs(u+24.32)>.1||abs(D[i+1]-lane.y)>.005)continue;
      const [x,z]=lane.at(u,v+2.375);
      plots.push({...frame(x,lane.y,z,a),lot:i,W,B});
    }
  }
  for(const f of plots){
    let roof,fascia,blocked=false;
    for(const d of w.draws){
      if(d.mover||d.mesh.startsWith('land'))continue;
      for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
        if(i===f.lot||abs(D[i]-f.x)>28||abs(D[i+2]-f.z)>29)continue;
        const h=D[i+1]-f.y, H=D[i+5];
        if(h+H<.07||h>10.93)continue;
        const [u,v]=f.local(D[i],D[i+2]),W=D[i+4],B=D[i+6];
        if(d.mesh==='gable'&&abs(u)<.006&&abs(v+2.375)<.01&&abs(h-8.7)<.01){roof=i;continue;}
        if(d.mesh==='box'&&abs(u)<.006&&abs(v-6.625)<.045&&abs(h-2.9)<.01&&abs(H-.9)<.005){fascia=i;continue;}
        if(crownClear(d.mesh,W,B,u,v,f.W/2,-2.375-f.B/2,-2.375+f.B/2))continue;
        const c=abs(cos(f.a-D[i+3])),s=abs(sin(f.a-D[i+3]));
        if(abs(u)<(c*W+s*B)*.5+2.485&&v<5.87+(c*B+s*W)*.5&&v> -10.61-(c*B+s*W)*.5)blocked=true;
      }
    }
    if(blocked||roof==null||fascia==null)continue;
    // Open the original volume without erasing a neighbouring building.
    // Keep the footings, reuse the fascia as an architrave and crop the roof
    // to just the front wing. Daylight can now enter both ends of the court.
    const height=8.7;
    D[f.lot+1]-=.147;D[f.lot+5]=.147;
    D.set([tile|128|16384,.417,.403,.351,.442],f.lot+7);
    const [x,z]=f.at(0,1.676);
    D[roof]=x;D[roof+2]=z;D[roof+4]=f.W+.127;D[roof+6]=8.944;
    const [X,Z]=f.at(0,5.816);
    D.set([X,f.y+3.572,Z,f.a,f.W,.192,.305,brick,...clay,.728],fascia);
    return Object.assign(f,{roof,height});
  }
}
function building(f,K){
  const {b,emit}=K;
  const span=(l,r,v,V,y,h,c,m=brick)=>b((l+r)*.5,y,(v+V)*.5,r-l,h,V-v,c,m);
  for(const s of [-1,1]){
    b(s*2.469,0,1.466,.203,8.7,8.304,clay,brick);
    b(s*2.47,0,-8.089,.201,5.94,5.174,clay,brick);
    b(s*2.466,0,-4.101,.205,3.185,2.833,tea,brick);
    b(s*2.466,3.185,-4.101,.242,.103,2.855,coal,stone);
  }
  // The side alley stays open through the arcade at ground level.
  // Its overhanging storey carries the three street windows.
  span(-2.373,.552,-2.631,5.696,step-.19,.19,honey,parquet);
  span(.552,2.384,high,5.696,step-.19,.19,honey,parquet);
  span(-2.376,2.376,-2.657,5.756,8.53,.17,umber,wood);
  for(const s of [-1,1]){
    // Two doors, aligned on the rear cart path.
    for(const z of [-5.565,-10.551]){
      b(s*1.686,0,z,1.375,2.618,.201,tea,brick);
      b(s*1.013,0,z,.108,2.661,.257,umber,wood);
      b(s*1.745,.903,z,.807,1.482,.237,jade,wood);
      for(let j=-2;j<=2;j++)b(s*1.745+j*.159,1.062,z,.093,1.222,.252,walnut);
    }
  }
  for(const z of [-5.565,-10.551]){
    b(0,2.618,z,4.74,3.322,.201,clay,brick);
    b(0,2.599,z,2.361,.139,.276,flour,stone);
  }
  b(0,5.885,-8.078,5.278,.167,5.642,walnut);
  emit('gable',0,6.052,-8.078,5.321,1.388,5.657,coal,stone);
  // Slatted screen against the straight stair, with continuous daylight at
  // the foot. It rises to the front instead of using the laundry dog-leg.
  b(.484,0,.568,.111,3.798,5.141,umber);
  stairs(f,K,riser,0,base,1.714,step,run,1);
  for(let i=0;i<22;i++)b(.551,step,-2.493+i*.269,.054,.98,.059,walnut);
  b(.55,step+.969,.382,.113,.071,5.894,umber);
  // Street door to the tasting room. The rear screen is set off the stair.
  const c=aisle;
  for(const v of [3.45,-2.521]){
    const front=v>0;
    span(-2.375,c-.978,v-.078,v+.073,0,3.793,walnut,wood);
    span(c+.978,front?2.381:.565,v-.078,v+.073,0,3.793,jade,wood);
    b(c,2.562,v,1.968,1.234,.141,walnut);
    for(const s of [-1,1])b(c+s*.961,0,v,.103,2.688,.209,coal,wood);
  }
  // Rear window and masonry at the top of the light well.
  b(0,step,-2.588,4.751,.976,.199,clay,brick);
  b(0,7.453,-2.588,4.751,1.137,.199,clay,brick);
  for(let i=-4;i<=4;i++)b(i*.559,step+.976,-2.589,.067,2.5,.187,walnut);
  for(const y of [5.073,5.912,6.798,7.395])b(0,y,-2.585,4.716,.065,.202,walnut);
  b(0,step,5.786,f.W,.94,.233,clay,brick);
  b(0,7.539,5.786,f.W,1.161,.233,clay,brick);
  for(const x of [-2.332,-.757,.757,2.332])b(x,4.921,5.786,.341,2.626,.235,clay,brick);
}
function views(w,f){
  const foot=[aisle,start];
  f.route=[foot,[aisle,3.42],[aisle,-2.526],[aisle,court],[0,-4.336],[0,-6.63],[0,-8.398]];
  f.upperFloor=step;
  f.upperRoute=[...f.route.slice(0,4).map(([x,z])=>[x,z,0]),[riser,court,0],[riser,base,0],[riser,high,step],
    [riser,head,step],[-.477,head,step],[-.738,2.227,step]];
  const shots={
    fullcorner:[-11.142403,12.840718,2.851,-48.916791,-3.453438,69],
    merchantrow:[.5466,11.8357,2.183,0,-11.161,85],
    yongchang:[3.875,13.67,1.735,-19,-13,72],danbing:[5.788,8.077,1.834,26,18,70],
    deliveryscooter:[6.217,9.867,1.336,-50,15,66],yongfloor:[3.96,11.69,10.46,-21,-10,80],
    teagate:[...foot,1.65,0,-7,72], tasting:[aisle,2.385,1.578,12,13,72],
    sifting:[0,-8.398,1.65,53,13,81],yuan:[1.45,11.938,1.964,12,-17,76],
    tealane:[-4.184,12.228,1.964,-29,-19,77],teawell:[.09,1.6,19,-1,77,70],
    teasamples:[-.653,2.541,1.522,47,18.5,68],teaware:[-1.337,1.382,step+1.632,-13,29,64],
    teareturn:[-5.213,-11.703,1.685,-141,-21,83],
    backchest:[-.257,-13.249,1.689,-155,9.2,76],teacourt:[-.656,-2.129,1.642,-13,-17,81],teastair:[...foot,1.65,0,-6,73],
    buyer:[-.738,2.227,step+1.65,12,13,76],...f.teaViews
  };
  f.looks=[];
  for(const [key,[u,v,h,yaw,pitch,fov]] of Object.entries(shots)){
    const [x,z]=f.at(u,v);
    const eye=w.shotsExtra[key]={x,y:f.y+h,z,dist:0,yaw:yaw+f.a*180/PI,pitch,fov,mood:'day',indoor:v<5.57&&h<9};
    w.walkSpots.push(eye);
    if(!f.keys.includes(key))f.looks.push({key,id:({teastair:'entryhall',buyer:'windowdesk'})[key]||key,label:({teastair:'Stair entrance',buyer:'Buyer’s room'})[key]});
  }
}
export function teaHouse(w,batches,start){
  const f=site(w);
  if(!f)return start;
  const S={type:'tea',H:8.7,biome:'city',accent:jade,wall:flour,flip:1,variant:2,offset:aisle,frontEdge:3.491};
  const K=kit(f,62,S);
  Object.assign(f,{type:S.type,title:'Yuan · Tea merchant',layout:'Shop, open court and tea works',
    keys:['teagate','tasting','sifting'],volume:{center:-2.375,w:f.W,back:-10.674,H:8.7,d:f.B}});
  register(f,'city',f.title,S);
  f.property.note='Shop on the street · buyer’s room upstairs · packing room beyond the court';
  f.property.footprint={width:f.W,depth:f.B,storeys:2};
  f.property.rearAccess=f.at(0,-10.672);
  building(f,K);teaArcade(f,K);teaStock(f,K);teaTasting(f,K,step);teaCourt(f,K);
  K.pendant(-1.28,3.643,-7.25,5.871,0);K.pendant(1.29,3.33,-9.325,5.871,2);
  for(const [x,v,y,r,c] of [[-.44,1.804,2.82,4.71,1],[-.69,-1.884,2.995,4.17,1],[-1.28,-7.25,3.643,5.56,1],[1.29,-9.325,3.33,5.41,0]])
    K.point(x,y,v,r,c?[1,.769,.473]:[.788,.864,1],2.37);
  f.lights=new Float32Array(K.lamps);
  const loft=kit(f,63,S);
  for(const [x,v] of [[-1,-.201],[-.61,3.58],[1.71,3.442],[.31,-1.688]])
    loft.point(x,step+2.193,v,3.965,[1,.807,.634],2.042);
  (w.lampZones??=[]).push({x:f.x,y:f.y+step,z:f.z,volume:{...f.volume,center:1.509},local:f.local,lights:new Float32Array(loft.lamps)});
  delete f.mark;
  views(w,f);
  w.places.push([f.title,...f.at(...f.route[0]),'teagate']);
  w.interiors.push(f);
  for(const {mesh,near,rows} of K.groups.values()){
    w.draws.push({mesh,near,first:start/12,count:rows.length/12,x:f.x,y:f.y+4,z:f.z+2.38,r:13,tenant:true});
    batches.push(rows);start+=rows.length;
  }
  return start;
}
