// Compact London bedroom by Drawn London. Close ribbing behind the pillows,
// a timber ledge and warm articulated lamp against blue-green joinery.
// https://www.houzz.co.uk/magazine/room-tour-space-is-maximised-in-a-calm-colourful-bedroom-stsetivw-vs~162450421
// High peg rail and shelf, partly curtained storage, soft layers.
// https://www.idealhome.co.uk/bedroom/bedroom-decor/design-rules-for-small-bedrooms
import {MESH,lay} from '../meshes.js';
import {skin,tube,quad} from './under-base.js';
import {metal,linen,honey,walnut,ink,shade,china,paper,brass,wood,bronze,rust,glow} from './room-kit.js';
const {PI,sin,cos,abs,exp,pow,max}=Math;
const oatmeal=[.791,.706,.599],terracotta=[.586,.233,.161],seaglass=[.135,.279,.294],
  cool=[.224,.357,.371],peony=[.698,.444,.36],ochre=[.629,.386,.096];

export function textiles(){
  if(MESH.inCrownQuilt)return;
  // Quilt section in metres. Gather a deeper drop at the side than the
  // foot, with the top folded back over itself. The throw follows those
  // same folds with a small thickness at the rolled ends.
  const F=[],twist=[],weave=[],border=[],edge=[];
  const tuck=(v,c,w)=>exp(-((v-c)*(v-c))/(w*w));
  const point=(j,t)=>{
    const u=(j-22)/22,a=abs(u),s=pow(a,8),m=pow(max(0,(t-.81)/.19),2);
    const x=.848*u-.113*u*pow(a,6)+s*.014*sin(32*t+3*u);
    const y=.372-.302*s-.252*m*(1-.75*s)
      +.012*sin(21*u-7*t)+.008*sin(37*u+23*t)+.009*cos(24*t+6*u)
      -.036*tuck(t,.257-.13*u,.055)+.052*tuck(t,.087,.051)
      -.021*tuck(t,.51+.18*u,.035)-.082*tuck(t,0,.027);
    const z=.753-1.746*t+.2*m+.017*cos(11*u)+.019*sin(8*u+11*t)+.045*u*(1-t);
    return [x,y,z];
  };
  function sheet(rows,centres,faces){
    const mesh=[];
    skin(mesh,rows,centres,false);
    mesh.forEach((p,i)=>faces(Math.floor(i/44)).push(p));
  }
  const row=(f)=>Array.from({length:45},(_,j)=>f(j));
  const quilt=Array.from({length:43},(_,i)=>row(j=>point(j,i/42)));
  sheet(quilt,quilt.map(r=>[0,-.107,r[22][2]+.12]),i=>i<5?twist:F);
  for(const i of [0,42])tube(edge,quilt[i],.010,6);
  for(const j of [0,44])tube(edge,quilt.map(r=>r[j]),.009,6);
  // Narrow herringbone-coloured bands are distinct mesh strips sharing
  // vertices with the throw, instead of thin surfaces over other faces.
  const cover=Array.from({length:19},(_,i)=>row(j=>{
    const u=(j-22)/22;
    const [x,y,z]=point(j,.586+.014*i+.017*u);
    return [x+.029*u*pow(u,6),y+.044+.006*cos(i*1.1+u*3),z];
  }));
  sheet(cover,cover.map(r=>[0,-.079,r[22][2]]),i=>[1,3,14,16].includes(i)?border:weave);
  for(const i of [0,18])tube(weave,cover[i],.017,7);
  for(const j of [0,44])tube(weave,cover.map(r=>r[j]),.011,6);
  for(const [name,faces] of [['Quilt',F],['Fold',twist],['Braid',edge],['Throw',weave],['Bands',border]])
    lay('inCrown'+name,faces);
  // Pinch opposite corners, two-sided covers and continuous welting at
  // the stitched perimeter. The plump centre bows out nonlinearly.
  const pillows=[],welt=[];
  const skinPt=(i,j,q)=>{
    const a=i/8-1,b=j/6-1;
    const f=pow(max(0,(1-a*a)*(1-b*b)),.58);
    return [a*(.468+.032*b*b),.5+.45*f*q+.073*sin(6*a+3*b)*pow(abs(b),6)
      +a*a*.051*cos(7*b),b*(.46+.04*a*a)];
  };
  for(const q of [-1,1]){
    const L=Array.from({length:13},(_,j)=>Array.from({length:17},(_,i)=>skinPt(i,j,q)));
    for(let j=0;j<12;j++)for(let i=0;i<16;i++)
      quad(pillows,[L[j][i],L[j+1][i],L[j+1][i+1],L[j][i+1]],[0,q,0]);
    const a=q<0?0:12,b=q<0?0:16;
    tube(welt,L[a],.015,6);
    tube(welt,L.map(r=>r[b]),.014,6);
  }
  lay('inCrownCushion',pillows);lay('inCrownWelt',welt);

  const handle=[],coat=[];
  tube(handle,Array.from({length:21},(_,j)=>[0,.235*sin(j*PI/20),.122*cos(j*PI/20)]),.012,7);
  lay('inCrownStrap',handle);
  const bag=Array.from({length:9},(_,i)=>Array.from({length:22},(_,j)=>{
    const a=j*PI/11;
    return [(.075+.009*sin(5*a+i*.32)-.003*i)*cos(a),.044*i+.012*cos(4*a+i*.3),.174*sin(a)];
  }));
  skin(coat,bag,bag.map((r,i)=>[0,.044*i,0]));
  lay('inCrownTote',coat);
}

export function bedroom(K,f){
  textiles();
  const {b,emit,cyl}=K, x=-4.697;
  const cushion=(x,y,z,w,h,d,c,angle)=>{
    emit('inCrownCushion',x,y,z,w,h,d,c,linen,angle);
    emit('inCrownWelt',x,y,z,w,h,d,shade(c,.63),linen,angle);
  };
  // 1.35 × 1.90 m mattress. Bedside on the accessible side toward the door.
  for(const q of [-1,1])for(const r of [-1,1])b(x+q*.602,.002,-7.236+r*.874,.069,.175,.069,walnut);
  b(x,.155,-7.236,1.386,.172,1.931,walnut);
  emit('inSeat',x,.321,-7.23,1.354,.205,1.90,oatmeal,linen);
  b(-4.438,.116,-6.172,2.154,1.171,.086,seaglass);
  for(let i=-23;i<=23;i++)b(-4.438+i*.045,.139,-6.227,.036,1.145,.031,
    shade(cool,1+.041*cos(2*i)));
  b(-4.438,1.286,-6.201,2.17,.041,.168,honey);
  for(const [name,c] of [['Quilt',peony],['Fold',oatmeal],['Braid',terracotta],['Throw',seaglass],['Bands',ochre]])
    emit('inCrown'+name,x,.255,-7.446,1,1,1,c,linen);
  for(const q of [-1,1]){
    cushion(x+q*.322,.512,-6.513,.619,.21,.485,oatmeal,.042*q);
    cushion(x+q*.325,.651,-6.515,.591,.194,.387,q<0?peony:paper,-.069*q);
  }
  cushion(x-.088,.687,-6.712,.564,.194,.269,terracotta,-.153);
  // Side chest. Lamp cord hides in the panelling. The two-tone paperback
  // and phone have been put down askew.
  const sx=-3.728;
  for(const a of [-1,1])for(const q of [-1,1])cyl(sx+.147*a,.002,-6.462+q*.144,.037,.198,walnut,wood);
  b(sx,.196,-6.466,.391,.352,.378,honey);
  b(sx,.548,-6.466,.416,.029,.393,walnut);
  for(const y of [.212,.371]){
    b(sx,y,-6.658,.37,.146,.025,shade(honey,1.18));
    b(sx,y+.072,-6.686,.07,.021,.041,bronze,brass);
  }
  const lx=-3.797,lz=-6.389;
  cyl(lx,.577,lz,.169,.023,bronze,brass);
  cyl(lx,.598,lz,.028,.301,bronze,brass);
  emit('inShade',lx,.81,lz,.246,.151,.246,terracotta,metal);
  emit('cyl',lx,.806,lz,.224,.013,.224,[1,.68,.351],glow,0,2.3);
  cyl(lx,.959,lz,.026,.021,bronze,brass);
  K.point(lx,.759,lz-.127,2.11,[1,.617,.306],.659);
  b(-3.647,.577,-6.547,.169,.026,.163,ink,linen,-.097);
  b(-3.647,.581,-6.547,.172,.017,.159,paper,linen,-.097);
  b(-3.65,.604,-6.55,.076,.011,.147,ink,metal,.094);
  b(-3.65,.615,-6.55,.067,.002,.136,[.043,.082,.099],china,.094);
  // Two paired prints lean against the ledge. Frames face into the room.
  for(const [x,w,h,c] of [[-4.984,.476,.566,ochre],[-4.458,.438,.501,seaglass]]){
    b(x,1.327,-6.139,w,h,.041,walnut);
    b(x,1.342,-6.162,w-.035,h-.031,.009,oatmeal,linen);
    b(x,1.39,-6.168,w-.126,h-.139,.006,c,linen);
    for(let i=0;i<12;i++){
      const r=.5*sin((i+.35)/12*PI);
      b(x+.009*sin(i*.32),1.401+i*.026,-6.173,r*.29,.022,.004,i<6?peony:paper,linen);
    }
  }
  // A pair of tall wardrobe bays on the return wall.
  const z=-8.151;
  b(-2.809,.004,z,.447,.115,1.626,walnut);
  b(-2.809,.118,z,.532,2.213,1.697,seaglass);
  b(-2.827,2.33,z,.566,.043,1.716,cool);
  for(let i=0;i<4;i++){
    const v=z+(i-1.5)*.421,q=i%2===0?1:-1;
    for(const [y,h] of [[.126,1.72],[1.855,.464]]){
      b(-3.08,y,v,.041,h,.414,cool);
      b(-3.103,y+.038,v,.013,h-.076,.339,shade(cool,.88));
      b(-3.134,y+(y<1?.949:.117),v+q*.146,.062,.026,.033,bronze,brass);
    }
  }
  // Canvas bag and scarf hung from opposite pegs beside the window.
  b(-5.578,1.542,-8.584,.063,.104,.858,honey);
  for(let i=-2;i<=2;i++)b(-5.479,1.583,-8.584+i*.168,.142,.023,.024,walnut);
  emit('inCrownStrap',-5.458,1.37,-8.752,1,1,1,walnut,linen);
  emit('inCrownTote',-5.458,1.022,-8.752,1,1,1,ochre,linen);
  for(let i=0;i<4;i++)b(-5.436+.012*cos(i*3),.78+.041*i,-8.462+.046*i,.032,.839-.041*i,.054,
    i===1?paper:terracotta,linen,.2*sin(i));
  f.mark('double bed',x,-7.236,.537);
  f.mark('fitted wardrobe',-3.116,z,1.075);
  f.mark('bedside table',sx,-6.466,.577);
}
