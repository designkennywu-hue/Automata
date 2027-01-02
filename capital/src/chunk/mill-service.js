// Mill Road tool service. The stone, leather strop and water trough take
// their scale from https://tormek.com/en-se/products/tormek-t-8-original
// The room, cast frame and trade colours are fictional.
import {MESH,lay} from '../meshes.js';
import {tube} from './under-base.js';
import {wood,metal,brass,china,linen,stone,tile,walnut,steel,mist,ink,porcelain,bronze,rust,paper,honey,shade} from './room-kit.js';
import {azulPanel} from './azul-paint.js';

const blue=[.019,.061,.207],enamel=[.031,.138,.121],rubber=[.019,.022,.023],slip=[.286,.41,.43],tin=[.532,.594,.59];
function castings(){
  if(MESH.millSpout)return;
  const neck=[],rest=[],handle=[];
  tube(neck,[[0,0,0],[0,.247,0],[0,.291,.016],[0,.334,.069],[0,.338,.123],[0,.322,.166],[0,.288,.195],[0,.254,.195]],.013,12);
  tube(rest,[[.034,0,0],[.034,.185,0],[.05,.201,0],[.066,.201,0],[.082,.185,0],[.082,0,0]],.006,8);
  tube(rest,[[-.087,.202,0],[.141,.202,0]],.006,10);
  tube(handle,[[-.047,0,0],[-.047,.04,0],[-.037,.046,0],[.037,.046,0],[.047,.04,0],[.047,0,0]],.009,8);
  lay('millSpout',neck);lay('millGuide',rest);lay('millLoop',handle);
}

export function millService(K,f,L,D){
  castings();
  // Work along the right-hand wall. u runs back toward the goods door.
  // v measures distance off the plaster, toward the centre aisle.
  const R=L/2,X=R-.215,Z=-6.31,a=-Math.PI/2;
  const b=(u,y,v,w,h,d,c,m=metal)=>K.b(X-v,y,Z+u,w,h,d,c,m,a);
  const cyl=(u,y,v,d,h,c,m=metal)=>K.cyl(X-v,y,Z+u,d,h,c,m);
  const disc=(u,y,v,d,w,c,m=metal)=>K.emit('disc',X-v,y-d/2,Z+u,d,d,w,c,m,0,.462,43);
  const part=(mesh,u,y,v,c)=>K.emit(mesh,X-v,y,Z+u,1,1,1,c,metal,a,.424,43);
  function tag(u,y,v,n){
    b(u,y-.007,v,.13,.059,.012,bronze,brass);
    b(u,y,v+.008,.116,.044,.005,paper,linen);
    K.emit('millPencil'+n,X-v-.012,y,Z+u,1,1,1,blue,linen,a,.61,30);
  }
  // Skirt and lower cupboards. Door gaps stay recessed and the kick is
  // held back from the handles. Separate draining board and ceramic bowl.
  b(0,.005,.309,2.933,.117,.551,rubber);
  b(0,.118,.343,3.072,.719,.671,shade(enamel,.53));
  for(let j=0;j<6;j++){
    const u=(j-2.5)*.504;
    b(u,.137,.683,.493,.673,.029,shade(enamel,.85+.053*j));
    b(u,.177,.704,.432,.588,.013,shade(enamel,.73+.038*j));
    const q=u+(j%2?-.174:.174);
    for(const y of [.596,.722])b(q,y,.734,.019,.018,.059,bronze,brass);
    b(q,.584,.763,.021,.162,.019,tin);
  }
  b(-.532,.837,.398,2.045,.06,.788,mist,stone);
  b(1.386,.837,.398,.337,.06,.788,mist,stone);
  b(.854,.838,.097,.727,.058,.186,mist,stone);
  b(.854,.838,.731,.727,.058,.122,mist,stone);
  // Roll rim, recessed basin, basket strainer and two taps.
  b(.854,.848,.43,.733,.057,.483,porcelain,china);
  for(const s of [-1,1]){
    b(.854+s*.331,.901,.43,.067,.086,.521,porcelain,china);
    b(.854,.901,.43+s*.229,.596,.086,.063,porcelain,china);
    b(.854+s*.336,.986,.43,.087,.013,.541,porcelain,china);
    b(.854,.986,.43+s*.234,.585,.013,.073,porcelain,china);
    const x=.854+s*.131;
    cyl(x,.897,.126,.064,.142,tin);cyl(x,1.04,.126,.031,.018,s<0?rust:blue,china);
    b(x+s*.031,1.022,.126,.103,.014,.017,bronze,brass);
  }
  cyl(.852,.905,.348,.092,.004,steel);
  cyl(.852,.909,.348,.065,.001,rubber);
  for(let j=-1;j<=1;j++)b(.852+.016*j,.91,.348,.005,.004,.059,tin);
  cyl(.854,.896,.127,.071,.052,tin);part('millSpout',.854,.948,.127,tin);
  cyl(.854,1.181,.322,.037,.033,steel);
  for(let j=0;j<8;j++)b(.084+.049*j,.897,.411,.019,.009,.437,tin);
  K.bottle(X-.234,.897,Z+1.423,blue,.853);
  K.bottle(X-.462,.897,Z+1.403,honey,.71);
  b(0,.897,.019,3.107,.628,.061,porcelain,tile);
  for(const h of [.945,1.401,1.51])b(0,h,.057,3.101,.037,.017,blue,china);
  for(let j=0;j<20;j++){
    const u=(j-9.5)*.153;
    K.emit('disc',X-.065,1.444,Z+u,.044,.044,.019,j%2?blue:bronze,china,a,.56,43); // rosettes below sill
  }
  // A 250 x 50 mm stone and 220 mm leather wheel with a removable
  // black trough. The guide fits over the stone, clear of the handle.
  const U=-.64,V=.476,B=.911;
  b(U,.897,V,.779,.014,.548,rubber);
  b(U,B,V,.279,.029,.243,steel);
  b(U,B+.027,V,.215,.19,.212,enamel);
  b(U,B+.218,V,.226,.018,.224,tin);
  part('millLoop',U,B+.236,V,rubber);
  for(const s of [-1,1]){
    const uu=U+s*.145,d=s>0?.25:.22;
    disc(uu,B+.163,V,d,s>0?.05:.033,s>0?[.42,.435,.401]:honey,s>0?stone:linen);
    disc(uu+s*.017,B+.163,V,s>0?.084:.191,.023,s>0?steel:ink);
    disc(uu+s*.032,B+.163,V,.049,.02,tin);
    disc(uu+s*.047,B+.163,V,.033,.013,bronze,brass);
    b(U+s*.027,B+.113,V+.111,.045,.068,.022,rubber);
    b(U+s*.027,B+.121,V+.127,.031,.045,.015,s<0?rust:enamel);
  }
  b(U+.151,B,V,.094,.024,.286,rubber);
  b(U+.151,B+.024,V,.087,.028,.274,slip,china);
  for(const s of [-1,1]){
    b(U+.151+s*.043,B+.022,V,.009,.059,.288,rubber);
    b(U+.151,B+.022,V+s*.14,.078,.065,.009,rubber);
  }
  part('millGuide',U+.003,B+.134,V+.082,tin);
  for(let j=0;j<5;j++)b(U-.067+.027*j,B+.039,V+.107,.012,.043,.009,ink);
  for(const s of [-1,1])cyl(U+.061+s*.024,B+.197,V+.082,.027,.071,tin);
  f.mark('stone wheel',X-V,Z+U+.145,B+.163);
  f.mark('rinse sink',X-.428,Z+.854,.982);
  // Trued stones, a raised drying rack and carbon copies of paper tickets.
  b(-1.242,.899,.356,.434,.036,.501,walnut,wood);
  for(let j=0;j<3;j++){
    const u=-1.24+.128*(j-1);
    b(u,.936,.342,.091,.026,.223,[mist,rust,ink][j],stone);
    for(const s of [-.131,.131])b(u,.935,.34+s,.106,.035,.026,honey,wood);
  }
  for(const y of [1.176,1.375]){
    b(-1.242,y,.15,.493,.027,.203,tin);
    for(let i=0;i<3;i++){
      const u=-1.242+.155*(i-1);
      b(u,y+.027,.152,.137,.083,.171,[rust,blue,enamel][i]);
      tag(u,y+.039,.241,(i+(y>1.2?1:0))%6);
    }
  }
  for(const s of [-1,1])b(-1.242+s*.255,1.129,.128,.022,.382,.206,steel);
  // Tool wraps stand on their ends. Clearance between a bar and the
  // back of the tray keeps the service tags proud of the returned work.
  for(let i=0;i<5;i++){
    const u=-.75+.129*i;
    b(u,1.042,.079,.061,.28,.034,steel);
    b(u,1.235,.085,.051,.127,.049,[walnut,enamel,rust,honey,ink][i],wood);
    b(u,1.223,.086,.058,.015,.051,bronze,brass);
  }
  b(-.492,1.156,.112,.699,.031,.021,steel);
  for(const u of [-.83,-.153])b(u,1.15,.086,.023,.047,.065,bronze,brass);
  // Framed specimen on the return wall, above waxed cartons of finished
  // work. The tile is made by the actual painter's pattern generator.
  const z=-D+.236;
  K.b(.208,1.227,z,1.154,1.156,.073,walnut,wood);
  K.b(.208,1.264,z+.039,1.082,1.082,.015,paper,linen);
  azulPanel(K,.208,1.326,z+.049,.958,.958);
  for(const u of [-.396,.786,1.968])K.b(u,.02,z+.374,.067,1.071,.649,enamel,metal);
  for(let j=0;j<3;j++)K.b(.786,.081+.483*j,z+.368,2.482,.051,.712,walnut,wood);
  for(let j=0;j<4;j++)for(let i=0;i<2;i++){
    const u=-.078+j*.58,h=.288+.047*((i*3+j)%3),y=.133+i*.483,v=z+.385;
    K.b(u,y,v,.493,h,.538,shade(honey,.7+.23*((j+i)%3)),wood);
    K.b(u,y+h,v,.508,.046,.552,[rust,enamel,walnut][(i+j)%3],metal);
    for(const e of [-.168,.168])K.b(u+e,y,v+.271,.027,h+.043,.024,walnut,wood);
    K.b(u,y+.117,v+.277,.171,.066,.01,paper,linen);
    K.emit('millPencil'+((i+j+2)%6),u,y+.117,v+.284,1.45,1.45,1,blue,linen,0,.476,30);
  }
  K.b(1.481,1.099,z+.35,.647,.132,.384,walnut,wood);
  for(let i=0;i<10;i++){
    const u=1.247+i*.052;
    K.b(u,1.232,z+.33,.041,.29,.29,[porcelain,blue,rust][i%3],china);
  }
  f.mark('tile returns',.786,z+.726,1.115);
}

