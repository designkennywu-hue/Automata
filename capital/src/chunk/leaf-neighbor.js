// A neighbouring residential entrance and gated garages. Separate from
// the bookshop lease. Closed metalwork, letter slots and tiled jambs
// reference the Dehui Street walk-up photographed in Zhongshan.
// https://www.toro591.com/uploads/article/20241022133807_2.JPG
// Floor heights and joinery are adapted to this concrete tower.
import {lay,MESH} from '../meshes.js';
import {box} from './under-base.js';
import {bar} from './channel-letters.js';
import {brass,metal,tile,stone,linen,ink,steel,paper,bronze,shade} from './room-kit.js';

const chalk=[.644,.592,.485],stoneware=[.448,.505,.428],green=[.039,.168,.119],
  faded=[.168,.307,.249],rust=[.428,.074,.022],alum=[.416,.428,.391],
  dark=[.027,.053,.057],smoke=[.074,.117,.136],gold=[.819,.491,.133];
function parts(){
  if(MESH.inLeafGate)return;
  // Diamond stitching on the wrought grille, a different vertical guard
  // outside the bedrooms. Each welded component is instanced as one part.
  const G=[],R=[],A=[];
  for(let i=0;i<5;i++){
    const x=-.5+i*.2;
    for(let j=0;j<3;j++){
      const y=j/3;
      bar(G,x,y,x+.2,y+1/3,.016,-.4,.298);
      bar(G,x+.2,y,x,y+1/3,.016,-.079,.338);
    }
  }
  for(let j=-6;j<=6;j++)box(R,j*.076-.004,0,-.21,j*.076+.004,1,.097);
  for(const y of [.02,.122,.874,.951])box(R,-.5,y,.032,.5,y+.023,.277);
  for(const s of [-1,1])box(R,s*.492-.006,0,-.373,s*.492+.006,1,.245);
  // Folded fan and central strut above the doors.
  for(let j=0;j<=14;j++){
    const a=Math.PI*j/14;
    if(j>0&&j<14)bar(A,0,0,.48*Math.cos(a),.905*Math.sin(a),.014,-.24,.36);
    if(j<14){
      const t=Math.PI*(j+1)/14;
      bar(A,.48*Math.cos(a),.905*Math.sin(a),.48*Math.cos(t),.905*Math.sin(t),.024,.14,.173);
    }
  }
  lay('inLeafGate',G);lay('inLeafGuard',R);lay('inLeafFanlight',A);
}

function entry({b,emit,lit}){
  const x=6.814;
  b(x,-.068,.212,2.023,.098,.4,steel,stone);
  b(x,.03,.087,1.998,2.641,.151,dark,metal);
  b(x,.046,.167,1.916,2.125,.022,steel,metal);
  for(const side of [-1,1]){
    const u=x+side*.474;
    b(u,.065,.191,.934,2.062,.036,alum,metal);
    b(u,.121,.213,.849,.684,.017,steel,metal);
    b(u,.156,.227,.798,.615,.013,alum,metal);
    b(u,.861,.211,.831,1.186,.019,dark,metal);
    emit('inLeafGate',u,.878,.255,.809,1.152,.049,stoneware,metal,0,.3,66);
    b(x+side*.059,.619,.291,.033,.563,.035,bronze,brass);
    for(const y of [.635,1.134])b(x+side*.066,y,.25,.054,.039,.081,steel,metal);
  }
  b(x,2.146,.207,1.927,.053,.087,steel,metal);
  emit('inLeafFanlight',x,2.193,.183,1.874,.492,.074,alum,metal,0,.42,86);
  // Doorbell, old paper strip, enamel address plaque and ten letter slots.
  b(5.612,1.152,.248,.196,.426,.082,dark,metal);
  b(5.612,1.426,.293,.158,.118,.017,alum,metal);
  for(let i=0;i<3;i++)for(const s of [-1,1])b(5.612+s*.044,1.197+i*.068,.294,.058,.034,.022,paper,metal);
  b(5.615,1.907,.251,.3,.22,.086,paper,metal);
  b(5.615,1.922,.301,.272,.19,.019,green,metal);
  // House number 26. Raised strokes follow the sign face.
  for(const u of [5.559,5.671])for(const y of [1.95,2.007,2.064])b(u,y,.317,.072,.013,.014,chalk,metal);
  for(const [u,y] of [[5.529,1.961],[5.589,2.019],[5.641,1.961],[5.701,1.961],[5.641,2.019]])b(u,y,.317,.013,.046,.014,chalk,metal);
  b(7.461,1.078,.287,.136,.858,.016,rust,linen);
  for(let j=0;j<6;j++)b(7.461,1.134+j*.128,.299,.067,.071,.009,gold,linen);
  b(8.215,.644,.164,.739,1.179,.306,steel,metal);
  for(let i=0;i<10;i++){
    const u=8.039+.352*(i%2),y=.662+.229*Math.floor(i/2);
    b(u,y,.332,.344,.221,.038,shade(alum,.817+.061*(i%4)),metal);
    b(u,y+.125,.357,.258,.043,.017,ink,metal);
    b(u,y+.151,.374,.283,.032,.035,shade(green,1+.133*(i%3)),metal);
    b(u-.032,y+.048,.361,.173,.053,.021,paper,linen);
    b(u+.108,y+.056,.359,.024,.024,.024,ink,metal);
    if(i===2||i===7)b(u+.033,y+.086,.382,.166,.054,.027,chalk,linen);
  }
  b(8.214,.537,.139,.688,.107,.244,steel,metal);
  // Thin corrugated hood and a sheltered light in the soffit.
  b(6.689,2.687,.526,3.103,.094,1.031,green,metal);
  b(6.689,2.641,1.036,3.144,.177,.089,faded,metal);
  for(let i=0;i<21;i++)b(5.224+i*.148,2.78,.532,.032,.033,.916,stoneware,metal);
  for(const u of [5.431,8.083])b(u,2.529,.367,.082,.158,.691,steel,metal);
  lit(x,2.664,.569,1.197,.024,.091,[1,.834,.562],1.5);
}

function service({b,cyl,emit}){
  // The parked car's nearest edge is v=.55. The two short concrete
  // returns by the second gate already occupy x=14.896 and 17.446.
  const x=11.134;
  b(x,-.066,.066,4.491,2.704,.112,steel,metal);
  b(x,2.549,.224,4.599,.369,.421,faded,metal);
  b(x,2.56,.442,4.558,.053,.032,green,metal);
  for(let i=0;i<30;i++){
    const y=-.039+i*.085;
    b(x,y,.137,4.353,.078,.056,shade(stoneware,.794+.065*((i%4)+1)),metal);
    if(i>22)for(const s of [-1,0,1])b(x+1.211*s,y+.019,.173,.991,.038,.019,dark,metal);
  }
  for(const u of [8.932,13.336])b(u,-.06,.161,.117,2.617,.294,green,metal);
  // Short service lines terminate in a junction box. Two independent
  // rainwater leaders stay on the blank returns outside the window bays.
  for(const u of [13.801,14.023,14.731,18.219]){
    const long=u>14.5;
    cyl(u,-.067,.265,.081,long?7.806:2.706,steel,metal);
    for(let j=0;j<(long?5:2);j++)b(u,.416+j*1.607,.169,.122,.049,.318,alum,metal);
    if(long)b(u,7.651,.167,.116,.085,.305,steel,metal);
  }
  b(13.916,2.598,.249,.516,.273,.228,steel,metal);
  b(13.916,2.622,.369,.449,.223,.029,alum,metal);
  b(14.158,.53,.245,.546,.83,.203,green,metal);
  b(14.158,.577,.357,.481,.735,.031,alum,metal);
  for(let j=0;j<6;j++)b(14.158,.663+j*.038,.381,.354,.021,.022,steel,metal);
  b(14.158,1.083,.381,.207,.125,.021,rust,metal);
  const g=16.427;
  b(g,-.066,.081,1.987,2.628,.139,dark,metal);
  for(const s of [-1,1]){
    const u=g+s*.486;
    b(u,-.057,.164,.951,1.072,.064,green,metal);
    emit('inLeafGate',u,1.079,.171,.909,1.371,.057,faded,metal,0,.243,65);
    b(g+s*.957,-.054,.164,.052,2.652,.204,faded,metal);
    b(g+s*.467,.984,.169,.954,.08,.135,faded,metal);
    b(g+s*.467,2.45,.169,.954,.08,.135,faded,metal);
    b(g+s*.037,.963,.207,.036,1.524,.077,faded,metal);
  }
  b(g,2.584,.429,3.139,.164,.836,steel,metal);
}

function upper({b,emit}){
  // The existing wall uses the ribbed concrete finish (129). Physical
  // sliding sashes sit on top. Leave the cross-lane cable at y=7.90 clear.
  for(let j=0;j<3;j++){
    const y=4.648+j*3.49;
    for(const [i,x] of [6.887,10.312,13.452,16.764].entries()){
      const w=i===0||i===3?2.32:2.063,h=1.776,c=(j+i)%3===2?alum:faded;
      b(x,y-.123,.142,w+.205,.123,.262,stoneware,stone);
      b(x,y,.065,w,h,.108,dark,metal);
      if(!j){
        // Short tiled aprons below the sill separate the resident floors
        // from the garage head. No blind panel in front of the glass.
        b(x,3.412,.066,w+.104,1.113,.104,stoneware,tile);
        for(let k=0;k<4;k++)b(x,3.492+.121*k,.132,w+.088,.037,.042,k===0?green:alum,tile);
      }
      for(let k=-1;k<=1;k++){
        const u=x+k*w*.319;
        b(u,y+.051,.132,w*.305,1.24,.024,shade(smoke,.74+.246*((i*3+j+k+1)%4)),metal);
        b(u,y+1.353,.132,w*.303,.374,.024,shade(steel,.659+.088*k),metal);
        if((i+j*2+k+2)%4===0)b(u,y+.28,.152,w*.287,.999,.03,chalk,linen);
      }
      for(const s of [-1,1])for(const t of [.159,.489])b(x+w*s*t,y,.155,.046,h,.061,c,metal);
      for(const r of [.018,1.293,1.729])b(x,y+r,.152,w,.05,.058,c,metal);
      if((j+i)%3!==0){
        const H=(i+j)%2?.806:1.681;
        emit('inLeafGuard',x,y+.037,.476,w+.061,H,.078,shade(c,.881),metal,0,.652,84);
        for(const u of [x-w*.49,x+w*.49])for(const r of [.059,H-.003])b(u,y+r,.312,.04,.041,.38,c,metal);
        b(x,y+h+.035,.304,w+.207,.063,.582,c,metal);
      }else{
        const u=x+.596;
        b(u,y+.035,.332,.801,.507,.443,stoneware,metal);
        for(let k=0;k<8;k++)b(u-.088,y+.093+.049*k,.564,.516,.027,.024,steel,metal);
        b(u+.291,y+.321,.562,.118,.118,.022,c,metal);
        for(const s of [-1,1])b(u+s*.31,y-.014,.343,.046,.05,.581,steel,metal);
      }
    }
  }
}

export function streetEdge(E){
  parts();
  const {b}=E;
  // Avoid the two low returns already flanking the right service gate.
  for(const [x,w] of [[5.387,.721],[8.298,.932],[13.765,1.033],[14.58,.589],[18.214,.509]]){
    b(x,-.069,.112,w,3.249,.202,stoneware,tile);
    b(x,-.068,.132,w+.015,.309,.24,steel,stone);
    b(x,2.417,.127,w+.008,.084,.231,green,tile);
  }
  b(11.751,2.965,.101,13.404,.295,.18,stoneware,tile);
  b(11.751,3.247,.205,13.411,.112,.388,green,tile);
  entry(E);
  service(E);
  upper(E);
}
