// Blue scallop glazing with a floating oak cabinet in Chiado
// https://www.idealista.pt/news/imobiliario/construcao/2026/05/26/75525-edificio-pombalino-da-lugar-a-novos-apartamentos-no-coracao-do-chiado
// Alfama shower riser, plate and controls against saturated blue tile
// https://www.booking.com/hotel/pt/saudade-alfama-iii.html
// Original apartment details in estimated metres. Z is the inner rear wall.
import {lay,MESH} from '../meshes.js';
import {quad,tube,skin} from './under-base.js';
import {wood,stone,linen,metal,brass,china,glow,ink,bronze,paper,walnut,shade} from './room-kit.js';
const {sin,cos,PI}=Math,A=PI/2,tau=PI*2,
  white=[.862,.836,.767],milk=[.674,.638,.55],silver=[.326,.376,.401],
  blue=[.024,.143,.224],aqua=[.132,.421,.489],tide=[.029,.236,.332],
  gold=[.572,.342,.124],oak=[.515,.297,.139],coral=[.686,.151,.063];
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
  lay('inTejoBath'+id,F);fixtures.set(id,{d,o});
}
function put(K,id,x,y,v,c,m=metal,a=0,s=1,range=62){
  const {o,d}=fixtures.get(id);
  K.emit('inTejoBath'+id,x+s*(o[0]*cos(a)+o[2]*sin(a)),y+s*o[1],
    v+s*(o[2]*cos(a)-o[0]*sin(a)),...d.map(q=>q*s),c,m,a,m===glow?1.58:.681,range);
}
function forms(){
  if(MESH.inTejoBathBasin)return;
  // Turned profiles. All faces are outward from the room or the bowl.
  function lathe(name,profile,axis){
    const F=[],G=[],C=[];
    const pos=(x,y,z)=>axis?[x,z,y]:[x,y,z];
    for(const [y,r] of profile){
      C.push(pos(0,y,0));
      G.push(Array.from({length:28},(_,i)=>pos(r*cos(i*tau/28),y,r*sin(i*tau/28))));
    }
    skin(F,G,C);lay('inTejoBath'+name,F);
  }
  lathe('Basin',[[0,.29],[.03,.345],[.74,.482],[.954,.5],[1,.485],[.982,.451],[.329,.31],[.204,.196],[.174,.001]]);
  lathe('Bowl',[[0,.263],[.091,.336],[.417,.373],[.763,.491],[.92,.5],[1,.483],[1,.436],[.918,.387],[.575,.348],[.28,.103],[.246,.001]]);
  lathe('Round',[[-.49,.001],[-.49,.437],[-.308,.5],[.265,.5],[.491,.438],[.491,.001]],true);
  const f=[],tiles=[];
  // Arc and cusp edges share the same curve where adjacent rows interlock.
  for(let i=0;i<8;i++){
    const p=(j,top)=>{
      const t=Math.abs(j/4-1);
      return [j/8-.5,.5*(top?1+Math.sqrt(1-t*t):Math.sqrt(1-(1-t)*(1-t))),0];
    };
    const a=p(i,0),b=p(i+1,0),c=p(i+1,1),d=p(i,1);
    if(i===7)quad(tiles,[d,a,b,b],[0,0,1]);else if(!i)quad(tiles,[a,b,c,c],[0,0,1]);else quad(tiles,[a,b,c,d],[0,0,1]);
  }
  lay('inTejoBathScale',tiles);
  // Handset hose hangs from the wall mixer to the height slider.
  tube(f,[[0,1.053,0],[-.028,.834,.027],[-.071,.591,.083],[-.082,.498,.139],
    [-.079,.471,.197],[-.076,.514,.254],[-.062,.82,.306],[-.042,1.177,.311],
    [-.015,1.458,.3]],.009,7);
  part('Hose',f);
  const cloth=[],ribbon=[];
  const pt=(j,y,off=0)=>[j*.0083+.019*y*cos(j*.262),y,.034*sin(j*1.33+.256*y)+off];
  for(let i=-17;i<17;i++)for(const [A,lo,hi,d] of [[cloth,0,1.794,0],[ribbon,.149,.187,.002],[ribbon,.11,.121,.002]]){
    for(const n of [-1,1])quad(A,[pt(i,lo,n*(.001+d)),pt(i+1,lo,n*(.001+d)),pt(i+1,hi,n*(.001+d)),pt(i,hi,n*(.001+d))],[0,0,n]);
  }
  part('Curtain',cloth);part('Stripe',ribbon);
}
function fan(K,u,z,n,m,a,y=.031){
  // Pack the scales in overlapping courses with an exposed grout line.
  const d=.158;
  for(let j=0;j<m;j++)for(let i=0;i<n-j%2;i++){
    const x=(i+.5*(1+j%2)-.5*n)*d;
    K.emit('inTejoBathScale',u+x*cos(a),y+j*d/2,z-x*sin(a),d-.003,d-.004,.001,
      shade(blue,.654+.514*K.roll()),china,a,K.roll(),66);
  }
}
function wall(K,f,R,Z){
  const {b}=K,v=Z+2.85;
  // Pocket leaf parked inside the right jamb. 1098 mm finished opening.
  for(const [x,X] of [[1.54,1.781],[2.879,R]]){
    b((x+X)/2,0,v,X-x,2.88,.12,paper,stone);
    for(const s of [-1,1])b((x+X)/2,.002,v+s*.068,X-x-.005,.103,.016,milk,stone);
  }
  b(2.33,2.35,v,1.098,.53,.12,paper,stone);
  for(const s of [-1,1]){
    b(2.33,2.35,v+s*.07,1.198,.069,.022,oak,wood);
    for(const x of [1.756,2.904])b(x,0,v+s*.077,.05,2.35,.025,oak,wood);
  }
  b(2.904,.952,v+.093,.028,.178,.013,gold,brass);
  b(2.33,2.345,v,1.091,.007,.035,silver,metal);
  f.mark('bath-door',2.33,v,0);
}

function vanity(K,f,Z){
  const {b,cyl,emit}=K,T=Z+.935;
  b(1.545,0,Z+1.38,.01,1.241,2.72,milk,stone);
  b(1.546,1.24,T,.011,.935,1.231,milk,stone);
  fan(K,1.557,T,7,22,A,.307);
  b(1.745,.273,T,.365,.416,1.162,walnut,wood);
  for(const u of [-1,1])for(const y of [.282,.482]){
    b(1.931,y,T+.291*u,.023,.188,.571,oak,wood);
    b(1.951,y+.137,T+.291*u,.022,.017,.158,gold,brass);
  }
  b(1.756,.689,T,.396,.048,1.195,white,stone);
  emit('inTejoBathBasin',1.77,.737,T,.347,.154,.497,white,china);
  cyl(1.77,.766,T,.039,.004,silver,metal);
  for(const u of [-1,1])b(1.603,.971,T+.135*u,.069,.046,.033,gold,brass);
  b(1.662,.984,T,.174,.022,.023,gold,brass);
  cyl(1.739,.954,T,.028,.035,gold,brass);
  // Smoky enamel mirror with a bevel, warm wall lamps and a wafer shelf.
  emit('inTejoBathRound',1.581,1.591,T,.823,.878,.037,bronze,brass,A);
  emit('inTejoBathRound',1.603,1.591,T,.773,.828,.019,silver,metal,A);
  for(const s of [-1,1]){
    b(1.592,1.512,T+.506*s,.066,.148,.049,bronze,brass);
    emit('inFruit',1.689,1.491,T+.506*s,.173,.181,.173,[1,.729,.425],glow,0,1.776);
  }
  for(const s of [-1,1]){
    const v=T+.428*s;
    cyl(1.755,.737,v,.089,.126,s>0?aqua:blue,china);
    if(s<0)for(let j=0;j<2;j++){
      cyl(1.755,.862,v-.021+.035*j,.013,.081+j*.023,white,china);
      b(1.755,.934+j*.023,v-.021+.035*j,.025,.029,.013,j?coral:aqua,linen);
    }else{
      cyl(1.755,.863,v,.034,.047,gold,brass);
      b(1.777,.91,v,.067,.012,.013,gold,brass);
    }
  }
  b(1.741,.737,T+.29,.146,.017,.073,milk,stone);
  emit('inSeat',1.741,.754,T+.29,.096,.026,.056,coral,linen);
  b(1.605,1.136,Z+2.118,.048,.031,.61,bronze,brass);
  for(const s of [-1,1])b(1.58,1.125,Z+2.118+s*.278,.071,.052,.048,gold,brass);
  for(const [v,c] of [[1.996,coral],[2.237,white]]){
    put(K,'Curtain',1.647,.546,Z+v,c,linen,A,.337);
    put(K,'Stripe',1.647,.546,Z+v,blue,linen,A,.337);
  }
  f.mark('wash-basin',1.77,T,.891);
}
function washroom(K,f,R,Z){
  const {b,cyl,emit}=K,X=R-.422;
  // Keep the tile cap below both window reveals. The return climbs
  // higher in the dry corner, away from the upper sash.
  b((1.57+R)/2,0,Z+.008,R-1.57,1.236,.016,milk,stone);
  b(R-.009,0,Z+1.391,.016,1.294,2.74,milk,stone);
  b(R-.009,1.294,Z+.537,.016,1.016,1.01,milk,stone);
  fan(K,R-.02,Z+.537,6,27,-A);
  fan(K,R-.46,Z+.019,5,14,0);
  b(R-.022,1.232,Z+1.892,.027,.04,1.666,gold,brass);
  b(X,.0,Z+.669,.81,.054,1.268,white,stone);
  b(X,.054,Z+.667,.769,.008,1.233,milk,stone);
  b(X-.394,.055,Z+.668,.038,.022,1.261,white,stone);
  b(X,.062,Z+.192,.486,.008,.068,ink,metal);
  for(let i=0;i<15;i++)b(X+(i-7)*.031,.07,Z+.192,.023,.004,.066,silver,metal);
  // Rain disc and articulated wall mixer with hanging hose.
  cyl(X,2.294,Z+.563,.026,.586,gold,brass);
  cyl(X,2.843,Z+.563,.119,.037,bronze,brass);
  cyl(X,2.257,Z+.563,.356,.039,gold,brass);
  cyl(X,2.251,Z+.563,.334,.007,ink,metal);
  b(R-.079,1.064,Z+.443,.076,.053,.314,gold,brass);
  for(const s of [-1,1])b(R-.049,1.058,Z+.443+s*.126,.052,.068,.058,bronze,brass);
  put(K,'Hose',R-.092,0,Z+.406,bronze,brass);
  cyl(R-.109,1.454,Z+.707,.029,.347,gold,brass);
  emit('inTejoBathRound',R-.121,1.782,Z+.707,.094,.129,.044,gold,brass,-A);
  for(const y of [1.497,1.685])b(R-.066,y,Z+.708,.101,.035,.032,bronze,brass);
  b(R-.128,.816,Z+.907,.209,.024,.272,white,china);
  for(let j=0;j<2;j++){
    const v=Z+.845+j*.114;
    cyl(R-.135,.84,v,.082,.178,j?white:coral,china);
    cyl(R-.135,1.018,v,.053,.029,bronze,brass);
  }
  // A half-drawn striped screen with an open side for the wet room.
  b(X,2.197,Z+1.279,.814,.019,.022,gold,brass);
  cyl(X-.393,2.216,Z+1.279,.019,.664,bronze,brass);
  for(let i=0;i<6;i++)b(R-.336+i*.053,2.091,Z+1.28,.012,.112,.028,gold,brass);
  put(K,'Curtain',R-.209,.318,Z+1.273,white,linen);
  put(K,'Stripe',R-.209,.318,Z+1.273,tide,linen);
  // Concealed cistern, push plate and timber lid under the rear sill.
  const u=(2.203+R-.915)*.5;
  b(u,0,Z+.109,.758,1.097,.178,white,stone);
  b(u,1.097,Z+.121,.79,.037,.201,oak,wood);
  b(u,.842,Z+.206,.194,.117,.021,gold,brass);
  for(const s of [-1,1])b(u+s*.044,.874,Z+.221,.061,.055,.011,bronze,brass);
  emit('inTejoBathBowl',u,.114,Z+.434,.373,.297,.534,white,china);
  emit('inSeat',u,.411,Z+.452,.381,.034,.489,milk,china);
  emit('inSeat',u,.445,Z+.461,.374,.022,.469,white,china);
  b(u,.286,Z+.253,.27,.11,.18,white,china);
  cyl(u+.294,.522,Z+.295,.114,.124,white,linen);
  cyl(u+.294,.646,Z+.295,.039,.005,walnut,wood);
  b(u+.294,.507,Z+.246,.118,.022,.144,gold,brass);
  f.mark('rain-shower',X,Z+.649,.062);
}
function laundry(K,f,R,Z){
  const {b,emit,cyl}=K,x=3.302,V=Z+2.79;
  // Front loader tucked into the return behind the pocket door.
  b(x,0,V-.322,.598,.822,.554,milk,metal);
  b(x,.033,V-.621,.592,.786,.053,white,metal);
  for(const [r,d,c,m] of [[.432,.661,ink,metal],[.404,.686,silver,metal],[.359,.703,blue,china],[.321,.714,ink,china]])
    emit('inTejoBathRound',x,.393,V-d,r,r,.041,c,m,PI);
  b(x,.669,V-.649,.567,.127,.014,milk,metal);
  b(x+.164,.703,V-.665,.19,.078,.018,ink,china);
  for(let i=0;i<4;i++)b(x+.127+i*.023,.73,V-.677,.009,.024,.008,aqua,glow);
  emit('inTejoBathRound',x-.029,.728,V-.677,.086,.086,.059,silver,metal,PI);
  b(x-.185,.712,V-.669,.156,.031,.021,silver,metal);
  const w=R-2.958,M=R-w/2;
  b(M,.823,V-.34,w,.044,.644,oak,wood);
  const n=R-3.628;
  b(R-.5*n,0,V-.33,n-.048,.823,.548,walnut,wood);
  const bins=Math.ceil(n/.78);
  for(let i=0;i<bins;i++)for(const y of [.04,.294,.55]){
    const u=R-(i+.5)*n/bins;
    b(u,y,V-.621,n/bins-.029,.247,.04,oak,wood);
    b(u,y+.177,V-.653,.158,.014,.021,gold,brass);
  }
  b(M,1.457,V-.141,w-.018,.036,.256,oak,wood);
  b(M,1.493,V-.053,w-.026,.764,.037,blue,wood);
  const doors=2*Math.ceil(w/1.45);
  for(let i=0;i<doors;i++){
    const u=M-w*.5+(i+.5)*w/doors;
    b(u,1.501,V-.174,w/doors-.024,.73,.219,tide,wood);
    b(u+(i%2?-1:1)*(w/(2*doors)-.085),1.561,V-.29,.025,.132,.036,gold,brass);
  }
  for(let i=0;i<3;i++)emit('inSeat',x,.867+i*.067,V-.351,.417,.067,.334,i===1?aqua:white,linen,.038*cos(i));
  for(let i=0;i<2;i++){
    const u=R-.24-.186*i;
    cyl(u,.867,V-.337,.136,.244,i?white:blue,china);
    cyl(u,1.111,V-.337,.074,.057,i?blue:coral,china);
    b(u,.948,V-.406,.088,.106,.005,paper,linen);
  }
  f.mark('laundry',x,V-.714,.393);
}
export function bath(K,f,L,D){
  const R=L/2-.2,Z=-D+.2;
  forms();wall(K,f,R,Z);vanity(K,f,Z);washroom(K,f,R,Z);laundry(K,f,R,Z);
  K.cyl(2.949,2.791,Z+1.537,.369,.089,bronze,brass);
  K.emit('cyl',2.949,2.773,Z+1.537,.336,.018,.336,[1,.838,.611],glow,0,1.67);
}
