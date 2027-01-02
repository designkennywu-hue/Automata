// The shop takes one plinth of 342 and keeps the shared estate gallery.
// The public machines and the staffed shop share utilities and a linen
// transfer door. Goods leave through the end wall, away from the queue.
import {roomEnvelope} from '../room-camera.js';
import {frame} from './room-sites.js';
import {kit,metal,linen,wood,stone,plaster,tile,ink,steel,mist,paper,porcelain,
  honey,shade} from './room-kit.js';
import {register} from './property.js';
import {glazing} from './vale-glass.js';
import {letters} from './channel-letters.js';
import {riverWash} from './river-wash.js';
import {riverPress} from './river-press.js';
import {riverGallery} from './river-gallery.js';
import {riverCrossing} from './river-crossing.js';
const H=3.215,lagoon=[.018,.138,.27],sea=[.033,.403,.446],poppy=[.864,.177,.057],
  chalk=[.837,.836,.734],cream=[1,.896,.68],smoke=[.063,.105,.124],stoneware=[.527,.505,.454];
const sign=(K,name,x,y,z,w,h,color=chalk,rot=0)=>{
  letters(name);
  K.emit('vale'+name,x,y,z,w,h,.032,color,metal,rot,.41,148);
};

function shell(w,f,K){
  const {b,lit,point}=K,g=glazing(w,f);
  b(0,H,-1.462,19.748,3.416-H,8.846,porcelain,plaster);
  b(0,0,-5.7925,19.748,H,.185,mist,tile);
  b(-9.782,0,-1.37,.184,H,8.66,chalk,plaster);
  const pier=(z,Z)=>b(9.782,0,(z+Z)/2,.184,H,Z-z,stoneware,plaster);
  pier(-5.70,-1.73);pier(.77,2.96);
  b(9.782,2.59,-.48,.184,.625,2.5,stoneware,plaster);
  for(const z of [-1.73,.77])b(9.788,0,z,.267,2.59,.094,lagoon,metal);
  b(9.663,2.559,-.48,.342,.301,2.68,steel,metal);
  b(9.906,2.501,-.48,.099,.494,3.055,lagoon,metal);
  sign(K,'STAFF',9.96,2.619,-.48,1.28,.225,chalk,Math.PI/2);
  // Replaceable tile beds sit above the structural slab. Two dark borders
  // pick out the shallow floor drains and continue around the work tables.
  b(-3.84,.002,-1.384,11.7,.012,8.632,[.605,.643,.609],tile);
  b(5.92,.002,-1.384,7.54,.012,8.632,[.732,.661,.514],tile);
  b(2.08,.002,-2.364,.153,.015,2.712,steel,metal);
  b(9.807,.001,-.48,.236,.016,2.396,steel,metal);
  for(const x of [-9.567,-1.639])b(x,.014,-.647,.069,.004,6.282,sea,tile);
  for(const x of [2.282,9.531])b(x,.014,1.843,.069,.004,2.138,sea,tile);
  for(const z of [-3.812,2.534])b(-5.603,.014,z,8.048,.0045,.092,sea,tile);
  b(2.08,0,-4.71,.14,H,1.98,mist,tile);
  b(2.08,2.52,-2.364,.14,.695,2.712,chalk,plaster);
  b(2.08,0,.932,.14,1.165,3.88,sea,tile);
  b(2.08,1.165,.932,.19,.086,3.88,steel,metal);
  b(2.08,2.47,.932,.14,.745,3.88,chalk,plaster);
  for(const z of [-.965,.95,2.808])b(2.08,1.251,z,.115,1.219,.065,smoke,metal);
  g.side(2.08,-.965,2.81,1.251,2.47,1);
  for(const x of [-8.115,-4.54,-.543,3.94,7.84]){
    b(x,3.072,-1.375,.089,.143,8.555,mist,metal);
    for(const z of [-3.039,.817]){
      b(x,2.994,z,1.514,.094,.333,steel,metal);
      lit(x,2.969,z,1.421,.026,.282,cream,2.06);
    }
  }
  for(const x of [-7.036,-1.728,3.596,7.249])point(x,2.921,-1.83,6.63,cream,1.062);
  for(const x of [-9.786,-5.124,-1.389,1.36,4.365,6.763,9.738]){
    b(x,0,2.895,.119,2.516,.174,smoke,metal);
    b(x,.043,2.99,.061,2.452,.039,mist,metal);
  }
  // Retain the original noticeboard and bench against a solid bay.
  b(-6.21,0,2.844,2.179,2.54,.186,stoneware,tile);
  for(const [l,r] of [[-9.726,-7.299],[-5.064,-1.449],[1.42,4.305],[6.823,9.679]]){
    const x=(r+l)*.5;
    b(x,.014,2.887,r-l,.293,.126,lagoon,tile);
    b(x,.307,2.899,r-l,.056,.174,mist,metal);
    g.end(l,r,.363,2.52,2.52,2.881,1);
    b(x,.363,2.881,.047,2.138,.086,smoke,metal);
    for(const y of [.828,.905])b(x,y,2.908,r-l,.022,.008,sea,metal);
  }
  g.finish(-1.46);
  for(const x of [-8.494,-5.201,1.692,6.991,9.237]){
    const width=x===-5.201?.34:.455;
    b(x,0,2.761,width,2.499,.101,steel,metal);
    for(let j=0;j<5;j++)b(x+(j-2)*width/5,.029,2.779,width*.151,2.475,.159,paper,metal);
  }
  for(const [x,width] of [[-3.863,11.75],[5.99,7.942]]){
    b(x,2.469,2.827,width-.118,.37,.423,stoneware,metal);
    for(const y of [2.483,2.535,2.587])b(x,y,3.041,width-.161,.032,.029,chalk,metal);
    b(x,2.615,3.046,width,.571,.267,lagoon,metal);
    b(x,2.605,3.168,width-.068,.039,.082,sea,metal);
    b(x,3.186,3.054,width+.062,.024,.321,mist,metal);
    lit(x,2.594,3.078,width-.17,.024,.062,cream,1.47);
  }
  sign(K,'TIDEWASH',-1.444,2.723,3.188,4.272,.352);
  sign(K,'PRESS',4.241,2.756,3.188,2.182,.299);
  sign(K,'PICKUP',7.44,2.756,3.188,2.42,.299);
  b(5.769,2.731,3.209,.034,.343,.06,poppy,metal);
  for(const [x,y,r] of [[-8.111,2.761,.239],[-7.847,2.94,.149],[-7.693,2.788,.095]]){
    K.emit('inFruit',x,y,3.188,r,r,.107,r>.16?sea:chalk,metal);
  }
}

// Check-in is a low solid counter with the orders and till visible from
// the pavement, as at the Bukit Batok service shop. Keep ticket colours
// consistent with the bundles on the rack behind the steam table.
function counters(f,K){
  const {emit:o,b,cyl,lit,plant}=K;
  function parcel(x,y,z,col,band,width=.523){
    o('inSeat',x,y,z,width,.127,.369,col,linen);
    b(x-.121,y+.002,z,.031,.124,.375,band,linen);
    b(x-.121,y+.126,z,.037,.009,.351,band,linen);
    b(x+.032,y+.128,z+.094,.176,.009,.128,chalk,linen);
    b(x+.019,y+.137,z+.105,.123,.004,.038,ink,linen);
    b(x+.019,y+.137,z+.052,.123,.004,.016,band,linen);
  }
  // The staff aisle passes behind the till and out through the side door.
  b(6.558,.014,.781,5.276,.129,.646,smoke,metal);
  b(6.558,.143,.781,5.391,.759,.725,paper,plaster);
  b(6.558,.902,.781,5.52,.061,.81,chalk,stone);
  b(6.558,.735,1.15,5.349,.096,.026,lagoon,metal);
  for(let j=0;j<9;j++)b(4.278+j*.57,.147,1.15,.014,.587,.025,mist,metal);
  for(const h of [.205,.469,.702])for(const x of [4.311,5.102,8.079,8.862]){
    b(x,h,.406,.74,.182,.036,mist,metal);
    b(x,h+.086,.377,.282,.023,.044,steel,metal);
  }
  // Stainless weigh pan, till, customer price readout, roll printer.
  b(5.668,.963,.701,.589,.099,.526,steel,metal);
  b(5.668,1.062,.701,.619,.026,.562,mist,metal);
  b(5.668,.978,.97,.237,.061,.026,ink,metal);
  lit(5.714,.995,.987,.091,.021,.011,sea,1.67);
  b(4.427,.963,.73,.554,.07,.452,smoke,metal);
  b(4.427,1.033,.73,.088,.164,.107,ink,metal);
  b(4.427,1.197,.73,.511,.319,.053,ink,metal);
  b(4.427,1.213,.697,.479,.282,.017,sea,metal);
  for(let i=0;i<5;i++)b(4.427,1.245+.048*i,.686,.42,.026,.012,i===4?poppy:chalk,metal);
  b(4.427,1.283,.767,.352,.091,.044,lagoon,metal);
  lit(4.515,1.314,.796,.128,.024,.016,cream,1.22);
  b(4.971,.963,.665,.204,.179,.254,ink,metal);
  b(4.971,1.142,.687,.138,.127,.008,chalk,linen);
  for(let j=0;j<5;j++)b(4.962,1.159+j*.019,.693,.085,.006,.005,steel,metal);
  for(let i=0;i<4;i++){
    b(6.455,.963+i*.012,.824,.379,.012,.304,[sea,lagoon,poppy,chalk][i],linen,.035*i);
    b(6.455,1.011,.704+i*.045,.245,.005,.013,steel,metal);
  }
  for(let j=0;j<3;j++)for(let i=0;i<[1,3,2][j];i++)
    parcel(7.423+.625*j+.017*i,.963+.136*i,.771,[chalk,mist,paper][(j+i)%3],[sea,poppy,lagoon][j]);
  // Removable drop gate. The open service gap is 1.47 m.
  b(2.278,.014,.784,.197,.953,.736,lagoon,metal);
  b(2.41,.078,.162,.062,.784,1.243,paper,wood);
  b(2.411,.864,.162,.092,.094,1.266,honey,wood);
  for(const [x,w] of [[3.258,.363],[3.711,.262],[7.525,.448],[8.009,.378]]){
    b(x,1.207,2.855,w,.538,.009,chalk,linen);
    b(x,1.637,2.862,w*.92,.093,.008,x<4?sea:poppy,linen);
    for(let j=0;j<7;j++)b(x-.022,1.267+j*.046,2.863,w*(.5+.22*(j%2)),.017,.009,ink,linen);
    for(const i of [-1,1])b(x+w*.314*i,1.718,2.86,.04,.067,.009,paper,linen);
  }
  // A wall guide above the laundry supplies. It faces into the room.
  const x=-9.647;
  b(x,1.068,.58,.084,1.392,2.941,smoke,metal);
  b(x+.057,1.118,.58,.04,1.289,2.844,chalk,metal);
  b(x+.088,2.021,.58,.038,.387,2.842,lagoon,metal);
  for(const [id,z] of [['WASH',1.278],['DRY',-.123]]){
    sign(K,id,x+.121,2.134,z,1.017,.168,chalk,Math.PI/2);
    for(let j=0;j<4;j++){
      const y=1.226+.207*j;
      b(x+.091,y,z+.486,.021,.105,.103,j%3?sea:poppy,metal);
      b(x+.091,y+.063,z+.116,.021,.029,.548,smoke,metal);
      b(x+.091,y+.018,z+.18,.021,.021,.42,steel,metal);
      b(x+.091,y+.026,z-.401,.021,.053,.217,smoke,metal);
    }
  }
  b(x+.155,.996,.58,.261,.073,2.98,mist,metal);
  for(let j=0;j<7;j++)K.bottle(x+.187,1.069,1.84-.169*j,[poppy,sea,lagoon,mist][j%4],.771+.115*(j%3));
  // Front folding station and tapered steel beam seats beside the windows.
  b(-4.603,.856,-.11,3.645,.068,.923,chalk,stone);
  for(const x of [-6.154,-3.052]){
    for(const z of [-.46,.24])b(x,.014,z,.087,.842,.085,steel,metal);
    b(x,.095,-.11,.105,.07,.808,mist,metal);
  }
  b(-4.603,.112,-.11,3.135,.072,.049,mist,metal);
  b(-4.603,.715,-.11,3.34,.141,.741,lagoon,metal);
  for(const [x,n,c] of [[-4.172,3,sea],[-3.5,2,paper]])for(let i=0;i<n;i++)
    o('inSeat',x+.013*i,.924+i*.081,-.084,.54,.083,.416,i===1?chalk:c,linen,.045*i);
  for(const x of [-5.007,-2.934]){
    b(x,.014,2.273,.107,.352,.091,steel,metal);
    b(x,.014,2.273,.146,.042,.539,ink,metal);
  }
  b(-3.969,.321,2.273,3.017,.095,.131,steel,metal);
  for(let i=0;i<5;i++){
    const x=-5.203+.619*i,c=i===1?poppy:lagoon;
    o('inSeat',x,.416,2.28,.56,.079,.481,c,metal);
    o('inSeat',x,.495,2.491,.562,.348,.097,c,metal);
    b(x,.379,2.55,.072,.383,.059,steel,metal);
  }
  plant(-7.849,.014,2.159,1.18);
  plant(9.177,.014,2.254,.883);
  f.mark('Folding table',-4.606,-.11,.924);
  f.mark('Weigh scale',5.668,.701,1.088);
  f.mark('Collection',7.423,.771,1.04);
  f.special.foldtable=[-1.425,-1.923,1.47,119,10,68];
  f.special.weighing=[6.523,2.444,1.412,25,12,71];
}

export function riverLaundry(w,batches,start){
  const lot=w.riverLaundry;
  if(!lot)return start;
  const c=frame(lot.x,10.064,lot.z,lot.a),[X,Z]=c.at(10.246,0);
  const f=frame(X,c.y,Z,c.a);
  const previousRadius=w.cameraRadius,walk=roomEnvelope(c,lot.width,lot.depth,33.116);
  w.cameraRadius=eye=>Math.min(walk(eye),previousRadius?.(eye)??.72);
  const S={type:'laundry',biome:'towers',frontEdge:2.92,H,accent:sea,offset:0,variant:2,flip:1};
  const K=kit(f,342,S),A=kit(f,1342,{...S,frontEdge:-100,H:-1});
  const G=kit(f,2342,{...S,frontEdge:-100,H:-1});
  Object.assign(f,{type:'laundry',title:'Tidewash · Block 342',layout:'Wash house and pressing room',
    volume:{center:-1.462,w:19.748,d:8.846,H,back:-5.885},
    keys:['tidewash','washerette','drums'],looks:[],
    route:[[0,7.66],[0,3.45],[0,1.2],[0,-2.448],[-3.8,-2.448]],
    special:{tidewash:[0,7.66,1.65,0,3,84],washerette:[.535,1.951,1.572,46,8,78],
      washwalk:[.28,12.32,1.537,-2,2,83],linenbay:[12.8,17.97,1.65,0,6,76],
      collection:[5.684,2.448,1.563,1,13,82],sidehatch:[13.564,.691,1.43,73,6,79],
      tidecross:[-5.923,37.282,1.613,-12,-3,69],tidecourt:[-10.246,35,10.482,0,3,60],
      tidelevel:[-9.222,6.128,4.981,-82,5,77],tidegates:[-4.421,12.37,5.073,-19,2,73],rainstrip:[17.927,20.737,1.691,21,2,69]}});
  register(f,'towers',f.title,S);
  const [x,z]=f.at(0,2.945);
  Object.assign(f.property,{district:'Riverside court',x,z,work:'Bring linen in through the side bay. Move pressed orders to the collection counter.'});
  f.property.fixtures.length=0;
  f.mark('threshold',0,2.945);
  f.mark('service entrance',9.812,-.48);
  shell(w,f,K);riverWash(f,K);riverPress(f,K);counters(f,K);riverCrossing(f,A);riverGallery(f,G);
  f.lights=new Float32Array(K.lamps);
  delete f.mark;
  const labels={tidelevel:'Level 02',rainstrip:'Planted drain',tidegates:'Drying rails',weighing:'Weigh scale',foldtable:'Folding bench',washwalk:'Covered walk',linenbay:'Linen lane',pressline:'Garment care',
    collection:'Collection desk',sidehatch:'Goods door',tidecross:'Crossing',tidecourt:'Court 342'};
  for(const [key,[u,v,h,turn,pitch,fov]] of Object.entries(f.special)){
    const [x,z]=f.at(u,v);
    const shot=w.shotsExtra[key]={x,y:f.y+h,z,yaw:turn+f.a*180/Math.PI,pitch,fov,dist:0,mood:'day',indoor:true};
    w.walkSpots.push(shot);
    if(!f.keys.includes(key))f.looks.push({key,id:key,label:labels[key]});
  }
  w.places.push([f.title,...f.at(0,7.66),'tidewash']);
  w.interiors.push(f);
  const track=path=>path.map(([u,v,h=0])=>[...f.at(u,v),f.y+h]);
  const porch=w.highStreet.find(t=>t[1]==='porch'&&t[2]==='riverdesk')[3][0];
  w.highStreet.push(['Riverside 334 to Tidewash','porch','drums',[porch,...track([
    [-11.365,36.238,.005],[0,36.238,.005],[0,33.49],[0,21.49],[0,18,.005],...f.route])]]);
  f.intake=[[12.8,17.97],[12.8,3.623],[12.8,-.48],[8.166,-.48],[6.1,-1.37]];
  w.highStreet.push(['Linen delivery to the press','linenbay','pressline',track(f.intake)]);
  for(const [part,u,v,r,dy=1.6] of [[K,0,-1.462,11.8],[A,7,10,42],[G,-10,5,29,16.352]]){
    const [x,z]=f.at(u,v);
    for(const {mesh,near,rows} of part.groups.values()){
      w.draws.push({mesh,near,first:start/12,count:rows.length/12,x,y:f.y+dy,z,r,tenant:true});
      batches.push(rows);start+=rows.length;
    }
  }
  return start;
}
