// A reconfigured gallery flat. Tropical daylight reaches the workbench and
// sleeping room, wet services share a single stack at the other end.
// Plan comparison, Tanjong Rhu Parc Front's 86 m² internal area
// https://www.homeanddecor.com.sg/property/hdb/tanjong-rhu-parc-front-review
// Green joinery, timber and cane lighting, Bukit Batok and Sunset Way
// https://qanvast.com/sg/interior-design-singapore/sg-interior-design-bukit-batok-west-avenue-8-31045
// https://www.homeanddecor.com.sg/interior-design/hdb/resale-4-room-sunset-way
import {wood,brass,linen,stone,tile,china,plaster,glow,metal,porcelain,paper,lamp,
  steel,ink,green,bronze,honey,walnut,mist,rust,blue,shade} from './room-kit.js';
import {MESH,lay} from '../meshes.js';
const {sin,cos,PI}=Math;
const H=3.054,teak=[.348,.159,.071],straw=[.69,.403,.127],ginger=[.68,.206,.069],
  fen=[.041,.173,.129],celadon=[.31,.501,.416],cream=[.809,.715,.523],tea=[.114,.341,.336],
  grout=[.438,.433,.378],coal=[.059,.066,.065],lemon=[.876,.496,.059];

export function cloudFlat(K){
  const {point}=K;
  partitions(K);
  sittingRoom(K);
  workRoom(K);
  galley(K);
  service(K);
  sleeping(K);
  wash(K);
  point(-2.191,2.82,-2.315,5.1,[1,.843,.68],10.42);
  point(-1.926,2.79,3.176,4.79,[1,.75,.484],9.158);
  point(2.317,2.774,1.877,5.12,[1,.914,.793],13.48);
  point(2.245,2.746,-3.817,4.37,[1,.752,.557],8.76);
  return {
    route:[[-.94,5.5],[-.984,4.498],[-.978,2.027],[-.859,.716],
      [-.907,-1.407],[-.962,-2.77],[-1.021,-3.464]],
    views:[
      ['riverdesk','Across the water',-.994,1.539,-3.456,14,7,76],
      ['fernroom','Living room',-.081,1.544,-3.227,131,12,79],
      ['cane','Rattan and teak',-.816,1.61,1.341,143,9,76],
      ['cookspace','Home cooking',-.878,1.587,3.748,-58,8,74],
      ['drying','Service yard',2.178,1.497,3.793,-142,8,83],
      ['hush','Quiet room',1.092,1.504,-2.491,-54,12,77],
      ['basin','Wet room',1.264,1.598,-.143,-75,16,84]
    ]};
}

function partitions({b,lit,plant}){
  // Sliding door leaves are stowed on the inner side. Both openings are
  // modelled right through the reveals so the floor continues unbroken.
  function divider(x,a,b0,z1,z2,col){
    for(const [u,v] of [[z1,a],[b0,z2]])b(x,0,(u+v)/2,.123,H-.004,v-u,col,plaster);
    b(x,2.369,(a+b0)/2,.123,H-2.373,b0-a,col,plaster);
    for(const z of [a,b0])b(x,0,z,.166,2.373,.067,teak);
    b(x,2.309,(a+b0)/2,.174,.085,b0-a+.114,teak);
    const z=a-(b0-a)*.5+.076;
    b(x+.103,.028,z,.058,2.303,b0-a+.031,teak);
    b(x+.139,.95,a-.009,.032,.296,.042,bronze,brass);
    b(x+.094,2.34,a,.126,.063,(b0-a)*2+.14,walnut);
  }
  divider(.699,-3.357,-1.955,-5.499,-1.704,cream);
  b(2.318,0,-1.647,3.361,H-.004,.117,cream,plaster);
  // Bathroom pocket retracts toward the shower end. Keep the jamb free
  // of the basin and the head of the kitchen peninsula.
  b(1.623,0,-1.112,.121,H-.004,.947,fen,tile);
  b(1.623,0,.633,.121,H-.004,.384,fen,tile);
  b(1.623,2.284,-.099,.121,H-2.288,1.079,fen,tile);
  b(1.515,.063,-1.041,.069,2.243,1.073,teak);
  b(1.467,.973,-.586,.037,.305,.044,bronze,brass);
  b(1.514,2.321,-.549,.127,.069,2.036,walnut);
  b(2.843,0,.829,2.312,H-.003,.117,cream,plaster);
  // A short privacy return blocks the sightline from the kitchen to the
  // WC, while keeping the door pocket and living-room approach open.
  b(1.297,0,.879,.774,H-.003,.107,cream,plaster);
  b(.9,.002,.879,.061,H-.005,.143,teak);
  b(1.268,1.478,1.057,.751,.047,.252,teak);
  plant(1.106,1.525,1.061,.52,ginger);
  b(3.773,0,.547,.444,H-.006,.443,teak);
  // Terrazzo wet zone and a separate non-slip utility tile.
  b(2.12,.001,2.432,3.756,.028,3.085,[.489,.429,.336],stone);
  b(2.812,.001,4.729,2.37,.037,1.53,grout,tile);
  b(2.841,.001,-.411,2.313,.027,2.364,mist,tile);
  b(2.807,2.362,3.996,2.367,H-2.366,.099,paper,plaster);
  b(3.546,.036,3.996,.901,2.326,.12,cream,plaster);
  b(1.665,.028,3.996,.091,2.336,.126,teak);
  b(1.646,0,4.76,.113,H-.004,1.468,cream,plaster);
  b(3.546,.062,4.098,.886,2.314,.067,teak);
  for(let j=0;j<6;j++)b(3.223+j*.133,.132,4.061,.039,2.133,.027,shade(honey,1.19));
  b(2.79,2.369,4.097,2.33,.059,.093,steel,metal);
  lit(2.784,2.958,4.71,1.063,.077,.132,paper,1.47);
}
// Split cane lamps share a flared, pinched shoulder and a woven bottom
// edge. Actual gaps admit a view of the inner diffuser and bulb.
function basket({emit:o,cyl:c},x,z,h,diameter=.62){
  if(!MESH.inSplitCane){
    const faces=[];
    const sample=(t,a)=>{
      const r=.446-.346*t*t+.04*sin(t*PI);
      return [sin(a)*r,t,cos(a)*r];
    };
    const panel=P=>{
      const N=P.map(([x,y,z])=>{
        const n=[x,.42*(.69*y-.125*cos(y*PI)),z],l=Math.hypot(...n);
        return n.map(v=>v/l);
      });
      faces.push({P,N},{P:P.slice().reverse(),N:N.slice().reverse().map(p=>p.map(k=>-k))});
    };
    for(let i=0;i<32;i++){
      const a=i*PI/16;
      for(let j=0;j<5;j++){
        const p=j*.2,q=p+.2;
        panel([sample(p,a),sample(p,a+.116),sample(q,a+.116),sample(q,a)]);
      }
      for(const t of [.01,.076,.573,.932])panel([sample(t,a),sample(t,a+PI/16),sample(t+.037,a+PI/16),sample(t+.037,a)]);
    }
    lay('inSplitCane',faces);
  }
  const drop=diameter*.596;
  c(x,h+drop*.87,z,.017,H-h-drop*.87,coal);
  c(x,H-.046,z,.128,.046,bronze,brass);
  o('inSplitCane',x,h,z,diameter,drop,diameter,straw,wood);
  o('inBread',x,h+.018,z,diameter*.385,drop*.632,diameter*.385,[1,.767,.464],glow,0,1.66,148);
  c(x,h+drop*.58,z,.068,.23*drop+.073,bronze,brass);
  o('inHoop',x,h,z,diameter*.904,.026,diameter*.904,honey);
}

function sittingRoom(K){
  const {b,emit:o,cyl:c,lit}=K;
  // The porch end of the living room doubles as a place to take off
  // shoes, read by the high window and eat before a shift.
  b(-2.888,.004,4.962,1.973,.414,.803,teak);
  for(const x of [-3.514,-2.885,-2.256]){
    b(x,.065,4.548,.601,.303,.035,honey);
    b(x,.293,4.519,.184,.022,.034,bronze,brass);
    o('inSeat',x,.399,4.93,.622,.115,.714,tea,linen);
    o('inPillow',x,.493,5.174,.609,.376,.188,celadon,linen);
  }
  c(-2.817,0,3.94,.596,.079,teak,wood);
  c(-2.817,.075,3.94,.236,.638,fen,wood);
  c(-2.817,.681,3.94,1.115,.062,teak,wood);
  c(-2.817,.743,3.94,1.102,.029,paper,stone);
  basket(K,-2.817,3.94,1.824,.786);
  // Curved bentwood dining chair, set out by one place.
  for(const q of [-1,1]){
    b(-2.813+.189*q,.014,3.014,.045,.873,.054,walnut);
    b(-2.813+.189*q,.014,3.389,.043,.435,.043,walnut);
  }
  o('inSeat',-2.813,.426,3.195,.471,.066,.466,teak);
  o('inSeat',-2.813,.471,3.204,.406,.038,.39,straw,linen);
  b(-2.813,.795,3.018,.42,.107,.059,teak);
  for(let j=0;j<9;j++)b(-2.973+j*.04,.503,3.02,.019,.292,.023,honey);
  for(const s of [-1,1]){
    const z=3.94+s*.299;
    o('inDish',-2.857,.773,z,.296,.042,.296,tea,china);
    o('inDish',-2.857,.796,z,.172,.084,.172,paper,china);
    for(const t of [-1,1])b(-2.64+.016*t,.776,z,.007,.009,.198,walnut,wood,.033*s);
    K.mug(-3.099,.772,z-.094*s,s>0?porcelain:ginger);
  }
  o('inJar',-2.526,.772,3.962,.15,.161,.15,fen,china);
  for(let j=0;j<5;j++)o('inBlade',-2.526+.055*sin(j*2.4),.916,3.962+.055*cos(j*2.4),.075,.133,.174,green,linen,j*2.4);
  // Built-in record console along the party wall.
  b(-3.746,.096,1.886,.462,.578,1.457,teak);
  b(-3.745,.014,1.886,.412,.084,1.39,walnut);
  for(let i=0;i<14;i++)b(-3.511,.142,1.311+.046*i,.064,.387,.041,[fen,teak,ginger,straw][i%4],linen);
  b(-3.74,.674,1.626,.411,.047,.493,walnut);
  c(-3.721,.723,1.616,.317,.019,ink);
  c(-3.721,.742,1.616,.108,.004,cream,linen);
  b(-3.703,.762,1.757,.19,.018,.017,bronze,brass,-.492);
  b(-3.711,.715,1.802,.035,.058,.039,steel,metal);
  K.plant(-3.72,.675,2.288,.512,tea);
  K.print(-3.965,1.021,1.891,.808,1.119,ginger,PI/2,1);

  // Low sitting room. Staggered sunflower and moss cushions and a small
  // nested tray table leave a straight 1.5 m travel lane east of the rug.
  b(-2.682,.002,-.516,2.486,.017,3.303,[.557,.354,.19],linen);
  for(const q of [-1,1]){
    for(let j=0;j<3;j++)b(-2.68,.019,-.516+q*(1.33+.09*j),2.445,.003,j?.031:.091,[fen,paper,ginger][j],linen);
    for(const t of [-1,1])b(-3.427+t*.315,.019,-.617+q*1.118,.078,.221,.078,teak);
  }
  b(-3.429,.177,-.617,.907,.183,2.672,teak);
  b(-3.853,.313,-.617,.113,.524,2.576,teak);
  for(let j=0;j<3;j++){
    const z=-1.445+j*.824;
    o('inSeat',-3.393,.336,z,.864,.178,.815,celadon,linen);
    o('inSeat',-3.751,.461,z,.243,.497,.812,tea,linen);
    if(j!==1)o('inPillow',-3.558,.481,z,.277,.402,.408,j?lemon:ginger,linen,j?.435:-.167);
  }
  for(let sign of [-1,1]){
    const z=-.617+sign*1.286;
    b(-3.423,.626,z,.972,.076,.124,teak);
    for(let j=0;j<7;j++)b(-3.836+j*.137,.335,z,.035,.299,.031,honey);
  }
  for(const [x,z,w,h,col] of [[-2.271,-.857,.823,.389,teak],[-2.04,-.153,.493,.461,ginger]]){
    c(x,.019,z,w*.487,h-.044,col,wood);
    o('inStool',x,h-.052,z,w,.078,w,col,wood);
  }
  o('inDish',-2.235,.415,-.887,.305,.078,.305,fen,china);
  for(let j=0;j<4;j++)o('inFruit',-2.24+.066*sin(1.57*j),.454,-.887+.066*cos(1.57*j),.083,.072,.087,j?lemon:rust,china);
  K.mug(-2.052,.487,-.126,cream);
  K.print(-3.967,1.18,-.68,1.942,1.107,teak,PI/2,2);
  // Fan and switch line anchor the sitting area under the high slab.
  c(-2.253,H-.274,-.662,.041,.274,ink);
  c(-2.253,H-.377,-.662,.267,.121,bronze,brass);
  for(let j=0;j<3;j++){
    const a=j*2*PI/3+.46;
    o('inSeat',-2.253+.41*sin(a),H-.329,-.662+.41*cos(a),.142,.035,.628,teak,wood,a);
  }
  // A slatted screen carries the media panel between lounge and bathroom.
  // It stops short of both the galley and the sliding bedroom door.
  for(let j=0;j<10;j++)b(.41,0,-1.278+j*.124,.069,H,.043,teak);
  b(.359,.371,-.714,.097,1.691,1.179,walnut);
  b(.283,.77,-.714,.076,.786,1.159,ink,metal);
  b(.239,.798,-.714,.023,.729,1.102,blue,metal);
  b(.221,.361,-.714,.356,.043,1.236,teak);
  lit(.068,.335,-.712,.024,.028,1.149,lamp,.842);
}

function workRoom(K){
  const {b,cyl:c,emit:o,lit}=K;
  // A cantilevered two-bay desk keeps the centre of the panorama open.
  b(-2.128,.711,-4.951,2.91,.063,.829,teak);
  b(-3.272,.012,-4.964,.559,.699,.754,walnut);
  for(let j=0;j<3;j++){
    b(-3.273,.087+.203*j,-4.563,.53,.183,.045,fen);
    b(-3.274,.211+.203*j,-4.527,.174,.017,.047,bronze,brass);
  }
  b(-.78,.008,-4.963,.069,.703,.716,teak);
  b(-2,.614,-5.25,2.458,.105,.095,ink,metal);
  // Main video display with side inspection feed, signal trace and two
  // illuminated thumb controls. The right-hand bay is a battery cradle.
  K.screen(-2.372,.774,-5.11,.865);
  b(-1.603,.774,-5.117,.327,.031,.199,ink,metal);
  b(-1.607,.795,-5.114,.067,.354,.041,steel,metal);
  b(-1.604,.969,-5.105,.466,.346,.061,ink,metal,-.171);
  o('box',-1.611,.984,-5.068,.438,.313,.016,[.036,.216,.196],glow,-.171,1.486,62);
  for(let j=0;j<8;j++)lit(-1.759+.038*j,1.033,-5.068+.171*(.038*j)+.006,.019,.091+.072*sin(1.175*j),.013,celadon,1.447);
  b(-1.625,.775,-4.766,.421,.06,.241,walnut);
  for(const s of [-1,1]){
    c(-1.625+s*.126,.835,-4.771,.073,.018,steel);
    c(-1.625+s*.126,.852,-4.771,.027,.067,bronze,brass);
    c(-1.625+s*.126,.913,-4.771,.044,.016,ink);
    lit(-1.625+s*.051,.835,-4.802,.047,.006,.01,[.143,.826,.64],1.605);
  }
  b(-1.019,.774,-4.909,.357,.073,.397,coal,metal);
  for(let j=0;j<3;j++){
    b(-1.132+.115*j,.847,-4.93,.087,.172,.195,j===1?ginger:mist,metal);
    lit(-1.132+.115*j,.965,-4.83,.046,.011,.008,[.21,.978,.611],1.617);
  }
  K.mug(-2.92,.775,-4.756,tea);
  b(-3.259,.774,-5.108,.274,.047,.274,fen);
  c(-3.272,.821,-5.109,.029,.487,bronze,brass);
  b(-3.091,1.292,-5.106,.381,.028,.038,bronze,brass);
  o('inShade',-2.914,1.186,-5.101,.294,.153,.294,fen,metal);
  lit(-2.914,1.17,-5.101,.171,.022,.166,lamp,1.99);
  // Task chair and 5-caster base fit outside the travel lane.
  c(-2.245,.072,-4.049,.087,.382,steel);
  for(let j=0;j<5;j++){
    const a=j*PI*.4;
    b(-2.245+.148*sin(a),.063,-4.049+.148*cos(a),.048,.038,.312,ink,metal,a);
    c(-2.245+.282*sin(a),.005,-4.049+.282*cos(a),.071,.062,ink);
  }
  o('inSeat',-2.245,.423,-4.049,.528,.104,.517,ginger,linen);
  o('inSeat',-2.245,.504,-3.808,.516,.528,.096,teak,wood);
  o('inSeat',-2.244,.634,-3.859,.473,.342,.11,ginger,linen);
  for(let j=0;j<4;j++){
    const y=.389+j*.457;
    b(-3.768,y,-3.163,.439,.044,1.496,teak);
    if(j===1||j===3)for(let n=0;n<7;n++)b(-3.722,y+.044,-3.578+n*.069,.213,.231+.055*cos(n),.064,[tea,teak,paper,rust][n%4],linen);
    else if(j===0)for(let n=0;n<3;n++){
      b(-3.746,y+.044,-3.646+n*.481,.353,.232,.421,fen);
      b(-3.564,y+.139,-3.646+n*.481,.016,.067,.171,paper,linen);
    }
  }
  // Upper shelf is a repair bay. A battery unit charging next to an
  // orange hard case, towel and short coiled lead break up the box files.
  const bench=1.347;
  b(-3.751,bench,-3.652,.319,.172,.329,ink,metal);
  b(-3.576,bench+.028,-3.651,.034,.12,.295,steel,metal);
  for(let j=0;j<4;j++)lit(-3.556,bench+.087,-3.754+j*.034,.009,.033,.017,j===3?lemon:celadon,1.9);
  b(-3.526,bench+.036,-3.568,.081,.049,.056,coal,metal);
  if(!MESH.inFlex){
    const faces=[];
    const point=(a,k)=>[.415*cos(k),.55-.439*cos(a)+.038*sin(k)*cos(a),.444*sin(a)-.027*sin(k)*sin(a)];
    for(let j=0;j<20;j++)for(let i=0;i<6;i++){
      const P=[],N=[];
      for(const [l,m] of [[0,0],[1,0],[1,1],[0,1]]){
        const a=(j+l)*PI/10,k=(i+m)*PI/3;
        P.push(point(a,k));N.push([cos(k),cos(a)*sin(k),-sin(a)*sin(k)]);
      }
      faces.push({P:P.reverse(),N:N.reverse()});
    }
    lay('inFlex',faces);
  }
  for(let i=0;i<2;i++)o('inFlex',-3.498-i*.017,1.066-i*.047,-3.576,.018,.36+i*.049,.263-i*.022,ink,metal);
  b(-3.739,bench,-3.185,.371,.13,.484,ginger,metal);
  b(-3.739,bench+.128,-3.185,.379,.026,.49,coal,metal);
  b(-3.739,bench+.154,-3.185,.371,.063,.484,ginger,metal);
  for(const s of [-1,1]){
    b(-3.536,bench+.083,-3.185+.166*s,.033,.105,.041,steel,metal);
    b(-3.516,bench+.065,-3.185+.083*s,.097,.038,.03,ink,metal);
  }
  b(-3.469,bench+.064,-3.185,.037,.044,.188,ink,metal);
  for(let j=0;j<3;j++)o('inSeat',-3.738,bench+.057*j,-2.691,.341,.061,.374,[cream,tea,cream][j],linen,.068*j);
  for(const z of [-3.882,-2.449])b(-3.753,.003,z,.408,1.834,.037,teak);
  K.plant(-3.738,1.804,-2.758,.511,ginger);
  lit(-3.68,1.731,-3.162,.033,.027,1.297,lamp,1.336);
}

function galley(K){
  const {b,cyl:c,emit:o,lit}=K;
  // The wet wall faces the dining nook. A true cut-out and suspended
  // basin leave a continuous preparation surface beside the induction unit.
  b(3.674,.032,2.438,.495,.113,2.991,coal);
  b(3.681,.144,2.438,.587,.501,3.012,fen);
  for(let j=0;j<5;j++){
    const z=1.232+.603*j;
    b(3.383,.133,z,.05,.738,.578,shade(fen,.935+.059*j));
    b(3.335,.734,z,.047,.018,.226,bronze,brass);
    if(j!==1)b(3.694,.632,z,.525,.242,.586,fen);
    b(3.764,1.659,z,.409,.963,.597,teak);
    b(3.553,1.67,z,.041,.943,.579,j<2?fen:tea);
    b(3.529,1.756,z,.054,.021,.159,bronze,brass);
  }
  b(3.784,2.622,2.438,.429,H-2.633,3.013,paper,plaster);
  b(3.946,.908,2.436,.103,.747,3.004,celadon,tile);
  const top=(l,r,a,d)=>b((l+r)/2,.873,(a+d)/2,r-l,.056,d-a,paper,stone);
  top(3.301,3.951,.899,1.373);top(3.301,3.951,2.067,3.941);
  top(3.301,3.376,1.373,2.067);top(3.788,3.951,1.373,2.067);
  b(3.586,.671,1.72,.428,.032,.712,steel,metal);
  for(const q of [-1,1]){
    b(3.582+q*.204,.691,1.72,.014,.236,.695,steel,metal);
    b(3.583,.691,1.72+q*.341,.413,.236,.015,steel,metal);
  }
  c(3.579,.703,1.716,.079,.005,ink);
  c(3.849,.929,1.72,.04,.354,bronze,brass);
  b(3.711,1.264,1.72,.301,.037,.04,bronze,brass);
  c(3.574,1.197,1.72,.047,.071,bronze,brass);
  b(3.836,.997,1.791,.027,.021,.137,bronze,brass);
  c(3.754,.929,2.201,.088,.134,tea,china);
  b(3.723,1.063,2.201,.097,.025,.023,steel,metal);
  lit(3.616,1.628,2.401,.047,.031,2.908,lamp,2.34);
  b(3.594,1.496,2.968,.542,.107,.929,steel,metal);
  b(3.69,1.602,2.966,.392,.059,.796,ink,metal);
  for(let j=0;j<7;j++)b(3.638,1.481,2.631+.112*j,.317,.019,.072,coal,metal);
  b(3.593,.93,2.969,.512,.022,.762,ink,metal);
  for(const q of [-1,1])o('inHoop',3.591,.952,2.966+.182*q,.298,.004,.298,steel,metal);
  o('inDish',3.591,.956,3.147,.318,.118,.32,coal,metal);
  b(3.353,1.023,3.151,.255,.043,.036,walnut);
  for(let i=0;i<5;i++)o('inFruit',3.579+.077*sin(i*1.256),1.007,3.156+.074*cos(i*1.256),.072,.056,.047,
    [lemon,rust,green][i%3],china);
  // Full-height cold storage, rice cooker and open shelves.
  b(2.088,.034,1.292,.818,2.012,.742,coal,metal);
  b(2.084,.126,1.675,.805,.651,.068,steel,metal);
  for(const s of [-1,1]){
    b(2.083+.203*s,.801,1.675,.389,1.238,.069,steel,metal);
    b(2.082+.051*s,.926,1.737,.026,.708,.062,bronze,brass);
  }
  b(2.083,2.056,1.257,.836,.765,.693,teak);
  b(2.903,.037,1.277,.774,.831,.646,fen);
  b(2.903,.868,1.277,.794,.061,.681,paper,stone);
  o('inCask',2.905,.929,1.292,.346,.256,.344,porcelain,china);
  c(2.905,1.177,1.292,.357,.044,fen);
  b(2.902,1.036,1.45,.143,.078,.049,steel,metal);
  for(let i=0;i<2;i++){
    const y=1.564+i*.434;
    b(2.985,y,1.117,.914,.053,.447,teak);
    for(let j=0;j<3;j++){
      const x=2.673+.262*j;
      o('inCask',x,y+.053,1.114,.157,.197+i*.05,.16,[ginger,cream,tea][j],china);
      c(x,y+.25+i*.05,1.114,.164,.032,honey,wood);
    }
  }
  // Short island with deep pot drawers. The end of the worktop leaves a
  // 1.14 m passage before the laundry door and room to turn at the sink.
  b(.743,.03,2.192,.544,.117,1.176,walnut);
  b(.737,.134,2.192,.641,.741,1.241,fen);
  b(.737,.875,2.192,.879,.064,1.344,paper,stone);
  for(let i=0;i<11;i++)b(.397,.137,1.604+.117*i,.044,.731,.039,shade(fen,1.347));
  for(let i=0;i<2;i++){
    const z=1.886+.612*i;
    b(1.078,.177,z,.043,.643,.592,tea);
    b(1.121,.684,z,.058,.022,.144,bronze,brass);
  }
  b(.719,.939,1.925,.472,.031,.362,teak,wood,.103);
  o('inBread',.741,.971,1.936,.312,.119,.176,honey,linen,.212);
  K.bottle(1.061,.939,2.244,green,.849);
  K.bottle(.952,.939,2.147,tea,.589);
  o('inDish',.658,.939,2.511,.38,.108,.36,ginger,china);
  for(let j=0;j<6;j++)o('inFruit',.658+.106*sin(j*1.047),.977,2.511+.106*cos(j*1.047),.107,.103,.105,j%3?lemon:green,china);
  basket(K,.753,1.839,2.04,.494);basket(K,.753,2.55,2.105,.445);
}

function service(K){
  const {b,cyl:c,emit:o,lit}=K;
  // Side-on stacked pair so the utility window can still open. Their
  // combined front faces a short floor drain and a fold-up utility ledge.
  for(let j=0;j<2;j++){
    const y=.042+j*.901;
    b(3.603,y,4.82,.683,.889,.695,porcelain,metal);
    b(3.244,y+.696,4.821,.053,.127,.666,coal,metal);
    o('disc',3.229,y+.137,4.819,.51,.51,.085,ink,metal,-PI/2);
    o('disc',3.181,y+.181,4.819,.423,.423,.024,steel,metal,-PI/2);
    o('disc',3.161,y+.211,4.819,.357,.357,.028,blue,metal,-PI/2);
    o('disc',3.209,y+.701,4.988,.103,.103,.045,bronze,brass,-PI/2);
    lit(3.212,y+.767,4.677,.012,.022,.204,[.273,.947,.819],1.42);
  }
  b(3.618,.922,4.824,.682,.035,.718,coal,metal);
  b(3.697,2.034,4.777,.569,.061,1.115,teak);
  for(let j=0;j<3;j++){
    b(3.689,2.096,4.478+j*.267,.253,.346,.227,j===2?ginger:cream,linen);
    b(3.558,2.163,4.478+j*.267,.012,.127,.178,fen,linen);
  }
  b(1.882,.766,4.998,.373,.068,.872,teak);
  for(let j=0;j<3;j++)o('inSeat',1.882,.834+.063*j,5.114,.365,.069,.406,j===1?tea:cream,linen);
  o('inPot',1.921,.039,4.95,.373,.487,.434,honey,wood);
  o('inPillow',1.923,.397,4.963,.318,.187,.297,cream,linen);
  b(2.411,.039,5.155,.204,.006,.213,steel,metal);
  for(let j=0;j<6;j++)b(2.339+j*.028,.045,5.155,.011,.003,.164,ink,metal);
  for(let j=0;j<3;j++)b(2.479,2.425,4.437+j*.235,1.315,.03,.032,steel,metal);
  for(const q of [-1,1]){
    b(2.479+.616*q,2.453,4.671,.058,.039,.598,steel,metal);
    c(2.479+.616*q,2.491,4.671,.023,.562,steel);
  }
}

function sleeping(K){
  const {b,cyl:c,emit:o,lit}=K;
  // An east-wall platform leaves space beside the low window. The full
  // height teak wardrobe opens towards the side of the bed.
  b(3.947,.022,-3.865,.094,H-.027,3.118,celadon,plaster);
  b(3.825,.095,-4.145,.143,1.078,2.658,teak);
  for(let j=0;j<10;j++)o('inSeat',3.736,.357,-5.018+.185*j,.123,.713,.17,fen,linen);
  b(2.734,.012,-4.167,1.779,.247,1.397,walnut);
  b(2.724,.225,-4.167,2.063,.064,1.682,teak);
  o('inSeat',2.718,.276,-4.167,2.01,.181,1.539,cream,linen);
  for(const q of [-1,1]){
    o('inPillow',3.462,.428,-4.167+.378*q,.443,.184,.699,paper,linen,.063*q);
    o('inPillow',3.252,.467,-4.167+.398*q,.228,.221,.498,q>0?ginger:celadon,linen,-.063*q);
    const z=-4.167+q*1.077;
    b(3.525,.242,z,.454,.227,.438,honey);
    b(3.291,.273,z,.032,.157,.376,teak);
    b(3.263,.333,z,.036,.038,.063,bronze,brass);
    b(3.853,1.352,z,.142,.206,.114,teak);
    b(3.686,1.445,z,.369,.022,.029,bronze,brass);
    o('inLantern',3.526,1.299,z,.252,.228,.252,honey,wood);
    o('inBread',3.526,1.255,z,.173,.096,.173,[1,.656,.313],glow,0,1.738,148);
    if(q>0)for(let j=0;j<2;j++)b(3.488,.471+.036*j,z,.23,.034,.149,j?ginger:teak,linen,j*-.216);
    else K.mug(3.48,.47,z,tea);
  }
  // One washable cover and a contrasting woven throw hang in folds over
  // the low platform. Exaggerate the longer weft folds towards the foot.
  if(!MESH.inMonsoon){
    const cloth=[],selvedge=[];
    const point=(i,j)=>{
      const u=i/26,v=j/24,s=u>.82?(u-.82)/.18:0,k=Math.max(0,Math.abs(v-.5)-.375)*8;
      const w=sin(v*32+u*3)+.57*sin(v*18-u*7);
      const x=-.5+u-.125*s*s+.013*w*(1+s),z=v-.5-.059*k*k*Math.sign(v-.5)+.007*sin(17*u);
      return [x,.944+.027*w+.022*cos(u*27+v*5)-.49*s*s-.359*k*k+.191*k*s,z];
    };
    for(let i=0;i<26;i++)for(let j=0;j<24;j++){
      const P=[point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j)];
      const u=P[1].map((v,k)=>v-P[0][k]),v=P[3].map((a,k)=>a-P[0][k]);
      const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
      const N=n.map(t=>t/Math.hypot(...n));
      (i===1||i===17||i===20||i===21?selvedge:cloth).push({P,N:Array(4).fill(N)});
    }
    lay('inMonsoon',cloth);lay('inWeft',selvedge);
  }
  for(const [mesh,col] of [['inMonsoon',[.381,.478,.227]],['inWeft',cream]])
    o(mesh,2.33,.059,-4.165,1.72,.515,2.037,col,linen,PI);
  o('inPillow',3.114,.536,-4.166,.22,.205,1.192,tea,linen);
  b(3.253,0,-2.005,1.384,H-.009,.592,walnut);
  for(let i=0;i<2;i++){
    const x=2.915+.676*i;
    b(x,.123,-2.33,.661,2.374,.058,teak);
    b(x,2.521,-2.329,.661,.486,.051,honey);
    for(let j=0;j<6;j++)b(x-.246+.099*j,.29,-2.367,.031,2.062,.023,honey);
    b(x+.219,.948,-2.389,.024,.446,.036,bronze,brass);
  }
  K.print(3.862,1.494,-4.178,1.361,.797,teak,-PI/2,0);
  b(1.322,.004,-4.383,.743,.018,1.792,ginger,linen);
  for(let i=0;i<4;i++)b(1.322,.022,-5.141+.443*i,.731,.003,.053,cream,linen);
  K.plant(1.229,.024,-4.997,.836,tea);
  // Ceiling rail with the blind pulled clear of the external plant ledge.
  b(2.379,2.561,-5.378,2.749,.097,.148,teak);
  for(let j=0;j<4;j++)b(2.373,2.362+.048*j,-5.366,2.632,.024,.093,straw);
  lit(2.373,2.498,-5.302,2.596,.022,.053,lamp,1.337);
}

function wash(K){
  const {b,cyl:c,emit:o,lit}=K;
  // At the wet end, one continuous channel and a raised kerb protect the
  // dry vanity. The screen occupies only the basin side of the shower.
  b(2.818,.03,-1.551,2.253,H-.037,.069,tea,tile);
  b(3.951,.031,-.574,.094,H-.039,1.841,tea,tile);
  b(3.378,.029,-.678,1.041,.021,1.606,grout,tile);
  b(3.382,.052,-1.293,.86,.007,.104,steel,metal);
  for(let j=0;j<9;j++)b(3.054+j*.082,.059,-1.292,.046,.005,.057,ink,metal);
  c(3.784,.854,-.787,.032,1.255,bronze,brass);
  b(3.572,2.094,-.787,.463,.031,.028,bronze,brass);
  c(3.365,2.056,-.787,.278,.037,ink);
  c(3.365,2.044,-.787,.265,.012,steel);
  b(3.848,.892,-.791,.136,.113,.314,bronze,brass);
  b(3.738,.886,-.781,.169,.032,.052,ink,metal);
  b(3.527,1.156,-1.404,.695,.033,.226,teak);
  for(let j=0;j<2;j++)K.bottle(3.421+.151*j,1.189,-1.392,j?paper:ginger,.68);
  b(3.403,.031,.167,1.031,.062,.085,grout,stone);
  b(3.421,.092,.176,.968,2.033,.054,celadon,tile);
  b(2.943,.074,.18,.045,2.129,.073,ink,metal);
  b(3.437,2.159,.177,1.024,.042,.07,ink,metal);
  // Wall hung WC and flush plate, with cistern concealed behind a shelf.
  b(2.189,.031,-1.381,.956,1.092,.262,porcelain,tile);
  b(2.189,1.123,-1.374,.973,.047,.306,paper,stone);
  b(2.221,.822,-1.239,.243,.144,.037,steel,metal);
  for(const q of [-1,1])o('disc',2.217+.053*q,.865,-1.214,.067,.067,.024,mist,metal);
  o('inSeat',2.206,.127,-.982,.388,.283,.536,porcelain,china);
  o('inSeat',2.206,.389,-.981,.431,.063,.555,paper,china);
  o('inSeat',2.206,.448,-.981,.421,.037,.543,porcelain,china);
  b(1.802,.681,-.912,.199,.033,.036,bronze,brass);
  o('disc',1.804,.621,-.912,.135,.135,.128,cream,linen,PI/2);
  // Compact wash stand and amber vanity light.
  b(2.464,.277,.533,.909,.468,.443,teak);
  b(2.466,.745,.505,.965,.046,.509,paper,stone);
  b(2.461,.549,.294,.331,.026,.038,bronze,brass);
  o('inDish',2.43,.791,.486,.449,.158,.319,porcelain,china);
  c(2.436,.792,.698,.035,.294,bronze,brass);
  b(2.435,1.069,.611,.027,.03,.197,bronze,brass);
  K.bottle(2.792,.792,.479,tea,.526);
  o('disc',2.456,1.169,.718,.846,.846,.046,bronze,brass);
  o('disc',2.456,1.196,.684,.798,.798,.026,mist,metal);
  lit(2.458,2.103,.63,.728,.048,.077,lamp,1.671);
  b(2.46,2.152,.667,.819,.057,.204,bronze,brass);
  lit(2.81,2.968,-.547,1.19,.085,.142,paper,2.071);
}
