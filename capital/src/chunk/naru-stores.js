// Naru receiving. A dry tea and packaging store, with separate return bins.
// The back of the racking doubles as a daylight screen for tea behind glass.
// Packet colours and pale oak echo the Bukchon reference used upstairs.
// https://www.osulloc.com/kr/ko/store-introduction/312
import {lay,MESH} from '../meshes.js';
import {quad} from './under-base.js';
import {metal,linen,wood,china,brass,bronze,steel,ink,paper,shade} from './room-kit.js';
const ash=[.591,.381,.201],oak=[.372,.208,.089],dark=[.094,.051,.025],pine=[.033,.129,.11],
  celadon=[.263,.483,.423],pearl=[.813,.804,.731],plum=[.345,.06,.046],orange=[.797,.263,.063],
  tin=[.423,.481,.473],kraft=[.563,.336,.146],navy=[.028,.074,.114];
function stamp(){
  if(MESH.inNaruStoresUp)return;
  const F=[];
  for(const x of [-.25,.25]){
    const p=[[x,1,0],[x+.198,.608,0],[x+.059,.608,0],[x+.059,.117,0],[x-.059,.117,0],[x-.059,.608,0],[x-.198,.608,0]];
    quad(F,[p[0],p[1],p[6],p[6]],[0,0,1]);
    quad(F,p.slice(2,6),[0,0,1]);
  }
  quad(F,[[-.5,0,0],[.5,0,0],[.5,.069,0],[-.5,.069,0]],[0,0,1]);
  lay('inNaruStoresUp',F);
}
function carton(K,x,y,z,c=kraft){
  const {b,emit}=K;
  b(x,y,z,.476,.331,.362,c,linen);
  b(x,y+.331,z,.473,.013,.359,shade(c,1.07),linen);
  for(const i of [-1,1]){
    b(x+i*.187,y+.344,z,.022,.006,.365,navy,linen);
    b(x+i*.187,y+.003,z+.183,.022,.341,.006,navy,linen);
  }
  b(x-.064,y+.114,z+.182,.173,.126,.005,pearl,linen);
  b(x-.075,y+.207,z+.186,.121,.012,.005,plum,linen);
  for(let i=0;i<9;i++)b(x-.129+i*.014,y+.129,z+.186,.005+.003*(i%3),.047,.004,ink,metal);
  emit('inNaruStoresUp',x+.104,y+.126,z+.184,.085,.104,.004,ink,linen);
}
function crate(K,x,y,z,c){
  const {b}=K;
  b(x,y,z,.593,.297,.436,c,metal);
  b(x,y+.297,z,.625,.036,.463,shade(c,1.3),metal);
  for(const i of [-1,1]){
    b(x+i*.213,y+.05,z+.2265,.029,.247,.017,shade(c,1.21),metal);
    b(x+i*.293,y+.158,z,.013,.064,.18,ink,metal);
    b(x+i*.301,y+.195,z,.012,.029,.203,tin,metal);
  }
  b(x,y+.171,z+.219,.168,.057,.011,ink,metal);
  b(x,y+.058,z+.219,.183,.066,.01,pearl,linen);
  b(x-.031,y+.083,z+.225,.092,.016,.006,navy,linen);
}
function tea(K,x,y,z,i){
  const h=[.224,.307,.247][i%3],c=[pine,plum,kraft,celadon][i%4];
  K.cyl(x,y,z,.174,h,c,linen);
  K.cyl(x,y+.014,z,.178,.016,bronze,brass);
  K.cyl(x,y+h,z,.181,.032,bronze,brass);
  K.cyl(x,y+h+.032,z,.137,.003,c,linen);
  K.b(x,y+.049,z+.086,.068,h-.072,.007,paper,linen);
  K.b(x,y+.057,z+.091,.032,.031,.005,plum,linen);
  K.b(x,y+h-.049,z+.091,.045,.009,.005,pine,linen);
}
function partition(K){
  const {b}=K;
  // Keep the opening clear between the kick rails up to the transom.
  for(const [a,d,n] of [[-4.565,-1.94,3],[.2,4.367,5]]){
    const z=(a+d)/2,w=d-a;
    b(5.552,0,z,.138,.148,w,navy,metal);
    b(5.552,.148,z,.103,2.323,w,ash,wood);
    b(5.552,2.471,z,.157,.09,w,navy,metal);
    for(let j=0;j<=n;j++){
      const v=a+.03+j*(w-.06)/n;
      b(5.552,.151,v,.146,2.316,.055,pine,metal);
      b(5.552,2.561,v,.076,1.239,.036,pine,metal);
      if(j<n)for(let i=1;i<6;i++)
        b(5.552,2.561,v+i*(w-.06)/(6*n),.052,1.239,.031,oak);
    }
    for(const i of [-1,1])b(5.552+i*.08,.602,z,.025,.083,w-.012,bronze,brass);
  }
  b(5.552,3.8,-.099,.152,.09,8.932,navy,metal);
  b(5.552,2.471,-.87,.157,.09,2.14,navy,metal);
  for(let k=0;k<3;k++)b(5.552,2.561,-1.58+k*.712,.071,1.239,.037,pine,metal);
  for(const v of [-1.972,.233]){
    b(5.639,.983,v,.046,.262,.095,navy,metal);
    K.lit(5.665,1.194,v,.007,.021,.068,[.214,.866,.684],1.47);
  }
}
function receiving(K,f){
  const {b,cyl,lit}=K;
  // Separate battened screening, three adjustable bays over a packing bench.
  b(8.727,0,-4.516,5.559,2.699,.073,pine,metal);
  b(8.727,0,-4.232,5.417,.116,.46,ink,metal);
  b(8.727,.116,-4.161,5.478,.698,.606,oak);
  b(8.727,.814,-4.104,5.706,.064,.746,ash);
  for(let i=0;i<8;i++){
    const x=6.336+.683*i;
    b(x,.131,-3.846,.668,.66,.036,pine,metal);
    b(x,.66,-3.81,.196,.031,.045,bronze,brass);
    b(x,.502,-3.825,.164,.062,.014,paper,linen);
    b(x,.525,-3.816,.097,.016,.007,navy,metal);
  }
  for(let j=0;j<=3;j++){
    const x=6.006+1.814*j;
    b(x,.878,-4.411,.061,1.787,.097,steel,metal);
    for(const y of [1.625,2.139,2.649])b(x,y-.047,-4.228,.048,.047,.443,steel,metal);
  }
  for(const y of [1.625,2.139,2.649]){
    b(8.727,y,-4.184,5.568,.043,.542,ash);
    b(8.727,y+.009,-3.91,5.551,.023,.013,bronze,brass);
  }
  b(8.727,1.588,-3.966,5.462,.037,.067,steel,metal);
  lit(8.727,1.566,-3.966,5.409,.022,.043,[1,.737,.467],1.52);
  for(let i=0;i<3;i++){
    crate(K,6.517+i*1.75,2.182,-4.173,i===1?celadon:navy);
    carton(K,7.227+i*1.75,2.182,-4.192,i%2?ash:kraft);
  }
  carton(K,6.471,1.668,-4.187);
  carton(K,7.113,1.668,-4.161,ash);
  for(let i=0;i<7;i++)tea(K,8.117+i*.214,1.668,-4.128,Math.floor(i/2));
  crate(K,10.134,1.668,-4.174,pine);
  crate(K,10.887,1.668,-4.151,celadon);
  crate(K,6.456,.878,-4.028,navy);
  carton(K,7.158,.878,-4.051);
  // Calibrated parcel scale, bundled canisters and supplier labels.
  b(8.252,.878,-4.062,.723,.111,.489,steel,metal);
  b(8.252,.989,-4.062,.689,.035,.477,tin,metal);
  b(8.252,.901,-3.816,.361,.065,.014,navy,metal);
  for(let i=0;i<4;i++)b(8.209+i*.05,.918,-3.807,.021,.03,.007,i===3?orange:celadon,china);
  carton(K,8.226,1.024,-4.041);
  for(let j=0;j<2;j++)for(let i=0;i<4-j;i++)tea(K,8.988+i*.231+j*.043,.878,-4.243+j*.262,i+j);
  b(10.533,.878,-4.107,.403,.209,.337,navy,metal);
  b(10.533,1.087,-4.111,.409,.042,.329,tin,metal);
  b(10.533,1.023,-3.934,.279,.035,.014,ink,metal);
  b(10.533,1.036,-3.867,.177,.007,.126,pearl,linen);
  for(let i=0;i<8;i++)b(10.481+i*.014,1.043,-3.861,.004+.003*(i%2),.003,.056,i%2?navy:ink,linen);
  for(let i=0;i<3;i++){
    cyl(10.972+i*.152,.878,-4.132,.13,.214,paper,linen);
    cyl(10.972+i*.152,1.092,-4.132,.057,.005,dark,wood);
  }
  f.mark('parcel scale',8.252,-4.062,1.024);
  f.mark('wrapped tea consignment',9.219,-4.243,1.102);
  f.mark('stock label printer',10.533,-3.867,1.036);
}
function transfer(K,f){
  const {b,emit,cyl}=K;
  const x=6.55,z=2.51;
  for(const s of [-1,1])for(const t of [-1,1]){
    const u=x+.333*s,v=z+.409*t;
    emit('disc',u,0,v,.139,.139,.057,ink,metal);
    emit('disc',u,.033,v,.073,.073,.073,tin,metal);
    b(u,.101,v,.063,.067,.076,steel,metal);
    cyl(u,.212,v,.032,.614,tin);
  }
  for(const y of [.168,.736]){
    b(x,y,z,.746,.044,1.087,pine,metal);
    for(const s of [-1,1])b(x+.363*s,y+.044,z,.023,.067,1.078,tin,metal);
  }
  for(const i of [-1,1])cyl(x+.333*i,.776,z+.488,.034,.308,tin);
  b(x,1.066,z+.488,.706,.043,.049,navy,metal);
  crate(K,x,.212,z-.242,celadon);
  crate(K,x,.212,z+.241,navy);
  carton(K,x,.78,z-.199);
  b(x,.78,z+.234,.316,.018,.341,oak);
  b(x,.798,z+.234,.294,.007,.325,paper,linen);
  for(let j=0;j<4;j++)b(x-.021,.805,z+.174+j*.043,.183-j*.022,.003,.008,navy,linen);
  b(x,.805,z+.386,.148,.026,.023,steel,metal);
  for(let j=0;j<3;j++){
    const v=-2.137+j*.861,c=[pine,navy,celadon][j];
    b(11.091,0,v,.513,.107,.553,ink,metal);
    b(11.091,.107,v,.644,.708,.673,c,metal);
    b(11.091,.815,v,.696,.071,.702,shade(c,1.25),metal);
    b(10.756,.519,v,.031,.197,.288,paper,linen);
    b(10.738,.571,v,.01,.03,.171,c,linen);
    b(10.754,.797,v,.042,.057,.209,tin,metal);
    b(10.697,.106,v,.163,.032,.205,steel,metal);
  }
  f.mark('transfer trolley',x,z,.78);
  f.mark('sealed tea returns',11.091,-2.137,.886);
  f.mark('stock handoff',5.552,-.87,0);
}
export function naruStores(K,f){
  stamp();partition(K);receiving(K,f);transfer(K,f);
}

// One enclosed goods lift at both levels, behind the tea counter end.
// A closed shutter avoids suggesting the machine or vessel is operable.
export function teaLift(K,f){
  const {b,lit}=K;
  const blue=[.029,.134,.147],edge=[.689,.414,.08],metallic=[.452,.482,.451],rubber=[.022,.031,.04];
  const v=2.594;
  for(const y of [0,4.3]){
    b(11.298,y,v,1.013,y?3.591:3.902,1.36,blue,metal);
    b(10.774,y+.816,v,.048,1.337,1.183,rubber,metal);
    for(const s of [-1,1]){
      b(10.717,y+.792,v+.541*s,.095,1.393,.075,metallic,metal);
      b(10.776,y+.06,v+.598*s,.043,.702,.034,metallic,metal);
    }
    for(let j=0;j<13;j++)b(10.738,y+.941+.086*j,v,.061,.08,.994,metallic,metal);
    b(10.639,y+.884,v,.32,.058,1.187,metallic,metal);
    b(10.463,y+.888,v,.044,.032,1.161,edge,metal);
    b(10.699,y+1.014,v,.028,.092,.447,rubber,metal);
    b(10.664,y+1.019,v,.057,.046,.368,metallic,metal);
    b(10.732,y+2.211,v,.123,.329,1.186,rubber,metal);
    for(let j=0;j<4;j++)for(const s of (j?[-1,1]:[1]))
      lit(10.659,y+2.251+(y?j:3-j)*.043,v+s*j*.045,.028,.042,.057,[1,.573,.099],1.424);
    for(let j=0;j<(y?2:1);j++)lit(10.658,y+2.287,v-.44+j*.084,.034,.164,.038,[.762,.98,.955],1.313);
    for(let j=0;j<3;j++)b(10.753,y+.239+j*.082,v,.089,.039,.734,rubber,metal);
    f.mark(y?'tea lift unloading':'tea lift loading',10.474,v,y+.942);
  }
}
