// The lower court is a void deck, beneath the transfer slab. The tall bridge
// band is separate and cannot be reached by the ground machine from here.
// Marine Terrace, Block 54. Mosaic edges, steel mail fronts, raised piers.
// Ang Mo Kio, Block 337. Game table and neighbouring stools under the flats.
// https://www.nhb.gov.sg/~/media/nhb/files/resources/publications/ebooks/nhb_ebook_void_decks.pdf#page=5
// https://www.straitstimes.com/multimedia/graphics/2025/06/hdb-void-decks-singapore/index.html
import {dispatch} from './mail-dispatch.js';
import {skyGardens} from './sky-gardens.js';
import {kit,stone,metal,brass,wood,china,ink,mist,blue,honey,steel,paper,bronze,shade,porcelain,linen,plaster} from './room-kit.js';

// The library does not carry the generator seed in its world object. Match
// the surveyed seed 8 podiums by purpose, position and generated host seed.
// An unrelated block or a regenerated footprint must never inherit the tour.
function podium(w){
  const at=(type,x,z,seed)=>w.interiors.find(f=>f.type===type&&Math.abs(f.x-x)<.006&&
    Math.abs(f.z-z)<.006&&Math.abs(f.host?.seed-seed)<1e-7);
  const f=at('home',-58.137,6709.83,.771420777),office=at('office',-43.376,6738.88,.004196950),
    radio=at('radio',-72.898,6680.781,.727006435);
  if(f&&office&&radio)return {f,office,radio};
}

export function cloudTours(w,link,path){
  if(!w.cloudCourt)return;
  const {f,office,radio}=podium(w);
  const via=route=>path(f,route,-.07);
  // Stop slightly inside the end wall of the flat. Its rear skirting
  // projects into the last 45 mm of the nominal route's eye clearance.
  const exit=path(f,[[0,-5.683],...f.route.slice(1,-1).reverse()]);
  // Stay on the edge of the shared walk around the service court. Cutting
  // diagonally at the north pier would clip the foot of the lift casing.
  link('Financial flat to Meridian',f.keys[2],office.keys[2],[
    ...exit,...via([[-.112,7.96],[-19.72,7.96],[-19.72,21.54],[-22.18,21.54],[-22.18,23.844]]),
    ...path(office)]);
  link('Radio room to financial flat',radio.keys[2],f.keys[2],[
    ...path(radio).reverse(),...via([[22.7,-8.234],[22.7,6.76],[-.112,6.76]]),
    ...exit.slice().reverse()]);
  link('Mail court to financial flat','cloudcourt',f.keys[2],[
    ...via([[1.534,9.208],[1.534,7.766],[-.112,7.766]]),...exit.slice().reverse()]);
  for(const [name,from,to,steps] of w.level80?.tours||[])
    link(name,from,to,path(w.level80.site,steps));
}

export function cloudDetail(w,batches,start){
  const site=podium(w);
  if(!site)return start;
  const {f}=site;
  const K=kit(f,84,{H:-1,accent:blue});
  court(K);
  const views={pickup:dispatch(w,f,K),linkway:[-8.4,6.22,1.65,-124,1,68],cloudcourt:[5.793,8.567,1.65,122,0,66]};
  for(const [key,[u,v,h,yaw,pitch,fov]] of Object.entries(views)){
    const [x,z]=f.at(u,v);
    const eye={x,y:f.y+h,z,dist:0,yaw:f.a*180/Math.PI+yaw,pitch,fov,mood:'day'};
    w.shotsExtra[key]=eye;
    w.walkSpots.push(eye);
    f.looks.push({id:key,key});
  }
  for(const {mesh,near,rows} of K.groups.values()){
    const [x,z]=f.at(0,8);
    w.draws.push({mesh,near,first:start/12,count:rows.length/12,x,y:f.y+2,z,r:25,tenant:true});
    batches.push(rows);
    start+=rows.length;
  }
  w.cloudCourt=true;
  return skyGardens(w,f,batches,start);
}
const jade=[.052,.208,.194],clay=[.54,.146,.055],saffron=[.74,.356,.053],cobalt=[.047,.087,.173];
const mosaic=stone|192,slate=stone|128;
function court(K){
  const {b,cyl,lit,plant}=K;
  // A low slip-resistant apron around the dry-room frontage. Keep the
  // diagonal drains, all parking stripes and the 2.4 m charger pad exposed.
  b(.178,-.102,9.697,6.414,.052,2.18,shade(steel,.863),slate);
  for(let i=0;i<10;i++)b(-2.704+i*.64,-.051,9.728,.632,.023,2.109,
    shade(mist,.749+.049*(i%3)),slate);
  b(.173,-.052,8.642,6.391,.024,.077,ink,metal);
  for(const u of [-14.138,0,14.138]){
    const v=u>0?.6:10.794,s=u>0?1:-1;
    const wall=(x,y,z,w,h,d,c,m)=>b(x+u,y,v+s*z,w,h,d,c,m);
    wall(0,-.143,.037,6.097,1.138,.099,blue,mosaic);
    wall(0,.988,.051,6.113,.05,.134,bronze,brass);
    wall(0,-.11,.062,6.144,.218,.154,ink,slate);
    wall(0,3.194,.167,6.131,.224,.379,jade,metal);
    wall(0,3.094,.15,6.073,.096,.334,ink,metal);
    for(const side of [-1,1]){
      wall(side*2.972,1.031,.037,.117,2.064,.108,steel,metal);
      wall(side*2.931,3.41,.047,.133,4.41,.114,jade,metal);
      wall(side*2.926,7.817,.042,.141,.13,.137,bronze,brass);
    }
    // Recesses share a paired reveal with the upper mast.
    for(const y of [3.476,3.763,4.05])wall(0,y,.028,5.614,.188,.081,shade(mist,y*.202),plaster);
    if(u===0){
      // A glazed block number on the blank transfer pier. Its matte edge
      // stays readable above the mail canopy when seen along the arcade.
      const edge=2.191;
      wall(edge,4.44,.104,1.078,2.911,.182,jade,metal);
      for(const side of [-1,1])wall(edge+side*.511,4.464,.212,.041,2.865,.068,bronze,brass);
      for(let i=0;i<2;i++){
        const y=i?4.751:6.052;
        wall(edge+.269,y,.207,.118,1.043,.084,paper,china);
        wall(edge-.269,y+(i?.436:0),.211,.118,i?.611:1.043,.084,paper,china);
        if(!i)wall(edge,y+.921,.209,.436,.122,.084,paper,china);
        wall(edge,y+(i?.432:0),.209,.436,.122,.084,paper,china);
      }
      wall(edge,7.361,.176,1.132,.088,.402,ink,metal);
      lit(edge,7.34,v-.304,.91,.028,.048,[1,.832,.562],1.41);
      continue;
    }
    const sign=u>0?cobalt:jade;
    // Court seating rests on two concrete fins keyed to the pier.
    wall(.126,.316,.404,4.246,.052,.639,ink,metal);
    for(const x of [-1.624,.179,1.829])wall(x,-.121,.41,.215,.445,.505,steel,slate);
    for(let i=0;i<6;i++){
      wall(.126,.365,.159+i*.104,4.271,.053,.093,shade(honey,.78+(i%3)*.103),wood);
      if(i<4)wall(.126,.535+i*.103,.189,4.25,.089,.078,shade(honey,.828),wood);
    }
    for(const x of [-1.392,.878]){
      wall(x,.417,.343,.041,.172,.053,ink,metal);
      wall(x,.583,.37,.042,.048,.375,steel,metal);
    }
    // Three bands of glazed terracotta tied into the seating niche.
    const pattern=u>0?[paper,saffron,clay,jade]:[blue,jade,mist,porcelain];
    wall(0,1.067,.017,5.678,1.901,.096,sign,metal);
    for(let j=0;j<14;j++){
      const k=(j+(s===1?5:0))%8,h=.29+.153*Math.abs(4-k);
      wall((j-6.5)*.401,1.102,.085,.389,h,.065,pattern[Math.floor(j/4)],mosaic);
      wall((j-6.5)*.401,h+1.127,.091,.389,1.75-h,.069,pattern[3-Math.floor(j/4)],mosaic);
    }
    wall(0,3.009,.513,5.676,.119,1.071,steel,metal);
    lit(u,2.984,v+s*.824,5.17,.028,.07,[1,.83,.586],1.76);
    const pipe=u>0?2.559:-2.563;
    cyl(u+pipe,-.11,v+s*.234,.129,3.134,steel);
    for(const y of [.079,.923,2.49])cyl(u+pipe,y,v+s*.234,.164,.082,ink);
    wall(pipe,-.106,.275,.364,.171,.406,steel,slate);
  }
  // Two sides of the same pier. The opening faces the residence and the
  // community corner faces the lift. Neither projects into a through lane.
  const west=(y,z,w,h,d,c,m)=>b(3+z,y,13.794,d,h,w,c,m);
  west(-.117,.033,5.992,1.123,.091,blue,mosaic);
  west(.985,.049,5.993,.05,.128,bronze,brass);
  west(3.113,.147,6.052,.285,.325,jade,metal);
  west(1.038,.031,5.946,2.065,.08,shade(honey,.67),wood);
  for(let i=0;i<21;i++)b(3.089,1.031,10.942+i*.28,.097,2.071,.132,
    shade(honey,.806+i%4*.056),wood);
  b(3.371,2.837,13.87,.88,.137,5.808,ink,metal);
  lit(3.694,2.805,13.882,.071,.034,5.684,[1,.695,.42],1.48);
  // Concrete mouldings shelter a flat checker table. Four movable pieces
  // and a cup give the quiet bay the scale of a place to wait for the lift.
  const tx=4.613,tz=12.417;
  b(tx,-.098,tz,2.926,.058,2.754,steel,slate);
  cyl(tx,-.04,tz,.427,.593,cobalt,mosaic);
  cyl(tx,.54,tz,.917,.111,jade,mosaic);
  cyl(tx,.647,tz,1.028,.073,shade(paper,.87),stone);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++)if((i+j)%2===0)
    b(tx+(i-3.5)*.078,.72,tz+(j-3.5)*.078,.077,.005,.077,jade,china);
  for(const [i,j] of [[0,2],[4,2],[5,5],[6,6]])
    cyl(tx+(i-3.5)*.078,.727,tz+(j-3.5)*.078,.064,.029,j>3?clay:cobalt,china);
  K.mug(tx+.321,.723,tz+.253,jade);
  for(let i=0;i<4;i++){
    const x=tx+.878*Math.sin(i*Math.PI/2),z=tz+.878*Math.cos(i*Math.PI/2);
    cyl(x,-.046,z,.291,.384,jade,mosaic);
    cyl(x,.327,z,.422,.085,clay,mosaic);
    cyl(x,.411,z,.424,.027,porcelain,stone);
  }
  // Lift bulletin case. Raised edging conceals the LED and the pin heads.
  b(3.189,1.074,14.951,.165,1.284,1.894,ink,metal);
  b(3.271,1.117,14.951,.033,1.177,1.784,jade,linen);
  for(let i=0;i<5;i++){
    const z=14.282+i*.322,y=1.64+(i%2)*.111;
    b(3.296,y,z,.021,.398,.277,[paper,porcelain,saffron,porcelain,paper][i],linen);
    b(3.313,y+.294,z,.018,.035,.227,steel,metal);
    b(3.313,y+.156,z-.03,.014,.068,.156,clay,linen);
    if(i!==2)b(3.294,y-.418,z,.021,.312,.232,mist,linen);
  }
  plant(3.565,-.089,15.971,1.427,clay);
  mail(K);
  crossing(K);
}

function mail({b,lit,plant}){
  const face=(x,y,inset,w,h,d,c,m)=>b(x,y,10.794-inset,w,h,d,c,m);
  // A low insulated parcel chute next to the individual post boxes.
  face(0,.269,.229,5.019,1.881,.496,ink,metal);
  for(const x of [-2.416,-.658,1.124,2.381])face(x,-.044,.216,.187,.34,.402,steel,slate);
  face(-.581,.353,.489,3.505,1.683,.046,shade(steel,.48),metal);
  for(let i=0;i<7;i++)for(let j=0;j<6;j++){
    const x=-2.041+.481*i,y=.424+.258*j;
    face(x,y,.521,.471,.249,.036,shade(mist,.822+.042*((i+j)%4)),metal);
    face(x+.017,y+.16,.544,.292,.025,.011,ink,metal);
    face(x-.176,y+.077,.548,.035,.042,.018,ink,metal);
    face(x+.037,y+.043,.543,.108,.047,.012,(i+j)%7===0?saffron:porcelain,china);
  }
  for(const x of [-2.441,1.153,2.453])for(let j=0;j<11;j++)
    face(x,.312+.168*j,.483,.135,.164,.099,[clay,saffron,paper,jade][(j+Math.round(x+3))%4],mosaic);
  face(-.591,.267,.463,3.695,.107,.149,jade,mosaic);
  face(1.81,.337,.503,1.134,1.694,.077,jade,metal);
  face(1.81,.536,.553,.932,.663,.04,ink,metal);
  face(1.81,.588,.577,.848,.535,.038,steel,metal);
  face(1.81,.553,.706,.957,.039,.337,honey,wood);
  face(1.81,.987,.619,.459,.048,.07,ink,metal);
  face(1.654,1.414,.574,.513,.316,.06,ink,metal);
  lit(1.654,1.451,10.181,.455,.232,.024,[.217,.768,.779],1.19);
  for(let j=0;j<3;j++)face(2.135,1.436+j*.081,.574,.197,.045,.063,bronze,brass);
  face(0,2.136,.273,5.112,.103,.671,bronze,brass);
  face(0,2.241,.043,5.584,.762,.121,jade,metal);
  for(let i=0;i<15;i++)face(-2.611+i*.37,2.529+(i%3)*.028,.118,.312,.218,.066,
    [clay,saffron,paper,mist,jade][i%5],mosaic);
  face(0,2.963,.723,6.117,.157,1.509,ink,metal);
  face(0,3.064,1.457,6.146,.139,.129,jade,metal);
  for(let i=0;i<10;i++)face(0,2.906,.092+i*.125,5.974,.059,.074,honey,wood);
  lit(0,2.902,9.452,5.743,.069,.053,[1,.818,.535],2.26);
  for(const x of [-2.852,2.852]){
    face(x,-.09,.12,.126,3.077,.251,steel,metal);
    plant(x,-.028,10.237,x<0?1.311:.887,x<0?clay:jade);
  }
}


// The podium floor is 70 mm below the flat. The last 2.36 m from the
// trench to the mail apron stay flush within a 27 mm threshold. Leave
// both charging pad and drop kerb on the east side of the entrance free.
function crossing({b,lit}){
  b(.154,-.088,7.422,5.943,.033,2.348,ink,slate);
  for(let j=0;j<4;j++)for(let i=0;i<5;i++){
    const x=.154+(i-2)*1.176,v=6.544+j*.584;
    b(x,-.056,v,1.167,.019,.576,shade(mist,.782-.036*((i+3*j)%4)),slate);
  }
  for(const u of [-2.418,2.724]){
    b(u,-.038,7.425,.127,.009,2.314,jade,mosaic);
    for(let j=0;j<6;j++)b(u,-.029,6.521+.36*j,.046,.004,.179,paper,china);
  }
  // An enamel envelope on the existing side sign. Its outer lip stands
  // proud of the precast wall. No lettering or additional atlas slots.
  const edge=(z,y,w,h,c)=>b(-3.218,y,13.794+z,.032,h,w,c,metal);
  edge(0,2.057,.907,.051,paper);
  edge(0,1.525,.907,.051,paper);
  for(const s of [-1,1]){
    edge(.429*s,1.554,.051,.51,paper);
    for(let j=0;j<6;j++)edge(s*(.039+.062*j),1.782+j*.042,.07,.071,paper);
  }
  // Return of the existing lift shaft, looking back past the post bank.
  // This is a closed lift front. The call button is outside the doors.
  b(13.242,0,7.749,4.134,3.293,.115,jade,metal);
  b(13.242,0,7.667,3.104,2.751,.116,ink,metal);
  for(const side of [-1,1]){
    b(13.242+side*.719,-.087,7.592,1.407,2.719,.048,steel,metal);
    b(13.242+side*1.602,-.095,7.564,.111,2.844,.156,bronze,brass);
    lit(13.242+side*1.781,1.892,7.631,.057,.693,.106,[.75,.94,.96],1.64);
  }
  b(15.071,.918,7.645,.183,.414,.146,ink,metal);
  lit(15.071,1.127,7.556,.081,.066,.034,[1,.643,.26],1.91);
  b(13.242,2.982,7.48,4.353,.159,.68,ink,metal);
  lit(13.242,2.942,7.281,3.84,.043,.074,[1,.798,.47],2.22);
}
