// Timber ceiling, low chairs beside the stacks, warm hanging lamps.
// 茉莉二手書店 台大店 and the display room photographed in 2025.
// https://readingpass.openbook.org.tw/node/3797
// https://www.nownews.com/news/5010477
// https://note.com/ykarch/n/nf90519e58cc3
// Dimensions are design choices for this shop. Local models use metres.
import {MESH,lay} from '../meshes.js';
import {quad,box} from './under-base.js';
import {wood,metal,brass,linen,china,glow,lamp,bronze,ink,walnut,honey,paper,shade} from './room-kit.js';

const {PI,sin,cos,abs}=Math, jade=[.026,.164,.136],tea=[.341,.143,.044],
  poppy=[.63,.082,.036], ochre=[.754,.361,.057], cream=[.88,.753,.499],
  indigo=[.024,.057,.094], moss=[.134,.292,.228],X=-1.08,Z=-7.82,T=.748,
  centres=[-1.95,-.65,.65,1.95];

function panorama(){
  // Four impressions of one long woodblock, clipped separately inside the
  // mounts. One mesh per ink keeps the hills continuous across all four.
  const F=[],n=[0,0,-1],q=(...pts)=>quad(F,pts.map(([u,y])=>[u/5,y,0]),n);
  const finish=name=>{lay('inLeaf'+name,F);F.length=0;};
  const ridge=(u,k)=>.49-.142*k+.14*sin(2.84*u+1.391*k)+.056*sin(8*u-3.72*k)+
    .057*abs(sin(16.64*u+1.67*k))+.016*sin(45*u+5*k);
  for(let k=0;k<3;k++){
    for(const c of centres)for(let j=0;j<44;j++){
      const a=c-.44+.02*j,b=a+.02;
      q([a,0],[a,ridge(a,k)],[b,ridge(b,k)],[b,0]);
    }
    if(k===2){
      // A small flight follows the valley into the upper two panels.
      for(const [x,y,r] of [[-1.93,.753,.06],[-2.105,.812,.042],[-1.827,.832,.033],
        [-1.756,.703,.043],[-.41,.837,.04],[-.297,.796,.026]]){
        for(const s of [-1,1])q([x,y],[x+s*r*.48,y+r*.45],[x+s*r,y+r*.38],[x+s*r*.46,y+r*.275]);
      }
      for(let j=0;j<3;j++)for(let k=0;k<3+j;k++){
        const x=2.275-.039*j,y=.888-.048*k;
        q([x,y],[x+.026,y],[x+.026,y+.034],[x,y+.034]);
      }
    }
    finish('Range'+k);
  }
  // The sun sits behind the ridge. The small printer's seals in the
  // same colour are set on the foreground impression.
  const pt=i=>[(.573+.146*cos(i*PI/16))/5,.769+.146*sin(i*PI/16),.5];
  for(let i=0;i<16;i++)quad(F,[pt(i),pt(i+1),pt(31-i),pt(32-i)],n);
  for(const c of centres){
    q([c-.374,.042],[c-.327,.042],[c-.327,.104],[c-.374,.104]);
    q([c-.311,.042],[c-.287,.042],[c-.287,.068],[c-.311,.068]);
  }
  finish('ReaderSun');
}

function gallery({b,emit}){
  const x=-1.497;
  // The stock cases have a plain reverse. Frame standoffs touch that back
  // panel at v=-5.4495. Low brass lamps leave the browse path unobstructed.
  for(const [j,u] of centres.entries()){
    const a=x+u;
    b(a,.809,-5.4775,1.099,1.219,.056,walnut);
    b(a,.827,-5.509,1.06,1.183,.013,tea);
    b(a,.843,-5.518,1.025,1.151,.009,paper,linen);
    b(a,.943,-5.524,.88,.963,.006,[.821,.685,.473],linen);
    for(const s of [-1,1]){
      b(a+s*.533,.816,-5.532,.032,1.204,.056,walnut);
      b(a,1.405+.586*s,-5.531,1.034,.032,.056,walnut);
    }
    // Each edition has a different tally on its page label.
    b(a+.36,.647,-5.4615,.299,.085,.024,bronze,brass);
    b(a+.398,.667,-5.477,.185,.045,.01,paper,linen);
    for(let i=0;i<=j;i++)b(a+.466-i*.039,.678,-5.484,.016,.026,.005,ink,linen);
    b(a+.253,.668,-5.476,.043,.043,.009,indigo,metal);
    b(a,2.103,-5.4695,.155,.058,.04,walnut);
    b(a,2.123,-5.539,.025,.021,.13,bronze,brass);
    b(a,2.094,-5.599,.582,.071,.07,bronze,brass);
    b(a,2.081,-5.599,.541,.013,.047,lamp,glow,0,1.93,52);
  }
  const print=(name,v,c)=>emit('inLeaf'+name,x,.943,v,5,.963,.021,c,linen,0,undefined,78);
  print('Range0',-5.53,[.304,.445,.364]);
  print('Range1',-5.533,jade);
  print('Range2',-5.536,indigo);
  print('ReaderSun',-5.539,poppy);
}

function shapes(){
  if(MESH.inLeafPly)return;
  panorama();
  let F=[];
  const finish=name=>{lay('inLeaf'+name,F);F=[];};
  const up=[0,1,0];
  // Each fork runs from brass foot to seat rail, then splays out
  // behind the sitter to carry the bent backrest.
  for(const s of [-1,1]){
    const line=[[.239,.006,.21],[.158,.344,.18],[.145,.367,.18],
      [.126,.377,.18],[-.126,.377,.18],[-.147,.37,.18],[-.156,.351,.18],[-.199,.006,.214]];
    const bend=[[.144,.358,.18],[.187,.453,.179],[.188,.523,.16],[.241,.791,.151]];
    for(const path of [line,bend]){
      const rings=path.map(([z,y,w],i)=>{
        const [a,b]=path[Math.max(i-1,0)],[c,d]=path[Math.min(i+1,path.length-1)];
        const angle=Math.atan2(d-b,c-a);
        return [[1,1],[-1,1],[-1,-1],[1,-1]].map(([u,t])=>
          [s*w+.018*u,y+.017*cos(angle)*t,z-.017*sin(angle)*t]);
      });
      for(let i=1;i<rings.length;i++){
        const A=rings[i-1],B=rings[i],a=path[i],b=path[i-1];
        for(let j=0;j<4;j++){
          const k=(j+1)%4;
          quad(F,[A[j],A[k],B[k],B[j]],[[0,a[0]-b[0],b[1]-a[1]],[-1,0,0],
            [0,b[0]-a[0],a[1]-b[1]],[1,0,0]][j]);
        }
      }
      quad(F,rings[0],[0,-1,0]);quad(F,rings.at(-1),path===line?[0,-1,0]:up);
    }
  }
  box(F,-.193,.338,-.127,.193,.374,-.091);
  box(F,-.193,.338,.079,.193,.374,.115);
  for(let i=0;i<12;i++){
    const p=(j,t,h)=>{
      const u=j/6-1,r=Math.pow(u,4);
      return [.253*u,.633+.168*h+.015*r*(1-2*h),.225+.028*h-.109*u*u+.023*t];
    };
    for(const t of [0,1]){
      quad(F,[p(i,t,0),p(i+1,t,0),p(i+1,t,1),p(i,t,1)],[0,0,2*t-1]);
      quad(F,[p(i,0,t),p(i+1,0,t),p(i+1,1,t),p(i,1,t)],[0,2*t-1,0]);
    }
    if(i===0||i===11){
      const j=i===0?0:12;
      quad(F,[p(j,0,0),p(j,0,1),p(j,1,1),p(j,1,0)],[j-6,0,0]);
    }
  }
  finish('Ply');

  // The same curved paper surface drives the page block, distant ridge,
  // near ridge, sun, seal and type. No flat image plane above the gutter.
  const page=(u,v,h=0)=>[u,.024+.012*sin(abs(u)*PI/.22)+.007*(1-Math.exp(-abs(u)*70))+h,v];
  const strip=(u,v,w,z,h)=>quad(F,[page(u,v,h),page(w,v,h),page(w,z,h),page(u,z,h)],up);
  for(const s of [-1,1]){
    for(let i=0;i<12;i++){
      const u=s*i*.019,w=s*(i+1)*.019;
      strip(u,-.167,w,.167,0);
      for(const t of [-1,1]){
        const v=t*.167;
        quad(F,[[u,.004,v],[w,.004,v],page(w,v),page(u,v)],[0,0,t]);
      }
    }
    const u=.228*s;
    quad(F,[[u,.004,-.167],[u,.004,.167],page(u,.167),page(u,-.167)],[s,0,0]);
  }
  finish('Pages');
  for(let k=0;k<2;k++){
    const ridge=u=>.008+.078*k-.069*abs(sin(14*u+2*k))+.019*sin(59*u+1.32*k)+.008*sin(121*u-2*k);
    for(let i=0;i<40;i++){
      const a=(i-20)*.0104,b=a+.0104,p=(u,v)=>page(u,v,.002+.002*k);
      quad(F,[p(a,ridge(a)),p(b,ridge(b)),p(b,.101-.002*k),p(a,.101-.002*k)],up);
    }
    if(k){
      for(let j=0;j<5;j++){
        const u=.111+j*.019;
        for(let i=0;i<4+(j%3);i++)strip(u,-.143+i*.012,u+.007,-.135+i*.012,.002);
      }
      for(const s of [-1,1])for(let j=0;j<3;j++)strip(s*.181,.122+j*.006,s*(.069+j*.018),.125+j*.006,.002);
      for(let i=0;i<7;i++){
        const u=-.187+i*.012;
        strip(u,-.145,u+.007,-.127+(i%3)*.007,.002);
      }
    }
    finish(k?'Relief':'Foothills');
  }
  for(let i=0;i<24;i++){
    const arc=j=>page(.064+.032*cos(PI*j/12),-.106+.032*sin(PI*j/12),.002);
    const c=page(.064,-.106,.002);
    quad(F,[arc(i),arc(i+1),c,c],up);
  }
  strip(-.084,-.144,-.063,-.122,.002);
  strip(.187,.118,.201,.136,.002);
  finish('Chop');
  // One folded linen drum. Two-sided pleats surround the diffuser.
  for(let i=0;i<48;i++){
    const q=(j,t)=>{
      const a=j*PI/24,r=.226-.013*(j%2)-.034*t;
      return [r*sin(a),.244*t,r*cos(a)];
    };
    const face=[q(i,0),q(i+1,0),q(i+1,1),q(i,1)];
    for(const s of [-1,1])quad(F,face,q(i,0).map(n=>s*n));
  }
  finish('Drum');
  // The stock cylinder is open at the foot. The two reading lights
  // need a downward-facing diffuser for a low camera in the aisle.
  for(let i=0;i<24;i++){
    const p=j=>[.5*cos(j*PI/12),0,.5*sin(j*PI/12)],c=[0,0,0];
    quad(F,[p(i),p(i+1),c,c],[0,-1,0]);
  }
  finish('Diffuser');
}

function carpet({b}){
  // Indigo field with stepped, nested hill motifs and woven ends.
  b(X,.008,Z,3.85,.011,3.044,indigo,linen);
  for(const s of [-1,1]){
    for(const [k,c] of [[0,tea],[1,cream],[2,tea]]){
      b(X,.019,Z+s*(1.47-k*.027),3.74-.054*k,.002,.017,c,linen);
      b(X+s*(1.864-k*.027),.019,Z,.017,.002,2.92-k*.054,c,linen);
    }
    for(let i=-5;i<=5;i++){
      const x=X+i*.312;
      for(let k=0;k<5;k++){
        b(x,.019,Z+s*(1.359-k*.039),.281-.052*k,.002,.037,
          (i&1?[poppy,tea,cream,moss,cream]:[jade,moss,cream,ochre,tea])[k],linen);
      }
    }
    for(let i=-3;i<=3;i++){
      const z=Z+.353*i;
      for(let j=0;j<3;j++){
        b(X+s*(1.62+j*.045),.019,z,.043,.002,.261-j*.081,[moss,cream,poppy][j],linen);
      }
    }
    for(let j=0;j<62;j++)b(X+s*1.962,.009,Z+(j-30.5)*.048,.076,.006,.026,shade(cream,.86+.07*(j%3)),linen);
  }
}

export function readingRoom(K){
  shapes();
  gallery(K);
  const {b,emit,cyl}=K;
  const detail=(name,x,y,z,c,m,a=0,r=32)=>emit('inLeaf'+name,x,y,z,1,1,1,c,m,a,undefined,r);
  carpet(K);
  // Twin trestles between chair bays keep the ends accessible.
  for(const x of [X-.466,X+.466]){
    b(x,.019,Z,.169,.071,.86,walnut);
    for(const s of [-1,1]){
      b(x,.09,Z+s*.241,.109,.574,.099,tea);
      b(x,.095,Z+s*.241,.117,.072,.107,bronze,brass);
    }
    b(x,.148,Z,.107,.094,.458,tea);
    b(x,.664,Z,.137,.032,.825,walnut);
  }
  b(X,.156,Z,1.118,.076,.077,walnut);
  b(X,.696,Z,2.85,.052,1.05,shade(honey,.848));
  for(const s of [-1,1]){
    b(X,.634,Z+s*.394,2.674,.062,.043,walnut);
    b(X+s*1.399,T,Z,.007,.0016,1.026,bronze,brass);
    for(let j=-1;j<=1;j++){
      if(s===1&&j===1)continue;
      const x=X+j*.923,z=Z+s*(j===0&&s===1?.913:.743),a=(s===1?0:PI)+.095*j*s+(j===0?.154:0);
      detail('Ply',x,.019,z,tea,wood,a,76);
      b(x,.41,z,.428,.026,.399,walnut,wood,a);
      emit('inSeat',x,.434,z,.443,.065,.418,j===1?poppy:j===0?jade:ochre,linen,a);
      for(const d of [-1,1])for(const e of [-1,1]){
        const u=d*.212,v=e===1?.238:-.199;
        cyl(x+cos(a)*u+sin(a)*v,.019,z+cos(a)*v-sin(a)*u,.055,.041,bronze,brass);
      }
    }
  }
  const a=1.51,x=-.015;
  b(x,T,Z,.473,.005,.347,indigo,linen,a);
  for(const [name,c] of [['Pages',paper],['Foothills',moss],['Relief',indigo],['Chop',poppy]]){
    detail(name,x,T,Z,c,linen,a);
  }
  b(.189,T,Z+.01,.069,.002,.011,poppy,linen,-.101);
  // Stacks awaiting appraisal, a cotton band, slip, pencil and tea.
  for(const [u,v,n] of [[-2.256,-7.733,4],[-1.096,-8.102,2],[-1.86,-8.088,1]]){
    for(let j=0;j<n;j++){
      const angle=sin(j*2+u)*.16,y=T+j*.039,c=[poppy,jade,indigo,ochre][j];
      b(u,y,v,.228,.005,.278,c,linen,angle);
      b(u,y+.005,v,.218,.029,.265,paper,linen,angle);
      b(u-.108*cos(angle),y+.005,v+.108*sin(angle),.011,.029,.277,c,linen,angle);
      b(u,y+.034,v,.228,.005,.278,c,linen,angle);
      if(j===n-1){
        b(u,y+.039,v,.073,.002,.255,cream,linen,angle);
        b(u,y+.041,v,.042,.002,.066,ink,linen,angle);
      }
    }
  }
  b(-1.083,T,-7.55,.226,.002,.291,paper,linen,.03);
  for(let j=0;j<8;j++)b(-1.09,T+.002,-7.655+j*.017,.17-.017*(j%3),.001,.004,j?tea:ink,linen,.03);
  b(-.921,T,-7.555,.012,.012,.17,poppy,wood,.139);
  cyl(-1.326,T,-7.55,.152,.008,jade,china);
  K.mug(-1.326,T+.008,-7.55,cream);

  for(const s of [-1,1]){
    const u=X+s*.674;
    cyl(u,T,Z,.158,.016,walnut,wood);
    cyl(u,T+.016,Z,.119,.021,bronze,brass);
    cyl(u,T+.037,Z,.019,.352,bronze,brass);
    emit('inShade',u,1.071,Z,.252,.173,.252,jade,metal);
    cyl(u,1.062,Z,.251,.014,bronze,brass);
    emit('inLeafDiffuser',u,1.061,Z,.237,.004,.237,lamp,glow,0,2.59,62);
    detail('Drum',u,1.956,Z,cream,linen,0,83);
    cyl(u,2.2,Z,.383,.012,walnut,wood);
    cyl(u,2.212,Z,.015,.758,ink,metal);
    cyl(u,1.956,Z,.454,.017,bronze,brass);
    emit('inLeafDiffuser',u,1.955,Z,.428,.011,.428,lamp,glow,0,3.35,62);
    b(X,2.969,Z+s*.592,3.723,.121,.073,walnut);
  }
  b(X,2.969,Z,3.723,.121,.071,walnut);
  for(let j=-17;j<=17;j++)b(X+j*.104,2.882,Z,.071,.087,1.568,shade(honey,.784+.059*(j%4)));
}
