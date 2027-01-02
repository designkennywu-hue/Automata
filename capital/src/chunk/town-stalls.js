// The square's existing counters support removable stock and weather
// battens. Bury St Edmunds informed the deep fruit trays and the draped
// fronts. Hay-on-Wye informed the timber racks of second-hand editions.
// https://visit-burystedmunds.co.uk/events/bury-st-edmunds-market-saturdays
// https://www.amusingplanet.com/2014/11/hay-on-wye-town-of-books.html
import {kit,wood,linen,metal,brass,stone,china,green,walnut,bronze,
  honey,ink,rust,blue,paper,mist,porcelain,shade} from './room-kit.js';
import {faceOut,volumes} from './town-books.js';
import {frame} from './room-sites.js';
const squash=[.742,.255,.032],apple=[.335,.433,.063],sage=[.205,.292,.141],
  sloe=[.115,.046,.128],cloth=[.733,.567,.354],plum=[.247,.032,.073];
const {PI,hypot,abs}=Math;

function fruit(K,k){
  const {b,emit,roll}=K;
  for(let col=-1;col<=1;col++)for(let row=0;row<2;row++){
    const x=col*.888,z=.366-.704*row,y=1.05+row*.16;
    const c=[squash,rust,apple,sloe,sage,plum][(k+4+col+3*row)%6];
    b(x,1.039,z,.827,.039+.159*row,.651,walnut);
    for(const s of [-1,1]){
      b(x+s*.393,y,z,.044,.224,.667,honey);
      for(let j=0;j<2;j++)b(x,y+j*.09,z+s*.312,.757,.068,.027,shade(honey,.78+.36*roll()));
    }
    for(let j=0;j<4;j++)for(let i=0;i<5;i++){
      const d=.115+.027*roll();
      emit('inFruit',x+(i-2)*.141+.012*roll(),y+.029,z+(j-1.5)*.144,d,d*(col?.91:1.14),d,
        shade(c,.64+.68*roll()),china,0,roll(),36);
    }
    for(let i=-1;i<=1;i++)emit('inFruit',x+i*.19,y+.134,z+.082*roll(),.141,.129,.147,c,china,0,roll(),36);
    b(x-.166,y+.054,z+.344,.172,.128,.018,ink);
    for(let i=-1;i<=1;i++)b(x-.166+i*.041,y+.087,z+.355,.022,.061,.006,paper,linen);
  }
}

function books(K){
  const {b,emit}=K;
  for(let j=0;j<2;j++){
    const y=1.054+.32*j,z=-.143-j*.28;
    b(0,y,z,2.638,.042,.291,honey);
    if(j)for(const side of [-1,1])b(side*1.256,1.043,z,.051,.332,.283,walnut);
    for(let i=0;i<10;i++)faceOut(K,(i-4.5)*.253,y+.042,z,.193,.272-.023*(i%3),2*i+9*j);
  }
  for(let j=-3;j<=3;j++)volumes(K,j*.356,1.039,.451,4+j,2+((j+6)*5)%4);
  for(const q of [-1,1])b(q*1.435,1.961,.135,.018,.371,.026,bronze,brass);
  b(0,1.956,.134,2.919,.061,.038,walnut);
  b(0,1.804,.149,1.27,.311,.038,green);
  emit('box',0,1.816,.175,1.146,.286,.022,green,71,0,42,138);
}

function earthenware(K,k){
  const {emit,b,roll}=K;
  const colours=[porcelain,blue,green,rust,cloth];
  for(let i=-3;i<=3;i++){
    const x=i*.365,c=colours[(i+4+k)%5];
    const h=.347+.277*roll();
    emit('inJar',x,1.04,-.382,.302,h,.302,c,china);
    const z=i===2||i===-1?.203:.38+roll()*.112;
    if(i===1||i===-2){
      K.cyl(x,1.04,z,.312,.023,porcelain,china);
      K.cyl(x,1.063,z,.266,.009,c,china);
    }else for(let j=0;j<[2,0,4,1,0,3,1][i+3];j++)
      emit('inCup',x,1.04+.077*j,z,.271,.136,.271,colours[(j+2+k)%5],china,roll()*1.7);
    b(x,1.041,.616,.119,.014,.064,paper,linen);
  }
}

function bread(K){
  const {b,emit,roll}=K;
  for(let s=-1;s<=1;s++){
    const x=.89*s;
    b(x,1.042,0,.861,.056,1.331,honey);
    for(const j of [-1,1])b(x+j*.412,1.083,0,.032,.108,1.333,walnut);
    for(let j=0;j<4;j++)for(let i=-1;i<=1;i++){
      const h=.112+roll()*.066;
      emit('inBread',x+i*.25,1.1,.454-j*.307,.225,h,.279,shade(honey,1.02+roll()*.68),wood,roll()*.17);
    }
  }
}

function stall(K,id){
  const {b,lit}=K;
  const front=[green,plum,ink,green,blue,sage,rust,walnut,green,blue][id];
  b(0,.989,0,3.08,.05,1.638,honey);
  for(const side of [-1,1]){
    b(0,.151,side*.816,2.97,.837,.025,front,linen);
    for(let j=-5;j<=5;j++){
      const tint=shade(front,j%2?.8:1.084);
      b(j*.256,.211,side*.833,.047,.777,.022,tint,linen);
    }
    b(0,.199,side*.844,2.981,.041,.018,cloth,linen);
    b(0,2.229,side*1.259,3.541,.133,.036,front,linen);
    b(0,2.211,side*1.25,3.556,.041,.019,honey);
    b(side*1.493,2.237,0,.057,.086,2.532,walnut);
  }
  b(0,2.265,0,3.239,.064,.119,walnut);
  lit(0,2.221,0,1.892,.033,.08,[1,.78,.431],2.141);
  if(id===3)books(K);
  else if(id===2||id===4||id===7)fruit(K,id);
  else if(id===1||id===6)bread(K);
  else if(id===5||id===8)earthenware(K,id);
  else{
    for(let j=-2;j<=2;j++)K.plant(j*.53,1.04,.035,.499+.18*K.roll(),j&1?rust:blue);
    for(let j=-3;j<=3;j++)K.emit('inPot',j*.371,1.04,.569,.22,.208,.22,shade(honey,1.2),china);
  }
}

// Survey rows, rather than appending a second line of street traders at
// nominal coordinates. The stock follows the existing posts and basements.
export function dressStalls(w,batches,start){
  const D=w.data,data=[],groups=new Map();
  for(const d of w.draws){
    if(d.tenant||d.mesh!=='box')continue;
    for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
      const x=D[i],z=D[i+2];
      if(hypot(x+51.544,z-6811.672)>25||abs(D[i+4]-3)>.001||abs(D[i+5]-1)>.001
        ||abs(D[i+6]-1.6)>.001||abs(D[i+3]+1.032)>.002)continue;
      data.push(frame(x,D[i+1],z,D[i+3]));
    }
  }
  if(data.length!==10)return start;
  for(const [i,f] of data.entries()){
    const K=kit(f,92+i,{frontEdge:-2,H:-1,accent:green});
    stall(K,i);
    for(const [id,g] of K.groups){
      if(groups.has(id))groups.get(id).rows.push(...g.rows);
      else groups.set(id,g);
    }
  }
  w.marketCounters=data.length;
  for(const {mesh,near,rows} of groups.values()){
    w.draws.push({mesh,near,first:start/12,count:rows.length/12,x:-51.544,y:41.9,z:6811.672,r:26,tenant:true});
    batches.push(rows);start+=rows.length;
  }
  return start;
}

