// A lane-facing trade under an existing tower. The surveyed plot retains
// the independent business and arcade at its opposite edge. Metres, +v out.
import {roomEnvelope} from '../room-camera.js';
import {frame} from './room-sites.js';
import {register} from './property.js';
import {profiles as textileProfiles} from './loft-fixtures.js';
import {threadCounter} from './thread-counter.js';
import {threadStair} from './thread-stair.js';
import {threadOpposite} from './thread-opposite.js';
import {threadFlat} from './thread-flat.js';
import {tailor} from './lane-tailor.js';
import {stairs} from './public-halls.js';
import {kit,stone,tile,metal,wood,linen,china,brass,parquet,porcelain,bronze,honey,steel,ink,paper,mist,blue,walnut,rust,lamp,shade} from './room-kit.js';
const {abs,max,min,sin,cos,PI}=Math;
const celadon=[.121,.245,.212], mosaic=stone|192, milk=[.67,.62,.494], warm=[.41,.307,.237];

// Fit a real shared frontage before choosing a tenant. A narrow storefront,
// a gap without a tower, a deep plaza or a rotated parcel are not substitutes.
function choose(w){
  const home=w.interiors.find(t=>t.type==='home');
  const grocer=w.interiors.find(t=>t.type==='grocery'&&t.host);
  if(!home||!grocer)return;
  const D=w.data, [end,offset]=home.local(grocer.x,grocer.z);
  if(abs(offset)>.035||abs(home.a-grocer.a)>.004||abs(end)>43)return;
  const gap=abs(end)-(home.host.L+grocer.host.L)*.5;
  if(gap<14.18||gap>18)return;
  const mid=Math.sign(end)*(home.host.L+gap)*.5;
  let upper,base;
  for(const batch of w.draws){
    if(batch.mesh!=='box'||batch.tenant||batch.mover)continue;
    for(let i=batch.first*12;i<(batch.first+batch.count)*12;i+=12){
      const W=D[i+4],B=D[i+6],h=D[i+5];
      if(W<14.11||abs(W+.24-gap)>.12||B<10.21||abs(D[i+3]-home.a)>.0005)continue;
      const [u,v]=home.local(D[i],D[i+2]);
      if(abs(u-mid)>.035||abs(v+B*.5-3.6)>.026)continue;
      const y=D[i+1]-home.y,entry={i,W,B,h,y,u};
      if(y>3.95&&y<4.34&&h>10)upper=entry;
      if(abs(y+.09)<.03&&abs(h-4.2)<.03)base=entry;
    }
  }
  if(!base||!upper||abs(base.y+base.h-upper.y)>.012)return;
  const [x,z]=home.at(base.u,0);
  return {...frame(x,home.y,z,home.a),base,upper,home,grocer,mid:base.u};
}

function cut(f,w,K){
  const {base:P,upper:U}=f,{b,lit,point}=K,D=w.data,T=U.y;
  const fill=(x0,x1,y,h,z0,z1,c,m=stone)=>b((x0+x1)/2,y,(z0+z1)/2,x1-x0,h,z1-z0,c,m);
  // Replace the two bottom storeys only. Preserve the exact rear faces,
  // material seeds, upper silhouette, street and surrounding retail leases.
  // Reuse the full footprint as the finished shop floor. The old plain
  // plinth received up to 10 mm of anti-overlap displacement in the GPU.
  D[P.i+1]=f.y-.09;D[P.i+5]=.09;
  D[P.i+7]=tile|128|16384;
  D.set([.314,.323,.286,1.624],P.i+8);
  D[U.i+1]=f.y+T+3.19;D[U.i+5]=U.h-3.19;
  fill(-P.W/2,-5.855,0,T,3.6-P.B,3.6,milk,mosaic);
  fill(-5.855,3.427,0,T,3.6-P.B,-6.563,milk);
  fill(3.356,3.562,0,T,-6.564,3.598,milk,mosaic);
  fill(6.998,P.W/2,0,T,3.6-P.B,3.598,milk,mosaic);
  fill(3.426,7.003,0,T,3.6-P.B,-4.518,celadon);
  // Carry the flat over the shop. The open stairwell is an actual hole
  // in the slab. Light in the stair comes from the street at both levels.
  fill(-P.W/2,3.356,3.652,T-3.652,-6.563,3.592,milk);
  fill(3.562,6.998,T-.224,.224,1.451,3.595,mist,mosaic);
  fill(3.562,6.998,T*.5-.238,.238,-4.518,-2.416,mist,mosaic);
  stairs(f,K,6.127,0,1.45,1.706,T*.5,3.87,-1);
  stairs(f,K,4.421,T*.5,-2.42,1.692,T*.5,3.87,1);
  for(const [x,h,z] of [[5.933,1.423,2.603],[4.367,5.44,-.465]]){
    b(x-.789,h-.15,z,.041,.347,.206,steel,metal);
    lit(x-.764,h-.11,z,.016,.231,.149,lamp,1.829);
  }
  b(5.091,0,2.526,.157,2.859,2.072,milk,mosaic);
  // Stop the landing just inside the street wall, with a balustrade
  // protecting the opening on the downhill side.
  for(let j=0;j<10;j++)b(5.316+j*.176,T,1.495,.033,1.014,.047,celadon,metal);
  b(6.121,T+1.012,1.495,1.719,.071,.061,walnut);
  fill(-U.W/2,U.W/2,T,3.191,3.6-U.B,-5.942,warm);
  fill(-U.W/2,-6.945,T,3.191,-5.942,3.6,milk,mosaic);
  fill(6.998,U.W/2,T,3.191,-5.942,3.6,milk,mosaic);
  fill(3.356,3.562,T,3.191,-5.942,1.538,milk);
  fill(3.356,3.562,T+2.4,.789,1.537,3.53,celadon);
  fill(-6.945,3.356,T-.027,.03,-5.941,1.759,honey,parquet|128);
  fill(-6.945,3.356,T-.022,.025,1.759,3.589,[.352,.427,.377],mosaic);
  fill(-U.W/2,U.W/2,T+3.124,.071,-5.942,3.596,milk);
  point(-2.994,3.518,.77,5.477,[1,.887,.699],2.28);
  point(-2.232,3.519,-4.242,5.386,[.817,.907,1],2.14);
  point(-2.374,T+2.907,.019,5.284,[1,.842,.65],2.22);
  point(4.899,T+2.723,-1.426,7.149,[.873,.921,1],1.64);
}

function street(f,K){
  const {b,plaque,cyl}=K,T=f.upper.y;
  // The shop display, private door and wet plinth each terminate at a
  // structure line. Individual pulling bars stand proud of folded leaves.
  for(const [a,d] of [[-5.856,-1.132],[1.132,3.353]]){
    const x=(a+d)*.5,L=d-a;
    b(x,0,3.465,L,.293,.25,celadon,mosaic);
    b(x,.284,3.472,L,.076,.302,porcelain,stone);
    b(x,2.334,3.482,L,.062,.13,ink,metal);
    for(let i=0,n=a>0?1:Math.round(L/1.245);i<=n;i++)
      b(a+L*i/n,.286,3.472,i===0||i===n?.103:.036,2.451,.086,celadon,metal);
  }
  for(const q of [-1,1]){
    b(q*1.196,0,3.441,.127,2.716,.251,walnut);
    b(q*1.129,.071,3.497,.031,2.536,.201,bronze,brass);
    cyl(q*1.139,.865,3.666,.039,.634,bronze,brass);
    for(const y of [.882,1.425])b(q*1.14,y,3.593,.043,.049,.167,bronze,brass);
  }
  b(0,-.078,3.766,2.357,.1,.451,granite,stone);
  b(-1.222,2.714,3.442,9.258,T-2.714,.291,milk,mosaic);
  b(-1.212,2.787,3.683,9.047,.756,.189,celadon,metal|64);
  plaque(-1.4,2.839,3.794,2.565,3,[.108,.183,.153]);
  plaque(-4.698,2.928,3.794,1.864,6,[.104,.159,.145]);
  for(const j of [0,1])b(-1.215,2.759+j*.783,3.764,9.129,.031,.056,bronze,brass);
}
const deep=[.073,.133,.149],granite=[.16,.153,.142];

// A screened balcony sits INSIDE the existing slab. Split-system compressors
// drain to a shared downpipe. Keep both the inward and outward view real.
function loggia(f,K){
  const {b,emit,cyl,lit}=K,T=f.upper.y;
  b(-1.802,T,3.515,10.324,.399,.179,mist,mosaic);
  for(const [lo,hi] of [[-6.948,-4.125],[-4.125,-.377],[-.377,3.367],[3.568,6.998]]){
    const x=(lo+hi)/2,L=hi-lo,stairs=lo>3;
    b(x,T+2.773,3.515,L,.351,.175,milk,mosaic);
    for(let j=0;j<2;j++)b(lo+.115*j,T,3.512,.086,2.774,.148,mist,metal);
    const n=Math.round(L/.162);
    for(let j=1;j<n;j++){
      if(j===1)continue;
      if(!stairs&&lo<0&&j>3&&j<n-4&&lo> -5)continue;
      b(lo+L*j/n,T+.407,3.586,.022,2.36,.021,celadon,metal);
    }
    for(const y of [.413,.591,.739,1.042,2.413,2.736])
      b(x,T+y,3.601,L,.029,.043,celadon,metal);
    if(stairs)b(x,T,3.524,L,.671,.175,milk,mosaic);
  }
  for(let j=0;j<6;j++)b(-6.834+1.524*j,T,1.744,.071,2.718,.092,ink,metal);
  b(-2.787,T+2.612,1.744,8.321,.457,.177,milk);
  b(-3.046,T,1.744,7.8,.519,.122,milk,mosaic);
  b(-3.046,T+.505,1.745,7.848,.069,.182,walnut);
  b(2.991,T,1.744,.064,2.751,.096,ink,metal);
  b(2.176,T+2.472,1.747,2.348,.593,.158,milk);
  b(3.172,T,1.747,.346,2.672,.154,milk);
  b(-3.009,T+2.123,1.747,7.849,.04,.087,steel,metal);
  // Slatted laundry cupboard, rail, low condensers and drainage outside.
  b(-6.536,T+.01,2.619,.752,2.601,1.287,celadon,wood);
  for(let i=0;i<20;i++)b(-6.145,T+.165+i*.115,2.619,.058,.053,1.227,mist,metal);
  for(const [x,y] of [[-5.125,T-.24],[-3.932,T-.24],[2.683,T+1.883]]){
    for(const s of [-1,1])b(x+s*.327,y,3.869,.048,.068,.57,steel,metal);
    b(x,y+.056,3.865,1.016,.614,.392,milk,metal);
    emit('disc',x-.091,y+.11,4.068,.508,.508,.021,ink,metal);
    for(let j=-5;j<=5;j++){
      const h=j*.042;
      b(x-.091,y+.363+h,4.086,2*Math.sqrt(.065-h*h),.015,.022,steel,metal);
    }
    emit('disc',x-.091,y+.299,4.099,.124,.124,.028,mist,metal);
    b(x+.343,y+.477,4.068,.21,.063,.033,rust,metal);
  }
  for(const x of [-6.713,3.223]){
    cyl(x,.015,3.718,.081,T+3.236,mist);
    for(let j=0;j<5;j++)b(x,.437+j*1.563,3.698,.113,.041,.195,steel,metal);
  }

  lit(-1.428,T+3.068,2.497,1.584,.036,.076,lamp,1.938);
}

function homeFit(f,K,screen){
  const {b,emit,cyl,lit,plant,books,mug}=K,T=f.upper.y;
  const oak=[.349,.172,.074], duck=[.1,.235,.227], bluegrey=[.226,.327,.358];
  const box=(x,y,z,w,h,d,c,m=wood,a=0)=>b(x,T+y,z,w,h,d,c,m,a);
  const soft=(x,y,z,w,h,d,c,a=0)=>emit('inSeat',x,T+y,z,w,h,d,c,linen,a);
  // One side of the home is for sleeping, the other gathers wet services
  // against the back wall. A sliding partition borrows light from the lane.
  box(-6.053,0,-1.733,1.773,3.124,.133,milk,stone);
  box(-1.996,0,-1.733,1.978,3.124,.133,milk,stone);
  box(-4.107,2.408,-1.733,2.236,.716,.133,oak);
  for(let j=0;j<9;j++)box(-5.083+j*.247,2.46,-1.654,.161,.563,.037,milk,linen);
  box(-5.717,.015,-1.59,1.479,2.166,.041,walnut);
  for(let j=0;j<7;j++)box(-6.319+j*.203,.094,-1.561,.154,1.988,.017,oak);
  box(-1.076,0,-2.846,.147,3.124,2.163,milk,stone);
  box(-1.076,0,-5.805,.147,3.124,.253,milk,stone);
  box(-1.076,2.412,-4.808,.147,.712,1.763,milk,stone);
  box(-4.894,0,-4.352,2.388,.39,2.321,walnut);
  soft(-4.894,.363,-4.359,2.296,.238,2.26,milk);
  soft(-4.894,.581,-4.023,2.357,.181,1.664,bluegrey);
  box(-4.894,.069,-5.599,2.711,1.044,.164,oak);
  for(let i=0;i<2;i++)emit('inPillow',-5.533+1.211*i,T+.599,-5.121,.863,.193,.421,paper,linen,i?.119:-.137);
  box(-1.682,.012,-2.804,.948,2.609,1.564,oak);
  for(let j=0;j<2;j++)box(-2.176,.125,-3.181+.753*j,.062,2.356,.735,j%2?walnut:oak);
  box(-3.128,.02,-5.118,.633,.462,.552,oak);
  cyl(-3.125,T+.482,-5.11,.041,.398,bronze,brass);
  emit('inShade',-3.125,T+.796,-5.11,.393,.26,.393,paper,linen);
  // Join the bed and the recessed book ledge to a single timber lining.
  // The two halves of the blanket share a sampled drape around the foot.
  textileProfiles();
  for(const [mesh,c] of [['inTwill',paper],['inStripe',rust]])
    emit(mesh,-5.426,T+.217,-3.751,.865,.617,1.332,c,linen,-.041,.34,62);
  for(let i=0;i<9;i++){
    const x=-6.678+i*.513;
    box(x,.006,-5.863,.509,1.116,.15,shade(oak,.94+.12*(i%3)));
    box(x,1.534,-5.856,.509,1.575,.168,shade(oak,.95+.08*(i%4)));
  }
  box(-4.624,1.114,-5.86,4.606,.421,.123,walnut);
  box(-4.624,1.097,-5.727,4.61,.046,.352,honey);
  box(-4.624,1.528,-5.732,4.61,.041,.341,oak);
  lit(-4.667,T+1.511,-5.615,4.416,.019,.022,lamp,1.51);
  books(-6.686,T+1.144,-5.695,7);
  emit('inJar',-5.885,T+1.144,-5.682,.147,.248,.147,duck,china);
  for(let j=0;j<3;j++)box(-4.219,1.144+.044*j,-5.691,.287,.044,.201,[ink,paper,rust][j],linen,.069*j);
  K.print(-4.788,T+1.745,-5.737,1.551,.853,bluegrey,0,1);
  for(const q of [-1,1])emit('inPillow',-4.89+.539*q,T+.691,-4.893,.643,.293,.374,q<0?duck:mist,linen,-.105*q);
  box(-3.129,.187,-4.836,.589,.241,.041,honey);
  box(-3.129,.319,-4.807,.162,.019,.029,bronze,brass);
  cyl(-3.125,T+.483,-5.11,.207,.025,bronze,brass);
  lit(-3.125,T+.796,-5.11,.23,.018,.23,lamp,1.65);
  box(-3.337,.485,-5.052,.154,.031,.216,duck,linen,.201);
  for(const z of [-2.882,-2.728])box(-2.222,.899,z,.039,.297,.024,bronze,brass);
  box(-6.878,1.644,-3.446,.079,.112,1.549,oak);
  for(let j=0;j<4;j++)box(-6.79,1.659,-4.04+.389*j,.139,.029,.029,bronze,brass);
  for(const [i,c] of [[0,duck],[2,paper]])soft(-6.812,.581,-4.042+i*.389,.123,1.093,.348,c,.074);
  // Washroom entered beside a galley. Stacked washer and dryer on the
  // shared plumbing side, basin, framed mirror and shower return opposite.
  box(1.132,0,-4.584,.132,3.1,2.723,milk,mosaic);
  box(.093,0,-3.24,2.192,3.107,.13,milk,mosaic);
  box(3.093,0,-3.24,.497,3.1,.13,celadon,mosaic);
  box(2.021,2.427,-3.24,1.688,.723,.13,milk,mosaic);
  box(2.264,.003,-4.603,2.101,.014,2.478,mist,mosaic);
  box(2.254,.02,-5.898,2.113,3.08,.084,mist,mosaic);
  box(1.656,.204,-5.517,.858,.506,.673,oak);
  for(const y of [.206,.453])box(1.657,y,-5.179,.846,.233,.046,honey);
  box(1.656,.709,-5.51,.889,.042,.704,porcelain,china);
  emit('inDish',1.619,T+.751,-5.471,.563,.159,.422,porcelain,china);
  cyl(1.625,T+.751,-5.758,.034,.322,steel);
  box(1.625,1.044,-5.657,.033,.039,.228,steel,metal);
  K.bottle(1.984,T+.753,-5.606,duck,.541);
  box(1.668,1.111,-5.772,.859,.973,.179,oak);
  box(1.664,1.152,-5.677,.783,.891,.039,bluegrey,metal);
  lit(1.668,T+2.089,-5.685,.805,.046,.061,lamp,1.928);
  // Wall hung fixture to leave the centre of the wet room and drain clear.
  box(1.248,.026,-4.062,.11,1.061,.597,shade(mist,.74),mosaic);
  box(1.314,.887,-4.062,.027,.139,.184,steel,metal);
  box(1.34,.154,-4.062,.177,.069,.264,porcelain,china);
  box(1.335,.217,-4.062,.088,.164,.185,porcelain,china);
  emit('inDish',1.492,T+.152,-4.062,.503,.257,.379,porcelain,china);
  emit('inHoop',1.492,T+.413,-4.062,.493,.035,.367,paper,china);
  box(2.893,.018,-5.093,.864,.018,1.465,shade(mist,.8),mosaic);
  box(2.879,.036,-5.721,.651,.018,.071,steel,metal);
  for(let j=0;j<11;j++)box(2.594+j*.057,.054,-5.721,.039,.005,.039,ink,metal);
  box(3.249,.924,-5.337,.205,.074,.332,steel,metal);
  for(const z of [-5.469,-5.209])cyl(3.196,T+.991,z,.076,.063,steel);
  box(3.248,1.124,-4.079,.039,.048,.799,steel,metal);
  for(const z of [-4.464,-3.695])box(3.306,1.121,z,.118,.05,.048,steel,metal);
  soft(3.23,.523,-4.209,.104,.65,.363,duck);
  cyl(3.219,T+.435,-5.337,.037,1.724,steel);
  cyl(3.075,T+2.078,-5.337,.233,.041,steel);
  box(3.158,2.095,-5.337,.241,.02,.029,steel,metal);
  for(let j=0;j<2;j++){
    const h=.072+j*.895;
    box(-.522,h,-5.442,.812,.88,.846,porcelain,metal);
    emit('disc',-.525,T+h+.157,-5.01,.537,.537,.044,steel,metal);
    emit('disc',-.525,T+h+.207,-4.968,.437,.437,.05,deep,china);
    box(-.525,h+.729,-5.012,.787,.114,.031,mist,metal);
    emit('disc',-.658,T+h+.737,-4.991,.099,.099,.022,steel,metal);
    lit(-.293,T+h+.758,-4.986,.195,.056,.022,blue,1.48);
  }
  // Continuous work surface, induction pair and draining board.
  box(.164,0,-2.786,2.384,.755,.693,duck);
  box(-.349,.868,-2.786,1.392,.066,.722,paper,stone);
  for(let i=0;i<4;i++){
    const x=-.72+i*.582;
    box(x,.135,-2.427,.568,.702,.047,shade(duck,i%2?.96:1.12));
    box(x,.734,-2.396,.211,.021,.032,bronze,brass);
    box(x,1.654,-2.913,.567,.819,.513,oak);
  }
  box(-.41,.934,-2.811,.828,.018,.533,ink,metal);
  for(const x of [-.59,-.238])emit('inHoop',x,T+.954,-2.791,.287,.005,.287,steel,metal);
  box(.694,.751,-2.753,.692,.027,.437,steel,metal);
  cyl(.71,T+.778,-2.765,.092,.003,deep,metal);
  cyl(.677,T+.934,-3.031,.042,.354,steel);
  box(.676,1.262,-2.933,.043,.041,.239,steel,metal);
  lit(.162,T+1.616,-2.686,2.249,.041,.053,lamp,1.956);
  box(.169,.048,-5.407,.56,1.856,.842,mist,metal);
  box(.169,1.219,-4.955,.544,.066,.055,ink,metal);
  // Folding dining table, sofa and wall shelves, keeping a clear path
  // across the front of the room to the window desk.
  box(-2.423,.007,-.706,3.734,.015,1.698,[.199,.131,.082],linen);
  box(-2.455,.065,-1.137,2.094,.221,.76,walnut);
  for(let j=0;j<3;j++)soft(-3.122+j*.666,.26,-1.125,.654,.182,.697,duck);
  soft(-2.448,.398,-1.432,2.071,.596,.201,duck);
  for(const q of [-1,1])emit('inPillow',-2.447+q*.741,T+.423,-1.213,.422,.428,.162,q>0?rust:paper,linen,q*.361);
  box(.995,.743,-.928,1.793,.067,.813,oak);
  for(const q of [-1,1])for(const k of [-1,1])box(.995+q*.798,0,-.925+k*.323,.051,.748,.061,steel,metal);
  for(const x of [.405,1.345]){
    emit('inStool',x,T+.001,-1.522,.491,.446,.491,walnut);
    emit('inDish',x,T+.811,-.968,.279,.053,.279,porcelain,china);
  }
  mug(1.74,T+.813,-1.072,celadon);
  K.pendant(.921,T+2.026,-.925,T+3.128,0);
  K.print(-2.159,T+1.276,-1.645,1.273,.819,duck,0,2);
  // A teapot and chopstick rests sit behind the path from the landing.
  emit('inJar',.879,T+.828,-.991,.161,.167,.164,duck,china);
  cyl(.879,T+.992,-.991,.087,.019,honey,wood);
  cyl(.879,T+1.011,-.991,.029,.023,walnut,wood);
  for(const x of [.405,1.345]){
    box(x,.811,-.707,.043,.014,.085,duck,china);
    for(const v of [-.717,-.696])box(x-.018,.824,v,.253,.01,.01,walnut);
  }
  for(const q of [-1,1]){
    soft(-2.447+q*1.037,.258,-1.154,.148,.36,.713,celadon);
    for(let j=0;j<2;j++)box(-2.412,.023,-.706+q*(.781-j*.06),3.725,.004,.02,paper,linen);
  }
  box(-6.706,.019,.69,.455,.91,1.95,oak);
  plant(-6.61,T+.927,1.075,.849,celadon);
  books(-6.889,T+.927,.055,4);
  // The operator faces the lane. A sliding screen separates the balcony.
  box(-4.619,.716,1.314,2.264,.057,.771,oak);
  for(const q of [-1,1])box(-4.621+.976*q,.004,1.318,.123,.713,.686,walnut);
  box(-4.569,.775,1.511,.397,.032,.241,ink,metal);
  box(-4.569,.801,1.527,.057,.299,.054,steel,metal);
  box(-4.567,.958,1.53,.891,.511,.046,ink,metal);
  b(-4.567,T+.983,1.499,.844,.461,.016,[.197,.626,.664],71,PI,screen);
  box(-4.567,.774,1.089,.46,.023,.158,steel,metal);
  for(let j=0;j<4;j++)for(let i=0;i<12;i++)
    box(-4.765+i*.036,.797,1.036+j*.034,.031,.012,.026,i===11&&j===1?rust:(i===0||i===11||!j)?blue:mist,metal);
  mug(-5.527,T+.775,1.109,duck);
  box(-3.727,.774,1.191,.252,.009,.353,blue,linen,-.093);
  soft(-3.749,.783,1.181,.079,.041,.123,mist,-.107);
  for(let j=0;j<3;j++)box(-5.523,.779+.038*j,1.412,.277,.037,.328,[paper,rust,blue][j],linen,.14-.091*j);
  box(-5.464,.891,1.453,.12,.013,.021,bronze,brass,-.389);
  // Skirting stops at the jambs. No strip closes a passage, even at floor level.
  box(-6.927,.008,-2.08,.034,.105,7.681,walnut);
  box(-1.189,.008,-2.853,.074,.105,2.088,walnut);
  box(-6.052,.008,-1.821,1.764,.105,.034,oak);
  box(-3.013,.007,1.66,7.731,.082,.029,walnut);
  soft(-4.612,.422,.532,.634,.138,.581,rust);
  soft(-4.612,.502,.244,.613,.495,.133,rust);
  cyl(-4.612,T+.068,.529,.066,.375,ink);
  for(let j=0;j<3;j++)box(-4.612,.065,.529,.597,.046,.055,steel,metal,j*PI/3);
  f.mark('upper apartment workstation',-4.565,1.124,T+.81);
  f.mark('galley sink',.671,-2.748,T+.96);
  f.mark('laundry',-.522,-4.988,T+1.42);
}

export function occupiedLane(w,batches,start){
  const plot=choose(w); if(!plot)return start;
  const {home,grocer,mid,...f}=plot;
  const T=f.upper.y;
  const S={type:'tailor',biome:'city',H:T+3.124,offset:0,accent:celadon,wall:milk,flip:1,variant:1};
  const K=kit(f,31,S);
  Object.assign(f,{type:S.type,title:'Thread Lane · Alterations',layout:'shop and upper flat',keys:['tailor','tailor-in','tailor-back']});
  f.shopClosed=new URLSearchParams(globalThis.location?.search??'').get('shop')==='closed';
  register(f,'city',f.title,S);
  f.property.note='Street workshop · private stair to an upstairs flat';
  f.property.above={title:'Thread Lane flat',level:2,tenure:'Rent',door:f.at(6.127,3.48),rise:T};
  // On City the studio uses the two project drawings. The advisory
  // practice's terminal cell is unused here and can show this address.
  const screen=w.interiors.some(t=>t.type==='office'&&t.volume)?70:65;
  cut(f,w,K);street(f,K);loggia(f,K);homeFit(f,K,screen);tailor(f,S,K);
  threadStair(f,K,T);threadFlat(f,K,T);
  threadOpposite(w,f,K,T,batches);threadCounter(w,f,K,T);
  // Limit the indoor camera and its matching near plane to the furnished
  // apartment. Keep the outdoor flight radius through the public lane.
  const [a,d]=f.at(-1.7945,-1.171);
  w.cameraRadius=roomEnvelope(frame(a,f.y+T,d,f.a),10.301,9.542,3.124);
  f.route=[[0,7.96],[0,4.189],[0,2.442],[0,-1.384],[0,-5.185]];
  f.property.openForIntake=!f.shopClosed;
  f.pickup=[[4.444,6.43],[4.444,4.861]];
  f.intake=[[2.234,6.43],[2.234,4.909]];
  if(f.shopClosed){
    f.routeTarget='threadpost';
    f.route=[[0,7.96],[0,6.43],...f.pickup];
    f.property.note='Shutters down · collection beside the apartment stair';
    f.property.work='Collect ticketed garments from the outside locker.';
  }
  f.upperFloor=T;
  f.upperRoute=[[6.127,6.43,0],[6.127,1.45,0],[6.127,-2.42,T/2],[6.127,-3.503,T/2],
    [4.421,-3.503,T/2],[4.421,-2.42,T/2],[4.421,1.45,T],[4.421,2.574,T],
    [1.954,2.574,T],[1.954,.506,T],[-2.879,.489,T],[-3.61,.239,T]];
  const presets={tailor:[0,7.96,1.65,0,-6,70],'tailor-in':[.064,2.455,1.561,21,7,76],
    'tailor-back':[0,-5.185,1.65,115,9,78],...f.special,entryhall:[6.127,6.43,1.65,10,0,69],
    threadseat:[-4.612,.532,T+1.34,-178,7,54],threadglance:[-4.612,.532,T+1.34,-136,1,59],
    windowdesk:[-3.61,.239,T+1.65,143,14,64],family:[1.931,.507,T+1.559,82,5,74],
    bath:[2.21,-2,T+1.58,3,11,66],sleep:[-3.847,-1.541,T+1.546,27,10,66],
    balcony:[-1.136,2.581,T+1.521,106,3,71],lane:[10-mid,6.43,1.46,-83,-6,65]};
  const labels={threadfront:'Under the eaves',threadsash:f.shopClosed?'Closed shutter':'Alterations counter',
    threadrack:'Street display',threadpost:'Collection locker',halfturn:'Half landing',threadkey:'Apartment gate',
    threadstep:'Stair entrance',threadporch:'Shoe cupboard',threadhelm:'Operator console',threadtea:'Tea table',threadgalley:'Galley counter',threadview:'Across the lane',
    threadtrade:'Plant stand',threadport:'Balcony bay',threadseat:'Seated controls',threadglance:'Seated outlook'};
  f.looks=[];
  for(const [id,[u,v,y,yaw,pitch,fov]] of Object.entries(presets)){
    const [x,z]=f.at(u,v), key=f.keys.includes(id)?id:id==='lane'?'threadlane':id;
    const shot=w.shotsExtra[key]={x,y:f.y+y,z,yaw:f.a*180/PI+yaw,pitch,fov,dist:0,indoor:true,mood:'day'};
    w.walkSpots.push(shot);
    if(!f.keys.includes(key))f.looks.push({id,key,label:labels[id]});
  }
  w.places.push([f.title,...f.at(0,5.8),'tailor']);
  f.lights=new Float32Array(K.lamps);delete f.mark;
  w.interiors.push(f);
  w.threadLane={home:home.property.id,shop:f.property.id,market:grocer.property.id,mid,model:'Wanhua',extent:[f.base.W,f.base.B]};
  for(const {mesh,near,rows} of K.groups.values()){
    w.draws.push({mesh,near,first:start/12,count:rows.length/12,x:f.x,y:f.y+3.5,z:f.z-1,r:18,tenant:true});
    batches.push(rows);start+=rows.length;
  }
  return start;
}
