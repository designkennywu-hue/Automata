// Back room of a Singapore tea blender. The pink paper, shallow trays and
// dark timber packet storage are adapted from photographs of Pek Sin Choon.
// https://cnalifestyle.channelnewsasia.com/dining/pek-sin-choon-chinese-tea-singapore-heritage-chinatown-history-342666
// https://cnalifestyle.channelnewsasia.com/dining/kym-ng-pek-sin-choon-ng-ah-sio-bak-kut-teh-389791
// The freestanding scale uses an open bow on the tea side for scoop access.
// https://www.chairish.com/product/23789177/antique-english-wt-avery-freestanding-brass-tea-scale-on-wooden-base
// All dimensions are modelling estimates. Hand-drawn die and carton designs.
import {lay,MESH} from '../meshes.js';
import {quad,tube,box} from './under-base.js';
import {wood,metal,brass,linen,china,steel,bronze,ink,paper,shade,walnut,honey} from './room-kit.js';

const {PI,sin,cos}=Math, gold=[.696,.418,.104],dark=[.086,.035,.015],rose=[.843,.143,.296],
  cinnabar=[.493,.047,.025],spruce=[.027,.144,.125],pale=[.881,.826,.683],
  kraft=[.594,.355,.141],tea=[.055,.036,.016],oolong=[.138,.125,.041],tin=[.385,.429,.448];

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
// Encode each profile once, retaining the installation pivot in metres.
const fixtures=new Map();
function part(id,F){
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(q=>-q);
  for(const {P} of F)for(const p of P)for(let i=0;i<3;i++){
    lo[i]=Math.min(lo[i],p[i]);hi[i]=Math.max(hi[i],p[i]);
  }
  const d=hi.map((x,i)=>Math.max(.0001,x-lo[i])),o=lo.map((x,i)=>i===1?x:x+d[i]*.5);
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
  lay('inTeaWorks'+id,F);fixtures.set(id,{d,o});
}
function put(K,id,x,y,v,c,m=metal,a=0,s=1){
  const {o,d}=fixtures.get(id);
  K.emit('inTeaWorks'+id,x+s*(o[0]*cos(a)+o[2]*sin(a)),y+s*o[1],
    v+s*(o[2]*cos(a)-o[0]*sin(a)),...d.map(q=>q*s),c,m,a,.615,62);
}
function fittings(){
  const stem=[],bow=[],pan=[],weights=[],riddle=[],scoop=[],handle=[],truck=[],wheel=[];
  profile(stem,[[.059,0],[.064,.012],[.043,.019],[.042,.034],[.024,.055],[.019,.171],
    [.026,.181],[.019,.193],[.014,.451],[.022,.456],[.021,.482],[.013,.49],
    [.011,.572],[.018,.581],[.011,.592],[.019,.603],[.013,.619],[.004,.626]],16);
  // Pierced double beam and a swan-neck offset to clear the leaf pan.
  tube(bow,[[0,.469,-.018],[0,.469,.036]],.012);
  for(const d of [-1,1]){
    for(const h of [-1,1])tube(bow,[[0,.469+h*.023,.021],[.204*d,.469+h*.009,.021]],.0042);
    tube(bow,[[d*.114,.454,.021],[d*.114,.484,.021]],.004);
    tube(bow,[[d*.204,.443,.021],[d*.204,.491,.021]],.0078);
    tube(bow,[[d*.204,.447,.021],[d*.193,.436,.021],[d*.204,.421,.021],
      [d*.215,.436,.021],[d*.204,.447,.021]],.003,6,true);
  }
  tube(bow,[[-.204,.421,.021],[-.204,.395,.021],[-.22,.383,.021],[-.333,.383,.021],
    [-.35,.365,.021],[-.35,.091,.021],[-.338,.075,.021],[-.232,.075,.021]],.007);
  for(let i=0;i<3;i++){
    const a=2*i*PI/3+.17;
    tube(bow,[[.204,.422,.021],[.204+.092*sin(a),.128,.021+.092*cos(a)]],.0026,5);
  }
  profile(pan,[[.064,0],[.096,.014],[.113,.047],[.116,.052],[.111,.055],[.1,.033],[.087,.018],[.063,.006]],24);
  profile(weights,[[.028,0],[.031,.006],[.03,.041],[.027,.048],[.012,.052],[.012,.061],[.019,.066],[.018,.073],[.014,.078]]);
  profile(riddle,[[.31,0],[.338,.015],[.35,.088],[.356,.089],[.353,.101],[.343,.102],[.332,.021],[.303,.015]],28);
  // Broad, upturned metal scoop with a rolled lip. Handle tilts clear of the sieve.
  const at=(j,d,q=0)=>{
    const a=PI*(j/12-.5);
    return [sin(a)*(.048+d*.012+q),.067-(.06+q)*cos(a)+.05*(1-d),.208*d];
  };
  for(let i=0;i<12;i++){
    quad(scoop,[at(i,0),at(i+1,0),at(i+1,1),at(i,1)],[0,1,0]);
    quad(scoop,[at(i,0,.002),at(i,1,.002),at(i+1,1,.002),at(i+1,0,.002)],[0,-1,0]);
    quad(scoop,[at(i,1),at(i,1,.002),at(i+1,1,.002),at(i+1,1)],[0,0,1]);
    const c=[0,.115,0];
    quad(scoop,[at(i,0),at(i+1,0),c,c],[0,0,-1]);
  }
  tube(scoop,Array.from({length:13},(_,i)=>at(i,1)),.0022,5);
  tube(scoop,[[0,.089,.004],[0,.163,-.161]],.011);
  tube(handle,[[0,.119,-.057],[0,.181,-.2]],.017);
  // A pair of small angular chips forms each crimp in the heap. The underlying
  // dark mound closes their gaps when the camera looks along the tray rim.
  const pile=[],curl=[[],[]];
  profile(pile,[[.1,0],[.074,.026],[.04,.042],[.012,.048]],19);
  for(let i=0;i<174;i++){
    const a=i*2.39996,r=.098*Math.sqrt(i/174),x=r*cos(a),z=r*sin(a),b=i*.716,
      y=.0485-.026*(r/.1)**1.6-.021*(r/.1)**3+.004*sin(i*1.65),
      p=(u,h,v)=>[x+u*cos(b)-v*sin(b),y+h,z+u*sin(b)+v*cos(b)];
    const A=p(-.009,0,0),B=p(-.002,.005,.003),C=p(.008,.002,0);
    quad(curl[i%5===0?1:0],[A,B,C,p(0,-.001,-.003)],[0,1,0]);
  }
  part('Heap',pile);part('Curl',curl[0]);part('Fleck',curl[1]);
  // Stamp die 茶 in a square seal. Draw strokes on the packaging, never on
  // the shop sign atlas. Local +v is the printed face.
  const die=[];
  for(const [x,y,u,v] of [[-3,2.7,3,2.7],[-1.5,3.55,-1.5,2],[1.5,3.55,1.5,2],
    [0,1.95,-3.4,-.35],[0,1.95,3.4,-.35],[-2.25,-.86,2.25,-.86],[0,.27,0,-3.58],
    [-1,-1.57,-2.88,-3.03],[1,-1.57,2.88,-3.03]]){
    const l=Math.hypot(u-x,v-y),a=(v-y)*.29/l,b=(u-x)*.29/l;
    quad(die,[[x-a,y+b],[x+a,y-b],[u+a,v-b],[u-a,v+b]].map(([x,y])=>[x*.01,y*.01,0]),[0,0,1]);
  }
  const band=[...die.map(({P,N})=>({P:[...P],N:[...N]}))];
  box(band,-.0465,-.087,-.001,.0465,-.075,.001);
  part('Seal',band);
  const guards=[],ribs=[],pull=[];
  for(const d of [-1,1]){
    box(guards,d*.278-.016,.035,-.2625,d*.278+.016,.445,.2625);
    const y=d>0?.443:0;
    box(guards,-.2955,y,-.2655,.2955,y+.037,.2655);
    box(ribs,d*.188-.02,.039,-.2765,d*.188+.02,.441,.2765);
    box(ribs,d*.187-.0215,.48,-.2585,d*.187+.0215,.501,.2585);
  }
  box(pull,-.0785,.094,-.009,.0785,.157,.009);
  box(pull,-.0775,.064,-.012,.0775,.096,.038);
  part('Guards',guards);part('Battens',ribs);part('Pull',pull);
  part('Die',die);
  // Commercial handcart is parked with toe plate towards the cross aisle.
  for(const d of [-1,1]){
    const x=.196*d;
    tube(truck,[[x,.048,0],[x,.91,0],[x,1.102,.034],[x,1.143,.081],[x,1.143,.157]],.018);
    tube(truck,[[x,.084,0],[x,.119,.071],[x,.274,0]],.014);
  }
  for(let j=0;j<4;j++)tube(truck,[[-.196,.195+j*.224,0],[.196,.195+j*.224,0]],.013);
  tube(truck,[[-.29,.109,.071],[.29,.109,.071]],.02);
  profile(wheel,[[.078,-.035],[.099,-.033],[.109,-.023],[.109,.023],[.099,.033],[.078,.035]],20);
  for(const f of wheel)for(const k of ['P','N']){
    const p=new Map();f[k]=f[k].map(q=>{if(!p.has(q))p.set(q,[q[1],-q[0],q[2]]);return p.get(q);});
  }
  for(const [id,F] of Object.entries({Stem:stem,Beam:bow,Pan:pan,Weight:weights,Tray:riddle,Metal:scoop,
    Grip:handle,Truck:truck,Wheel:wheel}))part(id,F);
}

const H=.899;
function heap(K,x,y,z,c,s=1,a=0){
  for(const [m,k] of [['Heap',.77],['Curl',1.31],['Fleck',2.01]])
    put(K,m,x,y,z,shade(c,k),linen,a,s);
}
function bench(K,x,closed){
  const {b}=K;
  b(x,.832,-8.694,3.243,H-.832,1.254,shade(honey,.79));
  b(x,.839,-8.059,3.236,.026,.017,walnut);
  b(x,H,-9.307,3.236,.115,.039,walnut);
  if(closed){
    b(x,0,-8.754,3.063,.118,.995,dark);
    b(x,.109,-8.764,3.164,.723,1.087,dark);
    for(let j=0;j<5;j++){
      const u=x-1.249+j*.6245;
      for(let i=0;i<3;i++){
        const y=.125+i*.234;
        b(u,y,-8.189,.607,.221,.071,shade(walnut,.84+.28*K.roll()));
        b(u,y+.035,-8.15,.528,.15,.011,shade(honey,.57));
        put(K,'Pull',u,y,-8.137,bronze,brass);
        b(u,y+.106,-8.126,.122,.038,.006,paper,linen);
      }
    }
  }else{
    for(const d of [-1,1])for(const t of [-1,1])b(x+d*1.472,0,-8.693+t*.513,.105,.832,.111,walnut);
    for(const t of [-1,1])b(x,.683,-8.695+t*.511,2.839,.149,.074,walnut);
    b(x,.147,-8.709,2.871,.049,1.036,honey);
    for(let i=0;i<4;i++){
      const u=x-1.04+i*.685;
      b(u,.196,-8.696,.582,.365,.742,shade(kraft,.65+.08*i),linen);
      b(u,.557,-8.697,.599,.052,.762,kraft,linen);
      b(u-.104,.239,-8.321,.281,.129,.011,paper,linen);
      b(u+.192,.199,-8.323,.055,.356,.008,walnut,linen);
      b(u+.192,.558,-8.311,.055,.052,.016,walnut,linen);
    }
  }
}
function scale(K){
  const {b,cyl}=K,x=-2.18,z=-8.464,y=H+.06;
  b(x,H,z,.826,.043,.46,dark);
  b(x,H+.043,z,.802,.017,.438,walnut);
  b(x,H+.018,z+.232,.204,.021,.005,gold,brass);
  put(K,'Stem',x,y,z,gold,brass);put(K,'Beam',x,y,z,bronze,brass);
  put(K,'Pan',x-.204,y+.079,z+.021,gold,brass,0,1.247);
  put(K,'Pan',x+.204,y+.081,z+.021,gold,brass,0,.871);
  heap(K,x-.204,y+.108,z+.021,tea,1.19);
  put(K,'Weight',x+.204,y+.087,z+.021,bronze,brass,0,1);
  // Graduated brass index, centred pointer and a fitted block of test weights.
  b(x,y+.492,z+.019,.138,.046,.01,paper,linen);
  for(let i=-6;i<=6;i++){
    const h=i%3?.011:.022;
    b(x+i*.01,y+.535-h,z+.025,.0029,h,.004,i?ink:cinnabar,metal);
  }
  b(x,y+.465,z+.031,.006,.062,.006,cinnabar,metal);
  const u=-1.446,v=-8.332;
  b(u,H,v,.433,.04,.213,walnut);b(u,H+.04,v,.398,.006,.192,spruce,linen);
  for(let i=0;i<5;i++){
    const k=1.42-.208*i,X=u-.142+.099*i-i*i*.0046;
    cyl(X,H+.046,v,.073*k,.004,ink,metal);
    if(i!==2)put(K,'Weight',X,H+.05,v,gold,brass,0,k);
  }
  // Shallow sorting sieve with three lots deliberately left unmixed.
  const U=-3.562,V=-8.498;
  put(K,'Tray',U,H,V,bronze,brass);
  cyl(U,H+.016,V,.648,.046,shade(tea,.82),linen);
  for(let i=0;i<7;i++){
    const a=i*PI/3;
    heap(K,U+(i===6?0:.181*cos(a)),H+.061,V+(i===6?0:.181*sin(a)),i===3||i===4?oolong:tea,i===6?1.49:1.31,a);
  }
  put(K,'Metal',U+.158,H+.082,V-.087,tin,metal,-.76);
  put(K,'Grip',U+.158,H+.082,V-.087,dark,wood,-.76);
  for(const [x,z] of [[-4.079,-8.668],[-3.967,-8.27],[-2.993,-8.528]]){
    K.emit('inDish',x,H,z,.193,.061,.193,pale,china);
    heap(K,x,H+.022,z,x<-4?tea:oolong,.681,x);
  }
}
function shelf(K,x,lo,rows,n){
  const {b}=K,w=3.193,d=.328;
  b(x,lo+.009,-9.337,w-.016,.399*rows+.005,.025,dark);
  for(let j=0;j<=rows;j++){
    const y=lo+j*.399;
    b(x,y,-9.174,w,.039,d,walnut);
    b(x,y+.007,-9.006,w-.006,.013,.011,honey);
  }
  for(const s of [-1,1])b(x+s*(w/2-.024),lo+.003,-9.17,.04,.399*rows+.031,d,walnut);
  for(let j=0;j<rows;j++){
    const y=lo+j*.399+.039;
    for(let i=0;i<n;i++){
      const u=x+(i-(n-1)/2)*3.12/n;
      if(i>0)b(u-1.56/n,y,-9.195,.023,.36,.266,walnut);
      const c=[spruce,kraft,cinnabar,paper,rose,walnut][(j*2+Math.floor(i/2)+(x>0?1:0))%6];
      if(x>0&&i===1&&j===0)continue;
      if(x<0&&i===3&&j===1){
        for(let k=0;k<4;k++){
          const v=u-.133+.089*k;
          b(v,y,-9.187,.081,.227+.023*(k%3),.22,k%2?paper:spruce,linen);
          b(v,y+.085,-9.072,.05,.106,.013,bronze,brass);
        }
      }else if(x>0&&j===0){
        for(let k=0;k<2;k++)canister(K,u+(k?1:-1)*.113,y,-9.172,k?kraft:c,.82);
      }else{
        b(u,y,-9.171,3.12/n-.044,.305,.278,shade(c,.91+.114*K.roll()),linen);
        b(u,y+.279,-9.169,3.12/n-.037,.041,.292,shade(c,1.07),linen);
        b(u,y+.036,-9.027,.145,.203,.013,c===paper?cinnabar:pale,linen);
        put(K,'Seal',u,y+.152,-9.019,c===paper?pale:cinnabar,linen);
      }
    }
  }
}
function canister(K,x,y,z,c,s=1){
  const tube=(h,r,t,c,m)=>K.cyl(x,y+h*s,z,r*s,t*s,c,m);
  tube(0,.202,.301,c,linen);tube(.009,.207,.018,bronze,brass);
  tube(.246,.211,.043,shade(c,.83),linen);tube(.288,.21,.019,gold,brass);
  K.b(x,y+.057*s,z+.1*s,.082*s,.151*s,.011*s,paper,linen);
  put(K,'Die',x,y+.136*s,z+.108*s,cinnabar,linen,0,.75*s);
}
function wraps(K){
  const {b,cyl}=K;
  // Trimmed pink squares, one open serving and folded parcels in a dispatch tray.
  const x=2.27,z=-8.429;
  cyl(x,H,z,.647,.04,walnut,wood);
  b(x,H+.04,z,.335,.004,.335,pale,linen,.25);
  b(x,H+.044,z,.32,.003,.32,rose,linen,.25);
  heap(K,x,H+.047,z,tea,.896);
  for(let i=0;i<3;i++){
    b(1.501,H+i*.037,-8.43,.331,.029,.331,rose,linen,.034*(i-1));
    b(1.501,H+.029+i*.037,-8.43,.332,.008,.332,pale,linen,.034*(i-1));
  }
  for(let j=0;j<3;j++)canister(K,1.29+j*.249,H,-8.785,[kraft,spruce,cinnabar][j],.963);
  const u=3.674,v=-8.468;
  b(u,H,v,.931,.022,.567,walnut);
  for(const s of [-1,1]){
    b(u+s*.456,H+.022,v,.018,.138,.566,honey);
    b(u,H+.022,v+s*.273,.894,.074,.019,walnut);
  }
  for(let i=0;i<5;i++)for(let j=0;j<3;j++){
    if(j===2&&i<2)continue;
    const X=u+(i-2)*.169,V=v+(j-1)*.168,t=K.roll()*.055;
    b(X,H+.022,V,.152,.123,.149,rose,linen,t);
    b(X,H+.145,V,.149,.022,.116,shade(rose,.86),linen,t);
    b(X,H+.024,V+.074,.077,.123,.013,paper,linen,t);
    b(X,H+.166,V,.078,.004,.123,pale,linen,t);
    put(K,'Die',X,H+.085,V+.084,cinnabar,linen,0,.81);
  }
  // Red ink pad and a pair of turned chops. Behind the stamps sits
  // a jar of marking brushes and cotton tying cord.
  b(2.871,H,-8.306,.239,.029,.181,dark);
  b(2.871,H+.029,-8.306,.214,.009,.154,cinnabar,linen);
  for(let j=0;j<2;j++){
    const u=2.769+j*.167,y=H,z=-8.57;
    b(u,y,z,.122,.011,.12,cinnabar,linen);
    b(u,y+.011,z,.131,.063,.129,walnut);
    cyl(u,y+.074,z,.057,.025,bronze,brass);
    K.emit('inStool',u,y+.099,z,.063,.087,.063,dark,wood);
    K.emit('inFruit',u,y+.172,z,.092,.074,.092,walnut,wood);
  }
  K.emit('inCup',3.075,H,-8.817,.145,.194,.145,spruce,china);
  for(let i=0;i<4;i++){
    const X=3.037+i*.023,Y=H+.257+.019*(i%3);
    cyl(X,H+.124,-8.817,.016,Y-H-.124,honey,wood);
    cyl(X,Y,-8.817,.021,.042,tin,metal);
    K.emit('inFruit',X,Y+.042,-8.817,.024,.056,.024,dark,linen);
  }
  for(let i=0;i<2;i++){
    const X=2.521+i*.24,V=-8.811;
    cyl(X,H,V,.205,.019,walnut,wood);
    cyl(X,H+.019,V,.187-i*.043,.169,kraft,linen);
    cyl(X,H+.188,V,.205,.021,walnut,wood);
    cyl(X,H+.209,V,.063,.025,bronze,brass);
  }
  for(let i=0;i<3;i++)canister(K,3.361+i*.306,H,-8.909,[kraft,kraft,spruce][i],1.139);
}

function chest(K,x,y,z,s=1){
  // Galvanised edge guards around plywood, nailed-on battens and bonded seal.
  const b=(u,h,v,w,t,d,c,m)=>K.b(x+u*s,y+h*s,z+v*s,w*s,t*s,d*s,c,m);
  b(0,.025,0,.574,.447,.513,shade(kraft,.74+K.roll()*.18),wood);
  put(K,'Guards',x,y,z,tin,metal,0,s);
  put(K,'Battens',x,y,z,honey,wood,0,s);
  for(const d of [-1,1]){
    b(0,.155,d*.266,.268,.159,.021,paper,linen);
  }
  b(0,.023,0,.298,.093,.561,spruce,linen);
  put(K,'Die',x,y+.235*s,z-.279*s,cinnabar,linen,PI,1.62*s);
  b(-.215,.331,-.269,.089,.065,.011,cinnabar,linen);
}
function receipt(K){
  // Supplies come through the public shop on a two-wheeler, then turn
  // right off the clear central run. There is no rear receiving door.
  const {b,cyl}=K,x=2.825,v=-5.827;
  put(K,'Truck',x,0,v,spruce,metal);
  for(const d of [-1,1]){
    put(K,'Wheel',x+d*.263,.109,v+.071,ink,metal);
    put(K,'Wheel',x+d*.285,.109,v+.071,tin,metal,0,.56);
    b(x+d*.196,1.122,v+.109,.044,.043,.115,ink,linen);
  }
  b(x,0,v-.195,.544,.053,.411,steel,metal);
  for(let i=0;i<2;i++)chest(K,x,.053+.386*i,v-.232,.77);
  for(const [u,s,n] of [[1.578,.979,2],[3.783,1.038,1],[-3.862,1.048,2]])
    for(let i=0;i<n;i++)chest(K,u,.501*i*s,-5.951,s);
  for(const [u,h,c] of [[-1.545,.718,spruce],[-2.253,.871,walnut],[-2.975,.811,bronze]]){
    const z=-5.964;
    cyl(u,0,z,.549,h,c,wood);
    for(const k of [.061,.743,.948])cyl(u,h*k,z,.568,.036,tin,metal);
    b(u,.232,z-.276,.166,.225,.018,paper,linen);
    put(K,'Die',u,.341,z-.287,cinnabar,linen,PI,1.49);
    cyl(u,h,z,.574,.046,honey,wood);
    if(u===-2.253){
      put(K,'Tray',u,h+.046,z,tin,metal,0,.736);
      heap(K,u,h+.061,z,oolong,1.957,.55);
    }else{
      for(const d of [-1,1])b(u+d*.079,h+.046,z,.029,.06,.026,bronze,brass);
      b(u,h+.103,z,.189,.022,.032,ink,metal);
    }
  }
}
export function teaPacking(K,f){
  if(!MESH.inTeaWorksStem)fittings();
  bench(K,-2.687,true);bench(K,2.687,false);
  shelf(K,-2.687,1.054,4,5);shelf(K,2.687,1.43,3,5);
  scale(K);wraps(K);receipt(K);
  f.mark('loose leaf blending tray',-3.562,-8.498,1.01);
  f.mark('brass beam balance',-2.18,-8.464,1.427);
  f.mark('hand wrapping board',2.27,-8.429,.96);
  f.mark('tea stamp and pad',2.871,-8.306,.941);
  f.mark('inbound tea chest trolley',2.825,-6.059,.514);
}
