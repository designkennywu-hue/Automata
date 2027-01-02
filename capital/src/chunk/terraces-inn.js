// The inn retains the original four-storey plot and hipped roof above the
// tram reversal. All floor levels are relative to its 69 mm stone threshold.
import {lay,MESH} from '../meshes.js';
import {frame} from './room-sites.js';
import {register} from './property.js';
import {stairs} from './public-halls.js';
import {kit,wood,parquet,linen,brass,stone,tile,metal,china,ink,walnut,honey,bronze,
  green,blue,lamp,steel,paper,mist,porcelain,rust,shade} from './room-kit.js';
const {PI,sin,cos}=Math;
const painted=tile|192, chalk=[.782,.716,.594],gold=[.492,.322,.141],
  sand=[.528,.448,.332], slate=[.126,.157,.19],oyster=[.409,.484,.453],
  fern=[.066,.173,.12],cobalt=[.036,.099,.189],ox=[.259,.047,.037],
  levels=[0,3.4,6.4,9.4,12.4],door=.224,core=1.164,left=1.975,right=3.525,
  run=2.754,heel=run*.5,landing=2.274,upper=levels[1],start=6.065;


// A true opening with a deep sill, timber frame, meeting stile and operable
// side shutters. The centre has no opaque block behind the joinery.
function elevation(K,Y,H,front,level){
  const {b}=K, q=front?1:-1, face=q*3.39;
  const apertures=front
    ?level?[[-3,1.294,.358],[-.39,1.364,.358],[2.81,1.247,.961]]
           :[[-2.558,2.216,.636],[door,1.924,0],[2.875,1.303,1.018]]
    :[[-3.142,1.139,1.654],[-.263,1.422,.927],[2.79,1.17,1.972]];
  const yHead=level?2.479:2.716;
  const pier=(a,e,y,h)=>{
    if(h>.0001&&e-a>.0001)b((a+e)/2,Y+y,face,e-a,h,.22,level&&front?oyster:chalk,level&&front?painted:stone,0,.641,680);
  };
  let old=-4.5;
  for(const [x,w,sill] of apertures){
    const a=x-w/2,e=x+w/2,h=yHead-sill;
    pier(old,a,0,H);pier(a,e,0,sill);pier(a,e,yHead,H-yHead);
    old=e;
    const entry=!sill;
    for(const s of [-1,1]){
      const u=x+s*w/2;
      b(u+s*.069,Y+sill-.044,q*3.522,.145,h+.089,.131,level?sand:gold,stone);
      b(u-s*.036,Y+sill,q*3.424,.069,h,.099,entry?fern:porcelain,wood);
      if(front&&level>0&&x<1){
        // Louvered leaves are folded outside the reveal. Skip the fine
        // strips before the midrange mouldings and balcony are culled.
        const width=.406;
        const center=u+s*(.171+width*.5), tilt=s*(level===1?.163:.046);
        b(center,Y+sill,3.576,width,h-.013,.053,level===2?blue:fern,wood,tilt);
        for(const edge of [-1,1])
          b(center+edge*.184,Y+sill,3.611-edge*.184*sin(tilt),.037,h,.047,slate,wood,tilt);
        for(let i=0;i<12;i++)
          b(center+.004,Y+sill+.096+i*(h-.144)/12,3.609,width-.07,.024,.029,shade(fern,.67),wood,tilt,.18,47);
      }
    }
    b(x,Y+yHead-.012,q*3.538,w+.344,.127,.163,sand,stone);
    b(x,Y+yHead+.113,q*3.581,w+.414,.044,.227,chalk,stone);
    if(entry){
      b(x,Y+2.377,3.41,w,.088,.121,fern,wood);
      for(let k=-3;k<=3;k++)b(x+.225*k,Y+2.46,3.408,.027,.251,.058,fern,wood);
      b(x,Y+2.46,3.364,w-.136,.248,.018,blue,metal);
      continue;
    }
    b(x,Y+sill-.094,q*3.478,w+.375,.093,.421,sand,stone);
    const glazed=level===0&&front&&x>1||!front&&x<-1;
    if(glazed)b(x,Y+sill+.018,q*3.388,w-.119,h-.046,.028,slate,metal);
    b(x,Y+sill+h*.727,q*3.423,w-.132,.058,.093,porcelain,wood);
    if(!front||x>1||!level)b(x,Y+sill,q*3.419,.044,h,.08,porcelain,wood);
    if(front&&x<1&&level){
      for(let s of [-1,1]){
        b(x+s*(w/2-.13),Y+sill+.046,3.27,.159,h-.065,.122,level===3?mist:paper,linen);
        for(let i=-1;i<=1;i++)b(x+s*(w/2-.14)+i*.04,Y+sill+.062,3.193,.025,h-.083,.042,chalk,linen);
      }
    }
  }
  pier(old,4.5,0,H);
}

function balustrade(K,u,Y,L,depth,colour){
  const {b,cyl,emit}=K,z=3.5+depth;
  b(u,Y-.183,3.48+depth/2,L,.172,depth+.099,sand,stone);
  b(u,Y-.139,z,L+.068,.071,.138,chalk,stone);
  for(const s of [-1,1]){
    const x=u+s*(L/2-.057);
    b(x,Y-.011,z,.078,1.051,.08,ink,metal);
    cyl(x,Y+1.035,z,.104,.052,bronze,brass);
    b(x,Y+.968,3.5+depth/2,.048,.068,depth,ink,metal);
    for(let i=0;i<depth/.152;i++)b(x,Y,3.546+i*.145,.022,.976,.023,ink,metal);
  }
  for(const h of [.085,.741,.944])b(u,Y+h,z,L-.082,.041,.043,ink,metal);
  b(u,Y+.976,z,L,.045,.062,colour,metal);
  const n=Math.round(L/.33);
  for(let j=0;j<n;j++){
    const x=u+(j+.5-n/2)*(L-.134)/n;
    for(const s of [-1,1])b(x+s*.086,Y+.111,z,.017,.835,.021,ink,metal,0,.34,132);
    emit('ring',x,Y+.31,z,.246,.246,.026,ink,metal,0,.413,96);
    b(x,Y+.78,z,.05,.16,.05,bronze,brass,0,.47,66);
  }
  for(let k=0;k<Math.ceil(L/1.56);k++){
    const x=u+(k+.5-Math.ceil(L/1.56)*.5)*L/Math.ceil(L/1.56);
    b(x,Y-.429,3.63,.228,.242,.267,sand,stone);
    b(x,Y-.319,3.73,.259,.145,Math.min(.5,depth),gold,stone);
  }
}

function fabric(f,K){
  const {b,emit,cyl,lit,plant}=K;
  b(0,-.308,0,9,.308,7,honey,parquet);
  emit('inRamp',door,-.068,3.916,1.955,.07,.852,sand,stone);
  for(let j=0;j<4;j++){
    const y=levels[j],h=levels[j+1]-y, H=h-.166;
    elevation(K,y,H,true,j);elevation(K,y,H,false,j);
    for(let q of [-1,1]){
      if(!j&&q<0){
        b(-4.389,y,-2.965,.222,H,.63,chalk,stone);
        b(-4.389,y,1.25,.222,H,4.06,chalk,stone);
        b(-4.389,y+2.387,-1.715,.222,H-2.387,1.87,chalk,stone);
      }else b(4.389*q,y,0,.222,H,6.56,chalk,stone);
      if(j||q>0)b(4.515*q,y,0,.062,.291,6.774,sand,stone);
      if(j||q>0)b(4.536*q,y+.267,0,.097,.066,6.877,gold,stone);
      for(let s of [-1,1]){
        for(let k=0;k<4;k++)b(4.42*q,y+.042+k*.376,3.353*s,.219,.337,k%2?.418:.264,sand,stone);
      }
    }
    // The stair serves one address per upper landing, on the east side.
    // Close the core to the west behind a door that opens onto the landing.
    b(core,y,-.894,.146,H,4.766,levelColour(j),stone);
    b(core,y+2.478,2.386,.146,H-2.478,1.794,walnut,wood);
    for(let s of [-1,1])b(core,y,2.386+s*.853,.219,2.49,.08,walnut,wood);
    if(j<3){
      const half=h/2;
      stairs(f,K,right,y,heel,1.484,half,run,-1);
      stairs(f,K,left,y+half,-heel,1.484,half,run,1);
      b(2.759,y+half-.165,-(3.5+heel)*.5,3.482,.165,3.5-heel,slate,tile|64);
      b(2.769,y+h-.166,(3.5+heel)*.5,3.462,.166,3.5-heel,slate,tile|64);
      b(-1.731,y+h-.166,0,5.538,.166,7,j===2?oyster:honey,parquet);
      // Close the exterior courses only. Keep the stair well hollow.
      b(4.398,y+H,(heel-3.28)*.5,.204,.166,3.28+heel,slate,stone);
      b(2.665,y+H,-3.39,3.254,.166,.22,chalk,stone);
      b(2.718,y+h,heel-.013,.065,1.031,.062,ink,metal);
      if(j===2)b(3.421,y+h+.978,heel-.014,1.392,.053,.063,walnut,wood);
      if(j===2)for(let i=0;i<9;i++)b(2.825+i*.159,y+h,heel-.015,.024,1.005,.027,ink,metal);
    }else b(0,y+H,0,9,.166,7,chalk,stone);
    for(const q of [-1,1]){
      b(0,y+H,q*3.533,9.172,.132,.165,sand,stone);
      b(0,y+H+.13,q*3.566,9.233,.041,.227,chalk,stone);
      b(q*4.468,y+.012,3.644,.068,h-.024,.067,slate,metal);
    }
    if(j===1)balustrade(K,-1.634,y,5.429,.873,bronze);
    if(j>1)for(const u of [-3,-.39])balustrade(K,u,y,1.789,j===3?.377:.523,bronze);
    if(j===1||j===3)plant(-3.578,y,3.686,.563,cobalt);
  }
  // Stone console, paired lamps and bronze bell outside the single entrance.
  for(const s of [-1,1]){
    const x=door+s*1.294;
    b(x,1.888,3.585,.129,.283,.155,ink,metal);
    b(x,2.089,3.73,.063,.065,.305,ink,metal);
    cyl(x,1.812,3.84,.158,.338,bronze,brass);
    lit(x,1.849,3.878,.153,.212,.108,lamp,2.8);
  }
  b(1.551,1.231,3.618,.169,.206,.042,bronze,brass);
  b(1.553,1.267,3.653,.08,.072,.041,ink,metal);
  b(2.801,.261,3.573,1.451,.295,.26,walnut,wood);
  for(let i=0;i<4;i++)plant(2.32+i*.333,.55,3.592,.522,i%2?blue:rust);
}
function levelColour(j){return [oyster,fern,ox,cobalt][j];}

function entry(f,K){
  const {b,emit,cyl,lit,plant}=K;
  // Opening to the west lane doubles as a service door. Avoid extending
  // the door swing into the lane. Inside the pantry it slides north.
  for(const s of [-1,1])b(-4.415,0,-1.714+s*.932,.397,2.403,.102,fern,wood);
  b(-4.392,2.345,-1.714,.399,.116,2.038,sand,stone);
  b(-4.263,0,-2.962,.091,2.33,.61,fern,wood);
  emit('inRamp',-4.858,-.068,-1.714,1.811,.069,.718,sand,stone,-PI/2);
  f.mark('service door',-4.498,-1.714);

  // Recessed fanlight with a stone archivolt around the public entrance.
  emit('inArch',door,2.368,3.613,2.176,.726,.29,sand,stone);
  for(let i=-3;i<=3;i++){
    const a=i*.361;
    const x=door+sin(a)*.983,y=2.357+cos(a)*.634;
    b(x,y,3.635,.118,.064,.091,i?gold:chalk,stone);
  }
  b(door,2.909,3.541,1.045,.286,.073,fern,wood);
  K.plaque(door,2.939,3.609,.893,3,gold);
  // The first floor oriel projects a little further than its neighbours.
  const z=4.023,x=-3;
  for(const s of [-1,1]){
    b(x+s*.667,upper+.254,z,.068,2.141,.971,chalk,wood);
    b(x+s*.587,upper+.279,z+.444,.073,2.125,.091,fern,wood);
    b(x+s*.393,upper+.287,z+.447,.033,2.12,.063,porcelain,wood);
  }
  b(x,upper+.181,z,1.484,.135,1.051,sand,stone);
  b(x,upper+.194,z+.424,1.303,.472,.147,oyster,painted);
  b(x,upper+2.332,z,1.617,.152,1.15,sand,stone);
  b(x,upper+2.478,z,1.681,.076,1.184,bronze,brass);
  b(x,upper+1.998,z+.461,1.201,.061,.084,chalk,wood);
  for(const s of [-1,1]){
    cyl(x+s*.474,upper-.357,3.956,.155,.546,gold,stone);
    b(x+s*.476,upper-.403,3.709,.176,.186,.601,gold,stone);
  }
  plant(-3,upper+.32,3.858,.447,ox);
  // A bronze rose and a contrasting ceramic medallion at bell height.
  b(-.864,1.344,3.594,.362,.409,.081,cobalt,painted);
  emit('disc',-.864,1.417,3.644,.235,.235,.037,paper,china);
  emit('disc',-.864,1.451,3.666,.165,.165,.031,bronze,brass);
  lit(-.864,1.376,3.653,.283,.018,.027,[.758,.503,.205],1.7);
}

function stepRoute(to){
  const p=[[door,start,0],[door,3.33,0],[door,landing,0]];
  for(let j=0;j<to;j++){
    const y=levels[j],next=levels[j+1],mid=(y+next)*.5;
    p.push([right,landing,y],[right,heel,y],[right,-heel,mid],[right,-landing,mid],
      [left,-landing,mid],[left,-heel,mid],[left,heel,next],[left,landing,next]);
  }
  return p.concat([[.126,landing,levels[to]],[-1.201,2.145,levels[to]]]);
}
function visits(w,f){
  f.route=[[door,start],[door,3.146],[door,1.458],[.071,-.824],[.071,-2.215]];
  f.upperFloor=upper;f.upperRoute=stepRoute(1);
  f.apartmentTours=[
    {key:'windowdesk',title:'2 · Caretaker’s flat',route:f.upperRoute},
    {key:'clayroom',title:'3 · Potter’s room',route:stepRoute(2)},
    {key:'pressroom',title:'4 · Vintner’s room',route:stepRoute(3)}
  ];
  const views={
    innhouse:[door,start,1.65,0,-10,72],
    breakfast:[.136,2.469,1.563,41,11,81],
    scullery:[.071,-2.215,1.65,71,24,71],
    entryhall:[door,start,1.65,0,-8,76],
    windowdesk:[-1.201,2.145,upper+1.65,114,18,74],
    clayroom:[-1.201,2.145,6.4+1.65,28,12,78],
    pressroom:[-1.201,2.145,9.4+1.65,33,11,77],
    guestwalk:[4.05,8.69,1.681,22,-12,78],
    upperhill:[-6.11,14.76,3.321,-23,-10,70],
    dawnview:[-.19,2.504,upper+1.541,174,5,74],
    hipped:[-9.65,19.53,17.011,-26,26,70],
    innsteps:[3.508,2.34,1.68,1,-9,71],
    desk:[-2.863,1.923,upper+1.84,177,22,73],
    guestbath:[-1.701,-2.044,6.4+1.552,90,18,75],
    pottable:[-.873,2.524,1.482,51,17,70],
    kitchenette:[-2.064,1.108,upper+1.477,69,7,78],
    keeper:[-2.266,1.767,upper+1.628,-36,9,75],
    innservice:[-7.339,-.38,1.69,-66,4,77]
  };
  f.looks=[];
  for(const [key,[u,v,h,yaw,pitch,fov]] of Object.entries(views)){
    const [x,z]=f.at(u,v);
    const cam=w.shotsExtra[key]={x,y:f.y+h,z,dist:0,yaw,pitch,fov,mood:'dawn',indoor:v<3.48&&u>-4.5};
    w.walkSpots.push(cam);
    if(!f.keys.includes(key))f.looks.push({key,id:key});
  }
}

export function terracesInn(w,batches,first){
  const f=frame(-70.5,19.099,6612.5,0),S={biome:'oldtown',type:'inn',offset:door,H:12.4,
    accent:fern,wall:chalk,flip:1,variant:1,frontEdge:3.39};
  Object.assign(f,{type:'inn',title:'Olaria · Terraces inn',keys:['innhouse','breakfast','scullery'],
    volume:{w:9,center:0,d:7,H:12.4,back:-3.5},layout:'Breakfast room, private flat and two guest suites'});
  register(f,'oldtown',f.title,S);
  f.property.housing=['Inn caretaker’s flat','Rent'];
  f.property.note='Front stair to the upper rooms · linen and pantry deliveries from the west lane';
  const K=kit(f,83,S);
  fabric(f,K);entry(f,K);breakfast(f,K);
  for(let j=1;j<=3;j++)suite(f,K,j);
  visits(w,f);
  for(let j=0;j<4;j++){
    const L=kit(f,j,S);
    for(const [x,v] of [[-2.453,1.767],[-1.582,-1.731],[2.795,2.36],[2.6,-2.38]]){
      L.point(x,levels[j]+(j?2.329:2.638),v,4.74,x>0?[1,.727,.48]:[1,.824,.659],x>0?1.93:2.38);
    }
    const lights=new Float32Array(L.lamps);
    if(!j)f.lights=lights;
    else (w.lampZones??=[]).push({x:f.x,y:f.y+levels[j],z:f.z,volume:f.volume,local:f.local,lights});
  }
  delete f.mark;
  w.places.push([f.title,...f.at(door,start),'innhouse']);
  w.interiors.push(f);
  for(const {mesh,near,rows} of K.groups.values()){
    w.draws.push({mesh,near,first:first/12,count:rows.length/12,x:f.x,y:f.y+6.2,z:f.z,r:10.3,tenant:true});
    batches.push(rows);first+=rows.length;
  }
  return first;
}

// Round marble tops and low seats around the breakfast banquette. The
// ceramics and bottled preserves come from the two trades at the stop.
function setting(K,x,y,z,s){
  const {b,cyl,emit,mug}=K;
  b(x,y,z,.314,.006,.415,shade(paper,.844),linen);
  for(const [w,h,c] of [[.246,.007,porcelain],[.225,.013,cobalt],[.209,.02,chalk]])
    emit('inDish',x,y+h,z,w,.016,w,c,china);
  b(x+.109*s,y+.009,z,.059,.009,.172,ox,linen);
  b(x+.104*s,y+.021,z,.018,.01,.171,steel,metal);
  cyl(x-.013,y+.018,z+.175*s,.116,.014,blue,china);
  mug(x-.015,y+.031,z+.175*s,porcelain);
  for(let i=-1;i<=1;i++){
    const a=i*.52;
    emit('inFruit',x+sin(a)*.122,y+.032,z+cos(a)*.061-.044,.072,.059,.071,[.518,.233,.058],linen,a);
  }
}
// A continuous steam-bent top rail. The double return follows the outer
// spindles, with a bevel around both rims to catch a line of window light.
function bentwood(){
  if(MESH.inBowRail)return;
  const faces=[],profile=[[.249,.11],[.258,0],[.293,0],[.302,.11],[.302,.89],[.293,1],[.258,1],[.249,.89]];
  const ring=a=>profile.map(([r,y])=>[r*cos(a),y,r*sin(a)]);
  function quad(a,b,c,d){
    const [x,y,z]=b.map((v,i)=>v-a[i]),[X,Y,Z]=d.map((v,i)=>v-a[i]);
    const n=[y*Z-z*Y,z*X-x*Z,x*Y-y*X],L=Math.hypot(...n);
    faces.push({P:[a,b,c,d],N:Array(4).fill(n.map(x=>x/L))});
  }
  let prev=ring(-1.079);
  for(let j=1;j<=14;j++){
    const next=ring(1.079*(j/7-1));
    for(let i=0;i<8;i++){
      const k=(i+1)%8;
      quad(prev[i],prev[k],next[k],next[i]);
    }
    if(j===1)for(let i=1;i<=3;i++)quad(prev[i-1],prev[8-i],prev[7-i],prev[i]);
    if(j===14)for(let i=1;i<=3;i++)quad(next[i-1],next[i],next[7-i],next[8-i]);
    prev=next;
  }
  lay('inBowRail',faces);
}
function morning(K,z,i){
  bentwood();
  const {b,cyl,emit,plant,pendant}=K,x=-2.861;
  cyl(x,0,z,.416,.046,slate);
  cyl(x,.042,z,.116,.613,bronze,brass);
  cyl(x,.614,z,.323,.077,ink,metal);
  cyl(x,.679,z,.96,.035,bronze,brass);
  cyl(x,.714,z,.952,.038,chalk,stone);
  for(const s of [-1,1]){
    setting(K,x+s*.236,.752,z,s);
    for(const rear of [-1,1]){
      cyl(-2.108+s*.189,.006,z+.189*rear,.043,.433,walnut,wood);
    }
    cyl(-1.901,.411,z+.206*s,.041,.434,honey,wood);
  }
  // Bow-back chair with a rush seat. The spindles follow the arc.
  emit('inSeat',-2.092,.395,z,.497,.089,.501,ox,linen);
  for(let j=-3;j<=3;j++){
    const a=j*.311;
    const u=-2.074+.275*cos(a),v=z+.277*sin(a);
    cyl(u,.468,v,.023,.361,honey,wood);
  }
  emit('inBowRail',-2.074,.814,z,1,.086,1,walnut,wood);
  if(i)plant(x,.76,z,.165,cobalt);
  else K.bottle(x,.756,z,green,.569);
  pendant(x,2.18,z,3.234,i?1:0);
}
function washLine(f,K){
  const {b,cyl,emit,lit,print,bottle,books,plant,mug}=K;
  // The pass separates clean service from the rear delivery aisle. Leave
  // a full-width opening to the west lane and a clear turn behind it.
  b(-2.869,0,-.679,2.798,1.004,.378,fern,wood);
  b(-2.868,.985,-.679,2.814,.071,.479,sand,stone);
  b(-2.879,2.034,-.679,2.793,1.187,.18,oyster,painted);
  for(const q of [-4.173,-1.537])b(q,1.032,-.683,.093,1.036,.119,walnut);
  for(let j=0;j<3;j++){
    const x=-3.888+j*.371;
    for(let i=0;i<3+j;i++)emit('inDish',x,1.056+.019*i,-.646,.234,.029,.234,i%2?chalk:blue,china);
  }
  mug(-1.901,1.056,-.652);
  plant(-2.439,1.056,-.647,.32,ox);
  lit(-2.821,2.018,-.703,2.572,.016,.051,lamp,1.48);
  f.mark('dish return',-1.684,-.63,1.056);
  // Marble drainboard around the inset sink.
  K.counter(-2.547,-2.928,3.137,.585,.913,fern,chalk);
  b(-2.52,.918,-3.251,3.246,.504,.05,paper,tile);
  b(-1.834,.914,-2.943,.658,.014,.43,steel,metal);
  b(-1.834,.929,-2.943,.575,.007,.341,ink,metal);
  b(-1.834,.938,-2.943,.43,.005,.226,slate,metal);
  for(let i=0;i<6;i++)b(-2.589+.073*i,.913,-2.941,.023,.014,.447,mist,metal);
  cyl(-1.837,.929,-3.17,.042,.371,steel);
  b(-1.837,1.256,-3.037,.045,.042,.281,steel,metal);
  cyl(-1.837,1.207,-2.92,.043,.079,steel);
  f.mark('wash basin',-1.81,-2.91,.929);
  // Coffee boiler, brass taps, stacked demitasse and stoneware preserve jars.
  b(-3.647,.914,-2.907,.72,.086,.516,ink,metal);
  b(-3.649,.993,-3.067,.674,.354,.213,ox,metal);
  b(-3.652,1.257,-2.924,.71,.217,.47,ox,metal);
  b(-3.646,1.29,-2.675,.649,.13,.04,bronze,brass);
  for(const x of [-3.787,-3.508]){
    cyl(x,1.137,-2.795,.113,.142,steel);
    b(x+.055,1.193,-2.686,.027,.043,.234,ink,metal,.57);
    mug(x,1.003,-2.801);
    mug(x,1.476,-2.914,blue);
  }
  cyl(-3.107,.918,-2.996,.251,.42,walnut,wood);
  cyl(-3.107,1.331,-2.996,.267,.051,bronze,brass);
  for(let i=0;i<2;i++){
    const h=1.607+i*.483;
    b(-2.613,h,-3.094,3.124,.044,.338,walnut);
    for(const x of [-3.827,-1.44])b(x,h-.15,-3.221,.049,.149,.081,bronze,brass);
    for(let j=0;j<6;j++)bottle(-3.951+j*.141,h+.044,-3.062,j%2?green:ox,.763+K.roll()*.295);
    for(let j=0;j<4;j++){
      const x=-2.826+j*.271;
      emit('inJar',x,h+.044,-3.084,.213,.286,.213,j%2?cobalt:chalk,china);
      cyl(x,h+.316,-3.084,.145,.024,honey,wood);
    }
    if(i)books(-1.838,h+.043,-3.1,6);
    else for(let j=0;j<3;j++)mug(-1.813+j*.177,h+.045,-3.078);
  }
  print(1.027,1.496,-1.135,1.413,.882,ox,-PI/2,0);
  f.mark('coffee machine',-3.651,-2.917,1.12);
  f.mark('bottle stock',-3.254,-3.026,1.813);
}
function breakfast(f,K){
  const {b,emit,cyl,plant,print,lit}=K;
  b(-3.927,.102,1.265,.603,.283,3.407,walnut);
  b(-4.184,.395,1.265,.148,.7,3.407,fern,linen);
  for(let j=0;j<5;j++){
    const z=-.091+j*.678;
    emit('inSeat',-3.923,.364,z,.632,.116,.662,shade(fern,1.35),linen);
    emit('inSeat',-4.077,.481,z,.184,.667,.66,fern,linen);
    for(const y of [.663,.936])cyl(-3.991,y,z,.028,.019,bronze,brass);
  }
  for(const z of [.365,2.036]){
    morning(K,z,z>1);
    print(-4.234,1.451,z,.955,1.083,z>1?ox:cobalt,PI/2,z>1?0:1);
    f.mark('breakfast setting',-2.633,z,.771);
  }
  washLine(f,K);
  // Desk faces arriving guests. Keep the breakfast aisle continuous.
  const x=-1.222,z=1.144;
  b(x,.059,z,.521,.948,1.509,walnut);
  b(x,1.005,z,.623,.054,1.595,sand,stone);
  for(let i=0;i<15;i++)b(x+.268,.151,z+(i-7)*.098,.033,.797,.051,honey);
  b(x+.284,.899,z,.035,.033,1.501,bronze,brass);
  b(x,1.064,z+.305,.318,.023,.44,cobalt,linen,.106);
  b(x,1.089,z+.308,.296,.013,.421,paper,linen,.106);
  for(let j=0;j<8;j++)b(x,1.102,z+.184+j*.038,.181,.004,.006,slate,linen,.106);
  cyl(x,1.059,z+.657,.148,.034,ink);
  emit('inStool',x,1.093,z+.657,.126,.079,.126,bronze,brass);
  cyl(x,1.17,z+.657,.034,.024,bronze,brass);
  plant(x,1.061,z-.528,.321,ox);
  b(x+.113,1.055,z-.219,.042,.254,.251,blue,metal);
  lit(x+.141,1.089,z-.219,.012,.191,.19,[.1,.47,.49],1.39);
  f.mark('check-in ledger',x,z+.351,1.09);
  b(-3.76,1.084,3.207,.658,1.034,.107,walnut);
  for(let i=0;i<3;i++){
    const u=-3.967+.207*i;
    b(u,1.483,3.137,.031,.391,.041,bronze,brass);
    b(u,1.397,3.119,.114,.218,.027,[rust,blue,fern][i],linen);
  }
  // Cake mouldings cast separate bands of light on the plaster ceiling.
  for(const [i,span] of [5.243,5.041,4.829].entries()){
    for(const q of [-1,1]){
      b(-1.603+q*span*.5,3.076+i*.047,1.379,.089,.053,3.66-.21*i,i===1?bronze:walnut,i===1?brass:wood);
      b(-1.603,3.075+i*.047,1.379+q*(1.873-i*.105),span+.093,.053,.09,i===1?bronze:walnut,i===1?brass:wood);
    }
  }
}

function washroom(f,K,j,Y){
  const {b,cyl,emit,lit}=K;
  // Wet rooms stack above the ground-floor sink. The rear window starts
  // above the shower controls and terminates before the service shaft.
  const z=-2.016, trim=levelColour(j);
  b(-3.364,Y+.001,z,1.818,.027,2.524,mist,tile|128);
  b(-3.354,Y,-.729,1.836,2.833,.133,chalk,stone);
  for(const [v,d] of [[-2.977,.606],[-1.148,.734]])
    b(-2.486,Y,v,.14,2.819,d,chalk,tile);
  b(-2.486,Y+2.17,-2.096,.14,.65,1.163,trim,wood);
  b(-2.376,Y+2.155,z,.094,.076,2.274,bronze,brass);
  b(-2.368,Y+.033,-1.203,.084,2.087,.95,walnut,wood);
  for(let i=0;i<6;i++)b(-2.322,Y+.249,-1.571+i*.149,.039,1.643,.023,honey,wood);
  b(-2.292,Y+.926,-1.613,.036,.271,.025,bronze,brass);
  // Shower rail, wall-mounted basin, a shelf below a high mirror.
  b(-3.833,Y+.031,-2.773,.819,.048,.914,paper,china);
  b(-3.827,Y+.079,-2.607,.297,.012,.073,steel,metal);
  cyl(-4.18,Y+1.034,-2.803,.035,1.023,steel);
  b(-4.027,Y+2.041,-2.803,.343,.037,.032,steel,metal);
  cyl(-3.862,Y+2.008,-2.803,.219,.048,ink,metal);
  b(-4.173,Y+1.017,-2.796,.093,.092,.319,steel,metal);
  b(-4.177,Y+1.113,-1.572,.068,.81,.821,slate,metal);
  lit(-4.129,Y+1.932,-1.568,.049,.045,.739,[1,.815,.658],1.61);
  b(-3.998,Y+.442,-1.567,.511,.386,.771,trim,wood);
  b(-3.947,Y+.817,-1.571,.567,.048,.808,chalk,stone);
  emit('inDish',-3.904,Y+.86,-1.528,.411,.119,.49,porcelain,china);
  cyl(-4.088,Y+.859,-1.523,.031,.221,steel);
  b(-4.028,Y+1.063,-1.523,.146,.029,.028,bronze,brass);
  b(-2.992,Y+.229,-3.146,.494,.631,.225,chalk,china);
  emit('inStool',-2.992,Y+.078,-2.831,.43,.36,.657,chalk,china);
  emit('inStool',-2.992,Y+.429,-2.81,.442,.051,.593,paper,china);
  b(-3.012,Y+.837,-3.089,.204,.041,.082,steel,metal);
  for(let i=0;i<3;i++)emit('inSeat',-3.671,Y+.237+.065*i,-1.54,.301,.071,.522,i===0?trim:paper,linen);
  b(-3.675,Y+.216,-1.544,.332,.033,.589,walnut);
  f.mark('washroom '+(j+1),-3.92,-1.476,Y+.912);
}
function bed(f,K,j,x,w,twin){
  const {b,cyl,emit}=K,Y=levels[j],c=levelColour(j);
  // Timber rails over a recessed plinth and a folded wool cover at the foot.
  b(x,Y,-2.067,w-.25,.199,1.768,walnut);
  b(x,Y+.168,-2.067,w+.047,.127,2.128,honey);
  emit('inSeat',x,Y+.269,-2.07,w,.236,2.084,paper,linen);
  emit('inSeat',x,Y+.466,-1.859,w+.064,.141,1.627,chalk,linen);
  emit('inSeat',x,Y+.528,-1.658,w+.082,.122,1.126,shade(c,1.292),linen);
  b(x,Y+.643,-1.551,w+.024,.019,.391,shade(c,.699),linen);
  for(let i=0;i<4;i++)b(x,Y+.663,-1.702+i*.102,w+.018,.006,.021,i%2?gold:chalk,linen);
  for(let i=0;i<(twin?1:2);i++){
    const u=x+(twin?0:(i-.5)*.739);
    emit('inPillow',u,Y+.482,-2.863,.694,.211,.477,porcelain,linen,(i-.5)*.068);
    emit('inPillow',u,Y+.597,-2.623,.503,.251,.336,i?c:gold,linen,-.124);
  }
  for(const q of [-1,1]){
    const u=x+q*(w*.5-.055);
    b(u,Y+.204,-3.148,.08,.633,.097,walnut);
    cyl(u,Y+.813,-3.148,.082,.085,bronze,brass);
  }
  b(x,Y+.336,-3.158,w-.051,.477,.069,c,linen);
  f.mark(twin?'twin bedding':'double bedding',x,-1.65,Y+.665);
}
function dresser(K,Y,x,z,w,c){
  const {b,mug,cyl}=K;
  b(x,Y+.108,z,w,.61,.467,c);
  for(const s of [-1,1]){
    b(x+s*(w/2-.05),Y,z,.049,.142,.366,walnut);
    b(x+s*w*.245,Y+.157,z+.239,w*.463,.495,.043,shade(c,1.16),wood);
    b(x+s*.071,Y+.413,z+.286,.026,.122,.042,bronze,brass);
  }
  b(x,Y+.703,z,w+.056,.057,.492,sand,stone);
  cyl(x,Y+.761,z,w*.314,.023,walnut,wood);
  mug(x+.041,Y+.784,z);
}
function snug(K,Y,x,z,w,c,q){
  const {b,emit}=K;
  b(x,Y+.097,z,.75,.254,w,walnut);
  b(x+q*.334,Y+.26,z,.158,.649,w,c,linen);
  const n=Math.ceil(w/.916);
  for(let i=0;i<n;i++){
    const v=z+w*((i+.5)/n-.5);
    emit('inSeat',x,Y+.331,v,.727,.134,w/n-.024,shade(c,1.06),linen);
    emit('inSeat',x+q*.238,Y+.445,v,.212,.454,w/n-.023,shade(c,1.188),linen);
  }
  for(const s of [-1,1]){
    emit('inSeat',x,Y+.286,z+s*(w-.1)*.5,.729,.324,.118,c,linen);
    emit('inPillow',x+q*.033,Y+.467,z+s*(w-.577)*.5,.261,.312,.391,s>0?gold:rust,linen,s*.402);
  }
}
function worktop(f,K){
  const {b,cyl,emit,lit,books,mug,plant}=K,x=-2.93,y=upper+.774,z=2.861;
  b(x,y-.058,z,1.962,.058,.741,honey);
  for(const s of [-1,1]){
    b(x+.831*s,upper,z,.067,.718,.621,fern);
    b(x+s*.816,upper+.031,z-.303,.087,.169,.039,bronze,brass);
  }
  b(x,y,z+.067,.492,.027,.233,ink,metal);
  b(x,y+.025,z+.091,.064,.332,.073,bronze,brass);
  b(x,y+.188,z+.04,.839,.477,.076,ink,metal);
  lit(x,y+.218,z,.773,.405,.014,[.02,.105,.129],1.6);
  // Two camera feeds with a contrasting link status at the top right.
  for(const s of [-1,1]){
    lit(x+s*.188,y+.337,z-.012,.34,.228,.009,s>0?[.06,.268,.312]:[.09,.168,.215],1.22);
    for(let i=0;i<4;i++)
      lit(x+s*.188,y+.249+i*.017,z-.016,.211+.029*i,.008,.006,[.51,.784,.793],1.36);
    b(x+s*.535,y+.011,z+.054,.149,.224,.156,ink,metal);
    emit('disc',x+s*.535,y+.061,z-.036,.117,.117,.038,blue,metal,PI);
  }
  lit(x+.301,y+.584,z-.021,.065,.011,.009,[.31,.834,.337],1.61);
  b(x,y+.002,z-.218,.514,.031,.169,slate,metal);
  for(let j=0;j<4;j++)b(x,y+.034,z-.274+j*.038,.452,.009,.021,mist,metal);
  for(const s of [-1,1]){
    const u=x+s*.409;
    b(u,y,z-.201,.174,.062,.19,ink,metal);
    cyl(u,y+.061,z-.19,.027,.096,steel);
    cyl(u,y+.145,z-.19,.054,.041,ox,metal);
    for(let i=0;i<3;i++)lit(u-.039+i*.039,y+.064,z-.264,.017,.008,.019,[.752,.387,.083],1.26);
  }
  books(x-.858,y,z+.159,2);mug(x+.781,y,z-.109,blue);
  plant(x+.782,y,3.053,.344,fern);
  const v=2.132;
  cyl(x,upper,v,.5,.041,ink);
  cyl(x,upper+.04,v,.089,.361,steel);
  emit('inSeat',x,upper+.392,v,.562,.119,.542,fern,linen);
  emit('inSeat',x,upper+.484,v-.233,.539,.61,.119,fern,linen);
  for(const s of [-1,1]){
    b(x+s*.255,upper+.366,v,.027,.29,.033,bronze,brass);
    b(x+s*.255,upper+.633,v,.069,.039,.283,walnut);
  }
  f.mark('remote controls',x,z-.21,y+.127);
}
function galley(f,K){
  const {b,cyl,emit,lit}=K, Y=upper;
  b(-3.924,Y+.112,.337,.608,.775,1.904,fern);
  b(-3.934,Y+.067,.348,.519,.059,1.857,ink,metal);
  b(-3.934,Y+.873,.342,.661,.066,1.977,sand,stone);
  b(-4.236,Y+.939,.351,.053,.597,1.989,paper,painted);
  b(-4.041,Y+1.529,.347,.426,.74,1.921,honey);
  lit(-3.968,Y+1.508,.345,.146,.019,1.824,lamp,1.7);
  for(let j=0;j<3;j++){
    const z=-.282+.621*j;
    b(-3.812,Y+1.569,z,.033,.66,.603,walnut);
    b(-3.595,Y+.152,z,.037,.694,.61,shade(fern,1.188),wood);
    for(const [u,y] of [[-3.777,1.597],[-3.553,.786]])b(u,Y+y,z,.045,.037,.168,bronze,brass);
  }
  b(-3.947,Y+.94,-.141,.403,.013,.562,steel,metal);
  b(-3.949,Y+.95,-.141,.326,.01,.467,slate,metal);
  cyl(-4.126,Y+.957,-.151,.035,.27,steel);
  b(-4.05,Y+1.201,-.15,.18,.023,.026,steel,metal);
  b(-3.929,Y+.939,.779,.481,.023,.667,ink,metal);
  for(const z of [.618,.926])cyl(-3.929,Y+.962,z,.26,.012,slate);
  emit('inJar',-3.94,Y+.975,.826,.194,.226,.194,ox,china);
  f.mark('kitchen sink',-3.948,-.141,Y+.951);
}

function suite(f,K,j){
  const {b,cyl,emit,lit,mug,print,plant,books,pendant}=K,Y=levels[j],c=levelColour(j);
  washroom(f,K,j,Y);
  if(j===3)for(const x of [-1.075,.316])bed(f,K,j,x,.969,true);
  else bed(f,K,j,-.233,1.648,false);
  if(j!==3){
    dresser(K,Y,-1.459,-2.921,.615,walnut);
    b(-1.455,Y+.767,-2.977,.086,.274,.074,bronze,brass);
    emit('inShade',-1.455,Y+.991,-2.977,.297,.228,.297,c,linen);
    lit(-1.455,Y+.991,-2.977,.206,.012,.206,lamp,1.33);
  }
  b(-1.764,Y+.001,.402,4.154,.021,1.925,shade(c,.928),linen);
  for(let s of [-1,1]){
    b(-1.764,Y+.022,.401+s*.832,4.127,.004,.064,gold,linen);
    for(let i=0;i<3;i++)b(-1.764,Y+.026,.396+s*(.591+.072*i),3.985,.003,.033,i===0?mist:ox,linen);
  }
  print(.996,Y+1.264,-1.726,1.651,1.114,c,-PI/2,[0,2,4,3][j]);
  print(-3.403,Y+1.167,-.588,1.328,1.11,j===3?rust:c,0,[0,3,0,4][j]);
  pendant(-1.742,Y+2.206,.765,Y+2.834,j===1?1:0);
  if(j===1){
    worktop(f,K);galley(f,K);
    snug(K,Y,.553,.326,1.673,blue,1);
    cyl(-.602,Y+.024,.585,.269,.436,walnut,wood);
    cyl(-.602,Y+.429,.585,.623,.043,gold,wood);
    mug(-.603,Y+.472,.609);
    plant(.623,Y,-.742,.626,ox);
  }else{
    // Same plumbing and window positions with a different occupancy,
    // seating plan and materials. One studio twin and one double.
    const twin=j===3;
    snug(K,Y,-3.755,.692,twin?2.111:1.791,twin?slate:rust,-1);
    if(!twin)snug(K,Y,-3.689,2.414,.942,oyster,-1);
    cyl(-2.625,Y+.024,.831,.283,.416,walnut,wood);
    cyl(-2.625,Y+.437,.831,.667,.039,chalk,stone);
    mug(-2.514,Y+.476,.876,c);mug(-2.712,Y+.476,.665);
    if(!twin)emit('inJar',-2.762,Y+.476,.923,.183,.186,.183,cobalt,china);
    else K.bottle(-2.808,Y+.476,.933,green,.78);
    // Separate luggage support and shallow linen storage.
    b(.748,Y,.342,.548,1.986,1.747,honey);
    for(const q of [-1,1]){
      b(.439,Y+.139,.346+q*.409,.043,1.801,.801,walnut);
      b(.409,Y+.849,.346+q*.072,.042,.244,.034,bronze,brass);
    }
    for(let i=0;i<3;i++)emit('inSeat',.786,Y+1.989+i*.069,.344,.424,.071,.711,i?paper:c,linen);
    b(-3.139,Y+.384,2.961,1.537,.084,.479,walnut);
    for(const s of [-1,1])b(-3.135+s*.705,Y,2.961,.083,.391,.454,bronze,brass);
    b(-3.179,Y+.472,2.922,.819,.251,.408,twin?fern:ox,linen);
    for(const q of [-1,1])b(-3.179+q*.298,Y+.47,2.929,.047,.259,.411,bronze,brass);
    f.mark('luggage rack '+(j+1),-3.153,2.953,Y+.613);
  }
  // Numbered door plate. Step lights belong to the landings, away
  // from the walking envelope at the centre of the return flights.
  b(1.273,Y+2.407,2.371,.037,.251,.861,bronze,brass);
  b(1.298,Y+2.429,2.371,.79,.197,.023,paper,71,PI/2,[0,7,10,19][j]+32);
  for(const s of [-1,1]){
    const z=s*2.201, bracket=Y+(s>0?2.22:1.10);
    b(4.226,bracket,z,.079,.331,.116,bronze,brass);
    lit(4.182,bracket+.036,z,.053,.253,.151,lamp,2.119);
  }

}
