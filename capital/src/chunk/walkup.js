import {neighbours} from './linen-neighbours.js';
import {flat} from './walkup-flats.js';
import {laundry} from './laundry.js';
import {walkupFront} from './walkup-front.js';
// Two flats per landing over a street laundry. Local +v points into the
// front lane. All elevations and openings share the same metre coordinates.
import {frame} from './room-sites.js';
import {register} from './property.js';
import {stairs} from './public-halls.js';
import {kit,wood,parquet,tile,stone,metal,linen,brass,china,ink,mist,paper,steel,bronze,blue,honey,walnut,porcelain,rust,lamp,shade} from './room-kit.js';
const {PI,abs,hypot}=Math;
const plaster=[.62,.566,.445], moss=[.095,.228,.195], ruby=[.344,.069,.044],chalk=[.625,.638,.557],mosaic=stone|192;
const front=1.526,turn=-1.594,core=1.73,heel=-3.74,step=3.5;

// Fit a pair of flats to an existing five-storey shell. A trade can only
// occupy the ground floor if both the service and public doors lead outside.
// Never discard a car, lamp post or earlier lease to force a new address.
function survey(w){
  const D=w.data,home=w.interiors.find(f=>f.type==='home');
  if(!home)return;
  const candidates=[];
  for(const d of w.draws){
    if(d.mover||d.tenant||d.mesh!=='box')continue;
    for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
      if(D[i+5]!==17.5||D[i+6]!==15||D[i+4]<10.43||D[i+4]>11.36||abs(D[i+1]-10.18)>.025)continue;
      const a=D[i+3]+PI,y=D[i+1],half=D[i+4]/2;
      const [x,z]=frame(D[i],y,D[i+2],a).at(0,3.9);
      if(w.interiors.some(s=>hypot(s.x-x,s.z-z)<12))continue;
      candidates.push({...frame(x,y,z,a),lot:i,plotHalf:half,metres:hypot(x-home.x,z-home.z)});
    }
  }
  candidates.sort((a,b)=>a.metres-b.metres);
  for(const f of candidates){
    const {lot,plotHalf,a,y}=f;
    let upper,shop;
    const boxes=[];
    for(const d of w.draws){
      if(d.mover||d.mesh.startsWith('land'))continue;
      for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
        if(i===lot||abs(D[i]-f.x)>36||abs(D[i+2]-f.z)>36)continue;
        const h=D[i+1]-y,W=D[i+4],t=D[i+5],B=D[i+6];
        if(h>=17.488||h+t<.085||W>36||B>36)continue;
        const [u,v]=f.local(D[i],D[i+2]);
        if(!d.tenant&&d.mesh==='box'&&abs(u)<.005&&abs(D[i+3]+PI-a)<.0001){
          if(abs(v-3.7)<.007&&abs(h-4)<.005&&t===12.5&&abs(B-.24)<.005&&abs(W-plotHalf*1.68)<.025){upper=i;continue;}
          if(abs(v-3.68)<.007&&abs(h-.2)<.005&&t===3&&abs(B-.2)<.005&&abs(W-plotHalf*1.2)<.025){shop=i;continue;}
        }
        const c=abs(Math.cos(D[i+3]-a)),s=abs(Math.sin(D[i+3]-a));
        const r=(W*c+B*s)*.5,l=(W*s+B*c)*.5;
        boxes.push({l:u-r,r:u+r,b:v-l,f:v+l,lo:h,hi:h+t});
      }
    }
    if(upper==null||shop==null)continue;
    const blocked=(left,right,back,front,lo,hi)=>boxes.some(p=>
      p.l<right&&p.r>left&&p.b<front&&p.f>back&&p.lo<hi&&p.hi>lo);
    if(blocked(-plotHalf+.075,plotHalf-.075,-11.36,3.392,.082,17.48)
      ||blocked(2.51,4.39,3.54,8.78,.073,2.42)
      ||blocked(-.066,1.8,3.54,7.57,.073,2.452)
      ||blocked(-1.056,1.056,-13.135,-11.337,.073,2.419)
      ||blocked(-4.433,-2.895,5.621,7.16,.7,2.379))continue;
    // The left window can service a customer at either end. Avoid the
    // utility pole in front of some older shops. The return slot remains
    // fixed below the left end of the counter.
    const clearStop=x=>!blocked(x-.791,x+.791,3.849,7.211,.12,2.391);
    if(!clearStop(-4.083))continue;
    f.collection=clearStop(-3.312)?-3.312:-4.013;
    // In a tight light well frame the opening at an angle to the bed.
    // A head-on view at seated height otherwise lands on the next parapet.
    f.tightLane=blocked(.12,5.04,-15.73,-12.103,4.81,6.22);
    f.refit=(Math.round(plotHalf*1000)+3)%4;
    // A narrow back lane gives a view looking *along* it. Do not place a
    // camera in the facing shop simply to show the whole building.
    const safe=([u,v,h])=>!blocked(u-.776,u+.776,v-.776,v+.776,h-.772,h+.772);
    f.rearView=[[-3,-17,2.05,-158,-32,83],[-3,-14.38,2.05,-123,-21,79],[0,-12.395,1.58,-119,-6,82]].find(safe);
    f.frontView=[[-4.2,9.08,2.609,-31,-31,85],[-3.515,7.65,2.29,-32,-34,87],[.867,6.78,1.65,3,-31,88]].find(safe);
    if(!f.frontView||!f.rearView)continue;
    // Hold the inhabitable widths constant. The residual 156–621 mm goes
    // to the existing party walls. Neither neighbouring lot loses space.
    const thickness=plotHalf-5.059;
    D[lot+1]=y-.16;D[lot+5]=.16;
    D.set([tile|128|16384,.311,.328,.29,.15],lot+7);
    for(const [i,q] of [[upper,-1],[shop,1]]){
      const [X,Z]=f.at(q*(plotHalf-thickness*.5),-3.9);
      D.set([X,y,Z,a,thickness,17.5,15,stone|16384,...plaster,.15],i);
    }
    f.half=5.277;
    return f;
  }
}

function coreFrame(f,K){
  const {b,lit}=K,H=f.half;
  const fill=(l,r,h,t,a,z,c,m=stone)=>b((l+r)/2,h,(a+z)/2,r-l,t,z-a,c,m);
  // A through flat has frontage only at its ends. The stairs return under
  // the street opening, so the two entrances face the covered landing.
  fill(-core,core,0,17.46,heel-.143,heel,plaster);
  for(const q of [-1,1]){
    b(q*(core+.07),0,(heel+front)/2,.14,17.473,front-heel,plaster);
    b(q*core,0,2.563,.186,3.323,2.06,plaster,mosaic);
  }
  fill(-.071,.071,step-.183,14.17,-11.392,heel-.143,plaster);
  for(let i=0;i<=4;i++){
    const y=i*step;
    if(i){
      // Continuous floor around the opening, no invisible slab in the stair.
      const parquetFloor=i%2?parquet|128:tile|128,p=i%2?honey:chalk;
      fill(-H+.218,H-.218,y-.18,.18,-11.397,heel,p,parquetFloor);
      for(const s of [-1,1])b(s*(H-.218+core+.14)*.5,y-.18,(heel+front)*.5,H-.218-core-.14,.18,front-heel,p,parquetFloor);
      fill(-H+.218,H-.218,y-.18,.18,front,3.6,i%2?mist:chalk,mosaic);
      for(const q of [-1,1]){
        b(q*core,y,3.475,.191,3.321,.206,plaster,mosaic);
        b(q*core,y+2.529,2.523,.183,.79,1.876,plaster,mosaic);
        b(q*(core+.014),y+1.24,1.622,.176,.286,.091,ink,metal);
        b(q*(core+.014),y+1.445,1.674,.112,.031,.017,bronze,brass);
      }
    }
    lit(0,y+3.241,2.491,.977,.045,.122,lamp,1.901);
    if(i===4){
      // At the last landing a railing replaces the next upward flight.
      for(let j=0;j<11;j++)b(.112+j*.154,y,front,.031,1.037,.031,ruby,metal);
      b(.869,y+1.031,front,1.711,.054,.075,walnut);
      break;
    }
    fill(-core,core,y+1.55,.2,heel,turn,mist,mosaic);
    stairs(f,K,.867,y,front,1.708,step/2,front-turn,-1);
    stairs(f,K,-.867,y+step/2,turn,1.708,step/2,front-turn,1);
    // Terrazzo wainscot, a red handrail and familiar landing light.
    fill(-core,core,y+1.752,1.016,heel,heel+.036,shade(moss,.72+i*.113),mosaic);
    fill(-core,core,y+2.769,.035,heel,heel+.049,ruby,metal);
    b(0,y+3.878,heel+.052,1.347,.186,.106,steel,metal);
    lit(0,y+3.912,heel+.109,1.288,.106,.024,[.74,.82,.859],1.858);
    for(let j=0;j<=i;j++)b((j-i*.5)*.135,y+3.111,heel+.023,.079,.324,.044,ruby,metal);
  }
}

function rear(f,K){
  const {b,cyl,lit}=K,H=f.half;
  // Rear opening serves linen pickups on the ground. Upstairs the pipes
  // stay in line and the bedroom always has a real opening to the lane.
  for(const q of [-1,1]){
    const a=H-.218;
    b(q*(a+1.08)/2,0,-11.273,a-1.08,3.328,.222,moss,mosaic);
    b(q*1.129,0,-11.366,.111,2.618,.146,steel,metal);
    for(let j=0;j<4;j++)b(q*(1.327+j*.111),.12,-11.419,.066,2.203,.101,ink,metal);
    for(let i=1;i<=4;i++){
      const y=i*step, mid=(a+.075)/2,span=a-.075;
      b(q*mid,y,-11.254,span,.891,.281,chalk,mosaic);
      b(q*mid,y+2.547,-11.254,span,.781,.281,plaster,mosaic);
      b(q*mid,y+.885,-11.267,span,.081,.348,mist,stone);
      b(q*.481,y+.966,-11.252,.831,1.588,.251,mist,mosaic);
      b(q*(a-.423),y+.966,-11.252,.853,1.588,.251,plaster,mosaic);
      for(let j=0;j<5;j++)b(q*(.906+(a-1.771)*j/4),y+.962,-11.276,.051,1.587,.084,steel,metal);
      b(q*mid,y+2.073,-11.28,span-1.628,.043,.091,steel,metal);
      b(q*mid,y+2.549,-11.439,span-1.207,.067,.54,shade(moss,.69+.14*i),metal);
      if((i+q)%3!==0){
        b(q*.477,y+1.017,-11.61,.781,.529,.357,chalk,metal);
        for(let j=0;j<6;j++)b(q*.465,y+1.1+.061*j,-11.798,.577,.031,.027,steel,metal);
        for(const s of [-1,1])b(q*.483+.304*s,y+.962,-11.596,.061,.067,.456,ink,metal);
      }
    }
    cyl(q*(H-.305),.013,-11.492,.102,17.473,mist);
    for(let j=0;j<9;j++)b(q*(H-.305),.483+j*1.99,-11.48,.131,.034,.239,steel,metal);
  }
  b(0,2.615,-11.243,2.171,.706,.281,plaster,mosaic);
  b(0,2.752,-11.51,3.252,.076,1.029,moss,metal);
  lit(0,2.711,-11.716,1.117,.039,.075,lamp,2.015);
}

function lobby(f,K){
  const {b,lit}=K;
  // Keep the residential door open to the stairs but separate from trade.
  b(0,2.528,3.492,3.464,.793,.21,moss,mosaic);
  b(-.833,.006,3.481,1.622,2.523,.199,ruby,metal);
  for(let i=0;i<8;i++){
    const x=-1.185+(i%2)*.684,y=.627+Math.floor(i/2)*.289;
    b(x,y,3.614,.668,.279,.113,steel,metal);
    b(x,y+.157,3.68,.376,.032,.031,ink,metal);
    b(x,y+.054,3.679,.181,.067,.023,paper,linen);
  }
  b(-.862,1.929,3.607,1.348,.254,.117,ink,metal);
  lit(-1.009,1.983,3.672,.828,.151,.017,[.371,.738,.592],1.21);
  for(const x of [.008,1.668])b(x,.001,3.482,.064,2.564,.238,ink,metal);
  b(.887,2.602,3.611,1.571,.304,.065,ink,metal);
  for(let j=0;j<8;j++)b(.285+j*.168,2.666,3.649,.062,.178,.022,j<4?mist:rust,metal);
  b(.088,3.036,3.607,3.572,.076,.861,steel,metal);
  lit(.823,2.988,3.875,1.248,.042,.089,lamp,1.814);
  f.mark('residential mailboxes',-.879,3.695,1.121);
}

function unit(f,K,i,q){
  const y=step*i,half=f.half-.218;
  const block=(x,h,v,w,t,d,c,m=wood)=>K.b(q*x,y+h,v,w,t,d,c,m);
  const side=q===1?'B':'A',c=[blue,walnut,moss,ruby][(i+(q===1?0:2))%4];
  // An inset door off the shared front balcony. The glazed screen slides
  // into a pocket rather than across the narrow front room.
  block(2.144,0,1.451,.544,2.472,.144,c);
  block((half+4.26)/2,0,1.451,half-4.26,2.472,.144,c);
  block((half+1.87)/2,2.47,1.451,half-1.87,.851,.151,plaster,mosaic);
  for(const u of [2.423,4.249])block(u,0,1.528,.049,2.506,.073,steel,metal);
  block(4.559,1.321,1.546,.299,.154,.052,bronze,brass);
  block(4.556,.004,1.348,.022,2.272,.05,walnut);
  // Stack wet rooms against the demising wall, on the back of the core.
  // The sleeping room takes light from the service lane.
  block(1.819,0,-4.496,.126,3.322,1.231,plaster,mosaic);
  block(1.819,2.412,-5.957,.126,.909,1.691,plaster,mosaic);
  block(.946,0,-6.858,1.751,3.32,.126,plaster,mosaic);
  block(.934,.004,-5.333,1.714,.018,2.875,mist,tile|128);
  block(.503,.004,-5.076,.607,.78,1.131,c);
  block(.503,.786,-5.076,.638,.053,1.161,porcelain,china);
  block(.13,1.075,-5.076,.094,1.074,.979,steel,metal);
  block(1.235,.036,-4.198,.418,.414,.557,porcelain,china);
  block(.5,.585,-6.658,.054,1.552,.053,steel,metal);
  block(.5,2.067,-6.551,.178,.044,.244,steel,metal);
  block(1.228,0,-7.213,2.311,3.322,.162,plaster,stone);
  // Keep a 1.85 m bedroom opening, set the screen in its closed pocket.
  block(4.652,0,-7.213,.814,3.32,.166,c);
  block(1.364,.029,-7.313,1.902,2.426,.037,c);
  block(3.312,2.459,-7.213,1.867,.862,.17,c);
  f.property.units.push({id:f.property.id+'-'+(i+1)+side,level:i+1,side,door:f.at(q*3.336,1.451),
    rise:y,kitchen:f.at(q*4.68,-5.23),bed:f.at(q*1.467,-9.031),outlook:'service lane',entry:'front balcony'});
  flat(f,K,i,q,f.property.units.at(-1));
}

function visits(w,f){
  const U=.867;
  f.route=[[3.45,7.96],[3.45,4.36],[3.45,2.445],[3.45,-6.45],[0,-6.45],[0,-9.77]];
  // Climb the same stair on each flight. Alternate turns at the front
  // and back of the core. Each address has its own final line of sight.
  const flats=f.apartmentTours=[];
  const path=[[U,6.78,0]];
  for(let i=1;i<=4;i++){
    const y=i*step,lower=y-step,half=y-step*.5;
    path.push([U,front,lower],[U,turn,half],[U,-2.647,half],[-U,-2.647,half],
      [-U,turn,half],[-U,front,y],[-U,2.464,y]);
    for(const side of ['B','A']){
      const home=f.property.units.find(u=>u.level===i+1&&u.side===side);
      const q=side==='B'?1:-1,door=f.local(...home.door);
      const key='flat-'+(i+1)+side.toLowerCase();
      const route=[...path,[door[0],2.464,y],[...door,y],[q*3.336,.144,y],[q*3.336,-2.571,y]];
      flats.push({key,route,unit:home.id,title:'Flat '+(i+1)+side+' · '+home.plan});
      const [x,z]=f.at(...route.at(-1));
      const shot=w.shotsExtra[key]={x,z,y:f.y+y+1.65,yaw:f.a*180/PI-q*161,pitch:9,
        fov:75,dist:0,indoor:true,mood:'day'};
      w.walkSpots.push(shot);
    }
    path.push([U,2.464,y]);
  }
  f.upperFloor=step; f.upperRoute=flats[0].route;
  const presets={
    laundry:[3.45,7.96,1.65,0,-7,76],'laundry-in':[3.45,2.445,1.565,0,6,77],
    'laundry-back':[0,-9.77,1.65,170,5,76],...f.special,
    lanehouse:f.frontView,
    serviceyard:f.rearView,
    entryhall:[U,6.78,1.65,0,-4,64],windowdesk:[3.379,-2.582,step+1.65,-161,10,75],
    gallerydoor:[-.771,2.469,step+1.587,-86,2,74],skyflat:[-3.455,-.532,15.59,4,8,79],
    rearbed:[3.335,-6.824,step+1.54,31,9,75],
    cookline:[3.143,-3.262,step+1.571,-26,10,75],
    sill:[2.754,-9.782,4.883,f.tightLane?-46:5,f.tightLane?3:2,76],highsill:[-2.89,-9.765,15.62,-10,1,75],
    twins:[-3.336,-6.862,step+1.535,-32,8,78],shelves:[-3.387,1.054,2*step+1.595,19,9,75]
  };
  f.looks=[];
  for(const [id,[u,v,y,a,pitch,fov]] of Object.entries(presets)){
    const [x,z]=f.at(u,v),key=w.shotsExtra[id]?'court-'+id:id;
    const shot=w.shotsExtra[key]={x,z,y:f.y+y,yaw:f.a*180/PI+a,pitch,fov,dist:0,mood:'day',indoor:true};
    w.walkSpots.push(shot);
    if(!f.keys.includes(key))f.looks.push({id,key});
  }
}

export function walkup(w,batches,start){
  const f=survey(w);
  if(!f)return start;
  const S={type:'laundry',H:17.5,biome:'city',accent:moss,wall:plaster,flip:1,variant:2,offset:3.45};
  const K=kit(f,49,S);
  Object.assign(f,{type:S.type,title:'Linen Court · Laundry',layout:'two homes per landing',
    keys:['laundry','laundry-in','laundry-back'],volume:{center:-3.9,w:2*f.plotHalf,back:-11.4,H:17.5}});
  register(f,'city',f.title,S);
  f.property.note='Laundry · eight flats above a private entrance';
  f.property.units=[];
  f.property.footprint={width:f.plotHalf*2,depth:15,storeys:5};
  f.property.rearAccess=f.at(0,-11.365);
  coreFrame(f,K);rear(f,K);lobby(f,K);walkupFront({...f,half:f.plotHalf},K);laundry(f,K);
  for(let i=1;i<=4;i++)for(const q of [-1,1])unit(f,K,i,q);
  const light=(x,y,z,r,col,p)=>K.point(x,y,z,r,col,p);
  light(-3.116,3.017,-1.15,5.66,[1,.834,.641],2.312);
  light(3.091,3.012,-1.233,5.363,[1,.92,.86],2.221);
  light(2.569,3.011,-7.722,5.443,[.846,.924,1],2.51);
  light(-2.721,3.012,-7.2,5.548,[1,.936,.894],2.4);
  f.lights=new Float32Array(K.lamps);delete f.mark;
  for(let i=1;i<=4;i++){
    const h=i*step,lit=kit(f,i,S);
    for(const side of [-1,1]){
      lit.point(3.297*side,h+2.942,-1.202,6.947,[1,.891,.733],2.188);
      lit.point(2.812*side,h+2.964,-8.008,5.397,[1,.855,.698],2.341);
    }
    (w.lampZones??=[]).push({x:f.x,y:f.y+h,z:f.z,volume:f.volume,local:f.local,lights:new Float32Array(lit.lamps)});
  }
  visits(w,f);
  w.places.push([f.title,...f.at(3.45,4.176),'laundry']);
  w.interiors.push(f);
  for(const {mesh,near,rows} of K.groups.values()){
    w.draws.push({mesh,near,first:start/12,count:rows.length/12,x:f.x,y:f.y+8,z:f.z+3.91,r:18,tenant:true});
    batches.push(rows);start+=rows.length;
  }
  w.linenCourt=f.property.id;
  return neighbours(w,f,batches,start);
}
