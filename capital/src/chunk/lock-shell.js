// Two occupied bays straddle the inspection walk. Coordinates follow the
// gate axis. Positive z looks south, down the chamber. Dimensions in metres.
// Roof and corner glazing study https://www.dp6.nl/nl/projecten/bedieningsgebouw-volkeraksluizen
// Weathering steel https://www.infosteel.be/staal-bouw-project/15-bedieningsgebouw-voor-sluis-en-bruggen
import {lay,MESH} from '../meshes.js';
import {box,tube} from './under-base.js';
import {glazing} from './vale-glass.js';
import {bar,letters} from './channel-letters.js';
import {wood,stone,metal,tile,plaster,brass,porcelain,ink,bronze,steel,honey,mist,shade} from './room-kit.js';
const {PI}=Math;
const graphite=[.021,.03,.034],iron=[.086,.109,.118],silver=[.422,.462,.467],
  oxide=[.349,.078,.038],spruce=[.025,.156,.155],cream=[.816,.695,.524],
  safety=[.991,.41,.041],oak=[.457,.203,.076],ruby=[.567,.012,.02];
function castings(){
  if(MESH.inLockID)return;
  letters('PILOT');letters('LOCK');
  // 水閘 and the gate number on a common enamel backing.
  const id=[],num=[];
  function strokes(F,x,runs,w=.082){
    let i=0;
    for(const path of runs)for(let j=2;j<path.length;j+=2){
      bar(F,x+path[j-2],path[j-1],x+path[j],path[j+1],w,0,.036+(i++%4)*.002);
    }
  }
  strokes(id,0,[[.455,1,.455,.06,.28,.075],[0,.649,.306,.649,.211,.345,.018,.126],[.476,.773,.644,.392,.924,.141],[.878,.815,.597,.53]]);
  strokes(id,1.16,[[.03,.015,.03,.964,.37,.964,.37,.625,.03,.625],[.03,.789,.36,.789],[.89,.015,.89,.964,.55,.964,.55,.625,.89,.625],[.55,.789,.89,.789],[.195,.513,.722,.513,.722,.204,.195,.204,.195,.523],[.203,.356,.723,.356],[.461,.526,.461,.031]],.059);
  strokes(num,0,[[.012,.17,.012,.83,.153,.952,.513,.952,.662,.83,.662,.17,.513,.045,.153,.045,.012,.17]],.133);
  strokes(num,.884,[[0,.952,.71,.952,.23,.015]],.141);
  lay('inLockID',id);lay('inLock07',num);
  const brace=[],truss=[];
  for(let i=0;i<9;i++){
    const x=-12.6+2.8*i;
    bar(truss,x,0,x+1.4,1.336,.164,-.091,.182);
    bar(truss,x+1.4,1.336,x+2.8,0,.164,-.092,.184);
    box(truss,x-.178,-.068,-.125,x+.178,.224,.125);
  }
  lay('inLockTruss',truss);
  // A pair of narrow stainless diagonals carries the broad projecting eave.
  tube(brace,[[0,0,0],[0,2.15,1.009]],.04,8);
  tube(brace,[[0,0,0],[0,.041,.177]],.055,9);
  lay('inLockStrut',brace);
}
function sign(E,x,y,v,angle,size,number=false){
  const mesh=number?'inLock07':'inLockID';
  E.emit(mesh,x-size*(number?.776:1.04)*Math.cos(angle),y,v,size,size,1,cream,7,angle,1.76,242);
}
export function keeperShell(w,base,A,B,E){
  castings();
  const g=glazing(w,base),{b,lit,emit}=E;
  // Bridge girders rest on the existing pair of concrete piers. Leave
  // room below the chord for the existing red navigation panel.
  b(0,-.451,-.247,25.302,.45,8.664,iron,metal);
  for(const z of [-2.051,3.729]){
    b(0,-1.856,z,25.482,.192,.479,silver,metal);
    emit('inLockTruss',0,-1.728,z,1,1,1,oxide,metal,0,.32,850);
  }
  for(let i=0;i<=9;i++)b(-12.598+i*2.8,-1.75,.853,.183,.187,5.612,iron,metal);
  // One continuous path and a lower deck lip. Both stop on the market
  // surface, before the painted crossing.
  b(0,-.218,-5.946,25.174,.216,2.769,iron,stone);
  for(let i=0;i<26;i++){
    const x=-12.123+i*.96984;
    b(x,-.002,-5.487,.963,.009,3.722,shade(steel,.946+.051*(i%3)),stone);
    for(let j=0;j<5;j++)b(x,.008,-6.791+j*.031,.875,.009,.014,iron,metal);
  }
  b(0,-.002,.213,3.016,.01,7.686,spruce,tile);
  for(let i=0;i<39;i++)b(0,.008,-3.528+i*.196,2.841,.014,.188,shade(oak,.885+.039*(i%5)),wood);
  b(0,.011,3.984,3.023,.191,.183,graphite,metal);
  for(let i=-2;i<=2;i++)b(.684*i,.19,3.987,.043,.942,.052,graphite,metal);
  for(let j=0;j<4;j++)b(0,.319+j*.193,3.987,2.932,.014,.015,silver,metal);
  b(0,1.101,3.99,3.047,.079,.129,oak);
  // Two separate volumes. The control side has a taller clerestory and
  // a wraparound window, the flat has a lower roof and a private entry.
  for(const s of [-1,1]){
    const K=s<0?A:B,h=s<0?3.901:3.082,col=s<0?spruce:oxide;
    const slab=(l,r,y,Y,v,d,c,m)=>K.b(s*(l+r)/2,y,v,r-l,Y-y,d,c,m);
    const side=(x,v,V,y,Y,d,c,m)=>K.b(s*x,y,(v+V)/2,d,Y-y,V-v,c,m);
    slab(1.439,11.822,0,.008,.144,7.512,s<0?[.182,.201,.191]:[.511,.327,.175],s<0?tile:wood);
    slab(1.44,11.823,.008,.791,3.883,.177,col,metal);
    slab(1.441,11.817,.79,.825,3.837,.242,oak,wood);
    slab(1.44,11.822,h-.233,h,3.889,.176,iron,metal);
    const divisions=s<0?[1.53,3.668,5.474,7.29,9.64,11.726]:[1.53,3.468,5.927,7.896,10.083,11.726];
    g.end(s<0?-11.72:1.53,s<0?-1.53:11.72,.809,h-.229,h-.229,3.88,1);
    for(const x of divisions)side(x,3.78,3.993,.808,h-.218,.065,graphite,metal);
    if(s<0)slab(1.51,11.757,3.021,3.083,3.852,.176,iron,metal);
    // Return panes to the internal passage. Screen the sleeping area.
    side(1.529,-3.45,.25,.008,h,.18,cream,plaster);
    side(1.529,.25,3.787,.008,.817,.18,col,metal);
    side(1.529,.25,3.787,h-.213,h,.18,iron,metal);
    g.side(s*1.529,.25,3.816,.813,h-.209,-s);
    for(const v of [.26,1.934,3.741])side(1.532,v-.028,v+.028,.811,h-.21,.181,graphite,metal);
    side(11.731,-3.56,3.792,.008,h,.192,cream,plaster);
    // Market-side storefront with a deep open portal.
    for(const [l,r] of [[1.439,3.231],[5.03,11.82]]){
      slab(l,r,.008,h,-3.537,.174,cream,plaster);
      const n=Math.ceil((r-l)/.62),width=(r-l)/n;
      for(let i=0;i<n;i++){
        const x=l+(i+.5)*width;
        b(s*x,.089,-3.672,width-.012,h-.121,.085,shade(col,.919+.044*((i*7)%5)),metal);
      }
      b(s*(l+r)*.5,.008,-3.669,r-l,.088,.173,graphite,metal);
    }
    slab(3.231,5.03,2.442,h,-3.54,.204,col,metal);
    for(const x of [3.242,5.024]){
      b(s*x,.007,-3.637,.115,2.466,.32,iron,metal);
      b(s*x,.77,-3.812,.085,.82,.044,bronze,brass);
    }
    b(4.13*s,2.414,-3.688,1.893,.081,.347,graphite,metal);
    lit(4.13*s,2.396,-3.795,1.739,.018,.05,[1,.787,.498],2.13);
    b(2.817*s,1.063,-3.776,.229,.451,.126,ink,metal);
    lit(2.817*s,1.251,-3.842,.167,.142,.014,[.075,.841,.67],1.23);
    for(let i=0;i<3;i++)b(2.817*s,1.103+.041*i,-3.844,.158,.02,.009,silver,metal);
    b(4.135*s,.007,-4.088,1.821,.017,.621,graphite,metal);
    for(let i=0;i<8;i++)b(s*4.135,.024,-4.341+i*.071,1.787,.006,.049,steel,metal);
    // Shadow reveal between warm deck boards and the fine projecting roof lip.
    b(s*6.636,h,.053,10.797,.211,9.997,oak,wood);
    b(s*6.638,h+.212,.058,11.068,.149,10.297,silver,metal);
    for(let i=0;i<24;i++)b(s*(1.511+.446*i),h-.047,.051,.039,.047,9.924,honey,wood);
    for(const z of [-4.534,4.762])lit(s*6.641,h-.071,z,9.964,.023,.042,[1,.633,.35],2.011);
    for(let i=0;i<7;i++)b(s*6.639,h+.361,-4.309+i*1.45,10.418,.035,.042,iron,metal);
    for(const x of [1.574,11.624]){
      emit('inLockStrut',x*s,h-2.152,3.984,1,1,1,steel,metal);
      b(x*s,h-2.228,4.002,.148,.171,.128,iron,metal);
      b(s*x,.008,-4.801,.105,h-.008,.106,iron,metal);
    }
    for(let i=0;i<2;i++){
      const x=s*(8.133+1.668*i);
      b(x,h+.371,-1.5,1.423,.17,2.335,graphite,metal);
      b(x,h+.541,-1.5,1.353,.657,2.276,silver,metal);
      for(let j=-5;j<=5;j++)b(x+.108*j,h+1.201,-1.49,.064,.041,1.981,ink,metal);
      for(let j=0;j<8;j++)b(x,h+.597+j*.066,-.352,1.144,.028,.018,iron,metal);
    }
  }
  g.finish(.15);
  b(0,.055,4.124,24.622,.623,.089,graphite,metal);
  sign(E,-6.35,.123,4.179,0,.438);
  sign(E,0,.143,4.179,0,.396,true);
  b(-8.261,1.274,-3.789,5.213,.955,.147,ink,metal);
  sign(E,-7.071,1.462,-3.866,PI,.601);
  emit('valePILOT',-9.256,1.532,-3.873,2.31,.435,.033,cream,7,PI,1.61,157);
  b(2.222,1.696,-3.776,.939,.746,.124,ink,metal);
  sign(E,2.222,1.803,-3.844,PI,.489,true);
}

