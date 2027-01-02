// Wan Xing occupies the existing twin storefront at Switchyard. Layout
// and stock families reference Ching Shun, a Wanhua restaurant supplier,
// and the close service alleys of Taipei's Ningxia night market.
// https://chinshun.com.tw/about   https://buzzdaily.tw/news/109758
// https://www.travel.taipei/en/attraction/details/1689
import {returnCart} from './return-cart.js';
import {returnSign,returnApron,tableCourt} from './return-sign.js';
import {MESH,lay} from '../meshes.js';
import {frame} from './room-sites.js';
import {register} from './property.js';
import {kit,wood,brass,metal,stone,linen,tile,china,glow,sign,bronze,ink,mist,
  steel,honey,walnut,green,rust,paper,porcelain,shade} from './room-kit.js';
import {quad} from './under-base.js';

const {abs,sin,cos,PI,hypot}=Math,half=5.89635,back=-5.40939,front=3.6;
const barley=[.708,.541,.312],ashWood=[.455,.283,.121],slateTone=[.099,.138,.17];
const plum=[.226,.025,.052],red=[.504,.033,.056],dark=[.031,.051,.068],
  enamel=[.042,.189,.181],opal=[.639,.742,.642],ochre=[.661,.389,.121],
  brassware=[.529,.294,.079],copper=[.426,.163,.065],mistBlue=[.267,.421,.482],
  celadon=[.452,.655,.542],nickel=[.398,.441,.452],stoneware=[.692,.618,.478],
  coal=[.012,.021,.023],amber=[1,.723,.301],lime=[.392,1,.639],rose=[1,.122,.184],
  white=[1,.868,.663],mosaic=stone|192;
const main=3.146,service=-1.778;

// Survey by location, orientation and the original fittings. The exact
// address matters: never cut the upper room or an arbitrary shop on
// another seed. Unrecognised bays stay entirely as generated.
function host(w){
  const D=w.data,M=[],target=w.interiors.find(f=>f.keys.includes('arcade-entry'));
  if(!target)return;
  for(const d of w.draws){
    if(d.tenant||d.mover||!['box','fwares','fw:VITA'].includes(d.mesh))continue;
    if(d.r&&hypot(d.x-26,d.y-34,d.z-5458)>d.r+18)continue;
    for(let i=d.first*12,end=(d.first+d.count)*12;i<end;i+=12){
      if(abs(D[i]-26)>6.1||abs(D[i+2]-5458)>7||abs(D[i+3]-.032597)>.0001)continue;
      M.push({d,i,x:D[i],y:D[i+1],z:D[i+2],a:D[i+3],W:D[i+4],H:D[i+5],B:D[i+6],m:D[i+7]});
    }
  }
  const old=M.find(p=>p.m===0&&abs(p.x-26.06381)<.002&&abs(p.z-5458.67041)<.002&&
    abs(p.y-34.16)<.002&&abs(p.W-half*2)<.002&&abs(p.B-front+back)<.002&&abs(p.H-4.2)<.002);
  if(!old)return;
  const a=old.a+PI,[x,z]=frame(old.x,0,old.z,a).at(0,-(back+front)*.5),f=frame(x,old.y,z,a);
  for(const p of M){[p.u,p.v]=f.local(p.x,p.z);p.h=p.y-f.y;}
  const same=(p,m,u,y,v,W)=>p.m===m&&abs(p.u-u)<.004&&abs(p.h-y)<.004&&abs(p.v-v)<.004&&abs(p.W-W)<.004;
  const deck=M.find(p=>same(p,3,0,-.26,-.005,12.093));
  const upper=M.find(p=>same(p,66,0,4.2,-1.404,11.793));
  const fascia=M.find(p=>same(p,71,0,3.85,5.62,11.367));
  const brassMark=M.find(p=>p.d.mesh==='fw:VITA'&&abs(p.u-.179)<.005);
  const loading=M.find(p=>same(p,0,-2.806,0,5.4,4.317));
  const pillars=M.filter(p=>p.m===65&&abs(p.v-4.65)<.004&&abs(p.W-.7)<.001);
  const trim=M.filter(p=>p.m===65&&abs(p.v-4.82)<.004&&abs(p.u)<5.5);
  const wares=M.filter(p=>p.d.mesh==='fwares'&&abs(p.u)<4&&p.v>4.1&&p.v<5.25);
  const stock=M.filter(p=>p.m===0&&abs(p.v-5)<.005&&p.h>.55&&p.h<2);
  const oldLights=M.filter(p=>p.m===7&&abs(p.u)<3.1&&p.h<3.22);
  const posters=M.filter(p=>p.m===135&&abs(p.v-4.8)<.004&&abs(p.u)<5);
  if(!deck||!upper||!fascia||!brassMark||!loading||pillars.length!==3||trim.length!==9||
    wares.length!==3||stock.length!==9||oldLights.length!==5||posters.length!==4)return;
  // Repurpose the original display racks as stock cages. Preserve the
  // actual column feet, balcony, rolling shutters, arcade machines and
  // street lights, expanding the source batch sphere for moved inserts.
  function move({i,d},u,h,v,W,H,B,c,m=metal,turn=0,seed=.316){
    const [X,Z]=f.at(u,v),Y=f.y+h;
    D.set([X,Y,Z,a+turn,W,H,B,m+((m&8192)&&v<3.5?16384:0),...c,seed],i);
    if(d.r)d.r=Math.max(d.r,hypot(d.x-X,d.y-Y-H/2,d.z-Z)+hypot(W,H,B)/2+.15);
  }
  move(old,0,3.93,(back+front)*.5,half*2,.27,front-back,stoneware,stone);
  move(fascia,.194,3.863,5.626,4.056,1.014,.091,red,sign,0,42);
  move(brassMark,-5.512,2.692,.539,.461,.461,.089,amber,16,-PI/2);
  move(loading,-4.127,.024,3.154,2.061,.879,.693,enamel,mosaic);
  // fwares has a closed front only on its negative Z side. Keep the
  // return inside each bay and terminate it before the tiled partition.
  move(wares[0],5.213,.02,-3.052,2.793,2.34,.689,steel,16,PI/2);
  move(wares[1],-5.19,.015,.54,3.533,2.609,.72,copper,16,-PI/2);
  move(wares[2],3.032,.019,-5.161,3.155,2.32,.051,enamel,16,PI);
  const rack=[.255,.998,1.741];
  for(let i=0;i<9;i++){
    const row=Math.floor(i/3),x=-.314+i%3*.559;
    if(i<4)move(trim[i],-.597+i*.559,.023,-4.829,.044,2.502,.682,enamel);
    else if(i<7)move(trim[i],.179,rack[i-4]-.046,-4.829,1.756,.046,.67,steel);
    else move(trim[i],.18,2.443,-4.859+.302*(i-7),1.786,.036,.055,enamel);
    move(stock[i],x,rack[row],-4.819,.495,.362+abs(stock[i].u%1)*.159,.536,[honey,plum,nickel][(row+i)%3],linen);
  }
  for(const [j,p] of posters.entries())move(p,-1.009+j*1.139,2.64,-1.273,1.061,.265,.037,
    j%2?red:enamel,sign,0,j===0?42:j===1?63:j===2?42:63);
  for(const [i,p] of oldLights.entries())move(p,[-4.126,-1.77,1.121,3.155,4.696][i],3.333,.355,.117,.066,4.087,i%2?white:amber,glow,0,2.013);
  return f;
}

// Lightweight turned stock. One physical profile represents a nested run
// of dishes, including the exposed rims. A bamboo steamer has a separate
// false bottom, handle ears, and a plaited lift-off lid.
function profiles(){
  if(MESH.inWaresRim)return;
  function turn(name,L,n=14){
    const F=[],at=([r,y],i)=>[r*sin(i*PI*2/n),y,r*cos(i*PI*2/n)];
    for(let j=1;j<L.length;j++)for(let i=0;i<n;i++){
      const p=L[j-1],q=L[j],a=Math.PI*(2*i+1)/n;
      quad(F,[at(p,i),at(p,i+1),at(q,i+1),at(q,i)],[(q[1]-p[1])*sin(a),p[0]-q[0],(q[1]-p[1])*cos(a)]);
    }
    lay(name,F);
  }
  turn('inWaresRim',[[.001,0],[.261,0],[.37,.108],[.5,.42],[.424,.434],[.5,.596],[.424,.61],[.5,.777],[.424,.792],[.5,.967],[.475,1],[.34,.778],[.001,.718]],12);
  turn('inSteamBasket',[[.001,0],[.466,0],[.498,.06],[.497,.933],[.484,1],[.411,1],[.408,.236],[.001,.218]],14);
  turn('inTinKettle',[[.001,0],[.414,0],[.465,.065],[.465,.862],[.5,.893],[.5,1],[.433,.985],[.421,.11],[.001,.087]]);
  // Pear-shaped wok, hung vertically. Rim stays continuous when the
  // edge is silhouetted against a lamp.
  const F=[],n=14,rings=[[.01,.016],[.263,.145],[.411,.364],[.493,.913],[.47,.985],[.371,.434],[.188,.212],[.01,.181]];
  const at=([r,z],i)=>[r*sin(i*PI*2/n),.5+r*cos(i*PI*2/n),z-.5];
  for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){
    const p=rings[j-1],q=rings[j],a=PI*(2*i+1)/n;
    quad(F,[at(p,i),at(p,i+1),at(q,i+1),at(q,i)],[(q[1]-p[1])*sin(a),(q[1]-p[1])*cos(a),p[0]-q[0]]);
  }
  lay('inWokBasin',F);
}

function fitting(K){
  const {b,emit,cyl}=K;
  function basket(x,y,z,d,n){
    const h=.234*d;
    for(let i=0;i<n;i++){
      emit('inSteamBasket',x,y+i*h,z,d,h,d,shade(ochre,i%2?.818:1.12),wood);
      for(const s of [-1,1])b(x+s*d*.48,y+i*h+h*.33,z,.036,.037,d*.24,bronze,brass);
    }
    const top=y+h*n;
    cyl(x,top,z,d*.937,.035,paper,wood);
    for(let j=-3;j<=3;j++)b(x+j*d*.119,top+.034,z,.036,.011,d*(.82-.039*j*j),honey,wood);
    for(let j=-1;j<=1;j++)b(x,top+.047,z+j*.112,d*(.905-.18*j*j),.008,.031,ochre,wood);
    for(const s of [-1,1])b(x+.058*s,top+.055,z,.023,.048,.063,walnut);
    b(x,top+.095,z,.142,.022,.064,honey);
  }
  function kettle(x,y,z,d,h,c,covered=true){
    emit('inTinKettle',x,y,z,d,h,d,c,metal);
    for(const s of [-1,1])b(x+s*d*.519,y+.65*h,z,.109,.042,.115,ink,metal);
    if(!covered)return;
    cyl(x,y+h,z,d*.908,.02,nickel);
    b(x,y+h+.019,z,.113,.047,.073,coal,metal);
  }
  function wok(x,y,z,d,c){
    emit('inWokBasin',x,y,z,d,d,.19,c,metal);
    b(x,y+d*.918,z+.046,.063,.184,.068,steel,metal);
    b(x,y+d+.06,z+.046,.067,.226,.071,walnut);
    b(x,y+d+.241,z+.046,.094,.025,.088,bronze,brass);
  }
  return {basket,kettle,wok};
}

function groundFloor(f,K){
  const {b,lit,emit,cyl,point}=K;
  b(0,.001,-.899,11.54,.013,8.956,[.234,.212,.168],tile|128);
  for(const s of [-1,1]){
    b(s*5.79,0,-.912,.207,3.934,8.995,opal,mosaic);
    b(s*5.663,.016,-.938,.12,.205,8.775,enamel,metal);
    b(s*5.57,0,3.568,.301,3.943,.312,dark,metal);
    b(s*5.524,.235,5.415,.322,2.753,.042,enamel,metal);
    for(const j of [-1,1])b(s*5.524+.087*j,.413,5.449,.037,2.377,.028,bronze,brass);
    // Show the actual bearing structure behind the upper storey.
    b(s*2.948,3.568,3.833,5.421,.38,.471,dark,metal);
    b(s*2.948,3.1,4.285,5.471,.198,1.468,walnut);
    for(let i=0;i<9;i++)b(s*(.672+i*.519),3.034,4.324,.056,.079,1.54,honey);
    b(s*2.774,3.704,5.534,5.371,.965,.171,plum,metal);
    lit(s*3.709,3.796,5.637,2.123,.033,.027,amber,2.116);
    b(s*3.728,4.765,5.323,2.769,.311,.209,plum,metal);
    for(let i=0;i<4;i++)b(s*(2.514+i*.779),3.924,5.662,.09,.568,.059,copper,brass);
    lit(s*2.576,3.183,5.522,3.269,.047,.082,white,1.8);
    for(const j of [-1,1]){
      const u=s*2.585+j*.73;
      cyl(u,3.439,.201,.036,.496,steel);
      if(j===1)b(s*2.585,3.421,.201,2.792,.113,.068,steel,metal);
      point(s*2.636,3.266,.57+j*2.623,5.752,j<0?[.751,.886,1]:[1,.748,.468],3.082);
    }
  }
  b(0,.009,back+.098,11.376,3.93,.196,stoneware,mosaic);
  for(const [x,w] of [[-3.677,4.395],[1.226,4.043],[4.772,1.885]]){
    b(x,3.641,-.985,w,.286,.189,steel,metal);
  }
  for(const x of [main,service]){
    // Here the existing apron projects 1.8 m forward of the shell.
    emit('inRamp',x,-.18,6.171,1.896,.18,1.527,dark,stone);
    for(const s of [-1,1]){
      emit('inRamp',x+s*.946,-.18,6.171,.038,.193,1.527,x>0?ochre:enamel,metal);
      b(x+s*1.051,.014,3.579,.135,2.788,.244,dark,metal);
      b(x+s*1.051,.06,3.705,.036,2.222,.041,copper,brass);
      b(x+s*1.052,.026,-1.482,.128,3.588,.236,enamel,metal);
    }
    b(x,2.772,3.61,2.237,.316,.207,steel,metal);
    for(let i=0;i<4;i++)b(x,2.796+i*.073,3.732,2.076,.041,.054,nickel,metal);
    b(x,.014,3.559,1.832,.014,1.177,slateTone,linen);
    for(let j=0;j<6;j++)b(x,.028,3.614+j*.089,1.629,.011,.028,nickel,metal);
    for(const s of [-1,1])b(x+s*.994,.024,4.321,.028,.013,1.291,ochre,stone);
  }
  f.ramp={offset:main,width:1.896,rise:.16,run:1.527};
  b(.721,.014,-1.487,2.729,2.851,.187,mistBlue,mosaic);
  b(-4.296,.031,-1.487,2.789,3.89,.202,opal,mosaic);
  b(4.921,.014,-1.487,1.522,3.89,.202,enamel,metal);
  b(.546,2.877,-1.487,7.181,.689,.174,steel,metal);
  b(.706,2.562,-1.346,4.727,.412,.109,plum,metal);
  b(.692,3.304,-1.342,4.661,.034,.051,honey);
  // The existing arcade prize cranes stay outside the receiving side.
  // The order counter has a lower transfer spot for a returned kettle.
  b(-4.126,.903,3.226,2.167,.078,.971,nickel,metal);
  b(-4.113,.211,3.514,1.739,.473,.042,dark,metal);
  for(let j=0;j<4;j++)b(-4.113,.29+.091*j,3.547,1.558,.041,.035,enamel,metal);
  b(-3.628,.981,3.417,.671,.041,.436,ink,metal);
  f.mark('pot return',-3.628,3.511,1.026);
  f.mark('service entrance',service,3.69,0);
}

function showroom(f,K,{basket,kettle,wok}){
  const {b,lit,emit,cyl}=K;
  K.counter(1.123,3.162,1.549,.782,.895,plum,barley);
  K.screen(1.476,.896,3.141,.493);
  b(.721,.896,3.129,.312,.035,.347,steel,metal);
  b(.721,.931,3.129,.27,.014,.296,paper,linen);
  for(let i=0;i<5;i++)b(.721,.946,3.067+.038*i,.211,.004,.009,ink,linen);
  f.mark('order till',1.486,3.417,1.033);
  // Split-level island, copper stockpots facing the repair aisle and
  // stacks of nesting bamboo baskets on the customer side.
  b(.439,.018,.337,1.939,.129,1.621,coal,metal);
  b(.48,.142,.337,1.979,.531,1.594,enamel,metal);
  b(.477,.654,.348,2.076,.087,1.739,honey);
  for(const q of [-1,1]){
    b(.463+q*.514,.203,1.146,.93,.371,.038,shade(enamel,1.417));
    b(.463+q*.514,.476,1.176,.162,.044,.041,bronze,brass);
  }
  b(.365,.742,.064,.809,.231,.763,walnut);
  basket(.359,.972,.053,.717,3);
  basket(1.102,.741,.648,.493,2);
  basket(.47,.741,.904,.413,1);
  kettle(-.205,.744,.713,.453,.418,copper);
  kettle(-.171,.741,-.079,.482,.539,steel,false);
  f.mark('steamer stand',1.287,.631,.848);
  // A hanging copper sample on the common arcade pier carries the
  // trade across the sightline obstructed by the two prize machines.
  b(0,2.714,5.501,.494,.068,.252,brassware,brass);
  wok(.008,1.747,5.563,.731,copper);
  lit(0,2.686,5.596,.378,.025,.059,amber,1.91);
  // Suspended shallow pans define the stock above the service desk.
  b(-4.159,2.74,3.222,2.393,.066,.071,nickel,metal);
  for(const u of [-5.146,-3.132])cyl(u,2.782,3.211,.032,1.15,steel);
  for(let i=0;i<3;i++){
    const x=-4.842+i*.717,d=.504+.067*i;
    wok(x,2.457-d,3.245,d,[dark,copper,steel][i]);
    b(x,2.671,3.28,.026,.115,.049,bronze,brass);
  }
  kettle(-4.52,.981,3.212,.538,.531,enamel,false);
  // Offset timber shelves for celadon bowls, blue-rimmed plates and
  // square dipping dishes on approach. The high shelves carry sample stock.
  b(5.539,.016,1.058,.189,2.941,4.634,honey);
  for(let j=0;j<4;j++){
    const h=.371+j*.557;
    b(5.179,h,1.051,.797,.059,4.646,barley);
    b(4.774,h-.027,1.051,.076,.093,4.64,copper,brass);
    if(j)lit(4.987,h-.034,1.051,.034,.021,4.529,white,1.8);
    for(let i=0;i<6;i++){
      const z=-.824+i*.742,d=.407+.072*((i+j)%3);
      const glaze=[celadon,porcelain,mistBlue,dark,opal][(i+2*j)%5];
      if(i===1&&j===2||i===4&&j===1){
        for(let k=0;k<4;k++)emit('inSeat',5.168,h+.06+.045*k,z,.41,.056,.305,k%2?porcelain:celadon,china);
      }else{
        emit('inWaresRim',5.146,h+.059,z,d,.207+.037*((i+2*j)%3),d,glaze,china);
      }
      b(4.728,h+.005,z,.014,.053,.143,paper,linen);
    }
  }
  for(const z of [-1.243,.301,1.803,3.371])b(4.906,.01,z,.063,2.812,.044,enamel,metal);
  b(5.21,2.675,1.049,.903,.188,4.641,enamel,metal);
  lit(5.056,2.652,1.038,.081,.024,4.412,amber,2.254);
  f.mark('tableware rack',4.771,.675,1.65);
  // The original enamel maker's name belongs above its own stock bay.
  b(-5.598,2.597,.54,.118,.642,3.681,plum,metal);
  lit(-5.47,2.569,.54,.086,.044,3.464,amber,1.612);
  // Hanging display on the wall between the aisles.
  b(.68,2.058,-1.167,2.703,.051,.076,bronze,brass);
  for(let j=0;j<4;j++){
    const d=.449+.054*j,u=-.332+j*.656;
    wok(u,1.815-d,-1.158,d,j%2?copper:coal);
    b(u,2.02,-1.124,.035,.106,.069,ink,metal);
  }
  b(.671,.126,-1.027,2.646,.633,.601,walnut);
  b(.671,.758,-1.028,2.749,.069,.663,ashWood);
  for(let j=0;j<5;j++)emit('inWaresRim',-.384+j*.52,.828,-1.012,.327,.219,.327,j%2?opal:mistBlue,china);
}

function repairs(f,K,{kettle}){
  const {b,lit,cyl,emit}=K;
  // Unriveting and refitting handles. The shallow C frame leaves a mouth
  // between the lower stake and ram wide enough for an overturned pot.
  K.counter(-2.946,-4.593,4.182,.967,.852,slateTone,nickel);
  const x=-2.734,z=-4.436;
  b(x,.852,z,.744,.094,.653,green,metal);
  b(x,.946,z-.254,.308,.909,.136,enamel,metal);
  b(x,1.723,z,.328,.198,.659,enamel,metal);
  b(x,1.597,z+.229,.275,.438,.281,shade(enamel,1.2),metal);
  cyl(x,1.433,z+.231,.111,.651,nickel);
  cyl(x,1.383,z+.231,.081,.052,steel);
  cyl(x,.949,z+.23,.153,.264,steel);
  cyl(x,1.211,z+.23,.212,.082,nickel);
  b(x+.19,1.833,z+.233,.081,.049,.817,steel,metal);
  b(x+.19,1.819,z+.623,.104,.078,.249,walnut);
  emit('disc',x+.18,1.782,z+.237,.168,.168,.13,bronze,brass,PI/2);
  b(x,.96,z+.327,.179,.027,.039,amber,metal);
  kettle(-3.727,.852,-4.548,.632,.476,copper,false);
  f.mark('handle press',x,-4.157,1.293);
  // Outboard rack for labelled spare handles and replacement lids.
  for(const z of [-4.035,-1.695])b(-5.212,.012,z,.702,2.426,.044,slateTone,metal);
  for(let j=0;j<3;j++){
    const h=.245+.674*j;
    b(-5.212,h,-2.865,.701,.043,2.34,steel,metal);
    for(let k=0;k<4;k++){
      const z=-3.729+k*.578;
      b(-5.207,h+.043,z,.614,.325+.052*(k%2),.521,j===2?barley:j===1?plum:enamel,linen);
      b(-4.892,h+.192,z,.018,.103,.248,paper,linen);
      b(-4.878,h+.236,z-.047,.014,.029,.112,ink,linen);
    }
  }
  // A bench block, loose grip, replacement ferrules and a divided tray.
  b(-1.632,.853,-4.539,.892,.06,.586,honey);
  for(const z0 of [-4.647,-4.439]){
    b(-1.71,.912,z0,.438,.088,.083,walnut);
    b(-1.46,.908,z0,.118,.094,.091,mist,metal);
  }
  for(let k=0;k<3;k++)cyl(-1.231,.918,-4.668+k*.125,.072,.053,bronze,brass);
  b(-2.823,1.161,-5.15,4.009,1.311,.111,enamel,mosaic);
  for(let j=0;j<7;j++){
    const u=-2.448+j*.225;
    b(u,1.389,-5.039,.067,.265,.091,j%3?walnut:red);
    b(u,1.654,-5.047,.018,.237+j*.032,.024,nickel,metal);
    b(u,1.522,-4.999,.095,.025,.055,bronze,brass);
  }
  for(let i=0;i<2;i++)for(let j=0;j<3;j++){
    const u=-4.458+j*.367,y=1.662+i*.403;
    b(u,y,-4.919,.317,.253,.386,i?plum:steel,metal);
    b(u,y+.091,-4.721,.132,.068,.011,paper,linen);
  }
  b(-2.921,2.441,-4.917,4.188,.112,.661,steel,metal);
  lit(-2.915,2.394,-4.696,4.126,.054,.067,white,2.401);
  // Low divider carries the tool washing and leak test basin. Access to
  // the component drawers and boxed sets stays open across its rear.
  b(.709,.022,-1.941,2.519,.732,.691,steel,metal);
  b(.709,.754,-1.974,2.637,.091,.806,nickel,metal);
  b(.501,.844,-1.966,1.536,.016,.633,ink,metal);
  for(let j=0;j<7;j++)b(1.414+j*.08,.842,-1.97,.043,.019,.618,steel,metal);
  cyl(.081,.849,-1.713,.054,.494,steel);
  b(.081,1.304,-1.86,.058,.041,.347,steel,metal);
  kettle(.641,.861,-1.946,.537,.261,enamel,false);
  lit(.69,2.131,-1.622,2.315,.062,.053,white,2.008);
  f.mark('test basin',.52,-2.29,.864);
  for(const u of [-2.849,-.178,3.377]){
    for(const v of [-3.62,-1.85])cyl(u,3.26,v,.023,.672,ink);
    b(u,3.17,-2.719,.277,.129,2.471,nickel,metal);
    lit(u,3.128,-2.719,.181,.043,2.406,white,2.075);
  }
  for(const v of [-4.621,-2.034,.55,2.836])b(0,3.631,v,11.343,.213,.155,steel,metal);
  // Dispatch labels, packing bands and perforated shelf uprights on the
  // two bays of lined cartons overlooking the leak-test bench.
  for(let row=0;row<3;row++){
    const h=.254+row*.743;
    for(let i=0;i<3;i++){
      const x=-.314+.559*i;
      b(x+.127,h+.094,-4.541,.143,.134,.023,paper,linen);
      b(x+.129,h+.179,-4.527,.111,.024,.009,ink,linen);
      b(x-.109,h+.018,-4.545,.036,.335,.023,row===1?ochre:opal,linen);
    }
    const y=.02+[0,.36,.68][row]*2.32;
    b(3.029,y,-4.771,3.218,.058,.686,nickel,metal);
    b(3.029,y,-4.428,3.216,.076,.063,slateTone,metal);
    for(let k=0;k<4;k++){
      const u=1.863+k*.782;
      if(row===1&&k!==2){
        kettle(u,y+.058,-4.775,.518,.378+.081*k,[copper,enamel,nickel,steel][k],k!==1);
      }else{
        const h=.361+.082*((row+2*k)%3);
        b(u,y+.058,-4.782,.641,h,.571,(row+k)%2?barley:shade(honey,1.332),linen);
        b(u,y+.058+h,-4.782,.136,.009,.576,opal,linen);
        b(u,y+.058,-4.483,.136,h,.016,opal,linen);
        b(u+.194,y+.126,-4.487,.174,.103,.018,porcelain,linen);
      }
    }
    for(let k=0;k<3;k++)b(1.879+k*1.084,y+.009,-4.389,.228,.054,.021,paper,linen);
  }
  for(const u of [1.44,3.049,4.673])b(u,.017,-4.466,.048,2.422,.077,nickel,metal);
  b(3.064,2.386,-4.823,3.358,.079,.798,steel,metal);
  lit(3.064,2.338,-4.474,3.156,.044,.047,amber,1.58);
  f.mark('boxed sets',3.349,-4.563,.958);
  f.mark('parts bins',.253,-4.514,1.012);
}

// Across the lane the noodle vendor folds down a small pot return. Set
// out from the existing rear wall and hood so the exhaust reaches a
// real appliance. The public side passage remains clear to the arcade.
function returnLine(world,batches,start){
  const n=world.interiors.find(t=>t.type==='noodles');
  if(!n||abs(n.x-28)>.01||abs(n.z-5437)>.01||abs(n.y-34.09)>.01||abs(n.a-PI)>.01)return start;
  const f=frame(n.x,n.y-.09,n.z+3.6,0);
  const K=kit(f,58,{H:3.5,frontEdge:-Infinity,accent:plum});
  const {b,lit,cyl,plaque,emit}=K,{kettle}=fitting(K);
  // The insulated chase steps sideways into a roof extractor. Leave
  // the existing centre vents exposed for make-up air.
  b(2.46,3.897,-.799,1.322,.288,1.128,slateTone,metal);
  b(2.46,4.176,-.799,1.407,.097,1.212,steel,metal);
  b(2.437,4.269,-.799,.848,.864,.738,nickel,metal);
  b(2.437,5.114,-1.611,.854,.55,2.369,nickel,metal);
  for(const v of [-.488,-1.214,-1.945,-2.27])b(2.437,5.082,v,.907,.613,.052,steel,metal);
  b(2.798,3.9,-2.864,1.608,.326,1.284,dark,metal);
  b(2.829,4.21,-2.867,1.554,1.572,1.149,steel,metal);
  b(2.828,5.759,-2.868,1.655,.127,1.276,mist,metal);
  b(3.616,4.446,-2.842,.053,1.161,.988,dark,metal);
  for(let j=0;j<7;j++)b(3.654,4.488+j*.159,-2.843,.063,.077,.954,nickel,metal);
  cyl(2.809,5.876,-2.819,.838,.386,slateTone);
  cyl(2.809,6.207,-2.819,1.126,.144,nickel);
  b(2.465,4.477,-.408,.608,.381,.048,steel,metal);
  b(2.467,4.528,-.379,.464,.289,.029,slateTone,metal);
  for(let i=0;i<4;i++)b(2.467,4.557+i*.065,-.351,.453,.032,.043,mist,metal);
  // A standing seam canopy leaves the turnaround open at knee height.
  b(.506,2.928,.816,6.546,.136,1.645,enamel,metal);
  b(.491,3.041,.11,6.559,.213,.146,shade(enamel,.663),metal);
  b(.506,2.789,1.612,6.604,.223,.109,plum,metal);
  lit(.506,2.804,1.678,6.599,.027,.027,rose,1.535);
  for(let i=0;i<11;i++)b(-2.649+i*.628,3.054,.846,.038,.062,1.527,steel,metal);
  for(const x of [-2.598,.526,3.602]){
    b(x,2.672,.1,.092,.279,.189,slateTone,metal);
    b(x,2.816,.793,.097,.121,1.512,slateTone,metal);
  }
  for(const x of [-1.049,2.082])lit(x,2.864,.995,2.502,.058,.097,white,2.264);
  b(.419,.092,.047,6.391,2.772,.106,stoneware,tile|128);
  b(.407,.04,.122,6.417,.271,.121,enamel,metal);
  // Fold-down stainless bench with two pull handles, intake ticket box
  // and a raised tub and stack of pans awaiting the supplier's run.
  for(const x of [-1.633,1.646]){
    b(x,.442,.175,.103,.543,.106,steel,metal);
    b(x,.797,.518,.093,.129,.806,steel,metal);
    b(x,.896,.282,.125,.117,.148,ink,metal);
    b(x,.032,.896,.054,.834,.059,nickel,metal);
  }
  b(.04,.871,.596,3.785,.086,.916,nickel,metal);
  b(.04,.956,.193,3.795,.124,.069,steel,metal);
  b(.08,.957,.67,1.001,.027,.677,slateTone,linen);
  for(const x of [-1.221,1.34])b(x,.867,1.085,.252,.038,.062,slateTone,metal);
  kettle(-1.327,.957,.646,.597,.437,copper,false);
  kettle(-.679,.957,.618,.425,.354,steel,false);
  b(.077,1.25,.148,1.17,.587,.09,plum,metal);
  b(.139,1.341,.214,.733,.374,.063,dark,metal);
  lit(.142,1.537,.268,.669,.119,.026,lime,1.525);
  b(.138,1.399,.257,.437,.047,.05,steel,metal);
  b(.138,1.304,.267,.297,.111,.026,paper,linen);
  for(let i=0;i<2;i++)b(-.382,1.381+i*.189,.217,.081,.097,.072,i?ochre:amber,metal);
  plaque(.061,2.057,.161,2.109,9,red);
  n.property.fixtures.push({role:'cookware return',x:f.x+.08,y:f.y+.984,z:f.z+.883});
  function tote(x,y,z,c){
    b(x,y,z,.773,.264,.573,c,metal);
    b(x,y+.255,z,.816,.056,.617,shade(c,1.6),metal);
    b(x,y+.293,z,.722,.034,.502,dark,metal);
    b(x,y+.136,z+.291,.223,.066,.027,ink,metal);
    for(const s of [-1,1])b(x+.315*s,y+.032,z+.29,.042,.224,.031,shade(c,1.49),metal);
  }
  tote(1.195,.957,.629,enamel);
  emit('inWaresRim',1.116,1.284,.62,.446,.229,.446,celadon,china);
  returnApron(K);
  returnCart(K);
  // Drip rack and long handled colanders below the local noodle sign.
  b(2.776,2.371,.158,1.356,.049,.137,bronze,brass);
  for(let i=0;i<3;i++){
    const u=2.279+.487*i;
    emit('inWokBasin',u,1.41+.097*(i%2),.337,.39,.39,.11,i===0?copper:steel,metal);
    b(u,1.769+.097*(i%2),.322,.052,.656-.097*(i%2),.047,walnut);
    b(u,2.339,.265,.049,.064,.164,bronze,brass);
  }
  returnSign(n,K,f);
  // Metering and strainers are separate from the transfer surface.
  for(const x of [-3.964,-3.014]){
    cyl(x,.014,.357,.085,3.579,steel);
    for(const y of [.328,1.047,2.714,3.38])b(x,y,.217,.147,.077,.414,slateTone,metal);
  }
  b(-3.496,.669,.326,1.057,1.619,.47,enamel,metal);
  b(-3.492,.759,.572,.974,1.417,.043,slateTone,metal);
  for(const x of [-3.692,-3.271]){
    emit('disc',x,1.635,.64,.31,.31,.098,porcelain,china);
    b(x,1.742,.695,.021,.122,.019,ink,metal);
    cyl(x,.831,.626,.058,.795,mist);
    b(x,1.273,.696,.267,.069,.093,rust,metal);
  }
  for(let i=0;i<7;i++)b(-3.965+i*.157,.729,.773,.026,1.519,.031,steel,metal);
  for(const y of [.711,2.217])b(-3.494,y,.49,1.181,.061,.631,steel,metal);
  start=batch(world,K,f,batches,start,7.78);
  const plaza=frame(37.14,34,5426.441,0);
  const table=kit(plaza,329,{H:0,frontEdge:-Infinity});
  tableCourt(table);
  return batch(world,table,plaza,batches,start,10.82);
}

function batch(w,K,f,batches,start,r){
  for(const {mesh,near,rows} of K.groups.values()){
    w.draws.push({mesh,near,first:start/12,count:rows.length/12,x:f.x,y:f.y+1.91,z:f.z,r,tenant:true});
    batches.push(rows); start+=rows.length;
  }
  return start;
}

export function underEdge(world,batches,start){
  if(world.kitchenware)return start;
  const f=host(world);
  if(!f)return start;
  const S={type:'kitchenware',biome:'under',H:3.93,frontEdge:3.51,accent:enamel,offset:main,variant:0,flip:1};
  Object.assign(f,{type:S.type,title:'Wan Xing · Kitchenware',layout:'Tableware, service and repair',
    keys:['marketwares','steamers','handles'],looks:[],
    volume:{center:(back+front)*.5,w:half*2,H:3.93,back,d:front-back},
    route:[[main,7.96],[main,5.439],[main,3.152],[main,.091],[main,-3.118]],
    alternate:[[main,7.96],[main,7.329],[service,7.329],[service,5.428],[service,2.941],[service,-.34],[service,-3.147]]});
  register(f,'under',f.title,S);
  profiles();
  const K=kit(f,57,S),stock=fitting(K);
  groundFloor(f,K);showroom(f,K,stock);repairs(f,K,stock);
  f.lights=new Float32Array(K.lamps);
  delete f.mark;
  const views={
    marketwares:[main,7.96,1.65,0,-4,79],
    steamers:[3.068,2.543,1.517,48,9,78],
    handles:[-.441,-3.174,1.514,60,9,66],
    cookware:[main,-3.118,1.65,77,10,69],
    totes:[service,1.661,1.559,157,6,77]
  };
  function view(key,x,y,z,yaw,pitch,fov){
    const shot=world.shotsExtra[key]={x,y,z,yaw,pitch,fov,dist:0,mood:'night',indoor:true};
    world.walkSpots.push(shot);
    if(!f.keys.includes(key))f.looks.push({id:key,key});
  }
  for(const [key,[u,v,y,yaw,pitch,fov]] of Object.entries(views)){
    const [x,z]=f.at(u,v);
    view(key,x,f.y+y,z,f.a*180/PI+yaw,pitch,fov);
  }
  view('underrow',33.55,35.72,5446.31,147,-3,69);
  view('houseline',29,35.61,5446,10,-6,66);
  for(const [key,x,z,y,yaw,pitch,fov] of [
    ['inkdrop',.08,2.15,1.65,0,12,69],
    ['inkcart',2.41,2.24,1.29,-15,23,58],
    ['inkcounter',.248,3.645,1.467,-4,-8,73],
    ['inkpots',-.879,2.31,1.65,-9,14,61],
    ['inkboard',1.721,5.417,2.14,2,-24,62],
    ['inklane',4.008,6.168,1.47,24,-10,68],
    ['inkreverse',1.429,2.412,1.913,-151,-21,69]
  ])view(key,28+x,34+y,5440.6+z,yaw,pitch,fov);
  view('inkcourt',34.225,35.55,5436.616,-19,1,75);
  view('inktable',35.32,35.21,5431.5,177,3,71);
  view('inkawning',33.452,37.965,5434.637,-22,14,67);
  view('inkblade',34.089,35.566,5434.786,161,-9,69);
  view('inkpath',33.651,35.61,5439.053,3.5,5,71);
  view('inkhatch',33.161,36.46,5447.76,-24,-13,68);
  world.kitchenware=true;
  world.places.push([f.title,...f.at(main,5.468),f.keys[0]]);
  world.interiors.push(f);
  start=batch(world,K,f,batches,start,9.84);
  return returnLine(world,batches,start);
}
