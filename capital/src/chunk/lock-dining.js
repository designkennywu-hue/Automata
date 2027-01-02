// Supper delivery after an evening shift. The open seat faces the canal.
// https://dragoncentre.com.hk/doctor-beans (egg, greens and braised beef)
// https://solohomedecor.com/gallery (curved banquette and segmented back)
// https://deruijtermeubel.nl/stoelen/eetbank-bianta/ (low curved arm returns)
import {lay,MESH} from '../meshes.js';
import {tube,quad,skin} from './under-base.js';
import {ink,paper,shade,brass,china,linen,wood,metal,glow,bronze,walnut,porcelain} from './room-kit.js';
const {sin,cos,PI,abs,sign,pow}=Math;
const jade=[.047,.196,.106],fern=[.176,.321,.061],ochre=[.88,.34,.038],
  pine=[.017,.084,.064],clay=[.59,.085,.028],chili=[.536,.038,.011],
  maple=[.692,.387,.176],marigold=[.994,.493,.033],rice=[.929,.771,.499],
  amber=[1,.649,.291],soup=[.168,.049,.011],plum=[.269,.046,.068],
  slate=[.021,.073,.114],peach=[.777,.274,.134],celadon=[.213,.493,.31];

const ring=(n,pt)=>Array.from({length:n},(_,i)=>pt(2*PI*i/n,i));
const curve=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
const soft=(x,p)=>sign(x)*pow(abs(x),p);

// A radial profile carries a common edge around either a round bowl,
// a lobed tabletop or a pleated shade. The return lip faces inwards.
function turn(name,profile,n=24,shape=()=>1){
  const f=[];
  for(let i=1;i<profile.length;i++){
    const [r,y]=profile[i-1],[R,Y]=profile[i];
    const p=(a,t,h)=>[t*sin(a)*shape(a),h,t*cos(a)*shape(a)];
    for(let j=0;j<n;j++){
      const a=j*2*PI/n,b=(j+1)*2*PI/n,c=(a+b)*.5;
      quad(f,[p(a,r,y),p(b,r,y),p(b,R,Y),p(a,R,Y)],
        [sin(c)*(Y-y),r-R,cos(c)*(Y-y)]);
    }
  }
  lay(name,f);
}

function forms(){
  if(MESH.inLockDineOak)return;
  turn('inLockDineOak',[[.0001,0],[.461,0],[.489,.154],[.5,.48],[.498,.802],[.491,.98],[.48,1],[.0001,1]],
    40,a=>.942+.04*cos(a*3+.2)+.026*cos(a*2-.8));
  turn('inLockDineFoot',[[.37,0],[.385,.043],[.339,.127],[.265,.607],[.373,.95],[.36,1],[.001,1]],
    40,a=>.95+.043*cos(20*a));
  turn('inLockDineShade',[[.349,.068],[.462,.0],[.5,.075],[.472,.28],[.365,.584],
    [.217,.809],[.133,.984],[.096,1],[.001,1]],56,a=>.963+.037*cos(28*a));
  turn('inLockDinePearl',[[.001,0],[.23,.032],[.392,.11],[.48,.279],[.5,.52],[.411,.765],[.218,.95],[.001,1]],18);
  turn('inLockDineBowl',[[.001,0],[.22,0],[.22,.097],[.254,.137],[.332,.272],[.415,.544],
    [.485,.907],[.454,.907],[.405,.62],[.334,.363],[.242,.188],[.001,.188]],28);
  // One shared joint on either side of the glazed lip prevents z-fighting.
  turn('inLockDineRim',[[.485,.907],[.5,.984],[.488,1],[.466,.968],[.454,.907]],28);

  const seat=[],down=[],fibres=[];
  // Sweep the back from one arm around both corners. The centre seam
  // and fluting follow the bend, with a subtle rake above the seat.
  const path=[[-.981,.269,1,0]];
  for(let j=0;j<=7;j++){
    const a=j*PI/14;
    path.push([-.702-.279*cos(a),-.076-.279*sin(a),cos(a),sin(a)]);
  }
  for(let i=1;i<23;i++)path.push([-.702+1.404*i/23,-.355,0,1]);
  for(let j=7;j>=0;j--){
    const a=j*PI/14;
    path.push([.702+.279*cos(a),-.076-.279*sin(a),-cos(a),sin(a)]);
  }
  path.push([.981,.269,-1,0]);
  const section=[[-.069,0],[-.069,.782],[-.058,.879],[-.034,.971],[.019,1],[.064,.978],
    [.096,.887],[.134,.307],[.111,.049],[.069,0]];
  const C=[],G=[];
  for(const [i,[u,v,x,z]] of path.entries()){
    const cap=i===0||i===path.length-1,H=cap?.49:.532+.093*(1-(u/.99)**4);
    C.push([u,.267,v]);
    G.push(section.map(([r,t])=>{
      const s=(r<0?r:r-(i%2===0?.017:0))*(cap?.861:1);
      return [u+x*s,t*H,v+z*s];
    }));
  }
  skin(seat,G,C);
  for(const j of [0,G.length-1]){
    const a=G[j],b=C[j];
    for(let i=0;i<a.length;i++) {
      const c=a[(i+1)%a.length],d=a[i];
      const order=j?[d,c,c,b]:[c,d,d,b];
      seat.push({P:order,N:Array(4).fill([0,0,1])});
    }
  }
  lay('inLockDineBack',seat);

  // Handwoven throw over the back. Use the same radius and rake as the
  // shell, breaking the stripes over the crown. Keep the hem off the floor.
  const stripes=[[],[],[]];
  const route=[[.016,.294],[.013,.447],[.012,.65],[.015,.742],[.026,.793],
    [.045,.838],[.076,.889],[.111,.902],[.149,.902],[.193,.889],
    [.222,.864],[.231,.792],[.236,.714]];
  const edge=(j,i)=>{
    const [v,y]=route[j];
    const t=i/24,a=t*2*PI;
    const u=-.225+.45*t;
    return [u+.018*sin(.7*j+t),y-.004*t**3+.005*cos(a*4)-.007*cos(a*2),
      v-.001+.005*sin(a*7+j*.21)+.003*cos(a*2)];
  };
  for(let i=0;i<24;i++){
    const m=[0,1,2,1,1,0,0,1,0,0,0,2,2,0,0,0,1,0,0,1,1,2,1,0][i];
    for(let j=0;j<route.length-1;j++){
      const a=edge(j,i),b=edge(j,i+1),c=edge(j+1,i+1),d=edge(j+1,i);
      quad(stripes[m],[a,b,c,d],[0,j>4&&j<10?1:0,j<7?-1:1]);
    }
    const p=edge(0,i),q=edge(0,i+1);
    quad(stripes[m],[p,q,[q[0]-.006,q[1]-.061,q[2]],[p[0]+.004,p[1]-.064,p[2]]],[0,0,-1]);
  }
  stripes.forEach((F,i)=>lay('inLockDineWrap'+i,F));

  // Broad cushion with compressed lower corners and a soft seam.
  const cushion=[-.99999,-.91,-.665,-.2,.207,.666,.926,.99999];
  skin(down,cushion.map(t=>ring(20,a=>{
    const w=.496*pow(1-abs(t)**3,.34);
    return [soft(cos(a),.44)*w,.5+t*.5+.017*w*cos(5*a+t),soft(sin(a),.47)*w-.241*t];
  })),cushion.map(t=>[0,.5+t*.5,-.241*t]));
  lay('inLockDinePuff',down);
  // Low vertex counts for the individual leaves, fruits and meat.
  turn('inLockDineFood',[[.001,0],[.29,.065],[.466,.28],[.5,.54],[.404,.82],[.164,.99],[.001,1]],10);
  // The looped noodle bundle uses a single mesh, down to the broth line.
  for(let i=0;i<9;i++){
    tube(fibres,curve(24,t=>{
      const a=2*PI*t+i*1.231,r=.026+.0046*i;
      return [r*cos(a),.005+.0058*sin(a*3+i*1.1),.76*r*sin(a)+.009*cos(6*a-i)];
    }),.0028,5);
  }
  lay('inLockDineNoodle',fibres);
  const rods=[];
  for(const s of [-1,1])tube(rods,[[s*.004,0,-.128],[s*.011,.001,.128]],t=>.0021+.0014*t,7);
  lay('inLockDineSticks',rods);

  // Curve the pages around the spine with the paper spine facing out.
  const spread=[];
  for(const q of [-1,1])for(let j=0;j<8;j++){
    const p=(i,z)=>[q*i*.014,.006+.008*sin(PI*i/8)+.004*i/8,z];
    quad(spread,[p(j,-.081),p(j+1,-.081),p(j+1,.081),p(j,.081)],[0,1,0]);
  }
  lay('inLockDineBook',spread);
}

function lounge(K){
  const {b,emit,cyl}=K,X=4.495,V=.437;
  // A woven mat with an open border of terracotta and tea green.
  b(4.595,.008,1.219,2.298,.005,2.173,[.666,.489,.287],linen);
  for(const s of [-1,1]){
    b(4.595,.013,1.219+s*.993,2.194,.002,.089,clay,linen);
    b(4.595+s*1.054,.013,1.219,.086,.002,1.889,clay,linen);
    for(let i=0;i<12;i++){
      const x=3.608+i*.18;
      b(x,.015,1.219+s*.993,.102,.0019,.082,i%2===0?pine:rice,linen);
    }
  }
  // A low floating plinth recesses behind the upholstered skirt.
  emit('inSeat',X,.012,V,1.916,.13,.577,walnut,wood);
  emit('inSeat',X,.12,V,2.046,.166,.753,pine,linen);
  emit('inLockDineBack',X,.261,V,1,1,1,jade,linen,0,.757,82);
  for(const s of [-1,1]){
    emit('inSeat',X+s*.437,.249,.515,.873,.178,.666,shade(jade,1.19+s*.044),linen);
    emit('inLockDinePuff',X+s*.633,.416,.391,.444,.396,.22,s===1?peach:marigold,linen,s*.52,undefined,42);
  }
  emit('inLockDinePuff',3.991,.421,.586,.359,.319,.192,rice,linen,-.36,undefined,42);
  for(const [i,c] of [rice,clay,slate].entries())
    emit('inLockDineWrap'+i,4.712,.011,-.017,1,1,1,c,linen,0,.87,42);
  // The stool at the end of the table has an inset brass reveal.
  emit('inLockDineFoot',5.448,.013,1.494,.52,.308,.52,walnut,wood);
  cyl(5.448,.313,1.494,.391,.027,bronze,brass);
  emit('inStool',5.448,.336,1.494,.456,.116,.456,ochre,linen);
  // Leaf-shaped table top, eased edge and single fluted pedestal.
  emit('inLockDineFoot',4.51,.013,1.455,.739,.635,.75,walnut,wood);
  cyl(4.51,.64,1.455,.59,.042,bronze,brass);
  emit('inLockDineOak',4.51,.674,1.455,1.379,.065,1.093,maple,wood);
  // Lantern. Keep the socket and common supporting cord over the pedestal.
  const x=4.51,v=1.455;
  cyl(x,2.955,v,.158,.069,ink,metal);
  cyl(x,2.292,v,.014,.667,ink,metal);
  cyl(x,2.252,v,.056,.107,bronze,brass);
  emit('inLockDineShade',x,2.04,v,.721,.243,.721,ochre,metal,0,.46,82);
  emit('inLockDinePearl',x,1.914,v,.485,.327,.485,amber,glow,0,1.74,82);
  cyl(x,1.887,v,.071,.035,bronze,brass);
}

function lateSupper(K){
  const {b,emit,cyl}=K,y=.739;
  const food=(x,bottom,v,d,h,t,c,m=china,a=0)=>emit('inLockDineFood',x,bottom,v,d,h,t,c,m,a,.52,29);
  // Indigo glazed bowl, green rim, broth, noodles, a halved egg, stewed
  // beef, bok choy and spring onions. The chopsticks span the full rim.
  const x=4.391,v=1.298;
  b(x,y,v,.387,.006,.331,pine,linen,.043);
  emit('inLockDineBowl',x,.745,v,.244,.097,.244,porcelain,china);
  emit('inLockDineRim',x,.745,v,.244,.097,.244,jade,china);
  cyl(x,.821,v,.211,.006,soup,china);
  emit('inLockDineNoodle',x,.828,v,1,1,1,rice,linen,0,.39,29);
  food(x+.052,.823,v+.042,.049,.019,.061,paper);
  food(x+.053,.838,v+.045,.028,.009,.03,marigold);
  for(let i=0;i<4;i++){
    const a=.59*i-.74;
    food(x-.061*cos(a),.823+i*.001,v-.041*sin(a),.031,.014,.076,i%2?fern:jade,linen,a+.39);
    food(x-.075*cos(a),.826+i*.001,v-.033*sin(a),.024,.012,.046,celadon,linen,a+.39);
    food(x+.016+i*.014,.819+.001*i,v-.061+i*.007,.036,.021,.047,i%2?walnut:clay,linen,-.45);
  }
  for(let j=0;j<17;j++){
    const t=j*2.3,r=.019+.014*sin(j*.86);
    b(x+r*cos(t),.836+.0027*sin(j*2.7),v+r*sin(t),.009,.003,.005,j%2?celadon:fern,linen,t,undefined,29);
  }
  emit('inLockDineSticks',x-.028,.847,v,1,1,1,plum,wood,-.565,.52,29);

  // A celadon fruit plate with an asymmetric pile of mandarins.
  emit('inLockDineBowl',4.241,y,1.642,.303,.044,.303,celadon,china);
  emit('inLockDineRim',4.241,y,1.642,.303,.044,.303,pine,china);
  const fruits=[[0,-.067],[-.07,-.017],[-.048,.06],[.032,.064],[.071,-.005],[.003,.004]];
  for(const [i,[u,z]] of fruits.entries()){
    const X=4.241+u,V=1.642+z,Y=i===5?.806:.754+.002*sin(i);
    food(X,Y,V,.083,.077,.082,shade(i%2?marigold:ochre,.94+.063*cos(i)));
    food(X,Y+.075,V,.012,.004,.012,pine,linen);
    if(i%2)food(X+.017,Y+.078,V-.006,.036,.005,.018,fern,linen,.37*i);
  }
  // Tea and a folded local paper from the night market.
  cyl(4.749,y,1.281,.171,.009,clay,linen);
  K.mug(4.749,y+.009,1.281,porcelain);
  b(4.728,y,1.642,.289,.019,.197,slate,linen);
  b(4.728,y+.019,1.642,.268,.009,.188,paper,linen);
  b(4.727,y+.028,1.641,.284,.005,.196,chili,linen);
  b(4.728,y+.033,1.642,.221,.005,.16,paper,linen);
  emit('inLockDineBook',4.728,y+.033,1.642,1,1,1,porcelain,linen,0,.45,29);
  // Bands of text are narrow enough to read as newspaper columns.
  // Each follows the local rise of the paper.
  for(let i=1;i<=6;i++){
    const u=.0145*i,h=y+.039+.008*sin(PI*i/8)+.004*i/8;
    b(4.728+u,h+.001,1.642,.006,.002,.129-.023*(i%3),ink,linen,0,undefined,29);
    b(4.728-u,h+.001,1.601,.015,.002,.059,shade(jade,i*.21+.44),linen,0,undefined,29);
    b(4.728-u,h+.001,1.677,.006,.002,.061-.004*i,slate,linen,0,undefined,29);
  }
}
export function lockDining(K){
  forms();
  lounge(K);
  lateSupper(K);
}

