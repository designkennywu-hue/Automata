import {riverLockers} from './river-lockers.js';
import {wayfinding} from './river-wayfinding.js';
// A city pavement, flood bank, sheltered bicycle service and river park.
// Ground routes stay on the usable side of the raised handrails.
import {frame} from './room-sites.js';
import {kit,stone,wood,tile,metal,steel,ink,honey,brass,bronze} from './room-kit.js';
import {high,low,street,stairLine,wheelLine,terraces} from './river-terraces.js';
import {cycleStand} from './river-cycle.js';
import {riverGrove,bankBeds} from './river-grove.js';

const green=[.016,.158,.146],red=[.401,.107,.061],slate=[.147,.178,.193],
  grey=[.37,.368,.344],clay=[.471,.381,.297],gold=[.967,.571,.108],pearl=[.793,.76,.669];
const views=[
  ['hgpost',.158,.62,1.688,88,1,72,'Parcel exchange'],
  ['hghatch',-5.94,0,1.628,90,12,63,'Dispatch desk'],
  ['hgrack',-4.262,-5.09,1.63,90,6,60,'Pickup lockers'],
  ['hgpad',-4.649,4.194,1.732,94,15,60,'Courier landing'],
  ['hgcart',-3.564,7.046,1.437,68,16,60,'Freight trolley'],
  ['hgcrest',1.496,41.29,high+1.65,4,18,73,'Avenue overlook'],
  ['hgbend',-32.67,31.937,high-(high-low)/4+1.65,-95,9,76,'Wheel ramp'],
  ['hgsteps',1.483,11.611,1.695,177,-14,68,'Terraced stairs'],
  ['hghill',-37.4,2.41,17.181,-126,21,66,'Park grade'],
  ['hgbay',1.423,10.18,1.702,-5,3,69,'Under the road'],
  ['hgpark',0,-12.88,1.695,0,1,69,'Cycle crossing'],
  ['hgriver',0,-46.441,1.695,36,-3,63,'Ferry approach'],
  ['hgturn',1.47,29.641,high-(high-low)/3+1.65,0,13,74,'First landing'],
  ['cyhire',2.59,1.82,1.673,-68,7,70,'Public hire'],
  ['cyrack',7.246,-7.142,1.394,-142,12,58,'Docks by the river'],
  ['cywheel',9.556,-3.847,.903,0,13,62,'Step-through frame'],
  ['cyair',6.115,4.926,1.472,-90,12,56,'Repair stand'],
  ['cyride',6.874,3.552,1.323,-47,9,58,'Return bays'],
  ['cysign',4.669,-6.481,1.61,-85,5,67,'Available bikes'],
  ['hgarch',0,-18.15,1.67,0,-5,70,'Autumn promenade'],
  ['hgseat',3.631,-25.753,1.46,-59,6,64,'River grove seating'],
  ['hgreed',-4.91,-33.57,1.324,130,6,61,'Silver grass']
];
function plaza(K){
  const {b,lit,cyl}=K;
  // Road paint is above the asphalt and stops at the sidewalk on both sides.
  for(let i=0;i<23;i++)b(0,7.024,44.01+i*1.144,4.832,.006,.532,pearl,metal);
  for(const s of [-1,1]){
    b(s*3.986,7.024,56.023,.327,.006,26.687,pearl,metal);
    for(const v of [42.09,70.84]){
      const x=s*3.961;
      cyl(x,7.162,v,.113,4.353,slate);
      cyl(x,7.17,v,.174,.711,steel);
      b(x,10.181,v,.522,.864,.37,ink,metal);
      lit(x,10.35,v+(v<50?.196:-.196),.282,.317,.034,[.206,.985,.559],1.66);
    }
  }
  function plate(x,X,z,Z,c,h=low){
    b((x+X)/2,-.213,(z+Z)/2,X-x,.213+h,Z-z,c,stone);
  }
  plate(-3.2,3.2,11.34,stairLine.at(-1)[1],grey);
  plate(-3.253,7.083,-56.399,-50.777,grey,.026);
  plate(-12.66,-3.2,11.34,wheelLine.at(-1)[1]-1.447,grey);
  plate(-12.66,12.66,-10.17,11.34,grey);
  plate(-3.263,3.263,-17.781,-10.17,grey);
  plate(-13,13,-50.777,-22.191,grey);
  // Stone inlays turn west along the bank, towards the truss.
  for(let j=0;j<12;j++){
    b(5.313-j*.731,.027,-54.543,.614,.004,.116,gold,metal);
    b(5.313-j*.731,.027,-54.901,.612,.005,.035,slate,metal);
  }
  // The red through-lane remains legible past the pedestrian crossing.
  plate(-16.403,16.403,-22.191,-17.781,red,.044);
  for(const s of [-1,1]){
    b(s*9.51,.047,-19.996,13.716,.004,.084,gold,metal);
    for(let i=0;i<6;i++)b(s*(2.651+i*2.181),.047,-18.049,1.46,.004,.078,pearl,metal);
    for(let i=0;i<6;i++)b(s*(2.721+i*2.181),.047,-21.939,1.46,.004,.078,pearl,metal);
    for(const v of [-16.112,-23.96]){
      const x=s*2.673;
      cyl(x,low,v,.144,.832,slate);cyl(x,.664,v,.151,.11,gold);
    }
  }
  for(let i=0;i<9;i++)b(0,.046,-21.88+i*.47,4.526,.004,.222,pearl,metal);
}
export function riverLink(w,batches,start){
  const f=frame(-41.46,3,5808.95,0),site=w.naru;
  const make=n=>kit(f,863+n,{frontEdge:-Infinity,H:9});
  const P=make(1),C=make(2),G=make(3),D=make(4),L=make(5);
  f.fixtures=[];
  f.mark=(role,u,v,h)=>f.fixtures.push({role,at:[...f.at(u,v),f.y+h]});
  terraces(P);plaza(P);cycleStand(C,f);riverGrove(G,f);bankBeds(P);riverLockers(D,f);wayfinding(L);
  for(const [key,u,v,h,yaw,pitch,fov,label] of views){
    const [x,z]=f.at(u,v),pose=w.shotsExtra[key]={x,z,y:f.y+h,yaw,pitch,fov,dist:0,mood:'day'};
    w.walkSpots.push(pose);
    site.looks.push({key,id:key,label});
  }
  for(const [key,label] of [['rwpark','Kiosk terraces'],['rwturn','Viaduct turn'],['rwtrees','Tree promenade'],['rwcross','River avenue']])
    site.looks.push({key,id:key,label});
  const toWorld=arr=>arr.map(([u,v,y=low])=>[...f.at(u,v),f.y+y]);
  const bottom=toWorld([[1.423,10.18],[0,6],[0,-8],[0,-19.996],[0,-46.441],[0,-53.31]]);
  const n=w.shotsExtra.nrpath;
  w.shotsExtra.hgwest={...w.shotsExtra.nrbank,yaw:-25,pitch:0,fov:73};
  site.looks.push({key:'hgwest',id:'hgwest',label:'West ramp turn'});
  f.stair=toWorld([[0,street,7.17],[1.496,41.29,high],...stairLine.slice(1).map(([,v,y])=>[1.496,v,y]),[1.496,14.053,low]]);
  f.wheels=toWorld([[0,street,7.17],[0,40.86,high],...wheelLine,[-1.773,15.1]]);
  f.park=[...bottom,[n.x,n.z,3]];
  f.hire=toWorld([[1.423,10.18],[2.59,6.64],[2.59,1.82],[4.215,1.82],[4.215,4.926],[6.115,4.926]]);
  f.parcels=toWorld([[.158,.62],[0,0],[-4.262,0],[-5.94,0]]);
  f.lockers=toWorld([[-5.94,0],[-4.262,0],[-4.262,-5.09]]);
  w.highStreet.push(['Bike hire to parcel dispatch','cyhire','hghatch',
    toWorld([[2.59,1.82],[1.65,0],[-4.262,0],[-5.94,0]])],
    ['River avenue to the cycle stand','rwcross','cyair',[[-41.46,5882,10.17],...f.stair,...f.hire]],
    ['Switchback to the park','hgcrest','hgbay',[f.stair[1],...f.wheels.slice(1),bottom[0]]],
    ['Underpass to ferry approach','hgbay','hgriver',bottom.slice(0,-1)],
    ['Promenade to the west landing','hgriver','hgwest',[...f.park.slice(-3),...w.highStreet.find(q=>q[2]==='nrbank')[3].slice(1)]]);
  for(const [K,u,v,y,r] of [[D,-8,0,1.83,9.9],[L,-2,-5,4,51],[P,-9,25,4,52],[C,7,0,1.66,11.41],[G,0,-36,3.96,20.434]]){
    const [x,z]=f.at(u,v);
    for(const {mesh,near,rows} of K.groups.values()){
      w.draws.push({mesh,near,first:start/12,count:rows.length/12,x,y:f.y+y,z,r,tenant:true});
      batches.push(rows);start+=rows.length;
    }
  }
  w.riverLink=f;
  w.places.push(['Riverside cycle stand',...f.at(5,1),'cyhire']);
  return start;
}
