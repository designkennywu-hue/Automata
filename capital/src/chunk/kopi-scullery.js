// Singapore wash and sorting benches. The rinse bay, end baskets and open
// tray stands adapt these references to the existing back wall.
// https://www.zaobao.com.sg/sme/news/story20181117-908274
// https://www.straitstimes.com/singapore/nea-asks-for-tray-return-ambassador-job-listings-to-be-taken-down
// https://gmpstainless.com/product/detail/double-sink-stainless-kitchen-set
// Dimensions in metres are modelling estimates. +v looks out to the cafe.
import {lay,MESH} from '../meshes.js';
import {quad,tube} from './under-base.js';
import {wood,metal,brass,linen,china,stone,steel,bronze,ink,paper,shade} from './room-kit.js';

const {PI,sin,cos}=Math,tin=[.401,.44,.434],rail=[.568,.589,.545],char=[.054,.078,.078],
  jade=[.034,.193,.153],aqua=[.094,.335,.305],ivory=[.799,.773,.659],leaf=[.27,.432,.208],
  scarlet=[.465,.062,.031],oak=[.481,.246,.085],cocoa=[.105,.045,.017],mustard=[.757,.361,.04],
  chalk=[.875,.843,.725],blue=[.059,.146,.204];
const sample=(n,fn)=>Array.from({length:n},(_,j)=>fn(j*PI*2/n,j));
function profile(F,P,n=12){
  const rows=P.map(([r,y])=>sample(n,t=>[r*sin(t),y,r*cos(t)]));
  for(let j=1;j<P.length;j++)for(let i=0;i<n;i++){
    const k=(i+1)%n,A=rows[j-1],B=rows[j],t=(i+.5)*PI*2/n,dy=P[j][1]-P[j-1][1];
    quad(F,[A[i],A[k],B[k],B[i]],[sin(t)*dy,P[j-1][0]-P[j][0],cos(t)*dy]);
  }
  for(const j of [0,P.length-1]){
    const A=rows[j];
    for(let i=2;i<n;i++)quad(F,[A[0],A[i-1],A[i],A[i]],[0,j===0?-1:1,0]);
  }
}
// Preserve the actual pivot of every installed fitting, including the ends
// of the two branch wastes. Centre the resulting box only at submission.
const fixtures=new Map();
function part(id,F){
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(q=>-q);
  for(const {P} of F)for(const p of P)for(let i=0;i<3;i++){
    lo[i]=Math.min(lo[i],p[i]);hi[i]=Math.max(hi[i],p[i]);
  }
  const d=hi.map((x,i)=>x-lo[i]),o=lo.map((x,i)=>i===1?x:x+d[i]*.5);
  for(const f of F){
    const cache=new Map();
    f.P=f.P.map(p=>{
      if(!cache.has(p))cache.set(p,p.map((x,i)=>(x-o[i])/d[i]));
      return cache.get(p);
    });
    f.N=f.N.map(n=>{
      const v=n.map((x,i)=>x*d[i]),l=Math.hypot(...v)||1;
      return v.map(x=>x/l);
    });
  }
  lay('inRinse'+id,F);fixtures.set(id,{d,o});
}
function put(K,id,x,y,v,c,m=metal,a=0,s=1){
  const {o,d}=fixtures.get(id);
  K.emit('inRinse'+id,x+s*(o[0]*cos(a)+o[2]*sin(a)),y+s*o[1],
    v+s*(o[2]*cos(a)-o[0]*sin(a)),...d.map(q=>q*s),c,m,a,.615,62);
}
function fittings(){
  const plate=[],mug=[],cup=[],pail=[],valve=[],coil=[],pipes=[],wire=[],cart=[];
  profile(plate,[[.046,0],[.061,.004],[.088,.023],[.086,.027],[.06,.012]]);
  profile(mug,[[.031,0],[.043,.049],[.043,.083],[.038,.083],[.032,.014]]);
  tube(mug,[[.042,.063,0],[.063,.067,0],[.071,.052,0],[.066,.036,0],[.04,.024,0]],.006,6);
  profile(cup,[[.036,0],[.057,.012],[.084,.071],[.078,.077],[.064,.042],[.042,.016]]);
  profile(pail,[[.124,0],[.156,.284],[.165,.29],[.164,.304],[.151,.304],[.116,.017]],16);
  const standing=plate.map(face=>{
    const rotate=([x,y,z])=>[y,x,-z],map=new Map();
    return {P:face.P.map(p=>{if(!map.has(p))map.set(p,rotate(p));return map.get(p);}),N:face.N.map(rotate)};
  });
  part('Standing',standing);
  part('Dish',plate);part('Mug',mug);part('Bowl',cup);part('Pail',pail);
  // Foot valve and swan spout, with a separate spring-supported pre-rinse
  // nozzle that parks ahead of the sill. The tap centre is on the bridge.
  tube(valve,[[0,.931,0],[0,1.23,0],[.026,1.267,.024],[.267,1.269,.243],[.3,1.235,.262],[.3,1.179,.262]],.016,10);
  tube(valve,[[0,1.021,0],[0,1.688,0]],.018,10);
  for(const s of [-1,1]){
    tube(valve,[[0,1.024,0],[s*.123,1.024,0],[s*.123,1.024,.064]],.016,8);
    tube(valve,[[s*.123,1.024,.056],[s*.174,1.066,.056]],.009,6);
  }
  const arc=t=>[-.192+.192*cos(t),1.653+.298*sin(t),.142-.142*cos(t)];
  tube(valve,sample(25,(_,j)=>arc(j*PI/24)),.01,8);
  tube(coil,sample(127,(_,j)=>{
    const t=j*PI/126,p=arc(t),a=j*PI/3,d=.022*cos(a),h=.022*sin(a);
    return [p[0]+.802*d*cos(t)+.595*h,p[1]+d*sin(t),p[2]-.595*d*cos(t)+.802*h];
  }),.0036,5);
  tube(valve,[[-.384,1.674,.284],[-.384,1.516,.284],[-.347,1.397,.305]],.015,9);
  tube(valve,[[-.348,1.423,.301],[-.317,1.456,.326],[-.322,1.529,.326]],.006,6);
  part('Tap',valve);part('Spring',coil);
  for(const s of [-1,1])tube(pipes,[[s*.369,.626,0],[s*.369,.411,0],[s*.325,.369,0],[0,.369,0]],.029,9);
  tube(pipes,[[0,.378,0],[0,.208,0],[0,.172,-.028],[0,.167,-.111],[0,.228,-.151],[0,.261,-.172],[0,.261,-.456]],.031,9);
  part('Waste',pipes);
  for(let j=0;j<11;j++){
    const u=-.328+.0656*j;
    tube(wire,[[u,.006,-.184],[u,.142,-.16],[u,.165,-.138],[u,.165,.132],[u,.142,.157],[u,.006,.181]],.0045,5);
  }
  part('Comb',wire);
  for(const s of [-1,1]){
    const v=s*.476;
    tube(cart,[[-.295,.088,v],[-.295,1.012,v],[-.258,1.052,v],[.258,1.052,v],[.295,1.012,v],[.295,.088,v]],.019,8);
  }
  part('Trolley',cart);
}
function benches(K){
  const {b,cyl}=K;
  const slab=(a,r,z,Z,y=.84,h=.061)=>b((a+r)/2,y,(z+Z)/2,r-a,h,Z-z,tin,metal);
  // Two actual openings with sloped bottoms. Rear apron finishes just
  // short of the existing street sill. The walking side faces +v.
  slab(-5.614,-.347,-9.362,-8.503);
  slab(.299,.391,-9.362,-8.503);
  slab(1.037,1.839,-9.362,-8.503);
  for(const x of [-.024,.714]){
    slab(x-.323,x+.323,-9.362,-9.193);
    slab(x-.323,x+.323,-8.604,-8.503);
    b(x,.593,-8.8985,.649,.034,.593,steel,metal);
    for(const s of [-1,1]){
      b(x+s*.312,.626,-8.8985,.022,.273,.587,shade(tin,.79),metal);
      b(x,.626,-8.8985+s*.283,.602,.273,.021,[.245,.293,.273],metal);
    }
    cyl(x,.627,-8.8985,.112,.005,ink);
    cyl(x,.632,-8.8985,.089,.004,steel);
    for(let i=0;i<5;i++)b(x-.031+i*.0155,.636,-8.8985,.006,.002,.048,ink,metal);
    cyl(x,.548,-8.8985,.134,.045,steel);
  }
  put(K,'Waste',.345,0,-8.8985,tin);
  b(-1.888,.837,-8.491,7.442,.048,.018,rail,metal);
  for(const x of [-5.501,-3.176,-.457,1.126,1.758])for(const v of [-9.256,-8.615]){
    cyl(x,0,v,.074,.067,ink);cyl(x,.067,v,.059,.773,steel);
    cyl(x,.717,v,.069,.063,tin);
  }
  b(-3.021,.216,-8.939,5.052,.04,.693,steel,metal);
  b(1.444,.164,-8.94,.691,.044,.717,steel,metal);
  for(let i=0;i<5;i++){
    const x=-5.159+.799*i;
    b(x,.256,-8.933,.684,.402,.507,i%2?jade:blue,metal);
    b(x,.658,-8.933,.712,.029,.528,tin,metal);
    b(x,.451,-8.675,.201,.114,.012,paper,linen);
    b(x,.517,-8.666,.104,.014,.006,ink,metal);
    b(x,.592,-8.662,.18,.031,.044,ink,metal);
  }
  put(K,'Pail',-.945,.256,-8.957,mustard);
  put(K,'Pail',1.408,.208,-8.794,blue);
  // Island drainboard on the dirty side and a clean slatted landing.
  for(let j=0;j<15;j++){
    b(1.113+j*.046,.901,-8.92,.026,.011,.608,rail,metal);
    b(-1.113+j*.046,.901,-8.92,.026,.011,.609,rail,metal);
  }
  const u=.345,v=-9.222;
  cyl(u,.901,v,.086,.078,steel);
  put(K,'Tap',u,0,v,rail);put(K,'Spring',u,0,v,char);
  for(const s of [-1,1])b(u+s*.123,1.006,v+.066,.033,.035,.016,s<0?scarlet:blue,china);
  cyl(u+.3,1.154,v+.262,.046,.051,steel);
  cyl(u-.384,1.491,v+.284,.044,.138,ink);
  cyl(u-.347,1.344,v+.305,.073,.064,char);
  cyl(u-.347,1.338,v+.305,.079,.022,steel);
  for(let i=0;i<4;i++)put(K,'Dish',.752,.627+i*.018,-8.838,ivory);
  put(K,'Mug',.916,.627,-8.812,jade,china,.677);
  put(K,'Bowl',.814,.627,-9.037,ivory,china);
  cyl(.814,.645,-9.037,.083,.003,cocoa);
  // Bottles standing by the return. Different necks, doser spouts and
  // colour-coded bands rather than product artwork or instructions.
  for(let i=0;i<3;i++){
    const x=1.263+i*.179,h=.164+i*.037;
    cyl(x,.912,-9.149,.121,h,[aqua,ivory,mustard][i],china);
    cyl(x,.912+h,-9.149,.046,.065,ivory,china);
    b(x,.973+h,-9.106,.032,.022,.112,char,metal);
    b(x,.947,-9.089,.084,.083,.013,ivory,linen);
    b(x,.982,-9.081,.059,.018,.006,blue,linen);
  }
  for(let i=0;i<5;i++)put(K,'Dish',1.522,.912+i*.016,-8.736,i===3?jade:ivory,china);
  for(let i=0;i<2;i++)put(K,'Mug',1.252,.912,-8.664-i*.179,i?jade:ivory,china,.72);
}

function dryRack(K){
  const {b,cyl}=K,x=-1.554,z=-8.92;
  for(const s of [-1,1])for(const q of [-1,1]){
    cyl(x+s*.836,.901,z+q*.279,.032,.739,tin);
    cyl(x+s*.836,1.625,z+q*.279,.038,.023,ink);
  }
  for(let j=0;j<3;j++){
    const y=.928+.283*j;
    b(x,y,z,1.726,.021,.624,[.284,.313,.295],metal);
    for(const s of [-1,1])b(x,y+.021,z+s*.303,1.724,.014,.021,rail,metal);
    for(let k=0;k<12;k++)b(x-.782+k*.142,y+.021,z,.017,.006,.582,tin,metal);
    if(j===0){
      put(K,'Comb',x-.384,y+.022,z,rail);
      for(let i=0;i<9;i++){
        put(K,'Standing',x-.685+i*.0656,y+.127,z,i===4?jade:ivory,china,0,1.134);
      }
      for(let i=0;i<3;i++)for(let q=0;q<4;q++)
        put(K,'Dish',x+.099+i*.25,y+.027+.016*q,z+.084,i===1?mustard:ivory,china);
    }else if(j===1){
      for(let k=0;k<9;k++)for(let q=0;q<2;q++){
        if(k===2&&!q)continue;
        const u=x+(k-4)*.176,v=z+.151-.272*q;
        put(K,'Mug',u,y+.027,v,(k+j)%4===0?jade:ivory,china,.66-q*.73);
        cyl(u,y+.084,v,.087,.01,(k+j)%4===0?ivory:jade,china);
      }
    }else{
      for(let i=0;i<6;i++)for(let q=0;q<2+i%3;q++)
        put(K,'Bowl',x-.666+i*.268,y+.027+q*.029,z+.014,q===1?scarlet:ivory,china);
    }
  }
}
function prep(K){
  const {b,cyl,emit}=K;
  // Produce storage below the collection hatch. The ticket rail rides
  // on the table uprights, in front of the opaque section of the shutter.
  for(const x of [-5.411,-2.639])b(x,.901,-9.229,.034,.994,.038,steel,metal);
  b(-4.025,1.809,-9.203,2.805,.053,.049,tin,metal);
  for(let j=0;j<7;j++){
    const x=-5.162+j*.201,h=.171+.036*(j%3);
    b(x,1.827-h,-9.173,.155,h,.008,shade(paper,.913+.041*(j%3)),linen);
    b(x,1.802,-9.164,.037,.041,.012,ink,metal);
    for(let i=0;i<4;i++)b(x-.009,1.749-i*.021,-9.165,.11-(i+j)%3*.017,.009,.008,i===0?scarlet:steel,linen);
  }
  b(-4.209,.901,-8.833,1.343,.059,.501,oak,wood);
  // Cutting board, sliced pullman loaf, crock, butter dish and flat knife.
  for(let i=0;i<7;i++){
    const x=-4.726+.042*i;
    emit('inSeat',x,.96,-8.821,.04,.174,.196,i===0?oak:[.724,.435,.158],wood);
    emit('inSeat',x,.96,-8.821,.038,.152,.201,paper,linen);
  }
  for(let i=0;i<3;i++){
    const x=-4.242+i*.217;
    b(x,.96,-8.823,.181,.027,.181,oak,wood,.019*i);
    b(x,.987,-8.823,.165,.006,.169,paper,linen,.019*i);
    if(i<2)b(x,.993,-8.823,.148,.008,.142,leaf,linen,.019*i);
  }
  b(-3.929,.96,-8.653,.309,.007,.036,rail,metal,.052);
  b(-3.711,.96,-8.666,.144,.024,.044,[.193,.074,.024],wood,.052);
  for(const x of [-5.336,-5.118]){
    cyl(x,.901,-8.816,.175,.228,ivory,china);
    cyl(x,1.129,-8.816,.142,.007,cocoa,china);
    for(let i=0;i<6;i++)cyl(x+.051*cos(i),1.136,-8.816+.051*sin(i),.011,.147+.033*cos(i),i%2?tin:oak);
  }
  b(-3.026,.901,-8.837,.682,.022,.592,steel,metal);
  for(let i=0;i<2;i++)for(let j=0;j<3;j++){
    const u=-3.229+j*.205,z=-8.704-i*.246;
    put(K,'Bowl',u,.923,z,j===1?jade:ivory,china);
    cyl(u,.964,z,.122,.007,[leaf,mustard,cocoa][j],china);
  }
  for(let j=0;j<5;j++)emit('inSeat',-4.572,.901+j*.049,-9.18,.573,.049,.16,j===2?jade:ivory,linen);
}

function trayBay(K){
  const {b,cyl,emit}=K;
  // u increases to the right as seen by a worker facing the side wall.
  // A front rail holds each bus tray back from the clear return aisle.
  const X=4.745,Z=-5.706;
  for(let i=0;i<4;i++)for(const s of [-1,1]){
    const v=Z+(i-1.5)*1.024,x=X+s*.347;
    b(x,0,v,.079,.118,.079,ink,metal);
    b(x,.118,v,.048,1.934,.048,tin,metal);
    b(x,1.959,v,.061,.062,.067,steel,metal);
  }
  for(const [j,h] of [.183,.721,1.217,1.779].entries()){
    b(X,h,Z,.783,.044,3.151,[.284,.313,.295],metal);
    b(X-.397,h+.004,Z,.018,.034,3.137,rail,metal);
    if(j===3)continue;
    for(let k=0;k<3;k++){
      const v=Z+(k-1)*1.024,y=h+.044,c=[jade,scarlet,blue][k];
      if(!j){
        b(X,y,v,.567,.331,.765,c,metal);
        b(X-.285,y+.139,v,.012,.112,.239,paper,linen);
        b(X-.293,y+.181,v,.008,.026,.105,steel,metal);
        b(X-.289,y+.267,v,.017,.036,.192,char,metal);
        b(X,y+.331,v,.584,.033,.794,tin,metal);
        continue;
      }
      const n=k===0&&j===2?4:k===2&&j===1?3:1;
      for(let i=0;i<n;i++){
        b(X,y+i*.037,v,.597,.017,.799,c,metal);
        for(const s of [-1,1]){
          b(X+s*.292,y+.017+i*.037,v,.014,.02,.799,c,metal);
          b(X,y+.017+i*.037,v+s*.393,.57,.02,.013,c,metal);
        }
      }
      if(n>1)continue;
      put(K,'Bowl',X-.136,y+.017,v-.149,ivory,china,0,1.425);
      cyl(X-.136,y+.053,v-.149,.139,.003,j===1?cocoa:mustard,china);
      put(K,'Dish',X+.111,y+.017,v+.152,ivory,china,0,1.506);
      put(K,'Mug',X-.137,y+.017,v+.154,k===0?ivory:jade,china,1.71);
      cyl(X-.137,y+.087,v+.154,.076,.002,cocoa,china);
      b(X+.126,y+.017,v-.179,.019,.008,.238,oak,wood,.056);
      b(X+.156,y+.017,v-.179,.019,.008,.238,oak,wood,.056);
      for(let q=0;q<5;q++)
        b(X+.101+.046*sin(q*2),y+.035,v+.139+.036*cos(q),.016,.004,.026,q%2?oak:leaf,linen,q);
    }
  }
  // Raised pictograms identify cups and plates on both returns.
  b(4.447,1.832,Z,.074,.327,3.142,jade,metal);
  for(let j=0;j<3;j++){
    const z=Z+(j-1)*1.024;
    b(4.399,1.866,z,.022,.26,.874,ivory,linen);
    for(let i=0;i<3;i++)b(4.381,1.917+i*.035,z+.104,.018,.016,.326-i*.057,j===2?scarlet:jade,metal);
    b(4.381,1.912,z-.178,.017,.024,.222,[.193,.074,.024],wood);
    b(4.38,1.942,z-.201,.02,.112,.122,jade,metal);
    b(4.382,1.971,z-.122,.016,.061,.042,jade,metal);
    b(4.368,1.984,z-.129,.014,.036,.026,ivory,metal);
  }
  // Lower bus trolley can roll along the east wall to the wash station.
  const x=4.718,v=-8.207;
  put(K,'Trolley',x,0,v,rail);
  for(const s of [-1,1])for(const t of [-1,1]){
    emit('inStool',x+s*.295,0,v+t*.476,.091,.096,.064,ink,metal);
    cyl(x+s*.295,.086,v+t*.476,.047,.06,tin);
  }
  for(const y of [.164,.564,.915]){
    b(x,y,v,.642,.041,1.017,steel,metal);
    for(const s of [-1,1])b(x+s*.312,y+.041,v,.016,.032,.89,rail,metal);
  }
  for(let i=0;i<4;i++)emit('inSeat',x,.605+.048*i,v-.129,.394,.048,.507,i===3?leaf:ivory,linen);
  for(let i=0;i<7;i++)put(K,'Dish',x,.956+i*.019,v-.156,ivory,china,0,1.461);
  put(K,'Pail',x,.956,v+.189,aqua);
  // Segregated tub at the public end, inset mouth open below its rim.
  const u=4.739,V=-3.604;
  b(u,0,V,.559,.088,.563,char,metal);
  b(u,.088,V,.624,.741,.646,blue,metal);
  b(u,.829,V,.634,.012,.658,ink,metal);
  for(const s of [-1,1]){
    b(u+s*.297,.841,V,.063,.073,.683,tin,metal);
    b(u,.841,V+s*.309,.531,.073,.062,tin,metal);
  }
  b(4.419,.529,V,.023,.156,.321,paper,linen);
  b(4.405,.588,V,.009,.037,.211,jade,metal);
}

export function scullery(K,f){
  if(!MESH.inRinseDish)fittings();
  benches(K);dryRack(K);prep(K);trayBay(K);
  f.mark('wash sinks',.345,-8.901,.893);
  f.mark('drying rack',-1.554,-8.621,1.26);
  f.mark('prep bench',-4.209,-8.833,.959);
  f.mark('tray return',4.353,-5.706,1.103);
}
