// The growing room opens to customers on the west. A second door round
// the corner takes returns from the food stalls into the tray packing wing.
// All dimensions are in the nursery frame. u=12 is the market wall.
import {fernTray,fernBadge} from './fern-tray.js';
import {fernCart} from './fern-cart.js';
import {bottle,ivory,jade,clay,light,celadon,slate,straw,foliage} from './fern-materials.js';
import {wood,stone,brass,metal,china,tile,linen,ink,steel,honey,walnut,bronze,shade,paper} from './room-kit.js';
const {abs,PI}=Math;

// Release just the shell around the measured column. Do not excavate an
// unrelated building when an alternate seed selects a different tenant.
export function marketOpening(D,f){
  const {i,L,B,h}=f.host;
  if(L!==24||B!==28||h!==14||abs(f.x+119.591)>.01||abs(f.z-7066.628)>.01||
     abs(f.a-11.05529)>.001||abs((f.extra||0)-4.7)>.001)return false;
  for(let j=i+12;j<=i+72;j+=12){
    const [u,v]=f.local(D[j],D[j+2]);
    if(abs(u-10.3)<.003&&abs(v-2)<.003&&abs(D[j+4]-3.2)<.003&&D[j+5]===57&&
       abs(D[j+6]-3.4)<.003&&abs(D[j+1]-f.y+.09)<.005&&abs(Math.cos(D[j+3]-f.a))<.001)return true;
  }
  return false;
}

function fabric(K){
  const {b,lit,emit,point}=K;
  b(8.1,-.213,-2.35,7.8,.213,11.9,[.28,.316,.299],tile|128);
  b(8.099,3.314,-2.351,7.79,.236,11.9,ivory,stone);
  b(4.277,0,-2.35,.154,3.335,11.898,celadon,stone);
  b(8.167,0,-8.21,7.636,3.327,.18,ivory,stone);
  // The existing tower pier occupies 8.60–12.00 by 0.40–3.60 m.
  // Lining stops against its inside faces, keeping the exit clear.
  b(8.542,0,1.966,.117,3.334,3.233,ivory,stone);
  b(10.264,0,.338,3.465,3.331,.125,jade,metal);
  for(const z of [-7.88,-4.094,-.086,3.017]){
    b(8.073,3.049,z,7.541,.274,.182,slate,metal);
    b(8.07,3.016,z,7.578,.038,.236,ivory,metal);
  }
  for(const x of [5.966,9.982]){
    for(const z of [-6,-2,1.495]){
      if(z>0&&x>9)continue;
      for(const q of [-1,1])b(x,2.907,z+q*.649,.026,.431,.023,steel,metal);
      b(x,2.842,z,.197,.084,1.977,bottle,metal);
      lit(x,2.824,z,.162,.024,1.902,light,1.664);
    }
    point(x,2.791,-5.421,5.012,light,1.548);
  }
  point(6.565,2.819,1.002,4.3,[.938,1,.891],1.31);
  point(10.77,2.803,-1.62,4.393,light,1.55);
  for(const q of [-1,1])b(7.534+q*1.036,.003,-4.247,.063,.011,6.489,shade(jade,1.494),metal);
  // Raised timber return near the wrapping bench, open gate to the charger.
  b(5.298,0,3.488,2.178,1.045,.221,bottle,metal);
  b(5.3,1.049,3.493,2.193,.081,.398,honey,wood);
  for(const x of [4.328,5.203,6.109,6.399,8.417]){
    b(x,.012,3.497,.077,2.459,.18,ivory,metal);
    b(x,.047,3.511,.105,.184,.197,bronze,brass);
  }
  b(6.382,2.46,3.489,4.298,.871,.221,jade,metal);
  b(6.413,2.637,3.632,4.363,.611,.163,bottle,metal);
  emit('inFernLouvre',5.284,2.711,3.73,1.899,.462,.131,ivory,metal,0,.427,146);
  b(7.413,2.43,3.746,2.274,.084,.599,bronze,brass);
  lit(7.419,2.416,3.891,2.161,.021,.074,light,1.81);
  for(const x of [6.422,8.396])b(x,-.112,3.615,.099,2.56,.331,jade,metal);
  b(7.483,3.322,3.524,6.588,.225,.177,jade,metal);
  b(5.379,.036,3.606,2.243,.917,.053,celadon,metal);
  for(let i=0;i<5;i++)emit('fhTriplet',4.576+i*.399,.092,3.669,.302,.825,.14,ivory,metal,0,.22,127);
  fernBadge(K,7.393,2.931,3.718,.526);
  // The side gate and the exit both give onto the existing 100 mm apron.
  emit('inRamp',7.401,-.113,4.289,1.978,.113,1.379,slate,stone);
  for(const x of [6.395,8.407])emit('inRamp',x,-.113,4.289,.045,.132,1.382,bronze,brass);
}

function loading(K){
  const {b,emit,lit,cyl}=K;
  // Five structural bays between the main column and the tower return.
  // The central gate rolls up into the head beam.
  b(11.904,0,-7.446,.191,3.348,1.697,bottle,metal);
  b(11.905,0,-1.751,.19,.686,4.041,jade,metal);
  b(11.908,2.564,-3.15,.192,.779,6.921,bottle,metal);
  b(11.912,3.341,-3.975,.174,.207,8.628,jade,metal);
  b(11.878,.68,-1.721,.491,.071,4.113,honey,wood);
  for(const z of [-6.64,-3.754,-2.721,-1.736,-.755,.235]){
    b(11.924,0,z,.19,2.58,.103,ivory,metal);
    b(12.033,.742,z,.091,1.89,.046,bronze,brass);
  }
  for(const z of [-6.615,-3.773]){
    b(11.901,-.126,z,.346,2.711,.128,jade,metal);
    b(12.109,.112,z,.131,1.135,.151,ivory,metal);
    for(let i=0;i<3;i++)b(12.108,.151+i*.164,z,.158,.073,.16,bronze,brass);
  }
  b(12.024,2.396,-5.198,.38,.441,3.278,jade,metal);
  for(let j=0;j<6;j++)b(12.227,2.417+j*.064,-5.194,.064,.031,2.877,steel,metal);
  b(12.376,2.823,-5.196,1.019,.105,3.426,ivory,metal);
  b(12.887,2.799,-5.198,.056,.133,3.454,bronze,brass);
  lit(12.679,2.787,-5.202,.082,.048,3.152,light,1.891);
  for(const z of [-6.609,-3.784]){
    b(12.299,2.702,z,.75,.131,.074,bottle,metal);
    b(12.174,2.364,z,.113,.572,.094,bronze,brass);
  }
  emit('inRamp',12.685,-.112,-5.19,2.606,.112,1.378,slate,stone,PI/2);
  for(const z of [-6.523,-3.857])emit('inRamp',12.689,-.112,z,.061,.127,1.378,bronze,brass,PI/2);
  // Transom facing the lane, trellised glassless openings over a planted trough.
  emit('inFernLouvre',12.073,2.697,-1.573,3.908,.48,.133,ivory,metal,PI/2,.33,183);
  b(12.14,.289,-1.697,.413,.273,3.677,bottle,metal);
  b(12.165,.565,-1.695,.462,.052,3.717,bronze,brass);
  for(let i=0;i<9;i++)foliage(K,12.215,.611,-3.329+i*.405,.233+.133*(i%3),4);
  // Servicing panel, curb protection and exposed water supply.
  for(const z of [-7.918,-7.719]){
    cyl(12.087,-.109,z,.068,3.443,steel);
    for(let j=0;j<5;j++)cyl(12.087,.274+j*.639,z,.101,.047,bronze,brass);
  }
  b(12.084,.351,-7.171,.228,1.188,.741,celadon,metal);
  emit('inFernLouvre',12.228,.48,-7.171,.592,.421,.1,jade,metal,PI/2,.718,95);
  fernBadge(K,12.204,1.232,-7.18,.357,PI/2);
  for(const z of [-7.013,-3.403]){
    cyl(12.631,-.147,z,.139,.973,bottle);
    for(const h of [.53,.674])cyl(12.631,h,z,.145,.064,straw,brass);
    cyl(12.631,.779,z,.152,.068,bronze,brass);
  }
}

// Fixed wrapping bench. Paper waiting to be cut, finished bundles and
// used trays occupy different shelves. Keep the route to the doors clear.
function wrap(K){
  const {b,cyl,emit,lit}=K;
  const oat=[.581,.369,.166],clip=[.352,.461,.374],z=-5.155;
  b(4.938,0,z,.754,.147,3.805,slate,metal);
  b(4.94,.142,z,.832,.705,3.882,celadon,metal);
  b(5.013,.851,z,1.156,.081,4.003,honey,wood);
  b(4.451,.925,z,.066,.186,3.998,walnut,wood);
  for(let i=0;i<5;i++){
    const v=z+(i-2)*.764;
    b(5.381,.159,v,.058,.665,.734,i===1?jade:ivory,metal);
    b(5.458,.473,v,.063,.025,.212,bottle,metal);
    for(const q of [-1,1])b(5.428,.471,v+q*.099,.051,.039,.023,bronze,brass);
  }
  b(5.07,.934,z,.842,.016,1.471,jade,metal);
  b(5.099,.953,z+.09,.689,.01,.883,oat,linen,.113);
  fernTray(K,5.076,.966,z+.097,PI/2+.113);
  for(const x of [4.849,5.188]){
    const u=x===4.849?-.266:.187;
    cyl(x,.934,z+1.422,.31,.419,bottle);
    cyl(x,1.34,z+1.422,.321,.028,bronze,brass);
    for(let i=0;i<3;i++){
      const a=PI*2*i/3+u,h=1.63+.109*i;
      const X=x+.079*Math.sin(a),v=z+1.422+.079*Math.cos(a);
      cyl(X,1.363,v,.126,h-1.363,[paper,oat,clip][(x===4.849?i:i+1)%3],linen);
      cyl(X,h,v,.061,.003,walnut,wood);
      cyl(X,h+.003,v,.039,.002,ink,metal);
    }
  }
  // Scale, label feed and the brass stop against the back rail.
  b(5.125,.933,z-1.283,.552,.103,.638,bottle,metal);
  b(5.099,1.038,z-1.31,.527,.029,.59,steel,metal);
  lit(5.401,.952,z-1.253,.021,.049,.193,[.348,1,.576],1.245);
  for(let i=0;i<4;i++)b(5.403,.96,z-1.388-.047*i,.016,.029,.03,i?paper:clay,china);
  b(4.651,.93,z-.814,.309,.251,.242,ivory,metal);
  b(4.812,.987,z-.814,.029,.035,.158,ink,metal);
  b(4.848,.996,z-.814,.073,.008,.127,paper,linen);
  for(const v of [-6.926,-5.973,-4.836,-3.403]){
    b(4.424,1.081,v,.076,1.587,.066,bottle,metal);
    for(const h of [1.994,2.565])b(4.579,h,v,.368,.063,.057,bronze,brass);
  }
  for(const h of [2.056,2.629])b(4.575,h,z,.443,.044,3.921,honey,wood);
  for(let i=0;i<8;i++){
    const v=-6.827+i*.466,h=.173+.047*(i%4);
    b(4.595,2.103,v,.343,h,.431,i%3?oat:paper,linen);
    b(4.595,2.103+h,v,.366,.031,.446,honey,wood);
    b(4.769,2.155,v,.008,.069,.17,i%3?ivory:jade,china);
    if(i%3===1)foliage(K,4.586,2.734,v,.274);
    if(i%3===1)emit('inPot',4.586,2.678,v,.22,.11,.22,clay,china);
  }
  lit(4.737,2.031,z,.055,.023,3.714,light,1.21);

  // Shelf of folded shipping sleeves opposite the scale. The central
  // trolley bay remains open through the full depth of the room.
  for(const x of [5.911,7.643,9.374,11.144]){
    b(x,0,-7.66,.057,2.672,.807,steel,metal);
    b(x,0,-7.654,.09,.136,.84,bottle,metal);
  }
  for(let j=0;j<4;j++){
    const h=.222+.642*j;
    b(8.531,h,-7.632,5.368,.073,.889,slate,metal);
    b(8.514,h,-7.163,5.395,.091,.046,jade,metal);
    for(let i=0;i<6;i++){
      const x=6.363+i*.866;
      if((j+i)%5===1){
        for(let n=0;n<5;n++){
          b(x,h+.079+n*.044,-7.614,.63,.039,.508,n%3===2?paper:oat,linen,.013*(j-n));
        }
      }else if((j+2*i)%7===2){
        fernTray(K,x,h+.074,-7.608,0,i);
      }else{
        const r=(j*3+i*7)%5, dz=.03*(r-2),v=-7.626+dz,H=.277+.037*r;
        b(x,h+.074,v,.731,H,.605,[clip,oat,ivory,celadon,clip][r],linen);
        b(x,h+.074+H,v,.762,.043,.628,r%2?jade:walnut,wood);
        b(x,h+.185,v+.306,.276,.111,.014,ivory,china);
        b(x+.067,h+.217,v+.32,.078,.04,.021,bottle,metal);
        if(r>1)b(x-.229,h+.085,v+.318,.053,H+.018,.014,bronze,linen);
      }
    }
  }
  fernCart(K,5.035,0,-1.662,PI/2);
  fernCart(K,10.916,0,-2.232,-PI/2);
  fernCart(K,5.074,0,1.072,PI/2);
  // Return bench and rail beneath the interior side of the tower column.
  // Tray liners hang from individual clips. A drop bin sits below the fan.
  b(8.449,1.036,1.689,.074,1.246,2.214,bottle,metal);
  b(8.401,1.114,1.689,.035,1.074,2.068,walnut,wood);
  for(let j=0;j<4;j++){
    const z=1.01+.451*j;
    for(let k=0;k<2;k++){
      const y=1.229+.412*k;
      b(8.368,y,z,.037,.348,.393,[ivory,celadon,clay,ivory][(k+j)%4],linen);
      b(8.338,y+.33,z,.056,.062,.132,bronze,brass);
      for(let p=0;p<3;p++)b(8.343,y+.065+.047*p,z-.031,.013,.014,.182+.027*((p+j)%3),jade,metal);
    }
  }
  b(8.264,.039,1.13,.385,.676,.803,jade,metal);
  b(8.211,.721,1.132,.451,.072,.864,ivory,metal);
  b(8.187,.796,1.132,.211,.012,.631,ink,metal);
  fernBadge(K,8.068,.449,1.13,.227,-PI/2);
  for(let i=0;i<3;i++){
    const z=1.969+i*.275;
    b(8.354,.82,z,.196,.041,.088,steel,metal);
    b(8.239,.732,z,.09,.148,.184,bronze,brass);
    for(let k=0;k<3;k++)b(8.235+.004*k,.23+i*.053,z+.018*k,.024,.54-i*.053,.195,[oat,paper,clip][(i+k)%3],linen);
  }
  // Waist-high rails stop cart wheels from reaching the irrigation chase.
  for(const h of [.176,.583]){
    b(10.313,h,.126,3.018,.046,.051,steel,metal);
    for(const x of [8.861,10.291,11.766])b(x,h,.198,.033,.044,.196,bronze,brass);
  }
  // One more purpose for the daylight at the pickup window.
  b(5.314,.017,3.014,1.593,.719,.452,slate,metal);
  b(5.311,.741,2.985,1.719,.076,.613,honey,wood);
  for(const x of [4.84,5.34,5.841]){
    emit('inPot',x,.818,2.984,.338,.263,.338,x>5.6?clay:ivory,china);
    cyl(x,1.047,2.984,.29,.026,ink);
    foliage(K,x,1.073,2.984,.354);
  }
}

function corner(K){
  const {b,emit,lit}=K;
  // Box out both faces of the original column with planted ventilation
  // screens. Make the exchange legible over the charger from either aisle.
  for(const v of [-1,1]){
    const side=v===1;
    const beam=(u,h,w,H,d,c,m,extension=.1)=>{
      if(side)b(12+extension,h,2.021+u,d,H,w,c,m);
      else b(10.28+u,h,3.6+extension,w,H,d,c,m);
    };
    beam(0,-.139,3.38,.693,.193,bottle,stone);
    beam(0,.409,3.391,.146,.465,jade,metal,.263);
    beam(0,.55,3.426,.064,.501,ivory,stone,.292);
    beam(0,.609,3.271,.029,.294,ink,stone,.369);
    for(let k=0;k<10;k++){
      const u=(k-4.5)*.304,x=side?12.438:10.287+u,z=side?1.984+u:4.052;
      const d=.298+.116*((k*5+v+1)%4);
      foliage(K,x,.631,z,d,5);
      if(k%3!==1){
        const a=side?PI/2:0;
        emit('inFernVine',x,.307,z,.236,.359,.126,jade,8207,a,.276,74);
      }
    }
    beam(0,2.581,3.394,.828,.129,jade,metal,.048);
    for(let j=-3;j<=3;j++){
      const u=j*.464;
      if(side)emit('fhTriplet',12.108,.62,2.017+u,.364,1.994,.247,ivory,metal,PI/2,.188,205);
      else emit('fhTriplet',10.28+u,.62,3.749,.364,1.994,.239,ivory,metal,0,.188,205);
    }
    for(const h of [1.618,2.521,3.381])beam(0,h,3.407,.053,.068,bronze,brass,.271);
  }
  b(12.159,-.125,3.721,.217,3.534,.209,bottle,metal);
  b(12.092,2.603,4.302,.089,.072,1.148,bronze,brass);
  b(12.092,3.311,4.302,.089,.072,1.148,bronze,brass);
  b(12.075,2.418,4.629,.171,1.076,1.069,bottle,metal);
  fernBadge(K,12.164,2.955,4.629,.948,PI/2);
  fernBadge(K,11.986,2.955,4.629,.948,-PI/2);
  // Wing blade in line with the public gate when arriving off the market.
  b(12.87,2.876,-3.297,1.922,.076,.072,bottle,metal);
  b(12.87,3.456,-3.297,1.922,.073,.081,bronze,brass);
  b(13.606,2.625,-3.292,1.003,1.064,.137,jade,metal);
  for(const q of [-1,1])fernBadge(K,13.606,3.159,-3.292+.071*q,.91,q===1?0:PI);
  // Market-facing recognition point, set between existing banners.
  b(12.085,.143,-9.579,.253,2.92,2.438,bottle,metal);
  b(12.246,.234,-9.586,.083,2.716,2.257,jade,metal);
  for(let i=-3;i<=3;i++)
    emit('fhTriplet',12.317,.319,-9.578+i*.317,.268,2.493,.146,ivory,metal,PI/2,.283,208);
  b(12.425,1.027,-9.579,.144,1.189,1.195,bottle,metal);
  fernBadge(K,12.502,1.621,-9.579,1.093,PI/2);
  lit(12.414,2.813,-9.577,.055,.034,2.091,light,1.377);
  b(12.258,2.871,-9.577,.588,.062,2.578,bronze,brass);
}

function footway(K){
  const {b,emit}=K;
  // 110 mm kerb at local x=17.30. The 1.42 m run falls westward.
  emit('inRamp',16.6,-.079,-9.21,2.516,.094,1.42,celadon,stone,-PI/2);
  for(const z of [-10.51,-7.91])emit('inRamp',16.6,-.079,z,.081,.097,1.422,bronze,brass,-PI/2);
  // Continuous underbed leaves a shallow recessed mortar joint
  // instead of exposing the old street 30 mm below each paving stone.
  b(14.664,-.12,-1.216,2.532,.045,18.79,bottle,stone);
  b(10.559,-.121,7.021,5.772,.046,2.571,bottle,stone);
  b(13.376,-.115,-5.19,.119,.029,2.69,jade,stone);
  b(10.511,-.116,8.348,5.76,.032,.112,slate,stone);
  b(7.631,-.115,6.744,.14,.03,3.216,slate,stone);
  b(7.446,-.116,5.316,1.862,.033,.78,slate,stone);
  for(let j=0;j<17;j++){
    const z=-10.064+j*1.106;
    for(let i=0;i<3;i++){
      const x=13.83+i*.814;
      b(x,-.129,z,.807,.059,1.099,shade(i===1?celadon:slate,.823+.222*K.roll()),stone);
    }
    if(j>2)b(15.943,-.116,z,.059,.043,1.099,bronze,brass);
    if(j===1||j===2||j===9||j===15){
      for(let i=0;i<7;i++)b(15.67,-.071,z+(i-3)*.132,.274,.019,.042,ivory,metal);
    }
  }
  for(let j=0;j<7;j++){
    const x=8.09+j*.812;
    for(let i=0;i<3;i++)b(x,-.13,6.162+i*.859,.804,.06,.852,shade(i===1?celadon:slate,.837+.2*K.roll()),stone);
  }
  for(const x of [8.074,10.512,12.948]){
    for(let j=0;j<4;j++)b(x-.212+j*.143,-.071,7.867,.038,.012,.268,ivory,metal);
  }
}

export function packing(world,g,K,addLooks){
  fabric(K);loading(K);wrap(K);corner(K);footway(K);
  const [x,z]=g.at(8.35,-2.786);
  (world.lampZones??=[]).push({x,y:g.y+1.41,z,lights:new Float32Array(K.lamps)});
  const shelf=(role,u,v,h)=>{
    const [x,z]=g.at(u,v);
    g.property.fixtures.push({role,x,z,y:g.y+h});
  };
  shelf('wrapping bench',5.076,-5.058,.967);
  shelf('nursery freight gate',11.926,-5.19,.01);
  shelf('return cart',5.035,-1.662,.976);
  const arrival=[[30,-9.21],[14.6,-9.21]];
  const through=[[14.6,-5.19],[11.79,-5.19],[7.461,-5.19],[6.498,-5.089]];
  g.marketPath=[...arrival,[14.6,6.88],[8.1,7.17],[7.659,8.64],[2.85,8.64],[2.85,5.54]];
  g.freightPath=[...arrival,...through];
  g.dispatchPath=[through.at(-1),[7.411,-4.883],[7.411,2.91],[7.417,5.316],
    [7.659,8.64],[2.85,8.64],[2.85,5.54]];
  addLooks(world,g,{
    fernmarket:[30,-9.21,1.631,90,3,63],fernkerb:[18.869,-9.233,1.426,116,5,71],
    fernside:[14.608,-9.245,1.536,165,-2,66],fernturn:[15.253,7.268,1.547,74,-6,68],
    ferngate:[15.345,-5.19,1.557,90,-2,75],fernstore:[10.628,-5.26,1.564,93,7,72],
    fernstock:[8.118,-4.408,1.655,0,6,74],fernpack:[6.498,-5.089,1.531,87,18,68],
    fernwrap:[6.026,-5.519,1.621,112,31,56],ferntruck:[7.339,-2.074,1.369,100,6,63],
    fernslips:[7.273,.972,1.388,-118,1,70],fernbarrow:[6.237,-1.628,.806,88,3,68],
    fernexit:[7.343,-3.902,1.508,179,4,67],fernporch:[8.983,8.495,1.516,16,-2,71]
  });
  world.places.push(['Fern House · Packing room',...g.at(11.91,-5.19),'ferngate']);
}
