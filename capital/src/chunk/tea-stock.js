// Dadaocheng, Taipei. Xin Fang Chun's wind classifier and rolling balances
// are pictured in https://www.walkerland.com.tw/article/view/307716 (32, 34).
// Here a shorter conveyor feeds a three-grade bank instead of a full factory.
// All fixtures sit outside the 1.88 m route between the two delivery doors.
import {lay,MESH} from '../meshes.js';
import {wood,linen,metal,brass,china,ink,steel,walnut,bronze,honey,paper,
  shade} from './room-kit.js';
const {sin,cos,PI,hypot}=Math;
const oak=[.442,.246,.112],greenTin=[.044,.157,.126],cream=[.796,.759,.649],black=[.033,.029,.025],iron=[.065,.078,.073],verdigris=[.087,.225,.201],
  patina=[.146,.223,.181],brassDark=[.273,.149,.054],cedar=[.362,.178,.073],
  chestnut=[.225,.092,.033],cane=[.638,.342,.105],canvas=[.594,.48,.316],
  leaf=[.091,.129,.031],leafDry=[.175,.152,.044],seal=[.594,.049,.018];

// Simple shared hard-surface profiles. Keep the drive train legible from
// the doorway without allocating a cylinder per tooth or leaf.
function shapes(){
  if(MESH.inTeaDrum)return;
  const build=(id,make)=>{
    const faces=[];
    const face=(a,b,c,d=c)=>{
      const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);
      const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
      const len=hypot(...n);
      if(len)faces.push({P:[a,b,c,d],N:Array(4).fill(n.map(t=>t/len))});
    };
    make(face);
    lay('inTea'+id,faces);
  };
  // Shaft axis along X. The belt edges and cast pulley rims are separate
  // materials, so that the exposed timber has a different specular response.
  for(const [id,r,n] of [['Drum',0,14],['Rim',.385,24]]){
    build(id,face=>{
      const p=(i,s,R=.5)=>[s*.5,.5+R*cos(2*PI*i/n),R*sin(2*PI*i/n)];
      for(let i=0;i<n;i++){
        face(p(i,-1),p(i+1,-1),p(i+1,1),p(i,1));
        if(r)face(p(i,-1,r),p(i,1,r),p(i+1,1,r),p(i+1,-1,r));
        for(const q of [-1,1]){
          const a=q>0?i:i+1,b=q>0?i+1:i;
          if(r)face(p(a,q,r),p(a,q),p(b,q),p(b,q,r));
          else face(p(a,q,0),p(a,q),p(b,q));
        }
      }
    });
  }
  build('Hopper',face=>{
    const p=(i,h,t=0)=>{
      const d=(h?.5:.207)-t;
      return [[-d,h,d],[d,h,d],[d,h,-d],[-d,h,-d]][i%4];
    };
    for(let i=0;i<4;i++){
      face(p(i,0),p(i+1,0),p(i+1,1),p(i,1));
      face(p(i,0,.021),p(i,1,.021),p(i+1,1,.021),p(i+1,0,.021));
      face(p(i,1),p(i+1,1),p(i+1,1,.021),p(i,1,.021));
      face(p(i,0),p(i,0,.021),p(i+1,0,.021),p(i+1,0));
    }
  });
  // Cleats, sloped deck, return and braces use a single in-plane rake.
  // Endpoints have y=0 and y=.96. The top face adds .04 x model rise.
  build('Ramp',face=>{
    const p=(q,t,y)=>[q*.5,.96*t+.04*y,.5-t];
    for(const q of [-1,1]){
      const s=q>0?1:0;
      face(p(q,0,1-s),p(q,1,1-s),p(q,1,s),p(q,0,s));
      face(p(-q,s,1),p(q,s,1),p(q,s,0),p(-q,s,0));
      face(p(q,0,s),p(q,1,s),p(-q,1,s),p(-q,0,s));
    }
  });
  build('Spout',face=>{
    // The lip flares as the stream drops. Two cheeks and a returned tray.
    const p=(t,h,q)=>[t-.5,.61*(1-t)+.39*h,q*(.347+t*.153)];
    for(const q of [-1,1]){
      const j=q>0?1:0;
      face(p(0,0,q),p(1,0,q),p(1,1,q),p(0,1,q));
      face(p(0,1,q),p(1,1,q),p(1,0,q),p(0,0,q));
      face(p(0,j,-1),p(0,j,1),p(1,j,1),p(1,j,-1));
      face(p(0,j,-1),p(1,j,-1),p(1,j,1),p(0,j,1));
    }
  });
  // One batch of irregular dark curls to break up the outline of each
  // sample, rather than hundreds of separate boxes in every bamboo tray.
  build('Sample',face=>{
    for(let i=0;i<61;i++){
      const a=i*2.39996,r=.393*Math.sqrt(i/61),x=sin(a)*r,z=cos(a)*r;
      const w=.047+.031*sin(a*3),h=.7-r+.21*cos(a*5),d=.023;
      const p=(u,v,y)=>[x+u*cos(a)-v*sin(a),h+y,z+u*sin(a)+v*cos(a)];
      const A=p(-w,0,-.19),B=p(0,d,-.2),C=p(w,0,-.149),D=p(0,-d,-.16),P=p(.014,0,.093);
      face(A,B,P);face(B,C,P);face(C,D,P);face(D,A,P);
    }
  });
}

function winnower(f,K){
  const {b,emit}=K,x=-1.718;
  const cast=(X,y,z,w,d,c,m=metal)=>emit('inTeaDrum',X,y-d*.5,z,w,d,d,c,m);
  function pulley(X,y,z,d){
    emit('inTeaRim',X,y-.5*d,z,.062,d,d,iron,metal);
    emit('inTeaRim',X+.031,y-.464*d,z,.018,.928*d,.928*d,brassDark,brass);
    cast(X,y,z,.087,.328*d,steel);
    cast(X+.051,y,z,.041,.169*d,bronze,brass);
    b(X,y-.032*d,z,.039,.064*d,.842*d,iron,metal);
    b(X,y-.421*d,z,.039,.842*d,.064*d,iron,metal);
  }
  // Iron shoe plates and a braced charging table at the low end.
  for(const u of [x-.367,x+.367]){
    for(const z of [-6.023,-6.718,-8.274,-10.034]){
      const h=z>-7?1.045:2.273;
      b(u,.011,z,.147,.033,.149,steel,metal);
      b(u,.044,z,.068,h-.044,.07,iron,metal);
      b(u,.051,z,.104,.169,.094,verdigris,metal);
    }
    b(u,.242,-6.371,.049,.058,.734,iron,metal);
    b(u,.191,-9.162,.057,.064,1.837,iron,metal);
    b(u,1.002,-6.368,.076,.087,.791,iron,metal);
    emit('inTeaRamp',u,.263,-6.369,.061,.702,.653,iron,metal);
  }
  // Live hopper and screw adjustment on the feed gate.
  emit('inTeaHopper',x,1.084,-6.259,.814,.447,.817,chestnut,wood);
  b(x,1.441,-6.257,.695,.014,.683,leaf,linen);
  emit('inTeaSample',x,1.453,-6.253,.66,.096,.654,leafDry,linen);
  for(const q of [-1,1]){
    b(x+q*.411,1.493,-6.261,.032,.059,.867,brassDark,brass);
    b(x,1.492,-6.258+q*.416,.813,.062,.028,bronze,brass);
  }
  b(x,1.001,-6.209,.459,.118,.38,iron,metal);
  cast(x+.342,1.069,-6.128,.38,.046,steel);
  pulley(x+.514,1.069,-6.128,.191);
  // Metering throat ahead of the moving web and a bolted end rail.
  b(x,.933,-6.487,.468,.084,.271,verdigris,metal);
  for(const q of [-1,1]){
    b(x+q*.377,.961,-6.353,.071,.052,.717,iron,metal);
    b(x+q*.222,.997,-6.494,.035,.067,.277,steel,metal);
    cast(x+.429,1.033,-6.323+q*.254,.019,.052,bronze,brass);
    cast(x+.426,.157,-6.368+q*.339,.034,.056,bronze,brass);
  }
  // Drive and return drums. Two broad canvas runs and narrow leather
  // belts rise to the top of the sorting bank, with separate side guards.
  const low=-6.629,high=-8.404,rise=1.312,y=.866;
  for(const [v,h] of [[low,y],[high,y+rise]]){
    cast(x,h,v,.691,.247,walnut,wood);cast(x,h,v,1.024,.063,steel);
    for(const q of [-1,1])pulley(x+q*.426,h,v,.344);
  }
  const belt=(u,h,w,c,m,v=0)=>emit('inTeaRamp',u,h,(low+high)*.5+v,w,rise/.96,low-high,c,m);
  belt(x,y+.125,.588,canvas,linen);belt(x,y-.166,.581,walnut,wood);
  for(const q of [-1,1]){
    belt(x+q*.331,y+.172,.043,cedar,wood);
    belt(x+q*.332,y-.226,.041,iron,metal);
    belt(x+q*.426,y+.189,.046,black,linen);
    belt(x+q*.426,y-.238,.046,black,linen);
  }
  for(let i=0;i<12;i++){
    const t=(i+.57)/12;
    b(x,y+.169+rise*t,low+t*(high-low),.558,.047,.031,shade(cedar,.91+i*.017));
  }
  // A small geared feed motor on adjustable mounting slots, chain case
  // and outboard bearings support the lower end between the uprights.
  b(x,.274,-6.359,.693,.046,.467,steel,metal);
  cast(x,.505,-6.351,.495,.343,verdigris);
  for(let i=0;i<6;i++)cast(x-.186+i*.051,.505,-6.351,.018,.361,patina);
  cast(x+.261,.505,-6.351,.049,.292,iron);
  cast(x+.324,.505,-6.351,.104,.079,steel);
  cast(x+.409,.505,-6.351,.069,.143,iron);
  emit('inTeaRamp',x+.41,.418,-6.489,.069,.26,.279,iron,metal);
  emit('inTeaRamp',x+.41,.571,-6.489,.069,.467,.279,iron,metal);
  b(x+.4,.519,-6.491,.051,.209,.201,verdigris,metal);
  b(x+.153,.441,-6.171,.134,.155,.093,ink,metal);
  b(x+.153,.462,-6.109,.091,.095,.039,seal,metal);
  // Three collection grades below a common air chest. Operable wooden
  // shutters and a fan inlet occupy the end opposite the lifting belt.
  b(x,1.126,-9.161,.68,1.121,1.849,walnut);
  b(x,2.243,-9.153,.819,.079,1.946,iron,metal);
  b(x,1.019,-9.145,.812,.11,1.969,iron,metal);
  b(x,2.323,-8.734,.587,.207,.378,cedar);
  for(let j=0;j<3;j++){
    const v=-8.605-.566*j;
    b(x+.356,1.186,v,.033,.891,.492,[patina,verdigris,patina][j],metal);
    for(let i=0;i<4;i++)b(x+.381,1.739+i*.077,v,.028,.036,.383,iron,metal);
    b(x+.392,1.32,v,.033,.173,.252,brassDark,brass);
    for(let i=0;i<=j;i++)b(x+.412,1.363,v+(i-j*.5)*.042,.016,.083,.017,paper,china);
    b(x,.873,v,.538,.144,.414,cedar);
    emit('inTeaSpout',x+.389,.618,v,.551,.352,.421,honey,wood);
    b(x+.663,.619,v,.023,.037,.423,bronze,brass);
    b(x+.232,.849,v,.051,.165,.291,black,metal);
    b(x+.29,.809,v,.04,.061,.287,steel,metal);
    if(j<2){
      b(x+.369,1.138,v-.281,.062,1.083,.054,iron,metal);
      basket(K,x+.411,.019,v,.481,.462,j===1?leaf:leafDry);
    }
  }
  pulley(x+.439,1.548,-9.924,.383);
  cast(x+.491,1.705,-9.924,.097,.055,cedar,wood);
  for(const v of [-8.388,-9.965])b(x+.444,1.104,v,.082,.062,.134,steel,metal);
  f.mark('tea feed hopper',x+.331,-6.268,1.538);
  f.mark('graded tea chutes',x+.657,-9.172,.662);
}

// Split bamboo hamper, green tea visible below the rim. Vertical lacing
// beneath the two cane bands differentiates the weave from the iron hoppers.
function basket(K,x,y,z,d,h,c){
  const {emit,cyl,b}=K;
  emit('inPot',x,y,z,d,h,d,cane,wood);
  for(let j=0;j<3;j++){
    const r=d*(.77+j*.068);
    cyl(x,y+h*(.229+j*.257),z,r,.021,cedar,wood);
  }
  for(let q of [-1,1]){
    const u=x+q*d*.453;
    for(let t of [-1,1])b(u,y+h*.93,z+t*.058,.019,h*.214,.02,honey);
    b(u,y+h*1.128,z,.023,.024,.127,honey);
  }
  cyl(x,y+h*.781,z,d*.838,h*.025,c,linen);
  emit('inTeaSample',x,y+h*.8,z,d*.817,h*.118,d*.817,shade(c,1.36),linen);
}

function teaChest(K,x,y,z,d,full){
  const {b,emit}=K;
  b(x,y,z,d+.019,.044,d+.017,chestnut);
  for(const q of [-1,1]){
    for(let j=0;j<4;j++){
      const t=y+.043+d*.197*j,c=shade(cedar,1-.081*j+.029*q);
      b(x+q*d*.479,t,z,d*.042,d*.195,d,c);
      b(x,t,z+q*d*.479,d*.912,d*.195,d*.043,c);
    }
    b(x+q*d*.477,y+d*.832,z,d*.064,.024,d+.013,brassDark,brass);
    b(x,y+d*.833,z+q*d*.476,d*.917,.022,d*.062,honey);
  }
  b(x-d*.508,y+d*.325,z,.014,d*.317,d*.333,paper,linen);
  b(x-d*.525,y+d*.398,z,.022,d*.171,d*.15,seal,linen);
  if(full){
    b(x,y+d*.719,z,d*.895,.018,d*.895,leafDry,linen);
    emit('inTeaSample',x,y+d*.728,z,d*.882,d*.104,d*.882,leaf,linen);
  }
}

// The counterweight slides along the beam over the rolling floor scale.
// Its low platform accepts a complete wooden export chest from the filler.
function packing(f,K){
  const {b,emit,cyl}=K;
  const x=1.765,z=-9.556;
  for(let q of [-1,1]){
    b(x+.269,.051,z+q*.519,.091,1.848,.082,iron,metal);
    b(x,.011,z+q*.517,.881,.067,.139,iron,metal);
    b(x-.338,.057,z+q*.518,.083,1.56,.078,iron,metal);
    b(x,1.549,z+q*.511,.783,.089,.092,iron,metal);
  }
  b(x,.121,z,.869,.171,1.023,iron,metal);
  b(x-.051,.294,z,.939,.065,1.106,steel,metal);
  for(let j=0;j<4;j++)b(x-.412,.358,z-.421+j*.278,.103,.019,.026,bronze,brass);
  teaChest(K,x-.111,.361,z,.647,false);
  b(x,1.352,z,.634,.262,.886,verdigris,metal);
  b(x-.306,1.595,z,.059,.063,.941,brassDark,brass);
  for(const v of [z-.411,z,z+.411]){
    emit('inTeaDrum',x-.351,1.595,v,.057,.056,.056,bronze,brass);
  }
  emit('inTeaHopper',x,1.616,z,.998,.711,1.174,patina,metal);
  for(const q of [-1,1]){
    b(x+q*.49,2.301,z,.056,.074,1.223,iron,metal);
    b(x,2.305,z+q*.581,.927,.068,.062,iron,metal);
    emit('inTeaSpout',x-.291,1.016,z+q*.196,.567,.384,.322,steel,metal,PI);
    b(x-.582,1.017,z+q*.196,.03,.036,.326,brassDark,brass);
    b(x-.324,1.343,z+q*.183,.059,.111,.185,black,metal);
    b(x-.398,1.539,z+q*.421,.037,.105,.084,bronze,brass);
  }
  emit('inTeaDrum',x-.405,1.561,z,.138,.14,.14,iron,metal);
  b(x-.45,1.598,z-.22,.046,.051,.517,bronze,brass);
  emit('inTeaDrum',x-.473,1.582,z-.498,.111,.084,.084,chestnut,wood);
  const t=-8.34,s=1.596;
  for(const q of [-1,1]){
    const v=t+q*.309;
    emit('inTeaDrum',s,.082,v,.934,.066,.066,iron,metal);
    for(const side of [-1,1]){
      const u=s+side*.387;
      emit('inTeaRim',u,.003,v,.092,.213,.213,black,metal);
      emit('inTeaDrum',u,.076,v,.117,.075,.075,steel,metal);
      b(u,.087,v,.072,.171,.042,iron,metal);
    }
  }
  b(s,.178,t,.987,.082,.858,iron,metal);
  b(s-.102,.26,t,.742,.045,.782,steel,metal);
  b(s+.383,.25,t,.141,1.181,.172,verdigris,metal);
  b(s+.377,1.352,t,.227,.128,.242,iron,metal);
  b(s+.377,1.453,t,.101,.046,.958,bronze,brass);
  b(s+.377,1.724,t,.078,.052,.832,steel,metal);
  for(let q of [-1,1])b(s+.377,1.428,t+q*.401,.047,.339,.048,iron,metal);
  for(let j=0;j<10;j++)b(s+.322,1.456,t-.34+j*.073,.013,j%3?.024:.04,.011,ink,metal);
  b(s+.364,1.396,t+.163,.179,.211,.122,black,metal);
  b(s+.27,1.473,t+.163,.016,.051,.092,bronze,brass);
  b(s+.384,.887,t,.176,.248,.194,iron,metal);
  b(s+.288,.916,t,.021,.153,.114,bronze,brass);
  for(const q of [-1,1]){
    b(s-.499,.189,t+q*.146,.168,.037,.039,steel,metal);
  }
  b(s-.575,.192,t,.039,.042,.335,iron,metal);
  cyl(s+.388,1.164,t-.33,.037,.257,bronze,brass);
  cyl(s+.389,1.062,t-.33,.129,.122,iron,metal);
  teaChest(K,s-.068,.307,t,.584,true);
  f.mark('packing hopper',x-.483,z,1.117);
  f.mark('rolling beam scale',s-.143,t,.823);
}

function finish(f,K){
  const {b,emit,cyl}=K,x=1.814,z=-6.792;
  for(const q of [-1,1]){
    const u=x+q*.358;
    for(const v of [z-.842,z+.842])b(u,.008,v,.071,.824,.079,walnut);
    b(u,.732,z,.089,.092,1.823,chestnut);
  }
  b(x,.816,z,.938,.081,1.881,oak);
  b(x,.118,z,.702,.052,1.702,chestnut);
  b(2.181,.859,z,.072,1.304,1.807,walnut);
  for(let j=0;j<2;j++)b(2.067,1.497+j*.471,z,.437,.051,1.837,cedar);
  for(const v of [z-.831,z+.824])b(2.069,.883,v,.427,1.283,.054,honey);
  // Two partly-filled shelves. Rolled tins at one end, folded packets
  // resting against a stop at the other.
  for(let j=0;j<7;j++){
    const v=z-.689+.205*j,c=[seal,greenTin,iron,greenTin][j%4];
    cyl(2.003,1.549,v,.156,.269,c,metal);
    cyl(2.003,1.814,v,.159,.032,bronze,brass);
    b(1.924,1.609,v,.015,.142,.085,paper,linen);
    b(1.911,1.644,v,.016,.067,.037,seal,linen);
    if(j<4){
      b(2.012,2.023,v,.243,.253,.154,canvas,linen);
      b(2.01,2.271,v,.249,.041,.116,seal,linen);
      b(1.884,2.081,v,.021,.124,.074,cream,linen);
    }
  }
  basket(K,1.699,.898,-6.51,.59,.151,leaf);
  for(let j=0;j<4;j++)b(1.688,.899+.026*j,-7.298,.483,.023,.416,j%2?paper:canvas,linen,.059*j);
  b(1.681,1.008,-7.295,.085,.014,.441,seal,linen,.154);
  cyl(1.726,.9,-6.039,.139,.165,steel,metal);
  cyl(1.726,1.065,-6.039,.118,.008,black,metal);
  for(const q of [-1,1])b(1.725+q*.026,1.072,-6.036,.021,.186,.021,walnut);
  // A tucked order slip, roll of paper and pair of suspended scoops.
  b(2.121,1.169,-7.439,.017,.289,.161,paper,linen);
  for(let j=0;j<4;j++)b(2.109,1.363-.035*j,-7.445,.009,.011,.104-.012*j,iron,linen);
  b(2.115,1.433,-7.438,.049,.029,.052,seal,metal);
  emit('inTeaDrum',2.019,2.028,-6.233,.286,.214,.211,paper,linen);
  emit('inTeaDrum',1.866,2.104,-6.233,.028,.078,.077,walnut,wood);
  for(const q of [-1,1]){
    const v=-6.573+q*.108;
    b(2.127,1.177,v,.024,.31,.035,bronze,brass);
    emit('inStool',2.12,1.046,v,.059,.166,.13,q<0?bronze:steel,metal);
  }
  // A scoop on the tray, twine spool, and bundle of wrapped tea.
  emit('inDish',1.703,1.033,-6.579,.208,.063,.138,bronze,brass,.248);
  b(1.541,1.073,-6.528,.214,.037,.043,honey,wood,.248);
  cyl(1.983,.898,-6.981,.106,.161,cane,linen);
  cyl(1.983,1.058,-6.981,.042,.043,walnut,wood);
  for(const [v,c] of [[-7.135,leafDry],[-6.408,canvas]]){
    emit('inSeat',1.733,.172,v,.551,.419,.548,c,linen);
    b(1.737,.582,v,.526,.044,.417,chestnut);
    b(1.445,.238,v,.018,.215,.132,paper,linen);
  }
  f.mark('hand sorting tray',1.566,-6.533,1.034);
  f.mark('packing paper',1.519,-7.292,1.023);
}

export function teaStock(f,K){
  shapes();
  winnower(f,K);
  packing(f,K);
  finish(f,K);
  f.teaViews={...f.teaViews,winnow:[.2,-5.826,1.651,50,11.4,76],
    packingtea:[-.302,-6.161,1.708,-47.7,10.8,77]};
}
