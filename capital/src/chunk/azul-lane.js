// A stone drain at the foot of the public stair. All work stays on
// the downhill face. The steps and both rails use the original alignment.
import {MESH,lay} from '../meshes.js';
import {box} from './under-base.js';
import {stone,metal,tile,brass,wood,china,ink,bronze,paper,honey,shade} from './room-kit.js';
const {PI}=Math;
const lime=[.671,.579,.444],ash=[.393,.339,.273],indigo=[.034,.096,.214],
  teal=[.093,.233,.208],cream=[.746,.781,.681],iron=[.091,.089,.082];
function grate(){
  if(MESH.azSlot)return;
  const F=[];
  for(const x of [-.44,.44])box(F,x-.06,0,-.5,x+.06,1,.5);
  for(let i=0;i<14;i++){
    const z=(i-6.5)/14;
    box(F,-.382,.097,z-.018,.382,.944,z+.018);
  }
  lay('azSlot',F);
}
export function street(K){
  grate();
  millCrossing(K);
  const {b,emit,cyl}=K;
  // The main public stair rises from u=-4.75 to 12.25. Match the
  // stepped retaining wall with staggered courses, losing stones toward the toe.
  for(let row=0;row<11;row++){
    const h=.346*row;
    for(let j=0;j<19;j++){
      const u=-4.102+.868*j+(row%2)*.434;
      if(u>11.384||h+.38> .691+.276*(u+4.75))continue;
      const n=(row*7+j*13)%11;
      b(u,h-.065,7.495-.001*n,.857,.338,.055,shade(row<2?ash:lime,.814+.025*n),stone,0,.543,111);
    }
  }
  b(3.614,-.07,7.236,15.061,.034,.291,iron,stone);
  for(let j=0;j<15;j++)emit('azSlot',j-3.386,-.039,7.235,.206,.019,.998,ink,metal,-PI/2,.376,45);
  for(const s of [-1,1])b(3.614,-.069,7.228+.155*s,15.081,.049,.089,ash,stone);
  // A framed enamel street number. Glazed returns at each corner repeat
  // the commission colours on the opposite side of the lane.
  const u=4.52;
  b(u,1.155,7.431,1.184,.772,.089,indigo,china);
  b(u,1.197,7.379,1.088,.688,.022,cream,china);
  for(const q of [-1,1]){
    b(u+.494*q,1.226,7.361,.013,.622,.024,teal,china);
    b(u,1.539+.304*q,7.359,.997,.014,.018,teal,china);
    for(const k of [-1,1])b(u+k*.433,1.522+.21*q,7.341,.061,.061,.015,indigo,china);
  }
  // Read 27 when viewed from the street, looking in the +v direction.
  for(const [x,y,w,h] of [[.173,.196,.237,.047],[.067,.101,.046,.168],
    [.173,0,.237,.048],[.27,-.089,.046,.162],[.173,-.19,.237,.047],
    [-.16,.196,.234,.047],[-.261,.126,.044,.113],[-.224,.044,.051,.077],
    [-.194,-.017,.047,.055],[-.163,-.087,.046,.105],[-.139,-.166,.044,.063]])
    b(u+x,1.539+y-h*.5,7.352,w,h,.019,indigo,china);
  // Ceramic skirting in the wet corridor. Leave the side delivery turn
  // completely open. A waste channel follows the foot of the high wall.
  for(const [x,z,l,q] of [[-4.281,2.122,5.226,1],[-4.281,-3.587,1.93,1],[-2.042,.122,9.318,-1]]){
    b(x,.019,z,.029,.9,l,cream,tile);
    b(x+q*.018,.861,z,.048,.069,l,indigo,tile);
    b(x+q*.024,.748,z,.024,.029,l,teal,china);
    b(x+q*.021,.025,z,.045,.127,l,indigo,tile);
    const n=Math.floor(l/.214);
    for(let j=0;j<n;j++)b(x+.025*q,.574,z-l/2+(j+.5)*l/n,.027,.116,.116,
      j%2?teal:indigo,china,0,.421,49);
  }
  b(-2.263,.002,.288,.204,.01,7.849,iron,stone);
  for(let j=0;j<8;j++)emit('azSlot',-2.262,.013,-3.121+j*.978,.202,.012,.975,ink,metal,0,.147,41);
  for(const v of [1.672,-2.77]){
    b(-2.063,2.29,v,.093,.407,.151,ink,metal);
    b(-2.202,2.614,v,.352,.051,.122,ink,metal);
    b(-2.347,2.387,v,.169,.22,.172,[1,.661,.254],7,0,1.96,73);
    for(const y of [2.357,2.593])b(-2.347,y,v,.212,.046,.209,ink,metal);
  }
  b(-4.243,1.18,-3.689,.128,.069,.859,honey,wood);
  for(let i=0;i<2;i++){
    const z=-3.441-i*.377;
    b(-4.183,.914,z,.042,.316,.054,bronze,brass);
    b(-4.139,.907,z,.046,.112,.114,honey,wood);
    for(let k=0;k<4;k++)b(-4.14,.85,z+(k-1.5)*.031,.037,.065,.027,paper,wood);
  }
  for(const z of [2.866,3.318])cyl(-4.23,.189,z,.027,2.77,iron,metal);
}

// Raised granite crossing at the end of the studio. Give the baked
// carriageway a walkable top all the way from one kerb to the other.
// The closest through traffic follows the uphill half of Mill Road.
function millCrossing(K){
  // u = 6645.25 - z, v = x + 87.7, floor datum = 10.099
  const u=-12.46,v=-7.39;
  K.b(u,-.862,v,2.19,.851,5.34,ash,stone);
  for(let i=-4;i<=4;i++){
    const t=v+i*.579;
    K.b(u,-.011,t,2.186,.024,.576,i%2?lime:ash,stone);
    for(const s of [-1,1])K.b(u+s*1.092,-.035,t,.081,.029,.577,iron,stone);
  }
  for(const s of [-1,1]){
    K.b(u,-.047,v+s*2.635,2.189,.067,.061,iron,metal);
    K.emit('azSlot',u,-.019,v+s*2.448,2.141,.035,.177,iron,metal,0,.417,75);
  }
}
