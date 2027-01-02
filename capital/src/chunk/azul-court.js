import {roomEnvelope} from '../room-camera.js';
// Pátio Azul. The corner beside the low tram steps has two tenancies
// and a shared passage. All apertures are cuts in the actual fabric.
// Measured reference types and decisions in chunk/audit/azul-court.md.
import {street} from './azul-lane.js';
import {frame} from './room-sites.js';
import {register} from './property.js';
import {stairs} from './public-halls.js';
import {kit,wood,tile,stone,metal,linen,brass,china,parquet,ink,bronze,steel,honey,walnut,
  paper,mist,porcelain,shade} from './room-kit.js';
import {pitch,arch} from './azul-roof.js';
import {azulFlat} from './azul-flat.js';
import {azulPaint,azulPanel} from './azul-paint.js';

const {PI,sin,cos}=Math;
const milk=[.783,.734,.591], ochre=[.755,.337,.041],cobalt=[.024,.065,.20],
  pine=[.015,.096,.082],sage=[.291,.409,.343],clay=[.454,.141,.061],
  sand=[.55,.471,.346],zinc=[.166,.178,.172],gold=[.768,.442,.118];
const half=4.785,home=3.44,top=6.44,stall=-7.69,gate=-3.205,front=4.6625,
  door=-.974,up=.455,heel=1.758,toe=-1.42,run=heel-toe,turn=-2.527;
function elevation(K,z,a,from,to,y,H,wall,accent,openings){
  // Rotate the whole wall, including sills and joinery, around the plot
  // origin. u always increases to the viewer's right on the street.
  const t=sin(a),c=cos(a);
  const put=(x,d,h,w,k,r,C,m=stone,D=395)=>{
    if(w<.0001||k<.0001)return;
    K.b(x*c+(z+d)*t,y+h,(z+d)*c-x*t,w,k,r,C,m,a,.29,D);
  };
  const pier=(x,X,h=0,Y=H)=>put((x+X)/2,0,h,X-x,Y-h,.245,wall,stone,1320);
  let last=from;
  for(const [x,w,sill,head,mode] of openings){
    const l=x-w/2,r=x+w/2,h=head-sill;
    const entry=!sill,bow=mode==='arch',shut=mode==='louvre';
    pier(last,l);pier(l,r,0,sill);pier(l,r,head+(bow?.903*1.184:0));
    last=r;
    if(bow)arch(K,x,y+head,z,w,.903,accent);
    for(const s of [-1,1]){
      const X=x+s*w/2;
      put(X+s*.07,.151,Math.max(0,sill-.035),.147,h+.053,.114,accent);
      put(X-s*.041,.041,sill,.081,h,.134,entry?pine:milk,wood);
      if(entry){
        put(X+s*.075,.154,0,.199,.448,.184,sand);
        put(X+s*.064,.16,head-.111,.239,.128,.222,accent);
        // A folded timber leaf, its pivot line, battens and strap hinges.
        if(mode==='arch'){
          const U=X+s*.385;
          put(U,.285,.04,.689,head-.079,.079,pine,wood);
          for(let j=0;j<6;j++)put(U-.28+j*.112,.332,.087,.103,head-.188,.029,shade(pine,.83+.064*(j%3)),wood,127);
          for(const b of [.289,1.903]){
            put(U,.358,b,.698,.077,.029,ink,metal);
            for(const g of [-1,1])put(U+.254*g,.378,b+.019,.036,.037,.015,bronze,brass,52);
          }
        }
      }else if(shut){
        const U=X+s*.143;
        put(U,.241,sill,.216,h,.046,pine,wood);
        for(let i=1;i<17;i++)put(U,.274,sill+i*(h-.065)/17,.177,.023,.018,shade(sage,.52),wood,56);
      }
    }
    if(!bow){
      put(x,.155,head-.017,w+.338,.144,.144,accent);
      put(x,.196,head+.108,w+.415,.053,.168,milk);
      put(x,.046,head-.063,w,.065,.132,pine,wood);
    }
    if(!entry){
      put(x,.076,sill-.076,w+.352,.072,.485,sand);
      put(x,.035,sill,w,.062,.138,milk,wood);
      // Open panes. The high transom carries the catches. Avoid splitting
      // the operator's view down the middle with a vertical stile.
      put(x,.061,sill+.725*h,w,.062,.087,mode==='fan'?pine:milk,wood);
      for(const s of [-1,1]){
        put(x+w*.338*s,.048,sill,.031,h,.098,mode==='fan'?pine:milk,wood);
        put(x+w*.338*s,-.019,sill+.247*h,.023,.128,.045,bronze,brass,46);
      }
    }
  }
  pier(last,to);
}

function studio(K){
  const {b,lit,emit}=K;
  b(-7.755,-.174,0,6.92,.174,9.57,sand,tile);
  elevation(K,front,0,-11.215,-4.295,0,4.42,milk,ochre,[
    [-9.96,1.24,.89,2.596,'fan'],[stall,2.5,0,2.537,'arch'],[-5.45,1.24,.89,2.596,'fan']]);
  elevation(K,11.0925,-PI/2,-4.54,4.54,0,4.42,milk,ochre,
    [-2.88,0,2.88].map(z=>[z,1.68,1.07,3.056,'fan']));
  elevation(K,-4.4175,PI/2,-4.54,4.54,0,4.42,milk,sand,[[1.56,2.1,0,2.678]]);
  b(-7.755,0,-front,6.92,4.42,.245,milk,stone,0,.43,1260);
  for(const x of [-11.036,-4.469]){
    b(x,0,4.835,.318,4.358,.132,ochre,stone);
    b(x,.006,4.884,.377,.532,.17,sand,stone);
    b(x,4.104,4.889,.473,.181,.163,ochre,stone);
  }
  for(const s of [-1,1])b(stall+s*2.312,.032,4.817,2.046,.428,.09,sand,stone);
  for(const x of [-9.96,-5.45])azulPanel(K,x,3.03,4.79,1.096,1.096);
  b(-11.261,0,0,.097,.506,9.595,sand,stone);
  for(const v of [-4.6,-1.439,1.439,4.6])b(-11.257,0,v,.146,4.385,.247,ochre,stone);
  for(const v of [1.427,-1.427])azulPanel(K,-11.345,1.629,v,.731,.731,-PI/2);
  pitch(K,'Art',-7.755,4.42,6.92,1.819,ochre);
  // The gable carries the same pattern as the panel in the painting bay.
  azulPanel(K,-7.755,4.46,4.791,1.12,1.12);
  for(const v of [-3.22,-1.04,1.037,3.238]){
    b(-7.755,4.081,v,.023,.85,.022,ink,metal);
    emit('inShade',-7.755,3.166,v,.471,.227,.471,pine,metal);
    lit(-7.755,3.132,v,.298,.048,.298,[1,.824,.529],2.24);
  }
  emit('inRamp',stall,-.068,5.178,2.476,.069,.83,sand,stone);
}

function gallery(K,y){
  const {b,cyl,plant}=K;
  // Cantilevered iron gallery on six knee brackets, overlooking the steps.
  b(4.697,y-.126,5.143,6.411,.126,.825,sand,stone);
  b(4.685,y-.127,5.546,6.446,.082,.052,ink,metal);
  for(let i=0;i<7;i++){
    const x=1.555+i*1.044;
    b(x,y-.173,5.113,.076,.062,.781,ink,metal);
    for(let j=0;j<5;j++)b(x,y-.46+.059*j,4.831+j*.118,.049,.073,.153,zinc,metal);
    cyl(x,y,5.491,.047,.983,ink,metal);
    cyl(x,y+.939,5.491,.084,.076,bronze,brass);
    if(i===6)break;
    for(let j=1;j<8;j++){
      const X=x+j*.1305;
      b(X,y+.092,5.491,.017,.853,.016,ink,metal);
      if(j%2)b(X,y+.344,5.485,.047,.083,.049,zinc,metal);
    }
  }
  for(const Y of [.108,.846,.968]){
    b(4.687,y+Y,5.491,6.322,.033,.041,ink,metal);
    for(let s of [-1,1])b(4.687+s*3.132,y+Y,5.132,.038,.038,.714,ink,metal);
  }
  for(const x of [1.556,7.82])for(let j=0;j<5;j++)
    b(x,y+.115,4.883+.121*j,.017,.831,.021,ink,metal);
  plant(1.892,y,5.09,.614,clay);plant(7.387,y,5.123,.522,cobalt);
}

function lodging(K,f){
  const {b,emit,lit}=K;
  const a=-2.023,e=8.165;
  b(3.071,-.179,0,e-a,.179,9.57,[.544,.435,.309],tile);
  elevation(K,front,0,a,e,0,3.274,milk,sand,[[door,1.624,0,2.591],
    [.609,.529,1.596,2.618],[2.532,1.436,.756,2.54],[4.469,1.371,.756,2.54],[6.626,1.864,0,2.667]]);
  elevation(K,front,PI,-e,-a,0,3.274,milk,sand,[[-5.751,.524,1.24,2.674],[-3.554,.506,1.24,2.674]]);
  for(const s of [-1,1]){
    const x=s<0?-1.9:8.0425;
    b(x,0,0,.245,3.274,9.08,milk,stone);
    b(x,3.274,0,.245,top-3.274,9.08,sage,stone);
    b(3.068,3.262,s*4.824,e-a+.154,.165,.179,sand,stone);
    b(3.064,3.405,s*4.835,e-a+.231,.061,.243,milk,stone);
    const openings=[-.305,2.63,4.7,6.78].map((x,i)=>[s*x,i?1.49:1.351,i?(s>0?.57:.98):1.025,2.64,i?'louvre':'fan']);
    elevation(K,front,s>0?0:PI,s>0?a:-e,s>0?e:-a,home,3,sage,milk,
      openings.sort((A,B)=>A[0]-B[0]));
  }
  // Private door, a two-flight stair, and a separate shop below the flat.
  b(1.246,0,0,.148,3.274,9.08,milk,stone);
  b(1.246,home,-1.11,.148,3,6.86,milk,stone);
  b(1.246,home,4.16,.148,3,.76,milk,stone);
  b(1.246,home+2.322,3.05,.148,.678,1.46,milk,stone);
  for(const v of [2.326,3.774])b(1.238,home,v,.194,2.337,.068,pine,wood);
  b(1.246,home+2.297,3.05,.19,.071,1.534,pine,wood);
  b(4.713,3.274,0,6.905,.166,9.57,honey,parquet);
  stairs(f,K,door,0,heel,1.396,home/2,run,-1);
  stairs(f,K,up,home/2,toe,1.396,home/2,run,1);
  b(-.38,home/2-.159,(-4.655+toe)/2,3.205,.159,4.655+toe,sand,tile);
  b(-.383,3.274,(heel+half)/2,3.293,.166,half-heel,sand,tile);
  b(-.287,3.274,-front,3.083,.166,.245,sand,stone);
  for(let i=0;i<10;i++)b(-1.686+.145*i,home,heel+.011,.026,.957,.028,ink,metal);
  b(-1.033,home+.936,heel+.016,1.49,.061,.068,walnut,wood);
  b(-.305,home,heel+.016,.082,1.044,.081,ink,metal);
  for(const h of [.682,1.7,2.66])b(-1.709,h,4.895,.145,.069,.117,bronze,brass);
  for(let i=0;i<3;i++){
    b(.647,.856+i*.209,4.917,.464,.192,.271,pine,metal);
    b(.647,.934+i*.209,5.055,.321,.029,.025,ink,metal);
    b(.506,.871+i*.209,5.061,.109,.046,.039,paper,linen);
  }
  lit(-.216,2.716,4.947,.496,.055,.183,[1,.66,.3],2.37);
  lit(-.306,4.353,-4.377,.446,.126,.145,[1,.664,.33],2.5);
  lit(1.122,home+2.607,3.056,.069,.155,.803,[1,.641,.318],1.91);
  emit('inRamp',door,-.069,5.166,1.483,.069,.831,sand,stone);
  emit('inRamp',6.626,-.069,5.173,1.85,.069,.849,sand,stone);
  b(3.071,top,0,e-a,.154,9.57,milk,stone);
  // Enclose the bearing course between the room ceiling and the eaves.
  for(const s of [-1,1]){
    b(3.071,top+.152,4.669*s,e-a,.167,.233,milk,stone);
    b(3.071+4.971*s,top+.152,0,.248,.167,9.095,sage,stone);
  }
  gallery(K,home);
  pitch(K,'Home',3.071,top+.315,e-a,2.187,pine);
}

function passage(K,f){
  const {b,lit,emit,plant,cyl}=K;
  // A covered throat leads to the open-air wash sink. The east door
  // takes a delivery into the painter's aisle without using the retail door.
  b(gate+.046,-.158,0,2.277,.158,9.565,sand,tile);
  b(-3.156,0,-front,2.275,3.181,.24,milk,stone);
  for(const q of [-1,1]){
    const x=gate+.046+1.036*q;
    b(x,0,front,.192,2.211,.254,sand,stone);
    b(x,2.115,front,.267,.122,.353,ochre,stone);
    for(const z of [2.05,3.34,4.55])b(x,2.764,z,.109,.556,.117,ink,metal);
    b(x,3.134,3.31,.104,.168,2.718,ink,metal);
  }
  arch(K,gate+.046,2.22,front,1.889,.871,sand);
  b(-3.157,3.245,3.369,2.311,.117,2.711,pine,wood);
  for(let i=0;i<11;i++)b(-4.204+.21*i,3.358,3.363,.035,.028,2.735,zinc,metal);
  lit(gate+.045,3.146,3.076,.369,.106,.41,[1,.718,.426],2.229);
  emit('inRamp',gate,-.069,5.157,1.799,.069,.911,sand,stone);
  azulPanel(K,-3.158,1.026,-4.536,1.193,1.193);
  b(-3.16,0,-4.248,1.28,.808,.567,sand,stone);
  b(-3.16,.807,-4.25,1.461,.051,.629,milk,stone);
  b(-3.16,.858,-4.249,1.291,.009,.521,[.102,.189,.159],china);
  for(const q of [-1,1]){
    b(-3.16+q*.686,.851,-4.239,.098,.131,.631,paper,stone);
    b(-3.16,.852,-4.239+q*.27,1.297,.117,.079,paper,stone);
  }
  b(-3.16,1.368,-4.364,.056,.063,.366,bronze,brass);
  cyl(-3.16,1.281,-4.224,.074,.093,bronze,brass);
  plant(-2.348,0,-3.489,.757,clay);
  f.mark('wash trough',-3.16,-4.204,1.002);
}

function showroom(K,f){
  const {b,lit,cyl,plant,emit}=K;
  // Each supplier sample has a detachable square on a low oak rack.
  for(let j=0;j<3;j++){
    const x=2.513+2.076*j;
    azulPanel(K,x,1.063,-4.53,1.52,1.52);
    b(x,.151,-4.237,2.023,.708,.588,walnut,wood);
    b(x,.847,-4.239,2.036,.062,.693,honey,wood);
    for(const q of [-1,1]){
      b(x+q*.497,.192,-3.928,.968,.607,.055,shade(pine,.93+.119*j),wood);
      b(x+q*.159,.613,-3.879,.14,.021,.067,bronze,brass);
      for(let a=0;a<3;a++){
        const X=x+.278*a-.282+q*.46;
        b(X,.906,-4.205,.251,.073+(a+j)%3*.034,.259,clay,stone);
        b(X,.979+(a+j)%3*.034,-4.205,.248,.009,.253,[milk,cobalt,ochre,sage][(j+a+(q+1))%4],china);
      }
    }
  }
  // East return. Framed mural samples run down the long side of the
  // cabinet with a shallow lamp and printed price card under each one.
  for(let i=0;i<3;i++){
    const v=2.754-i*2.513;
    azulPanel(K,1.326,1.064,v,1.453,1.453,PI/2);
    b(1.434,2.628,v,.248,.113,1.673,pine,metal);
    lit(1.491,2.594,v,.098,.033,1.579,[1,.767,.469],1.944);
    b(1.425,.903,v,.203,.049,1.865,walnut,wood);
    b(1.536,.801,v-.546,.021,.082,.27,paper,linen);
  }
  // Freestanding review table. The commission lettering is represented
  // by its matching little blue and ochre colour chips.
  for(const s of [-1,1])for(const q of [-1,1])b(3.727+.965*s,.009,.851+q*.513,.095,.861,.14,walnut,wood);
  b(3.727,.701,.851,2.078,.164,1.054,walnut,wood);
  b(3.727,.851,.851,2.31,.085,1.312,honey,wood);
  b(3.593,.937,.893,1.557,.011,.94,paper,linen);
  for(let i=0;i<7;i++)for(let j=0;j<4;j++){
    if(i+j>7||j===0&&i<2)continue;
    const x=3.03+.178*i,z=.618+.18*j;
    b(x,.948,z,.171,.021,.171,shade(milk,.937+.019*(i%4)),china);
    b(x,.969,z,.094,.004,.094,((i+j)%3===1?ochre:cobalt),china,PI/4,.14,28);
    b(x,.973,z,.034,.002,.034,paper,china);
  }
  for(const x of [3.165,4.195,6.615]){
    cyl(x,2.449,.857,.017,.838,ink,metal);
    emit('inShade',x,2.257,.857,.461,.239,.461,ink,metal);
    lit(x,2.232,.857,.281,.038,.281,[1,.722,.472],2.143);
  }
  plant(2.002,0,3.855,.944,pine);
  plant(7.325,0,-3.326,.621,ochre);
  // Reinforced crates, timber liners, low rollers, brass carrying handles.
  for(let j=0;j<3;j++){
    const z=.412+j*1.235,n=[3,1,2][j];
    for(const q of [-1,1])b(7.442+.181*q,.006,z,.097,.086,.943,walnut,wood);
    for(let a=0;a<n;a++){
      const y=.091+a*.368;
      b(7.442,y,z,.516,.354,.866,[honey,paper,sand][(j+a)%3],wood);
      for(const s of [-1,1])b(7.442,y+.007,z+s*.317,.571,.361,.049,pine,metal);
      b(7.164,y+.128,z,.048,.068,.211,ink,metal);
      b(7.435,y+.146,z+.441,.2,.133,.021,milk,linen);
      for(let k=0;k<4;k++)b(7.421,y+.168+k*.021,z+.454,.12-.014*(k%3),.008,.006,ink,metal,0,.17,26);
    }
  }
  f.mark('tile sample table',3.65,.811,1.017);
  f.mark('packed commissions',7.44,.412,1.19);
}

function outerCourt(K){
  const {b,plant,cyl,lit}=K;
  // The back of the block is an open service yard with a short tiled
  // bench and a laundry line clear of the wall at the head of the stairs.
  b(9.677,-.082,-4.659,3.069,2.218,.225,milk,stone);
  b(9.677,2.133,-4.665,3.113,.11,.299,clay,stone);
  b(11.06,-.119,-1.478,.216,1.228,6.23,sand,stone);
  b(11.064,1.092,-1.472,.271,.092,6.328,clay,stone);
  b(10.659,.329,-.719,.643,.129,3.839,sand,stone);
  for(const z of [-2.379,.893])b(10.643,-.099,z,.493,.447,.212,steel,stone);
  for(let i=0;i<8;i++)b(10.634,.458,-2.316+.456*i,.563,.018,.451,i%2?milk:cobalt,tile);
  for(let i=0;i<4;i++)plant(8.679+.514*i,-.071,-3.911+.19*(i%2),.714+.115*(i%3),[sage,clay,pine][i%3]);
  for(const z of [-3.207,3.034]){
    cyl(8.47,-.07,z,.101,2.529,pine,metal);
    b(8.32,2.334,z,.424,.067,.071,ink,metal);
    lit(8.466,2.209,z,.126,.194,.132,[1,.653,.283],2.487);
  }
  b(8.461,2.373,-.078,.025,.024,6.302,zinc,metal);
  for(let i=0;i<5;i++){
    const z=-2.374+i*1.023,h=.533+.107*(i%3);
    b(8.451,2.371-h,z,.04,h,.788,i%2?sage:paper,linen);
    for(const q of [-1,1]){
      b(8.447,2.331,z+.272*q,.071,.081,.028,honey,wood);
      b(8.451,2.444-h+.04*q,z,.046,.015,.784,cobalt,linen);
    }
  }
}

export function azulCourt(w,batches,first){
  if(w.azulCourt)return first;
  const f=frame(-87.7,10.099,6645.25,PI/2),S={biome:'oldtown',type:'azulejo',offset:stall,
    H:6.44,frontEdge:4.768,accent:cobalt,wall:milk,variant:0,flip:1};
  Object.assign(f,{type:S.type,title:'Pátio Azul · Tile works',keys:['azuldoor','azulstudio','azulfresco'],
    layout:'Painting bay, sample room and private stair',looks:[],
    volume:{w:22.43,d:9.57,H:6.44,center:0,back:-half}});
  // Keep the near-plane diagonal and collision sweep together inside
  // the two wings. Fade to the normal flight camera over the pavement.
  const [cx,cz]=f.at(-1.525,0);
  const eye=roomEnvelope(frame(cx,f.y,cz,f.a),19.38,9.57,top),prior=w.cameraRadius;
  w.cameraRadius=p=>Math.min(eye(p),prior?.(p)??.72);
  register(f,'oldtown',f.title,S);
  f.property.housing=['Tile painter’s flat','Rent'];
  f.property.note='Private stair beside the wash court · fragile deliveries use the covered passage';
  const [x0,z0]=f.at(stall,front);
  Object.assign(f.property.fixtures[0],{x:x0,z:z0});
  [f.property.x,f.property.z]=f.at(stall,half+.36);
  f.mark('intake door',gate,front);f.mark('home entrance',door,front);
  const K=kit(f,97,S);
  studio(K);passage(K,f);lodging(K,f);showroom(K,f);outerCourt(K);street(K);
  const workshop=azulPaint(K,f),flat=azulFlat(K,f);
  f.route=[[stall,7.11],[stall,5.469],...workshop.path,[stall,-2.06]];
  f.freightEntry='azulgate';f.freightRoute=[[gate,6.076],[gate,4.035],[gate,-1.56],[-5.583,-1.56],workshop.path.at(-1)];
  f.upperFloor=home;
  f.upperRoute=[[door,6.051,0],[door,3.276,0],[door,heel,0],[door,toe,home/2],[door,turn,home/2],
    [up,turn,home/2],[up,toe,home/2],[up,heel,home],[up,3.05,home],...flat.path.map(([x,z])=>[x,z,home])];
  f.collect=[[6.626,6.063],[6.626,4.014],[6.157,3.381],[6.044,.759],[5.611,-.659],[3.683,-.659]];
  const views={
    azuldoor:[stall,7.11,1.65,0,-13,91],
    azulcourt:[-12.365,9.039,1.603,-49,-11,76,'The stair lane'],
    azulroof:[-17.576,16.991,14.338,-44,27,61,'Above the roofs'],
    azulfront:[-8.656,10.118,1.914,-9,-11,75,'Ochre gable'],
    azulfactory:[-17.761,-2.353,2.618,-117,-3,79,'Side windows'],
    azulvault:[-7.591,1.826,2.057,3,-37,79,'Timber trusses'],
    azulgate:[gate,6.076,1.65,-2,-6,86,'Delivery gate'],
    azulwell:[gate,.166,1.632,-1,9,62,'Wash court'],
    azulthrough:[gate,-1.561,1.546,90,3,77,'Side delivery'],
    azulreceive:[stall,-1.56,1.648,41,11,73,'Receiving bench'],
    azulreturn:[gate,-3.12,1.585,179,-3,59,'Passage to the lane'],
    azulstair:[door,6.051,1.65,-4,-8,90,'Private door'],
    azulclimb:[door,3.734,1.664,-5,-13,79,'First flight'],
    azullanding:[up,turn,3.351,179,-15,72,'Return flight'],
    azulgallery:[6.626,6.063,1.64,8,-6,85,'Sample room'],
    azulreview:[6.123,2.493,1.628,36,5,71,'Pattern wall'],
    azulchips:[4.766,-.318,1.781,136,32,54,'Colour samples'],
    azulcrate:[5.887,2.635,1.476,-46,15,62,'Orders for collection'],
    azulwash:[9.429,3.611,1.56,0,6,73,'Drying court'],
    azullane:[9.288,6.116,1.652,85,-8,76,'Along the steps'],
    azuldrain:[-3.699,1.049,1.452,-14,18,62,'Channel and trough'],
    azulplaque:[2.144,5.447,1.59,-132,1,58,'Lane number'],
    azulcloister:[-3.237,3.193,1.446,0,4,75,'Tiled entry'],
    azuliron:[7.138,7.02,5.415,36,-4,64,'Balcony and eaves'],
    ...workshop.views,...flat.views
  };
  for(const [key,[u,v,h,yaw,pitch,fov,label]] of Object.entries(views)){
    const [x,z]=f.at(u,v);
    const view=w.shotsExtra[key]={x,y:f.y+h,z,dist:0,yaw:90+yaw,pitch,fov,mood:'day',indoor:Math.abs(v)<half&&u<8.12&&u>-11.011};
    w.walkSpots.push(view);
    if(!f.keys.includes(key))f.looks.push({id:({azulreceive:'receiving',azuldesk:'windowdesk',azulstair:'entryhall'})[key]??key,key,label});
  }
  for(const x of [-9.624,-5.961])for(const v of [2.042,-2.456])
    K.point(x,3.207,v,5.54,[1,.822,.574],2.963);
  f.lights=new Float32Array(K.lamps);
  // The shared volume is centred over the private stair. Anchor the
  // painter's lights inside the studio so the stair can be lit separately.
  const [sx,sz]=f.at(-7.72,0);
  (w.lampZones??=[]).push({x:sx,y:f.y+1.52,z:sz,lights:f.lights});
  // Associate each room with its own lights. The public opening and the
  // private landing overlap in plan, so height is part of the selection.
  const zone=(u,y,v,points)=>{
    const l=kit(f,98,S);
    for(const [x,z,h] of points)l.point(x,y+h,z,4.889,[1,.794,.529],2.562);
    const [x,z]=f.at(u,v);
    w.lampZones.push({x,z,y:f.y+y+1.52,lights:new Float32Array(l.lamps)});
  };
  zone(-.4,.64,.233,[[door,3.42,1.924],[up,-2.585,3.427],[up,3.073,4.874],[gate,-2.523,2.07]]);
  zone(4.71,0,0,[[2.192,1.919,2.604],[3.545,-2.73,2.771],[6.395,-2.638,2.595],[6.587,2.727,2.479]]);
  zone(4.71,home,0,[[2.819,2.795,2.417],[6.59,2.571,2.294],[3.433,-2.446,2.311],[6.864,-2.714,2.365]]);
  delete f.mark;
  w.places.push([f.title,...f.at(stall,7.11),'azuldoor']);
  w.interiors.push(f);w.azulCourt=true;
  for(const {mesh,near,rows} of K.groups.values()){
    w.draws.push({mesh,near,first:first/12,count:rows.length/12,x:f.x,y:f.y+3.721,z:f.z,r:14.02,tenant:true});
    batches.push(rows);first+=rows.length;
  }
  return first;
}
