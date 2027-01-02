// Three masonry bays, inset tiled walk, occupied loggia and the name 本草堂.
// Red brick, segmental arches and stone imposts after Dihua Street
// https://www.travel.taipei/zh-tw/attraction/details/105
// https://www.travel.taipei/image/223217/?r=1638259827713
import {MESH,lay} from '../meshes.js';
import {quad} from './under-base.js';
import {wood,brass,stone,metal,tile,china,linen,walnut,honey,steel,bronze,shade,ink,paper,porcelain} from './room-kit.js';
import {voussoirs} from './tea-arcade.js';
const brick=stone|64,red=[.427,.096,.043],clay=[.532,.167,.087],plum=[.236,.057,.028],slate=[.13,.171,.152],
  glaze=[.039,.166,.135],moss=[.017,.068,.063],cream=[.782,.645,.427],gold=[.86,.535,.172],lemon=[1,.665,.218];
function script(){
  if(MESH.bcShopName)return;
  // Hand-drawn centre lines in a square, y growing down from the cap.
  const glyphs=[
    [[1.1,3,9.1,3],[5,.7,5,9.43],[4.6,3.1,3.4,5.3,2,6.93,.67,7.84],[5.48,3.13,6.45,4.92,7.59,6.41,9.29,7.7],[2.88,7.04,7.24,7.04]],
    [[.78,1.58,9.21,1.58],[3.3,.48,3.3,2.5],[6.66,.48,6.66,2.5],[2.22,2.94,7.79,2.94,7.79,6.13,2.22,6.13,2.22,2.85],[2.27,4.52,7.63,4.52],[.66,7.5,9.36,7.5],[5,6.05,5,9.61]],
    [[2.04,.76,3.09,2.01],[5,.24,5,2.42],[7.88,.69,6.8,2.03],[1.05,4.22,1.17,2.54,8.88,2.54,8.64,4.24],[2.97,3.76,7,3.76,7,5.63,2.97,5.63,2.97,3.62],[5,5.71,5,8.99],[1.8,7.16,8.18,7.16],[.64,9,9.36,9]]
  ];
  const word=[],stack=[];
  for(const [i,letters] of glyphs.entries())for(const p of letters)
    for(let j=0;j+3<p.length;j+=2){
      const [x,y,X,Y]=p.slice(j,j+4),d=Math.hypot(X-x,Y-y),a=(X-x)*.31/d,b=(Y-y)*.31/d;
      const corners=[[x+b-a*.55,y-a-b*.55],[x-b-a*.55,y+a-b*.55],[X-b+a*.55,Y+a+b*.55],[X+b+a*.55,Y-a+b*.55]];
      const pts=(dx,dy)=>corners.map(([u,v])=>[(u-5+dx)*.1,(10-v+dy)*.1,0]);
      quad(word,pts((i-1)*12.5,0),[0,0,1]);quad(stack,pts(0,(2-i)*12.25),[0,0,1]);
    }
  lay('bcShopName',word);lay('bcBlade',stack);
}
function paving(K,R){
  const {b}=K;
  // A dark edge around a warm exposed-aggregate field. Inlay faces sit
  // clear of the surveyed public paving underneath (+10 mm at the door).
  const sand=[.619,.498,.323],biscuit=[.702,.611,.438],oyster=[.574,.529,.416];
  b(0,.002,-.754,2*R-.024,.015,3.608,slate,stone);
  for(let j=0;j<3;j++)for(let i=0;i<10;i++){
    const c=[sand,biscuit,oyster,biscuit][(i+3*j)%4];
    b((i-4.5)*.938,.014,-1.873+j*.891,.928,.008,.88,c,stone|192);
  }
  for(const z of [-2.411,.502]){
    b(0,.015,z,2*R-.022,.009,.17,moss,stone);
    for(let i=-19;i<=19;i++){
      const x=i*.238;
      b(x,.022,z,.093,.007,.093,i%3===0?clay:cream,china,Math.PI/4);
    }
    for(const s of [-1,1])b(0,.016,z+s*.105,2*R-.028,.009,.027,gold,brass);
  }
  b(0,.015,.781,2*R-.031,.006,.303,oyster,stone);
  for(const x of [-2.222,.1]){
    b(x,.011,-2.627,x>0?1.724:1.438,.016,.182,plum,stone);
    b(x,.023,-2.631,x>0?1.67:1.37,.008,.023,gold,brass);
  }
  // Remnants of the original lime plaster below a slatted party screen.
  // The historic neighbours here are flush to the street at either end.
  for(const s of [-1,1]){
    const x=s*(R-.088);
    b(x,.023,-1.331,.117,3.677,2.619,cream,stone|192);
    b(x-s*.069,.025,-1.334,.062,.418,2.608,glaze,tile);
    b(x-s*.073,.441,-1.334,.078,.066,2.607,bronze,brass);
    b(x-s*.067,2.578,-1.33,.077,.143,2.616,walnut);
    for(let j=0;j<13;j++)b(x-s*.069,2.73,-.26-j*.173,.067,.871,.045,plum,wood);
  }
  // Disused service shutter beside the postboxes, visible from the arcade.
  b(-R+.165,.513,-1.381,.044,2.064,1.966,moss,metal);
  for(let i=0;i<21;i++)b(-R+.192,.562+i*.094,-1.38,.027,.078,1.875,glaze,metal);
  for(const q of [-1,1])b(-R+.219,.482,-1.381+q*.959,.053,2.09,.071,walnut);
  b(-R+.223,.529,-1.329,.068,.043,.374,bronze,brass);
}
function flags(K,R){
  const {b,emit}=K;
  // A hanging sign reads along the street, a second one across the arcade.
  const x=R-.355;
  for(const y of [3.848,6.196]){
    b(x,y,.758,.101,.106,1.759,ink,metal);
    b(x,y-.117,.148,.19,.367,.13,bronze,brass);
  }
  b(x,3.928,1.12,.163,2.273,.901,moss,metal);
  for(const q of [-1,1]){
    b(x,3.954,1.12+q*.437,.183,2.223,.035,gold,brass);
    b(x,5.061+q*1.099,1.12,.183,.035,.872,gold,brass);
    emit('bcBlade',x+.096*q,4.104,1.12,.634,.574,1,gold,brass,q*Math.PI/2,.555,106);
  }
  b(.07,2.863,.152,2.271,.635,.126,plum,wood);
  for(const s of [-1,1]){
    b(.07+s*1.103,2.873,.218,.013,.602,.021,gold,brass);
    b(.07,3.175+s*.282,.218,2.199,.015,.021,gold,brass);
    b(.07+s*.774,3.478,.09,.027,.308,.034,ink,metal);
  }
  emit('bcShopName',.07,2.931,.229,.551,.489,1,gold,brass,0,.583,129);
}
function loggia(K,R){
  const {b,cyl}=K;
  // Shallow open balcony. The posts at either end return to solid masonry.
  b(0,3.918,-.095,2*R,.264,.235,clay,brick);
  b(0,4.174,-.096,2*R,.066,.306,cream,stone);
  for(const x of [-4.512,-1.461,1.589,4.515]){
    b(x,4.236,-.127,.302,3.083,.363,red,brick);
    for(const [y,w,h] of [[4.239,.37,.226],[4.465,.395,.067],[6.791,.367,.127],[6.917,.428,.061]])
      b(x,y,-.129,w,h,w+.036,cream,stone);
    b(x,4.687,.068,.163,1.919,.057,plum,brick);
    b(x,4.772,.103,.094,1.744,.022,clay,brick);
  }
  for(const [x,width] of [[-2.986,2.751],[.064,2.751],[3.052,2.627]]){
    K.emit('inBrickArch',x,6.73,-.128,width,.583,.302,red,brick);
    K.emit('inArchBand',x,6.729,.021,width,.578,.074,cream,stone);
    b(x,4.953,-.084,width,.062,.081,walnut,wood);
    for(const y of [4.294,4.769,4.918])b(x,y,-.11,width,.027,.038,moss,metal);
    for(let i=0;i<21;i++){
      const u=x+(i-10)*width/21;
      b(u,4.227,-.112,.021,.742,.021,moss,metal);
      if(i%2===0)b(u,4.854,-.112,.052,.036,.045,bronze,brass);
    }
  }
  // Full-height sliding lights open in the centre. A shallow interior
  // stool keeps the desk window clear of the retained transom.
  for(const [x,w] of [[-2.605,3.916],[2.768,3.638]]){
    b(x,3.924,-1.243,w,.598,.157,glaze,tile);
    b(x,4.523,-1.247,w,.061,.205,walnut);
    for(let i=-2;i<=2;i++){
      const u=x+w*i/4;
      b(u,4.576,-1.235,.053,2.104,.074,moss,metal);
      if(i<2)b(u+.125*w,6.23,-1.246,w*.25,.044,.084,moss,metal);
    }
    b(x,6.659,-1.235,w,.622,.135,cream,stone);
    b(x,6.717,-1.189,w,.091,.316,walnut);
  }
  for(const x of [-.65,.95])b(x,3.924,-1.233,.093,2.901,.138,walnut);
  b(.15,6.345,-1.237,1.601,.102,.134,walnut);
  b(.15,6.672,-1.237,1.606,.612,.128,cream,stone);
  for(let j=0;j<9;j++)b(-.554+j*.174,6.445,-1.245,.034,.227,.065,honey);
  // Everyday alterations. Small planters at the ends, wash-drying rail,
  // two pairs of brackets and an individually plumbed split system.
  for(const x of [-4.147,-3.702,1.217,1.827]){
    const s=x<0?.643:.881;
    K.plant(x,3.926,-.541,s,x<0?red:glaze);
  }
  const X=3.647;
  b(X,4.101,-.512,1.027,.613,.391,paper,metal);
  for(let j=-6;j<=6;j++)b(X-.106+j*.047,4.174,-.311,.017,.475,.018,steel,metal);
  for(let j=0;j<9;j++)b(X-.106,4.168+j*.058,-.303,.644,.012,.015,moss,metal);
  b(X+.341,4.532,-.309,.145,.048,.023,red,metal);
  for(const q of [-1,1])b(X+q*.337,3.924,-.507,.076,.179,.464,steel,metal);
  for(const u of [4.297,4.388])cyl(u,4.285,-.533,.043,2.834,cream,metal);
  b(4.244,4.303,-.533,.378,.107,.052,cream,metal);
  for(const x of [-3.91,-1.969])cyl(x,6.261,-.701,.019,1.061,steel,metal);
  b(-2.939,6.259,-.701,2.393,.021,.024,steel,metal);
  for(const x of [-3.741,-3.616,-3.321,-3.207])b(x,6.238,-.697,.023,.069,.031,bronze,brass);
}
function shopfront(K,R){
  const {b,cyl,lit}=K,post=(x,w,y,h,c)=>b(x,y,-2.648,w,h,.196,c,wood);
  // Residents enter along the right stair stringer. The steel shutter
  // stops at the masonry spine, never continuing over the private gate.
  post((-R-3.062)*.5,R-3.062,0,3.704,moss);
  post(-2.221,1.688,2.456,1.248,glaze);post(-1.133,.493,0,3.704,red);
  post(.1,1.984,2.716,.988,walnut);
  post(2.904,3.633,0,.493,glaze);post(2.904,3.633,2.713,.991,walnut);
  for(const x of [-3.061,-1.423,-.873,1.071,4.494]){
    b(x,0,-2.646,.116,2.81,.232,walnut);
    b(x,0,-2.627,.174,.363,.284,slate,stone);
    b(x,2.34,-2.497,.059,.157,.091,gold,brass);
  }
  b(-2.232,2.38,-2.633,1.714,.117,.272,walnut);
  for(const x of [-2.86,-2.589,-2.303,-2.023,-1.742])b(x,2.634,-2.51,.147,.433,.081,moss,wood);
  for(let j=0;j<7;j++){
    const x=-4.286+j*.152;
    b(x,.884,-2.542,.135,.987,.038,porcelain,tile);
    b(x,.983,-2.518,.114,.034,.021,bronze,brass);
    b(x,1.339,-2.518,.109,.034,.021,bronze,brass);
  }
  b(-3.925,1.992,-2.517,.687,.271,.087,glaze,metal);
  // A pair of enamel unit numerals on the residential entrance.
  for(const x of [-4.08,-3.813])for(const y of [2.036,2.119,2.202])b(x,y,-2.468,.121,.017,.016,porcelain,china);
  for(const [x,y] of [[-4.026,2.119],[-4.137,2.039],[-3.871,2.119],[-3.871,2.039],[-3.757,2.039]])
    b(x,y,-2.469,.018,.094,.017,porcelain,china);
  for(let j=0;j<4;j++){
    const x=1.137+j*1.096;
    b(x,.488,-2.648,.047,2.227,.063,moss,metal);
    b(x+.059,.621,-2.624,.051,.722,.048,walnut);
  }
  b(2.825,.475,-2.622,3.491,.082,.339,honey);
  b(2.825,2.396,-2.641,3.491,.067,.113,moss,metal);
  for(let i=0;i<10;i++)b(1.177+i*.362,2.451,-2.658,.037,.268,.061,walnut);
  for(const h of [.144,.344])b(2.822,h,-2.539,3.326,.021,.027,cream,china);
  for(let j=0;j<9;j++)b(1.234+j*.393,.164,-2.541,.277,.167,.017,j%2?red:slate,tile);
  for(const x of [-.873,1.071]){
    for(let j=0;j<3;j++)b(x-.045+j*.041,.07,-2.438,.033,2.618,.255,plum,wood);
    b(x-.019,1.216,-2.298,.033,.312,.041,gold,brass);
  }
  b(1.764,2.72,-2.501,5.73,.167,.309,moss,metal);
  for(let j=0;j<7;j++)b(1.763,2.739+j*.019,-2.337,5.651,.009,.023,steel,metal);
  for(const x of [-3.004,.097,3.087]){
    cyl(x,3.336,-1.418,.039,.382,bronze,brass);
    b(x,3.241,-1.418,.824,.121,.34,moss,metal);
    lit(x,3.194,-1.418,.731,.044,.256,[1,.796,.469],2.2);
    for(const v of [-1.203,-1.635])b(x,0,v,.018,.005,.038,bronze,brass);
  }
}
export function bencaoFront(K,f,W){
  script();voussoirs();paving(K,W/2);
  const {b,emit}=K,R=W/2;
  // Stretcher courses, projecting stone capitals on high moisture plinths.
  for(const x of [-4.512,-1.461,1.589,4.515]){
    b(x,0,-.154,.424,3.496,.497,red,brick);
    for(const [y,h,w,d,c] of [[0,.109,.563,.658,slate],[.109,.503,.482,.565,slate],[.612,.071,.513,.603,cream],
      [2.294,.093,.509,.589,clay],[2.387,.08,.598,.671,cream],[2.467,.061,.563,.611,plum]])
      b(x,y,-.154,w,h,d,c,stone);
    for(let j=0;j<10;j++)b(x,.694+j*.157,.103,.422,.018,.018,plum,brick);
  }
  for(const [x,w] of [[-2.986,2.638],[.064,2.635],[3.052,2.512]]){
    emit('inBrickArch',x,2.505,-.152,w,1.001,.42,red,brick);
    emit('inArchBand',x,2.503,.077,w,.993,.135,clay,brick);
    b(x,3.492,.11,w,.081,.152,cream,stone);
    b(x,3.213,.138,.187,.241,.092,cream,stone);
  }
  for(const [y,w,d,h,c] of [[3.689,W+.12,.523,.193,cream],[3.883,W+.185,.593,.065,slate],
    [7.265,W+.116,.437,.141,cream],[7.403,W+.25,.473,.054,slate],[8.37,W+.132,.472,.198,cream],[8.563,W+.25,.553,.146,red]])
    b(0,y,-.079,w,h,d,c,stone);
  for(let j=-12;j<=12;j++){
    const x=j*.369;
    b(x,7.583,.036,.292,.671,.137,j%2?clay:red,brick);
    b(x,8.115,.119,.188,.103,.136,cream,stone);
  }
  flags(K,R);loggia(K,R);shopfront(K,R);
}

