// Tideway's upper storey. Local +Z faces the lane, the back windows face
// the working quay. All elevations in this file use the finished floor.
import {lay,MESH} from '../meshes.js';
import {quad} from './under-base.js';
import {wood,brass,linen,china,metal,ink,steel,honey,bronze,porcelain,walnut,shade} from './room-kit.js';

const {sin,cos,PI}=Math;
const flax=[.772,.662,.474],salt=[.871,.826,.714],red=[.468,.089,.048],
  indigo=[.048,.102,.189],sage=[.225,.388,.317],blue=[.017,.193,.228];

function prototypes(){
  if(MESH.inTideDrape)return;
  // A hand-gathered curtain. Narrow at the tie and compressed into the
  // outer jamb. The undulating hem remains clear of the sill. Give the
  // reverse side its own winding so it also reads from the street.
  for(const q of [-1,1]){
    const faces=[];
    function p(i,j){
      const u=i/28,t=j/12;
      const tie=Math.exp(-((t-.356)**2)*39);
      const a=(u+.031*t)*8*PI+.17*sin(t*7+u*4);
      const fold=.369*sin(a)+.082*sin(a*2);
      return [(u-.5)*(.86-.581*tie+.091*t)+q*.263*tie,
        t+(.011*cos(a)-.012*sin(u*PI))*(1-t),fold*(1-.416*tie)+.032*sin(11*t)];
    }
    for(let i=0;i<28;i++)for(let j=0;j<12;j++){
      const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),d=p(i,j+1);
      quad(faces,[a,b,c,d],[0,0,1]);
      quad(faces,[d,c,b,a],[0,0,-1]);
    }
    lay(q>0?'inTideDrape':'inTideDrapeLeft',faces);
  }
  // Tilted louvres with a dressed nose and a square back. Section is
  // rotated in the mesh so each blade can use a normal yaw instance.
  const F=[],section=[[-.5,.78],[.391,0],[.5,.053],[.5,.236],[-.403,1],[-.5,.971]];
  for(let i=0;i<section.length;i++){
    const [a,b]=section[i],[c,d]=section[(i+1)%section.length];
    quad(F,[[-.5,b,a],[.5,b,a],[.5,d,c],[-.5,d,c]],[0,a-c,d-b]);
  }
  lay('inTideBlind',F);
  // Shallow turned plates sit on edge over the drainer. The axis
  // follows the length of the rack, with the lip raised clear of it.
  const D=[],turn=[[.001,-.48],[.279,-.48],[.39,-.259],[.5,.283],
    [.493,.481],[.466,.5],[.374,-.156],[.127,-.337],[.001,-.337]];
  const pt=(k,[r,z])=>[r*cos(PI*k/10),.5+r*sin(PI*k/10),z];
  for(let i=0;i<20;i++)for(let j=1;j<turn.length;j++){
    const a=turn[j-1],b=turn[j],angle=PI*(i+.5)/10;
    quad(D,[pt(i,a),pt(i+1,a),pt(i+1,b),pt(i,b)],
      [cos(angle)*(b[1]-a[1]),sin(angle)*(b[1]-a[1]),a[0]-b[0]]);
  }
  lay('inTideRackDish',D);
}

function drapes(K,U,x,z,y,width,height,bay,turn,c){
  const {b,cyl,emit}=K,co=cos(turn),si=sin(turn);
  const at=u=>[x+u*co,z-u*si];
  const top=U+y+height;
  b(x,top+.022,z,bay+width+.147,.031,.031,walnut,wood,turn);
  for(const q of [-1,1]){
    const [u,v]=at(q*bay*.5);
    emit(q===1?'inTideDrape':'inTideDrapeLeft',u,U+y,v,width,height,.099,c,linen,turn,.571,73);
    const [a,d]=at(q*(bay*.5+.263*width));
    emit('inSeat',a,U+y+.357*height,d,width*.341,.062,.096,blue,linen,turn);
    const [m,n]=at(q*(bay*.5+.486*width));
    const wall=turn===0?-.079:.079;
    b(m+wall*si,top+.003,n+wall*co,.034,.069,.217,bronze,brass,turn);
    cyl(m,top+.017,n,.065,.047,bronze,brass);
    for(let j=0;j<5;j++){
      const [p,h]=at(q*bay*.5+(j-2)*.21*width);
      b(p,top-.036,h,.024,.093,.049,c,linen,turn);
    }
  }
}

function cabin(K,U){
  const {b,emit}=K;
  // Privacy at the berth beside the freight stack. Keep the lane window
  // above the bedside shelf operable. Two panels share the middle mullion.
  for(const q of [-1,1]){
    const z=2.094+q*.434;
    for(let i=0;i<7;i++){
      emit('inTideBlind',-4.671,U+1.181+i*.0831,z,.819,.068,.087,
        shade(flax,.87+.08*cos(1.83*i)),wood,PI/2,.305,105);
    }
    for(const y of [1.141,1.761])b(-4.669,U+y,z,.096,.051,.853,honey,wood);
    for(const s of [-1,1])b(-4.671,U+1.147,z+s*.41,.102,.633,.029,walnut,wood);
    b(-4.613,U+1.196,z+.148*q,.019,.567,.014,bronze,brass);
  }
  drapes(K,U,-4.458,2.094,1.201,.398,1.44,1.484,-PI/2,porcelain);
  // Pull-out bedding chests fit the depth of the masonry plinth.
  for(const q of [-1,1]){
    const z=2.065+.367*q;
    b(-2.485,U+.055,z,.036,.214,.693,honey,wood);
    b(-2.462,U+.138,z,.021,.055,.154,bronze,brass);
    b(-2.449,U+.155,z,.041,.023,.113,ink,metal);
    for(let i=0;i<8;i++)b(-2.036,U+.012,2.065+q*(.661-i*.021),.59,.003,.008,i%3?flax:red,linen);
  }
  // Book left by the lamp. Keep the route through the foot of the bed clear.
  const y=U+.477;
  for(let j=0;j<2;j++)b(-4.119,y+j*.020,1.084,.128,.018,.183,j?flax:indigo,linen,.08);
  // High rail and gathered linen above the seaward monitor pair.
  drapes(K,U,-.799,-3.478,.931,.326,1.738,2.303,0,flax);
}

function scullery(f,K,U){
  const {b,cyl,emit,lit}=K;
  const plank=[.313,.168,.069];
  // New cold drawers take the last module under the worktop, leaving
  // the flight from the stair to the veranda completely open.
  b(1.801,U+.147,-1.202,.049,.671,.524,steel,metal);
  for(const y of [.17,.475]){
    b(1.769,U+y,-1.202,.026,.282,.498,sage,metal);
    b(1.747,U+y+.22,-1.202,.041,.027,.395,bronze,brass);
  }
  for(let j=0;j<6;j++)b(1.746,U+.181+j*.027,-1.202,.023,.009,.309,ink,metal);
  f.mark('cold drawers',1.731,-1.202,U+.749);
  // Open slotted plate cabinet with inset back, end cheeks and rails.
  for(const z of [-.083,1.337])b(2.273,U+1.496,z,.355,.939,.047,blue,wood);
  b(2.404,U+1.739,.629,.054,.651,1.377,sage,wood);
  b(2.247,U+2.375,.613,.411,.071,1.517,blue,wood);
  b(2.046,U+2.437,.613,.045,.034,1.534,honey,wood);
  for(const z of [.658,1.203])b(2.087,U+1.542,z,.056,.887,.05,honey,wood);
  for(const y of [1.563,1.985])b(2.102,U+y,.64,.051,.021,1.436,honey,wood);
  for(let i=0;i<8;i++){
    const z=.014+i*.084;
    b(2.211,U+1.567,z,.079,.136,.014,walnut,wood);
    if(i===3||i===7)continue;
    emit('inTideRackDish',2.247,U+1.573,z+.041,.239,.239,.048,
      i%3?salt:blue,china,0,.57,59);
  }
  // A strip under the drainer lights the sink.
  lit(2.161,U+1.494,.729,.039,.03,1.079,[1,.825,.589],1.171);
  for(const z of [.288,1.089])b(2.269,U+1.386,z,.315,.132,.037,blue,wood);
  // Flatware and hanging tea cloth on the side wall beyond the basin.
  b(1.066,U+1.682,1.398,1.145,.157,.06,plank,wood);
  b(1.066,U+1.825,1.314,1.196,.043,.241,honey,wood);
  for(const x of [.654,.957,1.283,1.506]){
    b(x,U+1.742,1.325,.036,.044,.143,bronze,brass);
    cyl(x,U+1.727,1.265,.041,.077,bronze,brass);
  }
  emit('inTideDrape',.681,U+.975,1.224,.286,.781,.081,sage,linen,0,.874,55);
  for(const x of [.96,1.287]){
    b(x,U+1.393,1.28,.035,.365,.043,honey,wood);
    emit('inSeat',x,U+1.201,1.284,.112,.227,.048,x===.96?walnut:steel,x===.96?wood:metal);
  }
  K.plant(1.433,U+1.868,1.291,.313,red);
  for(let j=0;j<2;j++)K.mug(.664+j*.223,U+1.868,1.309,j?blue:salt);
  // Oil and vinegar bottles on a stoneware stand at the cool end.
  emit('inDish',2.195,U+.916,-1.244,.331,.051,.319,blue,china);
  for(const q of [-1,1]){
    const x=2.177+.066*q,h=q<0?.229:.186;
    cyl(x,U+.93,-1.236,.108,h,q===1?indigo:sage,china);
    cyl(x,U+.928+h,-1.236,.053,.096,q===1?indigo:sage,china);
    cyl(x,U+1.013+h,-1.236,.057,.044,walnut,wood);
    b(x-.054,U+.99,-1.236,.012,.063,.078,salt,linen);
  }
  f.mark('plate drainer',2.109,.238,U+1.631);
}

export function tideFittings(f,K,upper){
  prototypes();
  cabin(K,upper);
  scullery(f,K,upper);
}

