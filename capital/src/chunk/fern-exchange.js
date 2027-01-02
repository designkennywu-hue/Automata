// An unstaffed growing cabinet in the shaded apron of the garden viaduct.
// Ang Mo Kio's glass planting bays and a kerbside florist in Esslingen.
// https://www.straitstimes.com/singapore/transport/first-phase-to-transform-ang-mo-kio-into-cycling-and-walking-town-completed
// https://www.blumenbote.online/florist/esslingen-am-neckar/neckarstrasse/blumen-wengert
import {packing} from './fern-packing.js';
import {fernVerge} from './fern-verge.js';
import {MESH,lay} from '../meshes.js';
import {quad,tube,box} from './under-base.js';
import {frame} from './room-sites.js';
import {kit,wood,metal,brass,stone,tile,china,bronze,steel,honey,walnut,ink,shade} from './room-kit.js';
import {fernTray,fernBadge} from './fern-tray.js';

import {bottle,ivory,jade,clay,light,celadon,slate,foliage,claret,earth} from './fern-materials.js';
const {PI,sin,cos,abs}=Math;

// A rolled copper shade, tight at the back and opening out over the counter.
// Model the underside and the rolled edges, visible from the ground machine.
function moulds(){
  if(MESH.fhHood)return;
  const F=[],cord=[],fin=[];
  const path=(t,i)=>[.5-(1-i*.058)*(1-cos(t)),(1-i*.054)*sin(t)];
  for(let j=0;j<12;j++){
    const a=j*PI/24,b=(j+1)*PI/24;
    const at=(x,t,i)=>[x,...path(t,i).reverse()];
    for(let i=0;i<2;i++){
      const q=1-2*i;
      quad(F,[at(-.5,a,i),at(.5,a,i),at(.5,b,i),at(-.5,b,i)],
        [0,sin((a+b)/2)*q,cos((a+b)/2)*q]);
    }
    for(const q of [-.5,.5])quad(F,[at(q,a,0),at(q,b,0),at(q,b,1),at(q,a,1)],[q,0,0]);
    if(j===0||j===11){
      const t=j===0?a:b;
      quad(F,[at(-.5,t,0),at(.5,t,0),at(.5,t,1),at(-.5,t,1)],
        j===0?[0,-1,0]:[0,0,-1]);
    }
  }
  lay('fhHood',F);
  // A folded grab bar. The short returns disappear into the locker face.
  tube(cord,[[-.139,.016,-.043],[-.139,.016,.018],[-.132,.016,.035],[-.107,.016,.04],
    [.107,.016,.04],[.132,.016,.035],[.139,.016,.018],[.139,.016,-.043]],.011,7);
  lay('fhHandle',cord);
  for(let j=-1;j<=1;j++)
    box(fin,j*.358-.077,0,-.48,j*.358+.077,1,.18+.15*(1-j));
  lay('fhTriplet',fin);
}

function cabinet(K){
  const {b,cyl,lit,emit}=K;
  // Deep intermediate store and service door behind a shallow pickup shelf.
  b(0,-.159,0,4.456,.295,2.324,slate,stone);
  b(0,.132,0,4.532,.057,2.381,ivory,stone);
  b(0,.19,0,4.329,.454,2.211,jade,metal);
  b(0,.646,0,4.444,.053,2.317,bottle,metal);
  b(0,.691,-1.028,4.201,1.79,.113,bottle,metal);
  for(const q of [-1,1]){
    for(const z of [-1.077,1.059]){
      const x=q*2.177;
      b(x,.079,z,.123,2.517,.128,bottle,metal);
      for(const h of [.204,.613,2.242])b(x,h,z,.139,.047,.143,bronze,brass);
    }
    b(q*2.174,2.153,0,.116,.206,2.196,jade,metal);
    for(let i=0;i<6;i++)b(q*2.176,.689,-.847+i*.334,.072,1.493,.038,ivory,metal);
    for(const h of [.737,1.593,2.081])b(q*2.185,h,0,.068,.048,2.18,bottle,metal);
    emit('inFernNet',q*2.188,.822,0,1.983,1.256,.067,bronze,brass,q*PI/2,.4,74);
    // Sliding rear closures above a removable filter, with a drip edge.
    b(q*1.063,.273,-1.117,2.041,1.96,.064,jade,metal);
    emit('inFernLouvre',q*1.063,1.637,-1.167,1.889,.499,.077,ivory,metal,PI,.7,95);
    for(const h of [.398,1.515])b(q*1.062,h,-1.157,1.912,.047,.032,bottle,metal);
    b(q*.133,.802,-1.201,.039,.548,.053,bronze,brass);
    for(const h of [.857,1.271])b(q*.133,h,-1.154,.062,.049,.114,bronze,brass);
    fernBadge(K,q*1.494,1.102,-1.152,.497,PI);
  }
  // Copper hood, warm timber soffit, fasteners and raised standing seams.
  b(0,2.388,-.287,4.608,.127,2.036,bottle,metal);
  b(0,2.359,-.249,4.412,.036,1.936,walnut,wood);
  for(let i=-9;i<=9;i++)b(i*.224,2.334,-.238,.203,.031,1.858,shade(honey,1-.07*(i*i%4)),wood);
  emit('fhHood',0,2.117,1.212,4.611,.395,.989,bottle,metal,0,.41,172);
  for(let i=-4;i<=4;i++){
    emit('fhHood',i*.57,2.108,1.215,.034,.421,1.012,ivory,metal,0,.37,136);
    b(i*.57,2.515,-.284,.035,.026,2.036,ivory,metal);
  }
  b(0,2.084,1.688,4.655,.056,.104,bronze,brass);
  b(0,2.128,1.71,4.646,.021,.057,ivory,metal);
  for(const x of [-1.896,.246,2.06]){
    b(x,2.114,1.287,.062,.051,.845,bottle,metal);
    b(x,1.84,1.042,.055,.304,.057,jade,metal);
  }
  for(const x of [-1.21,1.214]){
    b(x,2.279,.431,1.746,.063,.134,steel,metal);
    lit(x,2.266,.426,1.671,.018,.082,light,1.743);
  }
  // Independent nursery service bays, one for outgoing trays, one for returns.
  for(const x of [-2.081,-1.156,.007,2.056]){
    b(x,.687,1.045,.076,1.655,.119,bottle,metal);
    b(x,2.004,1.048,.107,.071,.148,bronze,brass);
  }
  b(-1.056,.699,.997,2.039,1.352,.087,bottle,metal);
  b(-1.016,.712,1.049,1.902,1.311,.044,slate,metal);
  for(const y of [.794,1.397])for(const x of [-1.516,-.503]){
    b(x,y,1.087,.949,.531,.081,celadon,metal);
    b(x,y+.045,1.131,.872,.44,.031,bottle,metal);
    emit('inFernLouvre',x,y+.254,1.159,.767,.184,.067,jade,metal,0,.6,71);
    emit('fhHandle',x,y+.122,1.183,1,1,1,bronze,brass,0,.38,65);
    lit(x-.351,y+.079,1.157,.047,.045,.02,[.66,1,.552],1.241);
  }
  b(1.041,.676,1.052,2.131,.098,.947,honey,wood);
  b(1.051,.705,1.534,2.144,.066,.054,bronze,brass);
  b(1.05,.504,1.173,2.041,.154,.207,bottle,metal);
  for(const x of [.207,1.862]){
    b(x,.375,1.165,.062,.314,.081,bronze,brass);
    b(x,.636,1.331,.062,.043,.391,bottle,metal);
  }
  b(1.039,.775,1.218,.837,.031,.444,ink,metal);
  fernTray(K,1.039,.807,1.22);
  for(const x of [.558,1.523]){
    b(x,.773,1.216,.048,.042,.411,bottle,metal);
    lit(x,.809,1.216,.024,.019,.332,light,1.121);
  }
  for(let j=0;j<3;j++){
    const x=.35+j*.658;
    b(x,.714,-.315,.619,.163,.674,[clay,claret,jade][j],china);
    b(x,.876,-.315,.607,.014,.661,earth,stone);
    foliage(K,x,.884,-.315,.448+j*.077);
  }
  b(1.055,1.658,-.38,2.078,.075,.962,honey,wood);
  for(const x of [.254,1.928]){
    b(x,.699,-.682,.067,.969,.076,bottle,metal);
    b(x,1.549,-.474,.067,.113,.576,bronze,brass);
  }
  for(let j=0;j<5;j++){
    const x=.301+j*.376;
    emit('inPot',x,1.733,-.362,.257,.173,.257,[clay,ivory,jade][j%3],china);
    cyl(x,1.888,-.362,.213,.023,earth,stone);
    foliage(K,x,1.91,-.362,.213+.078*(j%2),4);
  }
  // The emblem clears the raised leaf. It faces the residential window.
  b(1.184,1.695,1.78,.782,.794,.10,bottle,metal);
  fernBadge(K,1.184,2.092,1.833,.696);
  for(const x of [.977,1.39])b(x,2.064,1.704,.084,.122,.114,bronze,brass);
  for(const x of [.176,1.92]){
    emit('fhTriplet',x,.794,1.014,.266,1.284,.336,ivory,metal,0,.68,193);
    b(x,1.915,1.188,.244,.042,.039,bronze,brass);
  }
  b(-1.098,.658,1.231,2.158,.068,.192,honey,wood);
  b(-1.058,2.015,1.167,2.25,.076,.337,jade,metal);
  for(let i=0;i<6;i++){
    const x=-1.969+i*.366;
    emit('fhTriplet',x,.243,1.114,.261,.418,.169,ivory,metal,0,.331,127);
    foliage(K,x,2.091,1.161,.187+.042*(i%2),4);
  }
}

function court(K){
  const {b,lit,cyl,emit}=K;
  // Keep a clear path between the parcel pad and planting. These stones
  // span the 20 mm joint where the building apron meets the public walk.
  const slateGreen=[.235,.283,.251],sand=[.474,.462,.39];
  b(0,-.053,.01,7.431,.065,5.824,slate,stone);
  for(let j=-2;j<=2;j++){
    for(let i=-4;i<=4;i++){
      if(abs(i)<3&&abs(j)<1)continue;
      const x=i*.827,z=.01+j*1.168;
      b(x,-.051,z,.821,.068,1.161,shade(abs(i)===3?slateGreen:sand,.843+.197*K.roll()),stone);
    }
  }
  // Low planted extension with a cut-out seating edge and open cane screen.
  const x=-3.061;
  b(x,.016,-.262,1.322,.363,2.112,ivory,stone);
  b(x,.389,-.262,1.376,.066,2.167,jade,metal);
  b(x,.45,-.262,1.265,.027,2.06,earth,stone);
  for(let i=0;i<7;i++){
    const z=i*.293-1.142;
    foliage(K,x+.142*sin(i*3.7),.465,z,.353+.152*(i%3));
  }
  for(let j=-2;j<=2;j++){
    b(x,.431,1.049+j*.095,1.562,.07,.086,shade(honey,.961+.076*sin(j*3.97)),wood);
  }
  for(const q of [-1,1]){
    b(x+q*.576,.003,1.056,.065,.428,.261,bottle,metal);
    b(x+q*.576,.389,1.023,.066,.045,.574,jade,metal);
    b(x+q*.576,.054,1.054,.088,.043,.277,bronze,brass);
  }
  // The curb-facing end light names the bay to a machine coming
  // along the viaduct. Eaves drain to the reservoir in the planted end.
  cyl(-2.26,.219,-1.133,.081,2.228,bronze,brass);
  for(const h of [.512,1.064,1.994])cyl(-2.26,h,-1.133,.117,.04,ivory,metal);
  b(-2.233,1.28,-.546,.167,.769,.804,bottle,metal);
  fernBadge(K,-2.319,1.665,-.546,.684,-PI/2);
  for(let i=0;i<6;i++)b(-2.206,.694,.198+i*.141,.117,1.086,.033,ivory,metal);
  lit(-2.219,1.833,.549,.071,.05,.857,light,1.405);
  // Lower integral warm slots illuminate the receiving shelf.
  lit(1.064,1.98,1.064,1.54,.029,.072,light,1.438);
}

function addLooks(world,f,poses){
  for(const [key,[u,v,h,yaw,pitch,fov]] of Object.entries(poses)){
    const [x,z]=f.at(u,v);
    const shot={x,y:f.y+h,z,dist:0,yaw:f.a*180/PI+yaw,pitch,fov,mood:'day',indoor:false};
    world.shotsExtra[key]=shot;
    f.looks.push({id:key,key});
    world.walkSpots.push(shot);
  }
}

function batch(world,batches,start,K,centre,r){
  for(const {mesh,near,rows} of K.groups.values()){
    world.draws.push({mesh,near,first:start/12,count:rows.length/12,
      x:centre.x,y:centre.y+1.4,z:centre.z,r,tenant:true});
    batches.push(rows);
    start+=rows.length;
  }
  return start;
}
export function fernExchange(world,batches,start){
  const home=world.interiors.find(t=>t.type==='home'),shop=world.interiors.find(t=>t.type==='garden');
  if(!shop)return start;
  if(shop.fernWing){
    moulds();
    const K=kit(shop,39,{frontEdge:3.57,H:3.36});
    packing(world,shop,K,addLooks);
    const [x,z]=shop.at(15.5,-1.456);
    start=batch(world,batches,start,K,{x,y:shop.y,z},16.197);
  }
  if(!home)return start;
  // This apron fits the default viaduct and its adjacent parcel pad.
  // Other plots keep their original public furniture.
  const near=(f,x,z,a)=>abs(f.x-x)<.015&&abs(f.z-z)<.015&&abs(f.a-a)<.001;
  if(near(home,-427.411,6374.48,4.503893)&&MESH.inFernPinnae){
    moulds();
    const [x,z]=home.at(6.35,11.84),f=frame(x,home.y-.07,z,home.a+PI);
    const K=kit(f,31,{frontEdge:-99,H:0});
    cabinet(K);court(K);
    const [X,Z]=f.at(1.039,1.22);
    home.property.fixtures.push({role:'Fern House collection cabinet',x:X,y:f.y+.807,z:Z,source:shop.property.id});
    world.places.push(['Fern House · Garden pickup',X,Z,'fernbay']);
    home.seedlingRoute=[[2.575,.67],[1.232,.7],[0,2.54],[-.14,4.22],[-.11,7.96],[4.77,8.65],[5.311,9.229]];
    addLooks(world,home,{
      fernseat:[2.602,1.785,1.287,197,2,57],
      fernlook:[2.501,3.419,1.680,200,-2,45],
      ferncourt:[1.103,7.422,1.56,225,1,72],
      fernbay:[5.311,9.229,1.269,180,16,67],
      fernrails:[4.051,8.025,1.543,208,-5,68],
      fernreturn:[8.387,8.385,1.429,164,1,71],
      fernstreet:[13.41,9.62,1.594,104,1,71],
      fernback:[4.344,9.14,1.592,17,3,72]
    });
    start=batch(world,batches,start,K,f,5.66);
    start=fernVerge(world,home,batches,start);
  }
  return start;
}
