// Secure loan collection beside Sori, front normal +u.
// Extrusion and butterfly latches, folding sack truck with cast toe plate.
// https://kl-format.de/assets/bilder/produktbilder/flightcase-bau/Koffer-und-Cases.jpg
// https://www.bartels-shop.com/transport/transportgeraete/transportkarren/
import {lay,MESH} from '../meshes.js';
import {quad,tube,skin} from './under-base.js';
import {metal,linen,ink,steel,mist,porcelain,shade} from './room-kit.js';

const {sin,cos,PI}=Math;
const X=10.32,Y=-.664,Z=-6.064;
const cloud=[.57,.605,.612],navy=[.022,.061,.111],blue=[.019,.116,.392],
  tyre=[.012,.016,.019],tomato=[.68,.028,.011],marine=[.023,.223,.276];
const path=(n,f)=>Array.from({length:n+1},(_,i)=>f(2*PI*i/n,i));

// Revolve around the cart axle. The four shoulders on each tyre
// meet the pressed rim and shallow hub on the outer face.
function truck(P){
  const {Rubber:R,Enamel:A,Bright:S}=P;
  const x=1.066,z=1.114,y=.106;
  const roll=(M,side,rings,N=14)=>{
    const pos=rings.map(([a])=>[x,y,z+side*a]);
    const G=rings.map(([a,r])=>path(N,t=>[x+r*cos(t),y+r*sin(t),z+side*a]).slice(0,-1));
    skin(M,G,pos);
    for(const [r,a] of [rings[0],rings.at(-1)]){
      for(let j=0;j<N;j++){
        const p=(i,f)=>[x+a*f*cos(i*2*PI/N),y+a*f*sin(i*2*PI/N),z+side*r];
        quad(M,[p(j,.003),p(j,1),p(j+1,1),p(j+1,.003)],[0,0,side*(r===rings[0][0]?-1:1)]);
      }
    }
  };
  tube(S,[[x,y,z-.258],[x,y,z+.258]],.014,7);
  for(const s of [-1,1]){
    const t=z+.167*s;
    roll(R,s,[[.185,.066],[.19,.096],[.201,.106],[.251,.106],[.262,.096],[.268,.066]],16);
    roll(S,s,[[.182,.057],[.272,.057],[.278,.03],[.285,.023]],12);
    roll(R,s,[[.279,.019],[.29,.017]],8);
    tube(A,[[x,y,t],[x+.074,.096,t],[x+.082,.148,t],[x+.053,.474,t],
      [x+.05,.595,t]],.018,8);
    tube(S,[[x+.05,.574,t],[x+.032,.904,t],[x+.028,.941,t],
      [x+.028,.964,t-.016*s],[x+.028,.971,t-.042*s],[x+.028,.971,z]],.015,8);
    tube(R,[[x+.033,.825,t],[x+.029,.911,t]],.018,8);
    // Return handle, an open triangle folded back inside the frame.
    tube(A,[[x+.034,.7,t],[x+.04,.582,t-.05*s],[x+.04,.548,t-.118*s],
      [x+.04,.58,t-.122*s],[x+.034,.681,t-.065*s],[x+.034,.7,t]],.012,6);
    tube(R,[[x+.034,.693,t-.036*s],[x+.039,.594,t-.113*s]],.016,6);
    tube(S,[[x+.081,.135,t],[x+.159,.086,t],[x+.164,.019,t]],.017,6);
  }
  tube(A,[[x+.028,.972,z-.104],[x+.028,.972,z+.104]],.019,9);
  tube(A,[[x+.039,.723,z-.167],[x+.039,.723,z+.167]],.015,7);
  tube(R,[[x+.046,.467,z-.165],[x+.046,.467,z+.165]],.015,7);
  // Bent toe, inverted for storage. Open slots lighten the casting.
  for(const a of [-.214,0,.214]){
    const b=a===0?.033:.028;
    tube(S,[[x+.164,.022,z+a],[x+.153,.098,z+a],[x+.118,.293,z+a*.888]],b*.5,6);
  }
  for(const [a,h] of [[.164,.018],[.139,.174],[.118,.292]])
    tube(S,[[x+a,h,z-.211],[x+a,h,z+.211]],.017,7);
}

function latches(P){
  const {Bright:S,Rubber:R}=P;
  // Tethered grip on the carrier and a full-width pull on the hatch.
  for(const side of [-1,1]){
    const z=-.208+side*.103;
    tube(S,[[1.803,.338,z],[1.846,.337,z],[1.849,.289,z-.009*side],
      [1.849,.278,z-.031*side],[1.849,.278,-.208]],.009,6);
    const t=.035+side*.26;
    tube(S,[[.887,.934,t],[.979,.934,t],[1.002,.935,t-.018*side],[1.002,.935,.035]],.012,8);
  }
  tube(R,[[1.849,.278,-.281],[1.849,.278,-.135]],.012,8);
  tube(R,[[1.002,.935,-.152],[1.002,.935,.222]],.016,8);
  // Curved swivel releases and a folding machine grip on either end.
  for(const sign of [-1,1]){
    const z=-.208+.248*sign;
    for(const y of [.401,.493]){
      tube(S,[[1.835,y-.02,z-.034],[1.84,y-.016,z],[1.835,y-.02,z+.034]],.005,7);
    }
    tube(R,[[1.83,.407,z-.037],[1.844,.419,z-.034],[1.849,.443,z-.014],
      [1.849,.443,z+.014],[1.844,.419,z+.034],[1.83,.407,z+.037]],.005,7);
    const a=-.208+.373*sign;
    tube(S,[[1.439,.316,a],[1.439,.302,a+.032*sign],[1.453,.267,a+.047*sign],
      [1.571,.267,a+.047*sign],[1.585,.302,a+.032*sign],[1.585,.316,a]],.008,7);
    tube(R,[[1.467,.267,a+.047*sign],[1.557,.267,a+.047*sign]],.012,8);
  }
  // Rivets on the carrier lid and keyed slot on the hatch.
  for(const [x,y,z,r] of [[.987,.768,.498,.022],[.942,1.24,.484,.009],
    ...[.074,.58].flatMap(h=>[-.569,.153].map(t=>[1.814,h,t,.008])),
    ...[.232,.347,.528].flatMap(h=>[-.567,.151].map(t=>[1.806,h,t,.007])),
    ...[.86,1.24].flatMap(h=>[-.625,.683].map(t=>[.899,h,t,.01])),
    ...[.113,.487,.586].flatMap(h=>[-.566,-.413,-.003,.151].map(t=>[1.808,h,t,.005]))]){
    const p=(i,d)=>[x,y+sin(PI*i/5)*r*d,z+cos(PI*i/5)*r*d];
    for(let i=0;i<10;i++)quad(S,[p(i,.01),p(i,1),p(i+1,1),p(i+1,.01)],[1,0,0]);
  }
}

export function handoff(K){
  const b=(x,y,z,w,h,d,c,m=metal)=>K.b(X+x,Y+y,Z+z,w,h,d,c,m);
  const lit=(x,y,z,w,h,d,c)=>K.lit(X+x,Y+y,Z+z,w,h,d,c,1.37);
  // Low steel shoe and the lipped, rain-shedding cap stand clear of the wall.
  b(.487,0,.024,.687,.094,1.329,ink);
  b(.48,.094,.024,.752,1.322,1.416,navy);
  b(.48,1.414,.024,.842,.042,1.482,steel);
  b(.492,1.456,.024,.874,.022,1.499,cloud);
  for(const s of [-1,1]){
    b(.873,.095,.021+.661*s,.047,1.319,.09,mist);
    b(.878,.279,.024+.355*s,.057,.336,.62,shade(navy,1.48));
    b(.928,.528,.024+.105*s,.047,.029,.128,steel);
    b(.479,.291,.024+.714*s,.636,.946,.018,shade(navy,1.26));
    b(.487,.103,.024+.715*s,.758,.054,.029,mist);
    b(.479,1.337,.024+.714*s,.727,.049,.033,mist);
    for(let i=0;i<5;i++)b(.46,.343+i*.037,.024+.731*s,.398,.017,.019,ink);
  }
  b(.864,.683,.021,.095,.681,1.22,steel);
  b(.913,.707,-.079,.041,.628,.972,ink);
  b(.941,.782,-.079,.04,.515,.903,shade(steel,1.53));
  for(let i=0;i<8;i++)b(.961,.839+i*.056,-.079,.009,.043,.891,shade(mist,.82+.014*i));
  b(.952,.781,-.079,.033,.067,.918,navy);
  b(.995,.731,-.079,.298,.051,.974,mist);
  b(1.131,.782,-.079,.025,.012,.923,steel);
  b(.94,.722,.498,.058,.568,.179,navy);
  b(.972,1.052,.497,.025,.158,.137,ink);
  lit(.986,1.073,.497,.007,.106,.109,[.04,.366,.403]);
  for(let j=0;j<3;j++)for(let k=-1;k<2;k++)
    b(.972,.883+.044*j,.497+k*.046,.023,.032,.033,j===0&&k===1?tomato:mist);
  b(.976,.734,.498,.018,.071,.071,ink);
  b(.989,.756,.498,.006,.024,.005,ink);
  b(.92,1.313,.026,.153,.046,1.16,navy);
  lit(.971,1.299,.018,.029,.013,1.004,[.929,.884,.742]);
  // Raised tote with recessed hardware, traveller card and corner guards.
  for(const s of [-1,1])for(const t of [-1,1]){
    const x=1.524+s*.259,z=-.208+t*.361;
    b(x,0,z,.056,.046,.059,tyre);
    b(x,.046,z,.043,.552,.044,cloud);
    for(const y of [.047,.555])b(x,y,z,.059,.056,.059,mist);
  }
  b(1.524,.063,-.208,.523,.515,.732,blue);
  for(const y of [.046,.446,.484,.574])b(1.524,y,-.208,.549,.029,.756,cloud);
  b(1.524,.603,-.208,.466,.002,.679,shade(blue,1.19));
  b(1.524,.471,-.208,.541,.015,.743,tyre);
  for(const s of [-1,1]){
    const z=-.208+.248*s;
    b(1.805,.374,z,.023,.168,.093,steel);
    b(1.82,.389,z,.014,.125,.072,mist);
    b(1.835,.425,z,.018,.023,.087,tyre);
    b(1.841,.419,z,.016,.059,.023,cloud);
    b(1.512,.228,-.208+s*.369,.254,.138,.026,navy);
    b(1.512,.32,-.208+s*.39,.181,.024,.031,mist);
  }
  b(1.789,.219,-.208,.034,.148,.267,navy);
  b(1.786,.123,-.208,.012,.061,.174,porcelain,linen);
  for(let j=0;j<13;j++)b(1.794,.137,-.267+j*.009,.005,.033,j%3?.005:.002,ink,linen);
  b(1.546,.605,-.209,.179,.007,.27,porcelain,linen);
  b(1.524,.613,-.209,.032,.003,.198,marine,linen);
  for(let i=0;i<3;i++)b(1.562+.015*i,.613,-.21,.005,.002,.135+.016*i,steel,linen);
  for(const s of [-1,1]){
    b(1.111,.509,1.114+s*.167,.059,.059,.059,ink);
    b(1.213,.162,1.114+s*.208,.038,.049,.067,mist);
  }
  b(1.115,.085,1.114,.04,.105,.327,navy);
  b(1.225,0,1.114,.031,.059,.441,cloud);
  b(1.199,.238,1.114,.026,.041,.133,tomato);
  for(const t of [-1,1]){
    b(1.215,.246,1.114+.039*t,.007,.021,.031,porcelain);
    b(1.116,.514,1.114+.204*t,.038,.039,.024,steel);
    b(1.068,.042,1.114+.164*t,.035,.113,.042,steel);
  }
  // Recessed screen shows a closed padlock and a short access indicator.
  b(.992,1.099,.497,.006,.032,.048,navy);
  b(.996,1.106,.497,.004,.014,.007,mist);
  for(const t of [-1,1])b(.992,1.13,.497+.016*t,.006,.019,.007,navy);
  b(.992,1.149,.497,.006,.005,.034,navy);
  b(.992,1.082,.497,.006,.004,.073,navy);
  // Contrast-coloured release clips and sealed identification window.
  for(const t of [-1,1]){
    const z=-.208+t*.248;
    b(1.852,.456,z,.009,.016,.044,tomato);
    b(1.803,.229,z,.015,.089,.041,mist);
    for(let i=0;i<3;i++)b(1.813,.24+i*.022,z,.009,.01,.027,steel);
    for(let i=0;i<6;i++)b(1.433+i*.036,.142,-.208+t*.373,.017,.057,.015,shade(blue,1.61));
    b(1.204,.055,1.114+t*.182,.067,.023,.033,steel);
    b(1.183,.282,1.114+t*.082,.054,.028,.033,mist);
    b(.934,1.273,.024+t*.521,.031,.024,.061,ink);
    b(.953,1.279,.024+t*.521,.008,.008,.033,t===1?tomato:marine);
    for(let j=0;j<3;j++)b(.965,.873+j*.156,-.079+t*.46,.023,.099,.032,navy);
    for(let j=0;j<5;j++)b(.928,.694,-.079+t*(.094+j*.073),.038,.022,.021,ink);
  }
  for(let j=0;j<4;j++)b(1.597,.613,-.292+j*.019,.021,.002,.009,ink,linen);
  // Lift hooks, lower strike plates and a service vent.
  for(const t of [-1,1]){
    b(.913,.17,.024+.531*t,.047,.033,.149,steel);
    for(let j=0;j<2;j++)b(.938,.469-j*.044,.024+.531*t,.009,.014,.037,cloud);
    b(.906,.63,.024+.531*t,.059,.034,.149,steel);
    for(let j=0;j<6;j++)b(.859,.113+j*.019,.024+.14*t,.013,.011,.217,ink);
  }
  const palette={Rubber:tyre,Enamel:tomato,Bright:mist};
  if(!MESH.soriCartRubber){
    const P={Rubber:[],Enamel:[],Bright:[]};
    truck(P);latches(P);
    for(const [name,list] of Object.entries(P))lay('soriCart'+name,list);
  }
  for(const [name,c] of Object.entries(palette))
    K.emit('soriCart'+name,X,Y,Z,1,1,1,c,metal,0,.514,68);
}

