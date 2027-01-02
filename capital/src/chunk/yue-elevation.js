// Songshan, Xindong Street. Taipei's balcony survey, figures 3–5,
// and the resident interview show the old ironwork beside a reopened
// balcony with three woven blinds. This narrower stack is fictional.
// https://www.villagetaipei.net/Post?PId=15360
// https://www-ws.gov.taipei/001/Upload/459/relfile/22631/8995483/2eaba2bd-debc-482b-a19d-2f475b3d6ec4.pdf#page=39
import {lay,MESH} from '../meshes.js';
import {quad} from './under-base.js';
import {metal,china,tile,linen,stone,wood,brass,steel,paper,bronze,mist,shade} from './room-kit.js';

const shell=[.527,.482,.381],jade=[.129,.256,.209],iron=[.045,.074,.078],
  patina=[.281,.159,.093],aluminium=[.406,.427,.394],soot=[.01,.019,.024],
  glass=[.073,.117,.141],umber=[.346,.183,.09],flax=[.625,.434,.226];
const {PI,cos,sin}=Math;

// The air grille and the much older sunburst fanlight share a radial
// layout. Keep these open lines off the underlying shadow and fan blades.
function parts(){
  if(MESH.yueFan)return;
  const fan=[],guard=[],sun=[],fabric=[],rotor=[],tiles=[];
  const polar=(r,t,h)=>[r*cos(t),.5+r*sin(t),h];
  function arc(dest,n,a,b,z,sweep=2*PI){
    for(let i=0;i<n;i++){
      const t=i*sweep/n,T=(i+1)*sweep/n;
      quad(dest,[polar(a,t,z),polar(b,t,z),polar(b,T,z),polar(a,T,z)],[0,0,1]);
    }
  }
  function spoke(dest,t,l,r,h,w){
    const pt=(q,s)=>[q*cos(t)+s*w*sin(t),.5+q*sin(t)-s*w*cos(t),h];
    quad(dest,[pt(l,1),pt(r,1),pt(r,-1),pt(l,-1)],[0,0,1]);
  }
  arc(fan,20,.001,.482,0);
  for(const r of [.081,.194,.312,.45])arc(guard,24,r,r+.014,.186);
  for(let i=0;i<9;i++)spoke(guard,2*PI*i/9,.083,.466,.279,.007);
  arc(guard,24,.478,.5,-.109);
  for(let j=0;j<5;j++){
    const t=2*PI*j/5;
    quad(rotor,[polar(.06,t,.117),polar(.392,t-.369,.117),polar(.442,t+.054,.117),
      polar(.075,t+.887,.117)],[0,0,1]);
  }
  // Three courses per panel. Mortar remains visible between the glazed tiles.
  for(let j=0;j<3;j++)for(let i=0;i<8;i++){
    const l=i/8-.496,r=l+.114,y=j/3+.013,Y=y+.303;
    quad(tiles,[[l,y,0],[r,y,0],[r,Y,0],[l,Y,0]],[0,0,1]);
  }
  arc(sun,12,.015,.101,0,PI);
  arc(sun,16,.446,.472,.021,PI);
  for(let i=1;i<8;i++)spoke(sun,i*PI/8,.101,.449,.053,.011);

  // Fold the damp cloth around a drying bar. The second edge hangs
  // shorter and the two drapes meet over the crown of the rail.
  const cloth=(u,y,z)=>[u-.5,y+.021*cos(9*u)*(1-y),z+(.21+.62*(1-y))*sin(6*PI*u)];
  for(let j=0;j<14;j++){
    const a=j/14,b=(j+1)/14;
    for(const side of [-1,1]){
      const y=side===1?.032:.192;
      const pts=[cloth(a,y,.293*side),cloth(b,y,.293*side),cloth(b,.98,.293*side),cloth(a,.98,.293*side)];
      for(const k of [-1,1])quad(fabric,pts,[0,0,k]);
    }
    quad(fabric,[cloth(a,.98,-.293),cloth(b,.98,-.293),cloth(b,.98,.293),cloth(a,.98,.293)],[0,1,0]);
  }
  lay('yueBlades',rotor);lay('yueGlaze',tiles);
  lay('yueFan',fan);lay('yueGuard',guard);lay('yueLight',sun);lay('yueWash',fabric);
}

// Visible exterior leaves against the retained solid wall. The outside
// leaf stands clear of the inset screen on its own track.
function windows({b},y,i){
  const c=[iron,steel,iron,patina,aluminium,iron][i],open=[2,0,1,2,3,0][i];
  b(0,y+.03,.212,3.998,2.444,.085,soot,metal,0,undefined,325);
  for(let j=0;j<4;j++){
    const x=(j-1.5)*.972,deep=j===open;
    b(x,y+.084,deep?.263:.292,.948,2.006,deep?.011:.042,
      shade(glass,deep?.304:.747+.225*cos(i*4.184+j)),china,0,undefined,325);
    b(x,y+2.147,.291,.956,.295,.04,shade(glass,1.317+.237*sin(i+j)),china);
    if((i+j)%3===1&&!deep){
      const cloth=i===0?paper:i===3?[.37,.212,.126]:mist;
      for(let k=0;k<6;k++)
        b(x-.397+k*.063,y+.092,.321+.008*(k%2),.067,1.994,.01,shade(cloth,k%2?.741:.472),linen);
    }
  }
  for(let j=-2;j<=2;j++){
    const x=j*.972;
    b(x,y+.044,.317,.053,2.411,.113,c);
    if(j===0||j===1)b(x+.048,y+1.025,.379,.023,.22,.032,aluminium);
  }
  for(const h of [.046,2.094,2.418])b(0,y+h,.311,3.947,.054,.139,c);
  b(0,y+2.473,.348,4.083,.105,.354,shell,stone);
}

function condenser({b,emit},y,i){
  // A copper line set and condensate pipe follow the right-hand wall.
  const x=2.574,c=i===3?mist:i===0?[.542,.537,.397]:[.674,.675,.595];
  for(const s of [-1,1]){
    const u=x+.211*s;
    b(u,y-.222,.128,.063,.344,.193,steel);
    b(u,y-.047,.361,.069,.052,.539,iron);
    b(u,y+.002,.413,.038,.024,.229,soot);
    b(u,y+.018,.434,.076,.034,.312,aluminium);
  }
  b(x,y+.049,.454,.669,.483,.303,c,metal);
  b(x,y+.532,.457,.688,.024,.321,shade(c,1.088));
  b(x+.178,y+.084,.608,.011,.417,.014,steel);
  b(x+.254,y+.439,.612,.101,.044,.012,i===0?patina:jade);
  for(let j=0;j<6;j++)b(x+.251,y+.145+j*.033,.612,.09,.011,.016,aluminium);
  for(const [mesh,d,c] of [['yueFan',.615,soot],['yueBlades',.616,[.077,.096,.109]],['yueGuard',.629,aluminium]])
    emit(mesh,x-.076,y+.091,d,.406,.406,.048,c,metal,0,undefined,mesh==='yueFan'?139:66);
  b(2.868,y+.258,.289,.069,.057,.116,shell);
}

function bamboo({b},y){
  for(const [k,h] of [[-1,.528],[0,.773],[1,1.261]]){
    const x=k*1.342,t=y+2.916;
    b(x,t,1.112,1.334,.076,.089,iron);
    b(x,t-h,1.115,1.309,h,.024,umber,wood);
    for(let i=1;i*.045+.016<h;i++)
      b(x,t-h+i*.045,1.132,1.31,.016,.013,shade(flax,.69+.201*sin(i*3.914)),wood,0,undefined,66);
    for(const q of [-1,1])b(x+q*.42,t-h,1.148,.012,h,.011,patina);
    b(x,t-h-.018,1.128,1.316,.034,.071,patina,wood);
  }
}

function line({b,emit},y,x,i){
  const length=i===1?2.276:1.604;
  for(const q of [-1,1])b(x+q*(length*.5-.086),y+2.139,.837,.024,.854,.024,aluminium);
  b(x,y+2.128,.838,length,.029,.031,steel);
  for(const [j,c] of (i===1?[paper,[.072,.146,.202],[.516,.122,.08]]:[jade,mist]).entries()){
    const p=x-length*.5+.394+.684*j,h=[.878,1.202,.71][j];
    emit('yueWash',p,y+2.178-h,.837,.574,h,.084,c,linen,0,undefined,139);
    for(const q of [-1,1])b(p+q*.186,y+2.124,.856,.033,.079,.029,bronze,brass);
  }
}

function plants({b,emit},y,x,n,i){
  const w=n*.352+.107,c=i===0?jade:patina;
  b(x,y,.822,w,.198,.288,c,china);
  b(x,y+.193,.822,w+.034,.043,.319,shade(c,1.39),china);
  b(x,y+.231,.822,w-.041,.014,.263,soot,stone);
  for(let k=0;k<n;k++){
    const h=.425+.123*sin(i+k*4.124),p=x+.352*(k-(n-1)*.5);
    emit('inEntryFern',p,y+.118,.837,.452,h*1.271,.425,
      k%2?[.101,.231,.047]:[.042,.143,.061],wood,0,undefined,102);
  }
}

function railing({b,emit},y,i){
  const grille=i===1||i===3;
  const c=[steel,patina,jade,iron,aluminium,steel][i];
  const l=i===0?-1.608:i===4?-.673:-2.049;
  const r=i===0?.871:i===2?1.201:2.049,w=r-l,m=(r+l)/2;
  b(0,y,1.119,4.197,.147,.127,shell,tile);
  for(const [a,B] of [[-2.099,l],[r,2.099]])if(B-a>.064)
    b((a+B)/2,y+.145,1.121,B-a,.885,.134,i===0?jade:shell,tile);
  if(i===0){
    for(const [a,B,n] of [[-2.099,l,1],[r,2.099,3]]){
      const w=(B-a)/n;
      for(let j=0;j<n;j++)for(let k=0;k<5;k++)
        emit('yueGlaze',a+w*(j+.5),y+.15+k*.175,1.192,w,.175,.013,
          shade(jade,1.31+.072*sin(k*5.82+j)),china,0,undefined,66);
    }
    // A pair of ceramic pots inside the reopened rail, like the street
    // photograph. Thin stems lift the foliage above the top of the rail.
    for(const [x,h] of [[1.227,1.236],[1.708,.928]]){
      emit('inPot',x,y,.683,.358,.377,.358,x<1.3?iron:umber,china,0,undefined,102);
      b(x,y+.284,.683,.022,h-.062,.021,patina,wood);
      for(const j of [0,1,2,3]){
        const s=j%2?1:-1;
        b(x+.058*s,y+h-.32+j*.173,.682,.127,.014,.015,patina,wood);
        emit('inEntryFern',x+.111*s,y+h-.413+j*.173,.682,.387,.339,.363,
          j%2?jade:[.078,.167,.045],wood,0,undefined,102);
      }
    }
  }
  b(0,y+1.031,1.123,4.233,.061,.166,c);
  b(m,y+.181,1.127,w,.045,.06,c);
  const n=Math.ceil(w/(i===1?.182:.144));
  for(let k=0;k<=n;k++){
    const h=k%6===0?.041:.021;
    b(l+k*w/n,y+.225,1.128,h,.806,h,c);
  }
  if(grille){
    // Offset the iron cage from the handrail and keep the old fanlights
    // above the main bars. Each unit replaced its rails independently.
    for(const h of [1.094,1.456,2.408,2.893])b(0,y+h,1.183,4.166,.041,.051,c);
    for(let j=0;j<=24;j++){
      b((j-12)*.171,y+1.113,1.177,j%6===0?.039:.018,1.315,.025,c);
      if(i===3&&j%3===1)b((j-12)*.171,y+1.232,1.21,.098,.093,.027,bronze,brass);
    }
    for(let k=0;k<5;k++){
      const u=.82*(k-2);
      emit('yueLight',u,y+2.019,1.197,.844,.863,.05,i===1?aluminium:c,metal,0,undefined,96);
      for(const q of [-1,1])b(u+q*.389,y+2.427,1.182,.023,.459,.026,c);
    }
  }
  if(i===2||i===5){
    const a=i===2?1.539:-1.681,t=i===2?2.991:2.514;
    for(const p of [-.32,.32])b(a+p,y+1.083,1.095,.034,t-1.083,.051,c);
    for(let k=0;k<17;k++)b(a,y+1.114+(t-1.18)*k/17,1.15,.749,.046,.113,i===5?umber:mist);
  }
}

export function yueElevation(K,f){
  parts();
  // Keep thin lintels from outliving their frame at the distance cut.
  const b=(x,y,z,w,h,d,c,m=metal,turn,seed,range)=>
    K.b(x,y,z,w,h,d,c,m,turn,seed,range??(Math.max(w,h,d)>=2.9?325:undefined));
  const kit={b,emit:K.emit};
  // A 100 mm soil stack and narrower conduit skirt the embedded street
  // wire at y=7.90, z=.10. Leave the projecting sign on the left clear.
  K.emit('cyl~',2.868,3.382,.218,.097,18.541,.097,mist,metal,0,undefined,139);
  b(2.734,3.387,.221,.039,18.422,.053,patina);
  for(let i=0;i<6;i++){
    const y=3.556+i*3.2;
    const c=i===0?jade:i===3?[.436,.35,.242]:shell;
    b(0,y-.181,.706,4.389,.181,1.074,c,tile,0,undefined,325);
    b(0,y-.118,1.251,4.41,.031,.035,shade(c,.521),stone);
    const top=i===5?2.577:3.019;
    for(const s of [-1,1]){
      b(2.12*s,y,.694,.142,top,1.04,shell,tile,0,undefined,325);
      b(2.121*s,y+.152,1.224,.083,top-.167,.024,shade(c,.763),tile);
    }
    for(const h of [.227,2.029]){
      b(2.847,y+h,.147,.169,.04,.237,steel);
      b(2.866,y+h-.014,.262,.127,.067,.045,aluminium);
    }
    windows(kit,y,i);
    railing(kit,y,i);
    if(i!==1)condenser(kit,y+[1.219,0,.371,1.613,.781,1.404][i],i);
    if(i===0)bamboo(kit,y);
    if(i===1||i===4)line(kit,y,i===1?-.533:.409,i);
    if(i===0||i===2||i===4||i===5){
      const x=i===2?-.425:i===5?.817:-1.213;
      const n=i===2?5:3;
      b(x,y+.027,.819,.352*n+.153,.561,.342,c,tile);
      plants(kit,y+.588,x,n,i);
    }
  }
  b(0,22.111,.859,4.408,.135,.944,shell,stone,0,undefined,325);
  b(0,22.088,1.308,4.423,.039,.057,iron);
}

