// The two closed leaves sit between the existing concrete abutments.
// Distances in metres above the pool. Paired steel straps and ochre
// girder edges follow the dewatered Old River Lock reference at
// https://www.army.mil/article/261826/corps_of_engineers_re_opens_old_river_lock_after_repairs_maintenance_completed
// https://api.army.mil/e2/c/images/2022/11/08/0e47bdf0/original.jpg
// Alternating E graduations on a Taiwanese enamel staff gauge
// https://down-tw.img.susercontent.com/file/tw-11134207-7rbk9-m9002k1gop4p99
import {lay,MESH} from '../meshes.js';
import {quad,box,tube} from './under-base.js';
import {metal,linen,stone} from './room-kit.js';

const {hypot,PI,sin,cos}=Math;
const finishes={
  Plate:[[.049,.111,.121],metal,640],
  Zinc:[[.268,.318,.324],metal,640],
  Band:[[.634,.298,.036],metal,640],
  Black:[[.018,.024,.026],linen,640],
  Salt:[[.09,.124,.109],stone,270],
  Cream:[[.779,.739,.556],metal,270],
  Pin:[[.14,.171,.169],metal,270],
  Rust:[[.263,.084,.027],metal,148],
  Scale:[[.035,.064,.117],linen,142],
  Red:[[.52,.041,.022],metal,142],
  Stud:[[.341,.367,.354],metal,116]
};
const slab=(f,x,y,v,w,h,d)=>box(f,x-w/2,y,v-d/2,x+w/2,y+h,v+d/2);
const patch=(f,x,y,v,w,h)=>quad(f,[[x-w/2,y,v],[x+w/2,y,v],[x+w/2,y+h,v],[x-w/2,y+h,v]],[0,0,1]);
// Flat steel with a real edge profile. Distant diagonal members are
// structural geometry, so they do not depend on thin alpha textures.
function strap(f,x,y,X,Y,v,w,d){
  const l=hypot(X-x,Y-y),a=(Y-y)/l,b=(x-X)/l;
  const p=(t,j,z)=>[x+t*(X-x)+j*a*w/2,y+t*(Y-y)+j*b*w/2,v+z*d/2];
  for(const s of [-1,1]){
    quad(f,[p(0,-1,s),p(1,-1,s),p(1,1,s),p(0,1,s)],[0,0,s]);
    quad(f,[p(0,s,-1),p(1,s,-1),p(1,s,1),p(0,s,1)],[s*a,s*b,0]);
    const k=(s+1)/2;
    quad(f,[p(k,-1,-1),p(k,1,-1),p(k,1,1),p(k,-1,1)],[-s*b,s*a,0]);
  }
}
// Projecting hex nut. The cap is a pair of quads sharing the long diagonal.
function stud(f,x,y,v,r){
  const p=(j,h)=>[x+r*cos(PI*j/3),y+r*sin(PI*j/3),v+h*r];
  for(let j=0;j<6;j++)quad(f,[p(j,0),p(j+1,0),p(j+1,1),p(j,1)],[cos(PI*(j+.5)/3),sin(PI*(j+.5)/3),0]);
  for(const j of [0,3])quad(f,[p(j,1),p(j+1,1),p(j+2,1),p(j+3,1)],[0,0,1]);
}
function leaf(F,s){
  const {Plate,Zinc,Black,Band,Pin,Stud,Salt,Rust}=F;
  // The old armour projects to -1.4 and its five ribs to -0.9.
  // Retain the ribs. The new recessed webs finish behind their flanges.
  slab(Plate,s*6.6,.088,-1.352,12.467,15.88,.13);
  for(let j=0;j<6;j++){
    const x=s*(.566+j*2.41);
    slab(Black,x,.12,-1.207,.129,15.847,.2);
    slab(Pin,x,.123,-1.109,.225,15.838,.044);
    const h=.384+.023*((j*13+3*s+14)%12);
    patch(Salt,x,h*.18,-1.076,.213,h);
    if(j===5)continue;
    // The salt line breaks at the flange of each vertical stiffener.
    // Drainage below the crossbars leaves paired fan-shaped oxide runs.
    const u=.681+j*2.41;
    for(let i=0;i<7;i++){
      const a=u+i*.311,b=a+.311;
      const tide=v=>.691+.103*sin(3*v+s)+.039*sin(17*v);
      quad(Salt,[[s*a,.098,-1.275],[s*b,.098,-1.275],[s*b,tide(b),-1.275],[s*a,tide(a),-1.275]],[0,0,1]);
    }
    for(let i=0;i<4;i++){
      const h=4.414+i*3.4,r=sin(.937*i+7.81*j+s),w=.055+.027*r;
      if(r<-.65)continue;
      const a=u+1.067+.961*r,H=h-.331-.229*r;
      quad(Rust,[[s*a,h,-1.263],[s*(a+w),h,-1.263],[s*(a+.62*w),H,-1.263],[s*(a+.31*w),H-.119,-1.263]],[0,0,1]);
      patch(Rust,s*(a+w+.039),h-.21,-1.267,.014,.216);
    }
  }
  for(let j=0;j<5;j++){
    const y=1.25+j*3.4;
    slab(Band,6.6*s,y-.258,-.887,12.197,.517,.09);
    slab(Black,6.6*s,y-.226,-.834,11.933,.068,.023);
    for(let i=0;i<13;i++){
      const x=s*(.913+i*.946);
      stud(Stud,x,y+.097,-.846,.04);
      if((i*3+5*j+s+2)%5===0){
        const L=.132+.026*((i+j*5)%4);
        patch(Rust,x,y+.071-L,-.832,.023+.005*j,L);
      }
    }
  }
  for(const x of [.352,12.84]){
    slab(Black,s*x,.091,-1.021,.357,15.938,.84);
    slab(Zinc,s*x,.126,-.589,.314,15.888,.055);
  }
  for(const q of [-1,1]){
    const y=q<0?1.215:14.882,Y=q<0?14.882:1.215;
    for(const a of [-1,1]){
      const x=.781+.197*a,X=12.412+.197*a;
      strap(Zinc,s*x,y,s*X,Y,q<0?-.724:-.497,.193,.207);
    }
    for(const x of [1.026,12.191]){
      const h=x<6?y:Y;
      slab(Pin,s*x,h-.52,-.616,.789,1.052,.495);
      slab(Plate,s*x,h-.443,-.353,.679,.889,.064);
      for(const dx of [-.214,.214])for(const dy of [-.307,.307])stud(Stud,s*x+dx,h+dy,-.327,.063);
    }
  }
  slab(Black,s*6.6,7.495,-.586,1.483,1.102,.546);
  slab(Pin,s*6.6,7.548,-.303,1.369,.996,.067);
  for(const dx of [-.49,0,.49])for(const dy of [7.766,8.31])stud(Stud,s*6.6+dx,dy,-.276,.079);
  // Quoin pins, collars and strap plates bridge the gap to each pier.
  tube(Black,[[s*13.011,.204,-.55],[s*13.011,15.92,-.55]],.174,12);
  for(const y of [1.29,4.67,11.45,14.69]){
    slab(Pin,s*12.615,y-.342,-.477,1.12,.692,.448);
    slab(Band,s*12.637,y-.155,-.249,.644,.31,.058);
    tube(Zinc,[[s*13.018,y-.501,-.551],[s*13.018,y+.503,-.551]],.294,14);
    for(const h of [-.526,.438])
      tube(Black,[[s*13.018,y+h,-.551],[s*13.018,y+h+.091,-.551]],.323,14);
  }
  for(const y of [4.65,11.45]){
    slab(Pin,s*.721,y-.328,-.459,1.296,.678,.452);
    slab(Band,s*.771,y-.27,-.223,1.176,.537,.082);
    for(const x of [.462,1.129])stud(Stud,s*x,y,-.19,.108);
  }
}
function staff(F,x){
  const {Cream,Scale,Red,Black}=F;
  slab(Black,x,.13,2.123,.702,15.887,.236);
  slab(Cream,x,.156,2.249,.616,15.815,.046);
  // Elevations printed on the right. Alternating decimetres remain
  // readable from the pool without a separate sign texture.
  for(let i=0;i<16;i++){
    const c=i%2?Red:Scale;
    for(let j=0;j<10;j++){
      if(!i&&j<2)continue;
      patch(c,x+(j%2?-.251:-.153),i+j*.1,2.279,j%2?.065:.261,.053);
    }
    if(!i)continue;
    const h=i+.51;
    for(let d=0;d<(i<10?1:2);d++){
      const u=x+(i<10?.127:d?.206:.045);
      const n=i<10?i:d?i-10:1,mask=[63,6,91,79,102,109,125,7,127,111][n];
      for(const [j,[a,b]] of [[0,1],[1,.5],[1,-.5],[0,-1],[-1,-.5],[-1,.5],[0,0]].entries()){
        if(mask&(1<<j)){
          const H=a?.12:.034;
          patch(c,u+a*.052,h+.16*b-H/2,2.282,a?.033:.132,H);
        }
      }
    }
  }
}
function pier(F,s){
  const {Black,Plate,Pin,Band,Zinc,Stud,Salt,Rust,Cream}=F;
  // Mineral bloom at the waterline, with uneven dark run-off below
  // the fixing shoes. Paint sits in front of the coarse concrete.
  slab(Salt,s*15.537,.069,2.001,4.807,.684,.049);
  for(let i=0;i<29;i++){
    const x=13.142+i*.165,h=.619+.154*sin(i*.342+s)+.127*sin(i*4.32+s*.23),H=.648+.165*sin((i+1)*.342+s)+.173*sin(i*2.65);
    quad(Salt,[[s*x,.623,2.033],[s*(x+.165),.623,2.033],[s*(x+.165),.659+H,2.033],[s*x,.659+h,2.033]],[0,0,1]);
  }
  for(const x of [13.621,17.43]){
    slab(Plate,s*x,.206,2.108,.751,15.671,.212);
    for(let i=0;i<5;i++){
      const y=.284+i*3.088;
      slab(Black,s*x,y,2.365,.62,2.962,.364);
      slab(Black,s*x,y+.071,2.56,.498,2.815,.144);
      slab(Pin,s*x,y+.135,2.631,.172,2.674,.038);
      for(const dy of [.183,2.783]){
        for(const q of [-1,1])stud(Stud,s*x+q*.174,y+dy,2.618,.039);
      }
      if(i===0||i===4){
        for(let j=0;j<4;j++){
          const h=y+.482+j*.624;
          strap(Band,s*x-.201,h-.16,s*x+.201,h+.16,2.653,.168,.012);
        }
      }
    }
    for(let j=0;j<4;j++){
      const side=x>15?-1:1,Y=3.22+3.088*j,H=1.061+.263*sin(j*15+s);
      patch(Rust,s*(x+.39*side),Y-H,2.048,.083,H);
      patch(Rust,s*(x+.456*side),Y-H*.617,2.047,.023,H*.617);
    }
  }
  staff(F,s*14.706);
  // A fixed ladder drops to the water from the service level. A
  // protective standoff keeps hands clear of the pier and gauge.
  for(const q of [-1,1]){
    const x=s*(16.186+q*.279);
    slab(Zinc,x,.236,2.342,.071,15.941,.096);
    for(let j=0;j<8;j++)slab(Pin,x,.626+j*2.12,2.159,.086,.154,.337);
  }
  for(let i=0;i<53;i++){
    const y=.363+i*.299;
    slab(i%5===0?Band:Pin,16.186*s,y,2.369,.54,.046,.077);
  }
  for(const y of [4,8,12,15]){
    slab(Plate,s*15.406,y-.24,2.049,.381,.494,.091);
    slab(Cream,s*15.403,y-.05,2.099,.284,.097,.02);
  }
}
export function gateLeaves(K){
  const prefix='inLockLeaf';
  if(!MESH[prefix+'Zinc']){
    const sets=Object.fromEntries(Object.keys(finishes).map(k=>[k,[]]));
    for(const s of [-1,1]){
      leaf(sets,s);pier(sets,s);
    }
    // Central seal and the two horizontal tie bolts cross both leaves.
    slab(sets.Black,0,.087,-1.309,.447,15.811,.908);
    for(const y of [4.65,11.45]){
      slab(sets.Zinc,0,y-.094,-.149,.639,.188,.112);
      slab(sets.Pin,.097,y-.131,-.079,.233,.275,.096);
    }
    for(const [name,faces] of Object.entries(sets))lay(prefix+name,faces);
  }
  for(const [name,[col,mat,range]] of Object.entries(finishes))
    K.emit(prefix+name,0,0,0,1,1,1,col,mat,0,.432,range);
}
