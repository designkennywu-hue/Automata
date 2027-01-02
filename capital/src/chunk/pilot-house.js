import {courtWindow} from './camellia-window.js';
import {camelliaHall} from './camellia-hall.js';
import {pilotCourt} from './pilot-court.js';
import {roomEnvelope} from '../room-camera.js';
// A former through warehouse divided into a small rental, a service passage
// and two ground-floor store rooms. Coordinates follow the existing lane.
// The room has its own frame so appliances stay against the wet spine.
import {frame} from './room-sites.js';
import {kit,wood,parquet,tile,metal,brass,linen,stone,china,bronze,walnut,honey,
  lamp,shade,steel,ink,porcelain,rust} from './room-kit.js';
import {pilotPlan} from './pilot-plan.js';
import {pilotFurniture} from './pilot-furniture.js';
import {register} from './property.js';

const {abs,PI}=Math;
const jade=[.027,.128,.107],mint=[.174,.342,.243],shell=[.585,.554,.437],
  pearl=[.779,.737,.627], ox=[.235,.052,.029],wash=[.329,.439,.442],black=[.025,.027,.024];
const oxen=-.23,rear=-8.23;
function site(world){
  const lane=world.interiors.find(f=>f.type==='laundry');
  if(!lane||!world.interiors.some(f=>f.type==='tea'))return;
  const D=world.data;
  let body,hood,roof;
  for(const sub of world.draws){
    if(sub.mover||sub.tenant||sub.mesh.startsWith('land'))continue;
    for(let i=12*sub.first;i<12*(sub.first+sub.count);i+=12){
      if(abs(D[i]-lane.x)>28||abs(D[i+2]-lane.z)>28)continue;
      const [u,v]=lane.local(D[i],D[i+2]),a=D[i+3]-lane.a,
        w=D[i+4],h=D[i+5],d=D[i+6],y=D[i+1]-lane.y;
      if(abs(a+PI)<.0005&&abs(u+9.966)<.012){
        if(sub.mesh==='box'&&abs(v+4.4)<.012&&abs(w-8.637)<.018&&abs(d-14)<.01&&abs(h-8.7)<.01&&abs(y)<.01){body=i;continue;}
        if(sub.mesh==='box'&&abs(v-3.3)<.012&&abs(w-6.396)<.025&&abs(d-1)<.01&&abs(y-2.9)<.01){hood=i;continue;}
        if(sub.mesh==='gable'&&abs(v+4.4)<.012&&abs(y-8.7)<.01){roof=i;continue;}
      }
      if(y+h<.081||y>8.67||w>28||d>28)continue;
      const c=abs(Math.cos(a)),s=abs(Math.sin(a));
      const U=(c*w+s*d)/2,V=(s*w+c*d)/2;
      if(abs(u+9.966)<4.24+U&&abs(v+4.4)<6.96+V)return;
      if(abs(u+10)<.94+U&&abs(v-4.39)<1.785+V&&y<2.4)return;
    }
  }
  if(body==null||hood==null||roof==null)return;
  const [x,z]=lane.at(-10,-1);
  const f=frame(x,lane.y+.022,z,lane.a);
  // Keep the old roof. Reuse the mass as a foundation and slim the canopy
  // down to a folded edge with a projecting copper drip.
  D[body+1]=f.y-.198;D[body+5]=.198;
  D.set([stone|192,.27,.25,.201,.671],body+7);
  const [ax,az]=f.at(.034,4.051);
  D.set([ax,f.y+2.943,az,f.a,7.634,.127,1.206,metal,...jade,.643],hood);
  return f;
}
function residence(w,f,unit,S,plan){
  const K=kit(unit,94,{...S,H:3.4,frontEdge:2.05}),{b,lit}=K;
  const wall=(x0,x1,y0,y1,z0,z1,c=pearl,m=stone)=>b((x0+x1)/2-2.2,y0,(z0+z1)/2-2,x1-x0,y1-y0,z1-z0,c,m);
  // A 400 mm service void lies above the shower and cooking line. The
  // daylit work and sleeping bay retains the full 3.40 m ceiling.
  wall(0,1.56,3,3.409,0,4,pearl);
  wall(1.56,4.4,3.4,3.519,0,4,pearl);
  wall(0,1.56,0,3,2.25,2.34,wash,tile|128);
  wall(1.47,1.56,0,3,0,1.19,wash,tile|128);
  wall(1.47,1.56,2.127,3,1.19,2.25,mint,wood);
  wall(1.56,1.60,0,2.118,.118,1.154,mint,wood);
  wall(1.603,1.629,1.01,1.182,1.057,1.084,bronze,brass);
  // Partition and entrance slide into their pockets. No leaf across a route.
  wall(0,1.912,0,3.519,4,4.136);
  wall(2.948,4.4,0,3.519,4,4.136);
  wall(1.912,2.948,2.205,3.519,4,4.136);
  wall(.829,1.888,.012,2.199,4.143,4.204,honey,wood);
  wall(.756,2.99,2.221,2.298,4.111,4.238,jade,metal);
  for(const x of [1.885,2.975])wall(x-.025,x+.025,0,2.227,3.968,4.16,jade,metal);
  wall(1.776,1.818,.93,1.208,4.202,4.254,steel,metal);
  wall(-.148,0,0,3.535,-.17,4.136);
  wall(4.4,4.549,0,3.535,-.17,4.136);
  wall(0,4.4,0,.695,-.17,0,mint,tile|192);
  wall(0,1.625,.695,3.535,-.17,0,pearl);
  wall(4.155,4.4,.695,3.535,-.17,0,pearl);
  wall(1.625,4.155,2.94,3.535,-.17,0,pearl);
  for(const [x,w] of [[1.645,.04],[2.399,.047],[3.64,.038],[4.135,.04]])
    wall(x-w/2,x+w/2,.695,2.94,-.122,-.033,jade,metal);
  for(const y of [.695,2.462,2.895])wall(1.625,4.155,y,y+.045,-.128,-.035,jade,metal);
  wall(1.565,4.214,.641,.691,-.233,.074,honey,wood);
  for(const x of [1.98,3.892])wall(x-.289,x+.289,2.506,2.882,-.112,-.082,wash,china);
  courtWindow(w,unit,wall);
  // Vented shower panel facing the lane, extractor and an over-sill sunshade.
  wall(.147,1.245,1.933,2.712,-.219,-.159,ink,metal);
  for(let i=0;i<9;i++)wall(.17,1.22,1.953+i*.083,2.004+i*.083,-.269,-.217,steel,metal);
  wall(1.38,4.317,2.994,3.074,-.786,-.153,jade,metal);
  for(const x of [1.541,4.132])wall(x-.032,x+.032,2.841,2.994,-.64,-.149,bronze,metal);
  // Map finish changes to the partition, keeping one visible walking surface.
  wall(0,1.47,0,.016,0,2.25,wash,tile|128);
  wall(1.56,4.4,0,.012,0,4,honey,parquet|128);
  wall(0,1.56,0,.015,2.34,4,[.36,.35,.291],tile|192);
  wall(1.47,1.56,0,.014,1.19,2.25,bronze,metal);
  for(const [u,v] of [[-1.39,1.39],[-1.344,-.87]])lit(u,2.962,v,.41,.023,.084,[1,.8,.569],2.47);
  pilotFurniture(f,K,plan);
  return K;
}

function facade(K){
  const {b,lit,cyl}=K;
  function block(l,r,y,t,a,z,c,m=stone){
    b((l+r)/2,y,(a+z)/2,r-l,t-y,z-a,c,m);
  }
  // A tiled common entrance with four lockable stores, and a narrower
  // passage on the right for deliveries to the rear of the block.
  block(-4.284,-2.578,0,3.54,-10.4,-3.924,shell);
  block(-4.284,-1.154,0,3.54,-3.924,3.437,shell);
  block(1.154,4.352,0,3.54,-3.924,3.437,shell);
  block(4.169,4.352,0,3.54,-10.4,-3.924,shell);
  block(-2.578,2.12,3.519,3.54,-10.4,-6.094,shell);
  block(-4.284,4.352,3.54,8.678,-10.4,3.6,shell);
  for(const side of [-1,1]){
    const u=side*2.719;
    // Moss green dado and fanlight above paired folding panels.
    b(u,0,3.521,3.129,2.861,.168,jade,tile|192);
    b(u,.22,3.626,2.58,1.893,.066,black,metal);
    for(const k of [-1,1]){
      const x=u+k*.618;
      b(x,.263,3.682,1.204,1.808,.053,mint,wood);
      for(let j=0;j<6;j++)b(x-.491+.196*j,.299,3.718,.159,1.729,.022,shade(mint,.801+j*.036),wood);
      b(x-k*.485,.88,3.757,.034,.357,.064,bronze,brass);
    }
    b(u,2.238,3.622,2.614,.443,.048,ink,metal);
    for(let j=-6;j<=6;j++)b(u+j*.193,2.261,3.657,.156,.398,.039,j%3?wash:mint,china);
    b(side*1.106,0,3.298,.186,2.912,.685,jade,tile|128);
    b(side*1.107,.024,3.302,.259,.257,.748,ink,stone);
    b(side*1.137,0,-.459,.036,1.068,6.826,mint,tile|128);
    b(side*1.11,1.066,-.459,.055,.051,6.831,honey,wood);
    for(const v of [.607,-2.21]){
      b(side*1.097,0,v,.041,2.16,1.08,jade,metal);
      b(side*1.061,.023,v,.031,2.062,.954,walnut,wood);
      b(side*1.023,.974,v+.342,.073,.055,.103,bronze,brass);
      for(let j=0;j<6;j++)b(side*1.038,1.671+j*.049,v,.019,.024,.647,honey,wood);
    }
    // Slender sash divisions over a recessed balcony with a tiled spandrel.
    for(let j=0;j<3;j++){
      const x=.034+j*2.604-2.604;
      const v=side>0?3.6:-10.4;
      b(x,4.501,v+side*.026,2.36,2.798,.064,jade,metal);
      for(let k=0;k<3;k++){
        const a=x+(k-1)*.759;
        b(a,4.609,v+side*.078,.693,2.039,.046,(k+j+(side>0?1:0))%3?[.083,.131,.146]:[.34,.267,.18],china);
        b(a,6.713,v+side*.077,.693,.509,.046,wash,china);
      }
      b(x,7.326,v+side*.238,2.528,.093,.528,mint,metal);
      b(x,4.364,v+side*.217,2.484,.131,.549,pearl,stone);
      for(const q of [-1,1])b(x+q*1.131,4.514,v+side*.27,.044,.919,.445,jade,metal);
      b(x,5.415,v+side*.461,2.301,.049,.059,bronze,metal);
      for(let k=-6;k<=6;k++)b(x+k*.163,4.487,v+side*.459,.021,.928,.025,jade,metal);
    }
    b(.034,7.992,side>0?3.69:-10.49,8.58,.195,.229,jade,tile|192);
    b(.034,8.213,side>0?3.665:-10.47,8.604,.059,.202,bronze,metal);
  }
  b(0,2.4,3.492,2.111,.525,.221,walnut,wood);
  for(let j=-4;j<=4;j++)b(j*.209,2.409,3.617,.167,.417,.045,wash,china);
  b(.034,2.84,4.634,7.648,.143,.079,bronze,metal);
  for(const u of [-3.566,-1.074,1.074,3.566])b(u,2.721,4.051,.083,.218,1.047,jade,metal);
  // Folding hatch numbers, postboxes, one lit call button and a small step light.
  for(const side of [-1,1])for(let j=0;j<4;j++){
    const x=side*1.016,v=2.147+side*.209;
    b(x,.731+j*.206,v,.18,.198,.727,side>0?mint:ox,metal);
    b(x-side*.102,.85+j*.206,v,.031,.024,.468,ink,metal);
    b(x-side*.103,.774+j*.206,v+.177,.024,.049,.145,pearl,china);
  }
  for(const v of [4.221,2.242,-1.616,-5.022,-8.15]){
    const x=v< -6?3.11:0,h=v>4?2.852:3.424;
    b(x,h,v,.757,.08,.158,jade,metal);
    lit(x,h-.023,v,.699,.026,.118,lamp,2.014);
  }
  for(const side of [-1,1]){
    const x=side*3.985,v=side>0?-10.562:3.764;
    cyl(x,.018,v,.053,8.524,steel,metal);
    for(const y of [.34,2.45,4.452,6.508,8.177])cyl(x,y,v,.075,.052,jade,metal);
  }
  // Utility cupboard against the outside of the wet wall.
  b(-3.413,.075,-10.447,1.243,2.212,.111,mint,metal);
  for(let i=0;i<18;i++)b(-3.413,1.248+i*.049,-10.518,1.046,.028,.044,jade,metal);
  for(let j=0;j<2;j++){
    const x=-3.671+j*.508;
    b(x,.34,-10.548,.399,.607,.148,wash,metal);
    b(x,.718,-10.633,.237,.13,.037,black,china);
  }
}

export function pilotHouse(w,batches,start){
  const f=site(w);
  if(!f)return start;
  const plan=pilotPlan(),[X,Z]=f.at(oxen,rear),unit=frame(X,f.y,Z,f.a);
  const previous=w.cameraRadius,localRadius=roomEnvelope(unit,plan.w,plan.d,plan.h);
  w.cameraRadius=previous?p=>Math.min(previous(p),localRadius(p)):localRadius;
  const S={type:'home',H:3.54,biome:'city',accent:jade,wall:pearl,variant:3,offset:0,flip:1,frontEdge:3.6};
  const K=kit(f,93,S);
  Object.assign(f,{type:'home',keys:['laneentry','pilotflat','pilotsill'],looks:[],
    title:'Camellia · Lane studio',layout:'Single room off a shared passage',
    volume:{center:rear,w:4.4,H:3.4,d:4,back:-10.23},
    route:[[0,7.318],[0,3.212],[0,-4.815],[0,-6.374],[0,-7.431],[.584,-8.497]]});
  register(f,'city',f.title,S);
  f.property.housing=['Camellia · Lane studio','Rent'];
  f.property.note='17.6 m² inside · workstation at the lane window · separate side passage';
  f.property.rearAccess=f.at(3.15,-10.43);
  f.property.clearArea=plan.w*plan.d;
  f.property.footprint={width:8.637,depth:14,storeys:2};
  const local=({x,z})=>[oxen+x-plan.w/2,rear+z-plan.d/2];
  f.cabinetPlan=plan.fixed;
  f.unitStops=Object.fromEntries(plan.stops.map(p=>[p.name,local(p)]));
  for(const p of plan.stops)f.mark(p.name,...local(p));
  camelliaHall(f,K);
  delete f.mark;
  facade(K);aftercare(K);
  const A=residence(w,f,unit,S,plan);
  for(const [u,v,r] of [[-.98,-1.454,2.46],[.944,-.38,3.027],[-1.14,1.272,2.85],[1.012,1.376,2.733]])
    A.point(u,2.668,v,r,v<0?[.843,.898,1]:[1,.783,.542],1.937);
  f.lights=new Float32Array(A.lamps);
  for(const [u,v] of [[0,2.2],[0,-1.616],[0,-5.022],[3.112,-8.15]])K.point(u,2.935,v,3.482,[1,.866,.644],2.49);
  (w.lampZones??=[]).push({x:f.x,z:f.z,y:f.y,volume:{center:-1.05},local:f.local,lights:new Float32Array(K.lamps)});
  start=pilotCourt(w,f,batches,start);
  const views={
    ...f.extraViews,
    camelliawash:[-.392,-8.543,1.409,69,19,91,'Shower and vanity'],
    camelliasink:[-.837,-7.34,1.481,99,27,74,'Stepped kitchen'],
    camelliacharge:[.519,-7.912,1.456,-145,15,78,'Charging wall'],
    camelliaeye:[-.184,-9.432,1.34,14,2,67,'Across the parcel lane'],
    camelliastudio:[.042,-6.576,1.528,-11,4,86,'Window studio'],
    laneentry:[0,7.318,1.65,0,-2,72],
    lanepost:[1.64,11.483,2.067,13.62,-15.8,75,'Letterbox arcade'],
    dockwindow:[-3.91,-17.642,2.173,-153.5,-13.1,72,'Lane window'],
    lanehall:[-.028,.958,1.644,-4,2,79,'Through hall'],
    servicecut:[3.161,-12.992,1.627,175,1,73,'Service entrance'],
    pilotflat:[-.265,-6.779,1.631,-21,9,88],
    pilotsill:[.584,-8.497,1.436,29,11,76],
    frombed:[1.209,-9.494,1.509,147,8,87,'From the daybed'],
    pilothatch:[-.133,-7.292,1.505,69,11,91,'Kitchen and washroom'],
    pilotdock:[.362,-8.24,1.244,-143,13,77,'Equipment locker']
  };
  if(f.courtStop){
    views.laneparcels=[...f.courtStop,1.65,0,8,82,'Parcel collection'];
    views.lanereceiving=[-.277,-17.684,1.702,-47,1,81,'Linen intake'];
  }
  for(const [key,[u,v,h,yaw,pitch,fov,label]] of Object.entries(views)){
    const [x,z]=f.at(u,v);
    const shot=w.shotsExtra[key]={x,z,y:f.y+h,dist:0,yaw:f.a*180/PI+yaw,pitch,fov,mood:'day',indoor:v<3.6&&v> -10.4};
    if(label)f.looks.push({key,id:key,label});
    w.walkSpots.push(shot);
  }
  w.places.push([f.title,...f.at(0,3.8),f.keys[0]]);
  w.interiors.push(f);
  for(const {mesh,near,rows} of [...K.groups.values(),...A.groups.values()]){
    const [x,z]=f.at(0,-3.4);
    w.draws.push({mesh,near,first:start/12,count:rows.length/12,x,y:f.y+4.34,z,r:11.46,tenant:true});
    batches.push(rows);start+=rows.length;
  }
  return start;
}

// Retrofitted condenser mounted on wall brackets with a concealed outlet.
// Cascading planter screens are confined to the inhabited street-facing bays.
function aftercare({b,emit,cyl}){
  const green=[.055,.189,.067], leaf=[.141,.282,.059];
  for(const x of [-2.934,2.336]){
    b(x,4.539,4.26,1.284,.211,.208,x<0?ox:jade,stone);
    b(x,4.746,4.26,1.217,.013,.174,black,stone);
    for(let j=0;j<17;j++){
      const t=j*2.4,k=j/16-.5,scale=.77+.23*Math.cos(t);
      emit(j%3?'inFrond':'inBlade',x+k*1.063,4.75,4.27+.048*Math.cos(t),.296*scale,.334*scale,.367,shade(j%2?green:leaf,.87+.187*Math.sin(t)),8207,t);
      if(j%3===1){
        b(x+k,4.693,4.397,.014,.188,.017,green,wood);
        emit('inBlade',x+k,4.433-.15*scale,4.399,.146,.392,.136,green,8207,t);
      }
    }
    for(const side of [-.474,.474])b(x+side,4.492,4.141,.058,.062,.397,steel,metal);
  }
  for(const s of [-1,1]){
    const x=s*3.426;
    b(x,3.863,-10.663,1.067,.645,.45,pearl,metal);
    b(x,3.947,-10.898,.897,.494,.027,ink,metal);
    for(let j=0;j<11;j++)b(x,3.966+j*.043,-10.916,.861,.015,.024,steel,metal);
    for(const q of [-1,1]){
      b(x+q*.397,3.747,-10.673,.073,.109,.594,steel,metal);
      b(x+q*.397,3.508,-10.439,.069,.351,.091,jade,metal);
      b(x+q*.397,3.847,-10.641,.086,.023,.093,black,metal);
    }
    b(x-.576*s,3.171,-10.47,.052,1.958,.051,pearl,metal);
    b(x-.494*s,5.104,-10.47,.218,.049,.052,pearl,metal);
    for(let n=0;n<3;n++)b(x-.576*s,3.296+n*.697,-10.473,.071,.034,.063,steel,metal);
  }
  // Entry detail, key slots and a glazed notice frame between the doors.
  for(const q of [-1,1]){
    b(q*1.101,1.364,-.834,.064,.729,1.058,jade,wood);
    for(let i=-1;i<=1;i++){
      b(q*1.058,1.482,-.834+i*.314,.021,.501,.29,i===-1?wash:pearl,china);
      for(let n=0;n<4;n++)b(q*1.046,1.666+n*.067,-.834+i*.314,.009,n===3?.045:.018,.187,ink,metal);
    }
    for(const z of [.607,-2.21]){
      b(q*1.036,1.264,z,.031,.132,.224,bronze,brass);
      b(q*1.012,.877,z+.341,.023,.047,.026,black,metal);
    }
  }
  // A pair of contrasting bands let the long floor read from the street.
  for(const u of [-.796,.796])b(u,.002,-.194,.066,.005,7.421,ox,tile);
  b(0,.004,3.493,1.562,.005,.063,ox,tile);
  b(0,.004,-3.88,1.562,.005,.058,ox,tile);
}
