// Sori photo archive. The Photo SeMA library suggests perforated white
// metal end sheets, low catalogue bands, dark seats and linear task light.
// https://sema.seoul.go.kr/kr/visit/photosema
// https://sema.seoul.go.kr/common/imgFileView?FILE_ID=967351
import {MESH,lay} from '../meshes.js';
import {bar} from './channel-letters.js';
import {quad,box,tube} from './under-base.js';
import {metal,linen,wood,steel,porcelain,shade,ink,paper,walnut} from './room-kit.js';

const {sin,cos,PI,abs,min,max}=Math;
const ivory=[.782,.793,.761],black=[.017,.019,.022],birch=[.524,.349,.214],
  cobalt=[.018,.091,.537],apricot=[.727,.296,.09],red=[.504,.04,.062],
  smoke=[.263,.316,.35],green=[.051,.231,.193],yellow=[.86,.577,.034];
const jackets=[ivory,ink,paper,steel,ivory,black,cobalt,ivory,red,smoke,green,yellow,
  [.26,.124,.077],porcelain,black,ivory,[.377,.043,.127],[.521,.66,.717]];
const floor=.007;

function components(){
  if(MESH.inSoriSheet)return;
  // Extrude a folded steel partition around a true through-hole.
  const sheet=[],R=.136,A=.16,H=1.329,D=.119,T=.013;
  box(sheet,-T,0,-.306,T,H-A,.306);
  box(sheet,-T,H+A,-.306,T,2.187,.306);
  box(sheet,-T,H-A,-.306,T,H+A,D-A);
  box(sheet,-T,H-A,D+A,T,H+A,.306);
  for(let i=0;i<32;i++){
    const angle=k=>2*PI*k/32;
    const p=(x,k,outer=false)=>{
      const y=sin(angle(k)),z=cos(angle(k)),r=outer?A/max(abs(y),abs(z)):R;
      return [x,H+r*y,D+r*z];
    };
    for(const x of [-T,T])quad(sheet,[p(x,i),p(x,i+1),p(x,i+1,true),p(x,i,true)],[x,0,0]);
    quad(sheet,[p(-T,i),p(T,i),p(T,i+1),p(-T,i+1)],[0,-sin(angle(i+.5)),-cos(angle(i+.5))]);
  }
  lay('inSoriSheet',sheet);
  // Upholstered plywood scoop over a bent metal sled. Seat and back
  // share a curved centreline, with the back narrowing towards the top.
  const seat=[],frame=[],path=[ [.188,.421,.216],[.215,.431,.216],[.222,.46,.216],
    [.195,.478,.216],[-.098,.463,.214],[-.142,.473,.211],[-.169,.504,.208],
    [-.181,.552,.206],[-.196,.701,.193],[-.217,.805,.188],
    [-.235,.819,.186],[-.257,.808,.186],[-.241,.682,.194],[-.225,.54,.205],
    [-.202,.476,.208],[-.179,.443,.211],[-.131,.422,.216]];
  for(let i=0;i<path.length;i++){
    const [z,y,x]=path[i],[Z,Y,X]=path[(i+1)%path.length];
    quad(seat,[[-x,y,z],[x,y,z],[X,Y,Z],[-X,Y,Z]],[0,z-Z,Y-y]);
  }
  for(const side of [-1,1]){
    const p=i=>[side*path[i][2],path[i][1],path[i][0]];
    // Cap the side in short strips following the fold at the lumbar joint.
    for(const ids of [[0,1,2,3],[0,3,4,16],[16,4,5,15],[15,5,6,14],
      [14,6,7,13],[13,7,8,12],[12,8,9,11],[11,9,10,10]])
      quad(seat,ids.map(p),[side,0,0]);
  }
  for(const s of [-1,1]){
    const u=.187*s;
    tube(frame,[[u,.418,-.14],[u,.404,.154],[u,.391,.177],[u,.374,.182],
      [u,.079,.207],[u,.041,.2],[u,.017,.161],[u,.017,-.168],
      [u,.036,-.198],[u,.061,-.202],[u,.416,-.154],[u,.427,-.125]],.014,7);
  }
  for(const z of [-.123,.127])tube(frame,[[-.191,.411,z],[.191,.411,z]],.014,7);
  lay('inSoriReader',seat);
  lay('inSoriSled',frame);
  spread();
}

// A single open hardback. The two prints and caption strokes follow the
// rise of the paper on either side of the sewn centre fold.
function spread(){
  const leaf=[],dark=[],mid=[];
  const fold=x=>.012+.026*(1-Math.exp(-abs(x)*39))-.012*(x/.254)**2;
  const mark=(F,x,X,z,Z,h)=>{
    const q=(u,v)=>[u,fold(u)+h,v];
    quad(F,[q(x,z),q(X,z),q(X,Z),q(x,Z)],[0,1,0]);
  };
  for(const s of [-1,1]){
    const slice=(F,x,X,z,Z,h)=>{
      for(let i=x;i<X-.00001;i+=.009)mark(F,s*i,s*min(X,i+.009),z,Z,h);
    };
    slice(leaf,0,.254,-.153,.153,0);
    for(const v of [-.153,.153])for(let i=0;i<24;i++){
      const x=s*i*.254/24,X=s*(i+1)*.254/24;
      quad(leaf,[[x,.001,v],[x,fold(x),v],[X,fold(X),v],[X,.001,v]],[0,0,v]);
    }
    box(leaf,s*.254-.0007,.001,-.153,s*.254+.0007,fold(.254),.153);
    slice(mid,.03,.235,-.058,.103,.0008);
    // A river skyline opposite the roofline. The outer edge is the gutter
    // for captions in the lower third of the reader's field.
    for(let j=0;j<22;j++){
      const x=.034+.0091*j,k=s===1?.021+.074*(.5+.5*cos(j*1.37)):.044+.029*cos(j*.68);
      mark(dark,s*x,s*(x+.0089),-.053,-.018+k,.0015);
      if(j%3===0)mark(leaf,s*(x+.002),s*(x+.005),-.01,.004,.002);
    }
    for(let i=0;i<5;i++)
      slice(dark,.032,i===0?.152:i===4?.14:.222,-.079-i*.008,-.077-i*.008,.0006);
  }
  lay('inSoriPages',leaf);
  lay('inSoriHalftone',mid);
  lay('inSoriPrintInk',dark);
}

function archive({b,emit,lit}){
  const flag=[],type=[],fresh=!MESH.inSoriBand;
  const stroke=(F,x,y,z,w,h)=>{
    if(fresh)quad(F,[[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],[0,0,1]);
  };
  let seed=1983;
  const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const colour=()=>jackets[Math.floor(roll()*jackets.length)];
  const upright=i=>3.547+.914*i;
  for(let i=0;i<=4;i++){
    const x=upright(i);
    emit('inSoriSheet',x,floor,.911,1,1,1,ivory,metal,0,.624,148);
  }
  for(let i=0;i<4;i++){
    const x=upright(i)+.457;
    b(x,.024,.801,.872,.129,.322,shade(ivory,.7),metal);
    b(x,2.159,.87,.887,.025,.479,ivory,metal);
    for(let j=0;j<6;j++){
      const top=.177+j*.365;
      b(x,top-.022,.801,.886,.022,.384,ivory,metal);
      if(j===5)break;
      let u=x-.427;
      const sparse=(3*i+7*j)%8;
      const end=x+(sparse===3||sparse===7?.026:sparse===4?.104:.37*roll()*.32+.283);
      while(u<end-.043){
        const w=.016+roll()*.035,h=.211+roll()*.119,d=min(.286,.143+.43*(h-.16)+.039*roll()),v=.958-.043*roll();
        const c=colour();
        b(u+w/2,top,v-d/2,w,h,d,c,linen);
        const light=c[0]>.39&&c[1]>.30;
        const pulse=light?type:flag;
        stroke(flag,u+.001,top+.018,v+.0014,w-.002,.031);
        stroke(type,u+.003,top+.024,v+.0023,w-.006,.005);
        stroke(type,u+.003,top+.035,v+.0024,w*.46,.003);
        for(let k=0;k<3+(j%3);k++)
          stroke(pulse,u+w*.31,top+h-.04-k*.017,v+.0015,w*(k%2?.48:.32),.011);
        if(w>.036)stroke(pulse,u+.005,top+.069,v+.0015,w-.01,.004);
        u+=w+.002;
      }
      b(u+.006,top,.814,.014,.169,.229,smoke,metal);
      if(sparse===3||sparse===7){
        for(let k=0;k<=3;k++){
          const p=x+.226+roll()*.026,y=top+k*.047;
          b(p,y,.801,.295,.045,.24,colour(),linen);
          b(p,y+.004,.921,.283,.035,.004,paper,linen);
        }
      }else if(sparse===4){
        const p=x+.251;
        b(p,top,.835,.239,.296,.082,cobalt,linen);
        b(p,top+.064,.879,.207,.177,.007,smoke,linen);
        for(let t=0;t<6;t++)b(p-.08+t*.032,top+.069,.884,.031,.067+.027*cos(t*2.31),.005,ink,linen);
        b(p-.017,top+.255,.879,.134,.016,.006,ivory,linen);
      }
      b(x+.294,top-.019,.997,.127,.017,.005,j%2?cobalt:green,metal);
    }
    lit(x,1.966,1.002,.845,.011,.025,[1,.941,.802],1.07);
  }
  sign(b,fresh?type:null);
  // Clamp the two decal sheets to the same seed as the shelf inventory.
  // Hundreds of call numbers share two depth-tested draws at arm's reach.
  if(fresh){
    for(const [name,F] of [['Band',flag],['Type',type]]){
      for(const p of new Set(F.flatMap(f=>f.P))){p[0]-=5.4;p[2]-=.9;}
      lay('inSori'+name,F);
    }
  }
  emit('inSoriBand',5.4,0,.9,1,1,1,porcelain,linen,0,.713,16);
  emit('inSoriType',5.4,0,.9,1,1,1,black,linen,0,.637,16);

  // Magazine return cubbies, folio boxes and a raised face-out display.
  b(8.269,.007,.862,1.786,.091,.372,ink,wood);
  b(8.269,.098,.657,1.903,1.145,.051,shade(cobalt,.52),metal);
  for(let i=0;i<5;i++)b(7.329+.47*i,.098,.892,.022,1.145,.421,cobalt,metal);
  for(let i=0;i<4;i++)for(let k=0;k<4;k++){
    const x=7.564+.47*i,y=.098+k*.375;
    b(x,y,.892,.447,.02,.421,cobalt,metal);
    if(k===3||i+k===3)continue;
    if((k+i)%2){
      for(let n=0;n<3;n++){
        const c=x+(n-1)*.109;
        b(c,y+.02,.872,.105,.295,.301,shade([.347,.464,.539],.83+n*.072),linen);
        b(c,y+.137,1.025,.075,.112,.006,paper,linen);
        b(c,y+.197,1.029,.065,.012,.003,ink,linen);
      }
    }else{
      for(let n=0;n<3+i;n++){
        const p=x-.034+.053*roll();
        b(p,y+.021+.04*n,.878,.303,.038,.268,colour(),linen);
        b(p,y+.025+.04*n,1.014,.291,.03,.006,paper,linen);
      }
    }
  }
}

// A hanging three-panel print at the end of the aisle. A low sun
// crosses the river between two silhouettes of the apartment district.
function river({b}){
  for(let i=0;i<3;i++){
    const z=1.632+i*.653;
    for(const s of [-1,1])b(9.351,2.433,z+s*.204,.009,.912,.008,ink,metal);
    b(9.361,.694,z,.039,1.753,.593,ink,metal);
    b(9.338,.716,z,.013,1.709,.555,ivory,linen);
    b(9.327,.796,z,.013,1.551,.48,[.552,.656,.697],linen);
    b(9.317,.796,z,.009,.502,.48,cobalt,linen);
    for(let j=0;j<12;j++){
      const p=z-.22+j*.04,k=12*i+j;
      const h=.227+.097*cos(k*.653)+.068*cos(k*.279);
      b(9.315,1.298,p,.009,h,.0395,smoke,linen);
      const q=max(0,.14+.288*cos((k-5)*.432)+.091*sin(k*1.774));
      if(q>.04){
        b(9.304,1.298,p,.01,q,.0395,ink,linen);
        b(9.305,1.29-.624*q,p,.009,.624*q,.0395,[.023,.068,.163],linen);
      }
    }
    for(const y of [1.182,1.255,1.096,1.032,.977]){
      const t=sin(y*96+i);
      b(9.297,y,z+t*.079,.007,.01,.164+.101*t,shade(steel,1.337+t*.789),metal);
    }
  }
  for(let i=0;i<3;i++)b(9.298,1.319,1.632+i*.653,.011,.026,.48,ink,linen);
  for(let j=-9;j<=9;j++){
    const w=.157*Math.sqrt(1-(j/9.5)**2);
    b(9.311,2.029+j*.016,2.275,.008,.0159,2*w,red,linen);
  }
  b(9.353,.513,2.949,.048,.128,.269,ivory,metal);
  b(9.363,.57,2.935,.021,.199,.014,steel,metal);
  for(let i=0;i<4;i++)b(9.328,.602-i*.018,2.917,.009,.007,i===0?.178:.133,ink,linen);
}

function sign(b,strokes){
  // Raised lettering on the catalogue wall, 사진집 (photobooks).
  b(8.225,1.612,.5995,1.677,.487,.085,ivory,metal);
  b(7.504,1.694,.655,.087,.312,.026,cobalt,metal);
  b(7.587,1.694,.656,.029,.312,.026,apricot,metal);
  if(!strokes)return;
  for(const z of [7.832,8.278,8.724]){
    const row=(x,y,X,Y,w=.023)=>{
      const dx=X-x,dy=Y-y,p=.009/Math.hypot(dx,dy);
      bar(strokes,z+x-p*dx,1.714+y-p*dy,z+X+p*dx,1.714+Y+p*dy,w,.638,.021+.00038*(strokes.length%17));
    };
    if(z<8){
      row(0,.06,.093,.248);row(.069,.194,.172,.062);
      row(.251,.002,.251,.281);row(.251,.159,.326,.159);
    }else{
      row(0,.259,.183,.259);row(.001,.137,.092,.259);row(.072,.227,.183,.137);
      row(.255,.129,.255,.279);
      row(.047,.081,.047,0);row(.047,0,.262,0);
      if(z>8.5){
        row(.262,0,.262,.086);row(.047,.039,.262,.039);
      }
    }
  }
}

function bench({b,emit,lit}){
  const top=.758;
  // The window ledge has three regular seats and an open end for pull-up use.
  b(6.41,.697,3.543,5.43,.061,.667,birch,wood);
  b(6.41,.677,3.699,5.392,.02,.048,black,metal);
  b(6.41,.598,3.684,5.365,.079,.037,walnut,wood);
  for(const p of [3.768,6.369,9.052]){
    b(p,floor,3.553,.047,.69,.558,birch,wood);
    b(p,.651,3.563,.139,.046,.497,walnut,wood);
  }
  for(const [x,v,a] of [[4.476,2.941,.067],[5.785,2.927,-.086],[7.314,2.962,.137]]){
    emit('inSoriReader',x,floor,v,1,1,1,black,linen,a,.47,64);
    emit('inSoriSled',x,floor,v,1,1,1,steel,metal,a,.82,64);
  }
  // Twin suspended library lights and flush brass-edged power strips.
  for(const x of [4.997,7.794]){
    for(const s of [-1,1]){
      b(x+.956*s,2.226,3.494,.011,1.119,.011,ink,metal);
      b(x+.956*s,3.298,3.494,.083,.047,.067,ivory,metal);
    }
    b(x,2.167,3.494,2.352,.067,.136,ivory,metal);
    lit(x,2.162,3.494,2.295,.006,.095,[.974,.983,1],1.678);
    b(x,top,3.773,.231,.005,.065,walnut,wood);
    for(let n=0;n<3;n++){
      b(x+(n-1)*.065,top+.005,3.773,.052,.003,.051,black,metal);
      for(const d of [-1,1])
        b(x+(n-1)*.065+d*.009,top+.008,3.773,.006,.002,.009,steel,metal);
    }
  }
  const x=4.513,v=3.463,a=-.204;
  b(x,top,v,.53,.011,.316,cobalt,linen,a);
  for(const [key,c] of [['Pages',ivory],['Halftone',smoke],['PrintInk',ink]])
    emit('inSori'+key,x,top+.01,v,1,1,1,c,linen,a,.392,33);
  b(4.902,top,3.48,.009,.009,.166,yellow,wood,-.312);
  for(const [u,z,n] of [[5.533,3.619,3],[8.875,3.656,5]]){
    for(let i=0;i<n;i++){
      const y=top+i*.042,d=.103*cos(5.8*i+.71*u);
      b(u,y,z,.255,.041,.307,jackets[i*2+n],linen,d);
      b(u,y+.004,z,.257,.031,.298,paper,linen,d);
    }
    b(u,top+.042*n-.0003,z,.168,.0013,.163,shade(ink,1.31),linen);
    b(u,top+.042*n+.0012,z+.116,.128,.0014,.014,smoke,linen);
  }
  // Two proof strips in a thin mount beside the third seat.
  b(7.387,top,3.499,.441,.007,.281,paper,linen);
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){
    const u=7.231+.104*i,z=3.444+.108*j;
    b(u,top+.007,z,.097,.005,.099,black,linen);
    b(u,top+.012,z,.089,.002,.075,smoke,linen);
    b(u,top+.014,z-.006,.062-.011*j,.001,.034+.019*sin(i+j),ink,linen);
  }
}

export function readingRoom(K){
  components();
  archive(K);
  bench(K);
  river(K);

}

