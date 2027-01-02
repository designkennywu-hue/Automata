// Pier kitchen reserve. Estimated cabinet depths, shelf spacings and
// telescopic leaf travel fitted to this particular existing shop.
// Algor refrigeration panel cutaway, coving and service runs
// https://www.mth.it/en/products-and-solutions/cold-rooms.html?showall=1
// Opposed ventilated racks, level floor and suspended twin-fan evaporator
// https://www.appliancerepairsolution.com/reasons-for-excess-condensation-in-a-walk-in-cooler
// Cold-store closure and external controller
// https://chefstuff.co.uk/products/polar-2-1-x-1-5m-integral-walk-in-cold-room-grey-ds487-cgy
import {MESH,lay} from '../meshes.js';
import {quad,tube,box} from './under-base.js';
import {metal,linen,stone,steel,ink,paper,shade} from './room-kit.js';

const {PI,sin,cos}=Math;
const white=[.799,.811,.754],enamel=[.651,.708,.678],alum=[.405,.479,.486],
  graphite=[.056,.083,.105],marine=[.026,.121,.203],aqua=[.037,.266,.271],
  cobalt=[.024,.168,.372],sun=[.866,.463,.039],berry=[.458,.043,.029],cold=[.723,.87,1];
function hardware(){
  if(MESH.inPortFanShell)return;
  const disc=[],blade=[],wire=[],duct=[],grate=[],vat=[];
  const circle=(i,n,r,v)=>[r*sin(i*2*PI/n),r*cos(i*2*PI/n),v];
  for(const [F,r,v] of [[disc,.163,0],[wire,.046,.035]]){
    for(let i=0;i<32;i++)
      quad(F,[circle(i,32,.001,v),circle(i,32,r,v),circle(i+1,32,r,v),circle(i+1,32,.001,v)],[0,0,1]);
  }
  for(let i=0;i<7;i++){
    const p=(a,r,v)=>circle(i+a,7,r,v);
    quad(blade,[p(-.23,.031,.01),p(-.05,.131,.01),p(.46,.149,.008),p(.19,.034,.022)],[0,0,1]);
  }
  // Face fillets stand proud of the dark perforation and cast onto it.
  for(let i=0;i<32;i++)for(const r of [.063,.086,.109,.132,.162]){
    const p=(j,a)=>circle(j,32,a,.031);
    quad(wire,[p(i,r-.002),p(i,r+.002),p(i+1,r+.002),p(i+1,r-.002)],[0,0,1]);
  }
  for(let i=0;i<8;i++)quad(wire,[circle(i-.083,8,.04,.033),circle(i-.027,8,.16,.033),
    circle(i+.027,8,.16,.033),circle(i+.083,8,.04,.033)],[0,0,1]);
  // Condensate drain drops beside the appliance, clear of both bays.
  tube(duct,[[.499,2.369,-3.923],[.655,2.347,-3.923],[.706,2.33,-3.978],
    [.706,2.303,-4.114],[.706,2.258,-4.165],[.706,.217,-4.165],
    [.691,.152,-4.125],[.596,.119,-4.05],[.561,.076,-4.01],[.56,.037,-4.01]],.017,8);
  for(let i=-19;i<=19;i++)box(grate,i*.033-.007,.007,-.064,i*.033+.007,.012,.064);
  // HDPE buckets taper to nest and have a turned-in lip at the lid.
  for(let j=0;j<14;j++){
    const ring=(i,r,h)=>[r*sin(i*PI/7),h,r*cos(i*PI/7)];
    for(const [a,h,b,H] of [[.403,0,.482,.79],[.482,.79,.5,.816],[.5,.816,.494,.991],[.494,.991,.013,1]]){
      quad(vat,[ring(j,a,h),ring(j+1,a,h),ring(j+1,b,H),ring(j,b,H)],
        [sin((j+.5)*PI/7)*(H-h),a-b,cos((j+.5)*PI/7)*(H-h)]);
    }
  }
  for(const [name,F] of Object.entries({FanShell:disc,Impeller:blade,FanGuard:wire,Trap:duct,Grate:grate,Pail:vat}))
    lay('inPort'+name,F);
}

export function walkIn(K,f){
  hardware();
  const {b,emit,lit}=K;
  const plate=(x,y,z,w,h,d,c=white)=>b(x,y,z,w,h,d,c,metal);
  const part=(id,x,y,z,c,w=1,h=1,d=1)=>emit('inPort'+id,x,y,z,w,h,d,c,metal,0,.637,46);
  // Sealed box inside the building. Front frame reveals sit entirely
  // outside the 1550 clear width. No raised sill on the receiving route.
  plate(.68,.001,-3.156,.094,3.157,2.307,enamel);
  plate(.9935,.001,-2,.533,3.157,.095,enamel);
  plate(3.21,.001,-2,.8,3.157,.096,enamel);
  plate(2.035,2.285,-2,1.55,.873,.094,enamel);
  plate(3.563,.001,-3.148,.088,3.157,2.198);
  plate(2.121,.001,-4.264,2.788,3.157,.084);
  plate(2.123,2.97,-3.134,2.789,.106,2.167,enamel);
  // Slip-resistant resin over the shop floor, with the steel strip
  // bridging the 8 mm difference from the outer 6.1 mm tile finish.
  b(2.124,.0065,-3.135,2.788,.0075,2.17,[.258,.321,.334],stone);
  plate(2.035,.003,-1.988,1.551,.009,.123,alum);
  for(const s of [-1,1]){
    const u=2.123+1.387*s;
    for(const v of [-3.667,-2.876]){
      plate(u,.023,v,.016,2.94,.011,alum);
      plate(u,.722,v,.018,.033,.041,steel);
    }
    plate(u,.007,-3.143,.048,.122,2.139,alum);
    plate(u,2.916,-3.136,.053,.052,2.142,white);
    plate(u,.315,-3.131,.042,.107,2.136,steel);
    plate(u,.395,-3.139,.051,.015,2.13,aqua);
    const p=2.035+s*.807;
    plate(p,.005,-2.003,.062,2.28,.129,steel);
    plate(p,.018,-1.928,.039,2.257,.022,graphite);
    plate(p,.015,-2.07,.033,2.252,.015,marine);
    plate(p,2.674,-1.937,.263,.052,.036,alum);
  }
  for(let i=-1;i<=1;i++)plate(2.123+i*.792,.046,-4.214,.009,2.891,.02,alum);
  for(const [y,h,c] of [[.005,.137,alum],[.317,.099,steel],[.385,.022,aqua],[2.907,.058,white]])
    plate(2.123,y,-4.193,c===aqua?2.717:2.721,h,c===aqua?.072:.058,c);
  plate(2.123,.013,-4.011,1.321,.003,.143,ink);
  part('Grate',2.123,.009,-4.011,alum);
  for(const s of [-1,1])plate(2.123,.014,-4.011+s*.069,1.35,.006,.009,steel);
  plate(2.035,2.281,-2.004,1.624,.057,.142,steel);
  // Three staggered insulated sliding leaves parked on the right return.
  // The reveal opposite the stack carries the temperature controller.
  plate(2.382,2.357,-1.825,2.333,.094,.25,marine);
  plate(2.382,2.444,-1.814,2.352,.028,.274,alum);
  for(let i=0;i<3;i++){
    const x=3.255-i*.069,z=-1.903+i*.084;
    plate(x,.017,z,.578,2.218,.073,shade([.682,.751,.736],1-.065*i));
    plate(x-.277,.019,z+.041,.025,2.206,.027,i===2?aqua:steel);
    plate(x+.273,.025,z+.038,.023,2.203,.013,alum);
    plate(x,.051,z+.037,.522,.262,.012,shade(alum,.88));
    for(const q of [-1,1])plate(x+q*.188,2.229,z,.057,.132,.033,steel);
    plate(x,2.329,z,.699,.019,.037,steel);
  }
  for(const h of [.867,1.231])plate(2.931,h,-1.668,.047,.054,.079,graphite);
  plate(2.931,.85,-1.623,.034,.442,.029,alum);
  for(const v of [.481,.531])plate(3.132,v,-1.69,.517,.037,.019,steel);
  plate(.959,1.242,-1.904,.331,.233,.091,marine);
  plate(.959,1.3,-1.854,.289,.119,.014,ink);
  const cyan=[.159,.916,.788];
  for(const [j,digits] of ['012345','01236'].entries()){
    const x=.898+.061*j;
    for(const d of digits){
      const [u,y,w,h]=[[0,.074,.031,.006],[.018,.041,.006,.033],[.018,.008,.006,.032],
        [0,.002,.031,.006],[-.018,.008,.006,.032],[-.018,.041,.006,.033],[0,.038,.031,.006]][d];
      lit(x+u,1.317+y,-1.843,w,h,.009,cyan,1.58);
    }
  }
  for(const [x,y,w,h] of [[-.107,.039,.028,.006],[-.107,.028,.006,.028],[.047,.072,.012,.009],
    [.075,.074,.021,.006],[.075,.041,.021,.006],[.063,.042,.006,.032]])
    lit(.959+x,1.317+y,w===.006?-1.841:-1.842,w,h,.006,cyan,1.31);
  for(let i=0;i<4;i++)plate(.851+.069*i,1.259,-1.849,.041,.026,.023,i===3?berry:alum);
  for(const y of [.171,.657])plate(.944,y,-1.932,.521,.096,.044,steel);
  plate(.944,.715,-1.909,.507,.024,.012,aqua);

  // Suspended evaporator, insulated services, dual fan guards and drip tray.
  for(const q of [-1,1]){
    plate(2.123+q*.457,2.814,-3.93,.073,.164,.357,steel);
    plate(2.12+q*.783,2.924,-2.821,.171,.046,1.123,alum);
    lit(2.12+q*.783,2.912,-2.821,.127,.013,1.056,cold,1.68);
  }
  plate(2.123,2.371,-3.926,1.175,.466,.48,enamel);
  plate(2.123,2.345,-3.916,1.192,.035,.55,alum);
  plate(2.123,2.337,-3.636,1.213,.057,.031,white);
  for(const q of [-1,1]){
    const u=2.123+.295*q;
    part('FanShell',u,2.608,-3.682,ink);
    part('Impeller',u,2.608,-3.681,steel);
    part('FanGuard',u,2.608,-3.68,alum);
    for(let j=0;j<4;j++)plate(u+.194*cos(PI/4+j*PI/2),2.605+.194*sin(PI/4+j*PI/2),
      -3.68,.012,.013,.013,steel);
  }
  for(let j=0;j<9;j++)plate(2.123,2.429+.044*j,-3.68,.096,.015,.015,steel);
  part('Trap',2.123,0,0,white);
  for(const y of [.26,1.1,1.932])plate(2.829,y,-4.165,.054,.019,.116,steel);

  // Slotted stainless top decks with a cleanable underside. Bay faces
  // are asymmetric to keep the receiving turn and centre drain exposed.
  const levels=[.197,.601,1.034,1.472,1.889];
  for(const q of [-1,1]){
    const u=q<0?1.016:3.213,w=q<0?.436:.488;
    for(const i of [-1,1])for(const j of [-1,1]){
      const x=u+i*(w/2-.02),v=-3.126+j*.842;
      plate(x,.012,v,.029,2.062,.031,alum);
      plate(x,.003,v,.054,.044,.058,graphite);
      for(const y of levels)plate(x,y-.056,v,.037,.063,.036,aqua);
    }
    for(const [j,y] of levels.entries()){
      for(const r of [-1,1])plate(u+r*(w/2-.018),y-.041,-3.126,.031,.041,1.646,steel);
      for(let i=0;i<13;i++)plate(u,y-.024,-3.895+.128*i,w-.073,.024,.102,enamel);
      const X=u-q*(w/2+.006);
      plate(X,y-.055,-2.594,.016,.047,.168,j===2?sun:white);
      for(let i=0;i<4;i++)plate(X-q*.011,y-.044,-2.638+i*.022,.008,.023,.006+i*.002,marine);
    }
  }
  // Lidded prep tubs, dated paper labels, stackable transit totes with
  // moulded end ribs and corded returns for the next taverna collection.
  function tote(x,y,v,w,h,d,c){
    const q=x<2?1:-1,edge=x+q*.5*w;
    plate(x,y,v,w,h,d,shade(c,.707));
    for(const t of [.042,.437,.899])plate(x,y+h*t,v,w+.016,.017,d+.028,c);
    for(const r of [-1,1]){
      plate(edge+q*.007,y+.016,v+r*(d*.5-.034),.023,h-.031,.022,c);
      plate(edge+q*.007,y+.036,v+.146*r,.019,h-.084,.024,c);
    }
    plate(edge+q*.005,y+h*.676,v,.012,h*.151,.119,ink);
    plate(edge+q*.014,y+h*.688,v,.009,h*.133,.094,shade(c,.279));
    plate(edge+q*.012,y+h*.157,v-.021,.009,h*.239,.168,white);
    for(let j=0;j<6;j++)plate(edge+q*.018,y+h*.193,v-.078+j*.016,.005,h*.154,j%2?.012:.005,marine);
  }
  for(const side of [-1,1])for(let i=0;i<3;i++){
    const x=side<0?1.015:3.217,v=-3.647+i*.522;
    tote(x,levels[0],v,.364,.294,.459,side===1?marine:aqua);
    if(side===1&&i!==2)tote(x,levels[1],v,.392,.243,.468,i?cobalt:aqua);
  }
  // Deep pans carry kitchen orders. Nest the lids proud of their bodies.
  for(let j=1;j<=3;j++)for(let i=0;i<3;i++){
    if(i===2&&j===3)continue;
    for(let k=0;k<(i===1?1:2);k++){
      const x=1.013,z=-3.637+i*.512,v=z+.01*k,h=levels[j]+k*.151;
      plate(x,h,v,.345,.134,.426,i===0?enamel:white);
      plate(x,h+.132,v,.369,.019,.449,[aqua,marine,berry][j-1]);
      plate(x+.177,h+.034,v,.013,.069,.229,paper);
      plate(x+.185,h+.069,v-.047,.007,.014,.114,ink);
      plate(x+.186,h+.049,v-.055,.009,.007,.085,steel);
      plate(x+.185,h+.051,v+.058,.012,.043,.044,[aqua,marine,berry][j-1]);
    }
  }
  function pail(x,y,z,c,s){
    const w=.268*s,h=.259*s;
    part('Pail',x,y,z,enamel,w,h,w);
    part('Pail',x,y+h-.009,z,c,w*1.067,.027,w*1.067);
    const e=x+(x<2?1:-1)*w*.455;
    plate(e,y+.075*s,z,.018,.098*s,.127*s,c);
    plate(e+(x<2?.011:-.011),y+.111*s,z,.01,.036*s,.076*s,white);
  }
  pail(1.046,levels[3],-2.643,aqua,1.12);
  pail(3.165,levels[1],-2.611,cobalt,1.16);
  for(let i=0;i<5;i++)pail(3.189,levels[2],-3.738+i*.307,[cobalt,cobalt,aqua,berry,berry][i],i===3?.842:.942);
  for(let i=0;i<4;i++){
    const z=-3.71+.381*i;
    for(const h of [0,.15]){
      if(i===2&&h)continue;
      plate(3.206,levels[3]+h,z,.383,.143,.322,h?white:paper);
      plate(3.206,levels[3]+h+.013,z,.388,.053,.327,cobalt);
      plate(3.007,levels[3]+h+.083,z-.062,.015,.033,.137,marine);
    }
  }
  for(const q of [-1,1])for(let i=0;i<3;i++){
    if(q<0&&i===0)continue;
    const x=q<0?1.025:3.219,z=-3.641+i*.507;
    const c=q<0?aqua:marine;
    b(x,levels[4],z,.369,.266,.437,paper,linen);
    b(x,levels[4]+.21,z,.377,.036,.443,c,linen);
    b(x-.186*q,levels[4]+.075,z,.018,.091,.162,c,linen);
    b(x-.198*q,levels[4]+.111,z,.009,.016,.116,white,linen);
  }
  for(const [role,u,v,y] of [['cold store threshold',2.035,-2,.012],['cold store controls',.959,-1.84,1.364],
    ['taverna reserve',1.199,-2.61,1.107],['dairy reserve',3.063,-3.124,1.167],
    ['evaporator',2.123,-3.68,2.621],['cold store drain',2.123,-4.011,.021]])f.mark(role,u,v,y);
}
