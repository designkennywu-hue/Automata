// The raised lead faces and low open cases follow the wall of type at Ri Xing.
// https://snoopyblog.com/blog/post/rixingtypefoundry
// Cast frame, treadle and swept spokes after Museums Victoria ST 44212.
// https://collections.museumsvictoria.com.au/items/404303
// The working dimensions here are modelling estimates. All parts are static.
import {lay,MESH} from '../meshes.js';
import {quad,tube} from './under-base.js';
import {metal,linen,wood,brass,ink,bronze,honey,walnut,paper,steel,shade} from './room-kit.js';

const {cos,sin,PI}=Math;
const iron=[.038,.085,.074],bright=[.458,.487,.473],black=[.021,.026,.029],
  red=[.605,.051,.023],ochre=[.82,.375,.066],blue=[.023,.124,.153],rice=[.884,.803,.649];

const parts=[];
// Work in metres and normalise each casting independently to the instance
// bounds used by the visibility, lighting and collision passes.
function part(name,F,c,m=metal) {
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x);
  for(const {P} of F)for(const p of P)for(let i=0;i<3;i++){
    lo[i]=Math.min(lo[i],p[i]); hi[i]=Math.max(hi[i],p[i]);
  }
  const size=hi.map((v,i)=>v-lo[i]),origin=lo.map((v,i)=>i===1?v:v+size[i]/2);
  for(const face of F){
    const points=new Map();
    face.P=face.P.map(p=>{
      if(!points.has(p))points.set(p,p.map((v,i)=>(v-origin[i])/size[i]));
      return points.get(p);
    });
    face.N=face.N.map(n=>{
      const v=n.map((q,i)=>q*size[i]),l=Math.hypot(...v)||1;
      return v.map(q=>q/l);
    });
  }
  lay('inLeaf'+name,F);
  parts.push(['inLeaf'+name,origin,size,c,m]);
}
function makePress(){
  if(MESH.inLeafFrame)return;
  const frame=[],rim=[],trim=[],spokes=[],bed=[],chrome=[],stock=[];
  // Annular turned shapes about the shaft, in the y-z plane. The outboard
  // wheel is open all the way through; the paper feed approaches from +z.
  function turn(F,x,y,z,r,w,hole=0,n=24){
    const p=(s,k,i)=>[x+s*w*.5,y+k*cos(2*PI*i/n),z+k*sin(2*PI*i/n)];
    for(let i=0;i<n;i++){
      const a=2*PI*(i+.5)/n;
      for(const s of [-1,1]){
        const k=s<0?hole:r;
        if(k)quad(F,[p(-1,k,i),p(1,k,i),p(1,k,i+1),p(-1,k,i+1)],[0,s*cos(a),s*sin(a)]);
        const A=p(s,hole,i);
        quad(F,[p(s,r,i),p(s,r,i+1),hole?p(s,hole,i+1):A,A],[s,0,0]);
      }
    }
  }
  const arc=(F,x,p,r)=>tube(F,p.map(([y,z])=>[x,y,z]),r,8);
  const axle=.715;
  turn(rim,.463,axle,0,.542,.088,.505,44);
  turn(trim,.463,axle,0,.545,.056,.541,44);
  turn(chrome,.04,axle,0,.048,1.096);
  turn(frame,.459,axle,0,.104,.132);
  turn(trim,.534,axle,0,.072,.022);
  for(let j=0;j<6;j++){
    const a=j*PI/3;
    const p=[[.084,0],[.145,.277],[.197,.34],[.272,.299],[.347,.177],[.434,.122],[.516,.146]];
    arc(spokes,.464,p.map(([r,b])=>[axle+r*cos(a+b),r*sin(a+b)]),t=>.024+.013*(2*t-1)**2);
  }
  // Bell crank, driven wheel, treadle hinges, throw-off arm and ink roller.
  turn(frame,-.408,axle,0,.343,.077,.211,32);
  turn(chrome,-.411,axle,0,.347,.042,.343,32);
  turn(frame,-.405,axle,0,.089,.108);
  for(let i=0;i<5;i++){
    const a=i*PI*.4;
    arc(frame,-.407,[[axle,0],[axle+.251*cos(a),.251*sin(a)]],.033);
  }
  turn(chrome,-.26,.665,.225,.031,.436);
  arc(chrome,-.103,[[.665,.225],[.164,.328],[.119,.449]],.018);
  turn(chrome,0,.168,-.202,.025,.697);
  for(const s of [-1,1]){
    const x=s*.253;
    arc(frame,x,[[.051,-.501],[.155,-.474],[.46,-.315],[.55,-.295],[.721,-.226],[.759,-.067],[.775,.186],[.725,.268],[.375,.314],[.214,.446],[.063,.498]],.056);
    arc(frame,x,[[.235,-.401],[.352,-.092],[.385,.051],[.333,.291]],.044);
    arc(frame,x,[[.429,-.325],[.84,-.407],[1.118,-.289],[1.148,-.203]],.038);
    turn(frame,x,axle,0,.087,.149);
    turn(trim,x*1.331,axle,0,.062,.021);
    arc(frame,s*.24,[[.158,-.206],[.089,.46],[.102,.596]],.019);
    arc(frame,s*.236,[[.365,.331],[.584,.43],[.884,.343]],.047);
    arc(chrome,s*.272,[[.69,-.032],[1.078,-.102],[1.262,-.005]],.012);
  }
  turn(bed,0,1.263,-.006,.048,.513);
  turn(chrome,0,1.265,-.006,.017,.579);
  arc(chrome,.314,[[.682,.149],[.994,.146],[1.194,.354]],.014);
  arc(trim,.314,[[1.173,.334],[1.262,.424]],.029);

  // An inclined ink disc and open platen, with a separate sheet and grippers.
  const disc=(F,r,y,z)=>{
    const t=.57,n=32,p=(i,h)=>[r*sin(2*i*PI/n),y+r*cos(2*i*PI/n)*-sin(t)+h,z+r*cos(2*i*PI/n)*cos(t)];
    for(let i=0;i<n;i++){
      const a=(i+.5)*2*PI/n;
      quad(F,[p(i,0),p(i,.023),p(i+1,.023),p(i+1,0)],[sin(a),0,cos(a)]);
      for(const h of [0,.023]){
        const mid=[0,y+h,z];
        quad(F,[p(i,h),p(i+1,h),mid,mid],[0,h?1:-1,0]);
      }
    }
  };
  disc(chrome,.271,1.446,-.193);
  disc(bed,.234,1.471,-.193);
  function plate(F,w,a,b,h){
    const t=(s,p,u)=>[s*w*.5,p[0]+u,p[1]];
    for(const s of [-1,1]){
      const u=s<0?0:h,q=s<0?a:b;
      quad(F,[t(-1,a,u),t(-1,b,u),t(1,b,u),t(1,a,u)],[0,s,0]);
      quad(F,[t(s,a,0),t(s,b,0),t(s,b,h),t(s,a,h)],[s,0,0]);
      quad(F,[t(-1,q,0),t(-1,q,h),t(1,q,h),t(1,q,0)],[0,0,s]);
    }
  }
  plate(frame,.548,[.898,.015],[.786,.481],.085);
  plate(chrome,.504,[.981,.038],[.877,.463],.023);
  plate(stock,.389,[.998,.062],[.909,.423],.004);
  part('Frame',frame,iron);
  part('Rim',rim,black);part('Band',trim,red);
  part('Spokes',spokes,iron);part('Ink',bed,black);
  part('Axle',chrome,bright);part('Sheet',stock,rice,linen);
}

function press(K,x,v){
  makePress();
  const {b,emit}=K;
  for(const [name,[u,y,z],size,c,m] of parts)emit(name,x+u,y+.008,v+z,...size,c,m,0,.439,62);
  for(const s of [-1,1]){
    b(x+s*.25,.008,v,.139,.063,1.159,iron,metal);
    for(const t of [-1,1])K.cyl(x+s*.25,.071,v+t*.56,.029,.018,bronze,brass);
    b(x+s*.249,.692,v-.165,.068,.468,.12,iron,metal);
    b(x+s*.208,1.01,v-.314,.05,.404,.046,steel,metal);
  }
  b(x,.094,v+.611,.531,.039,.185,black,metal);
  for(let i=0;i<8;i++)b(x-.214+i*.061,.133,v+.611,.021,.005,.173,steel,metal);
  b(x,.765,v-.188,.578,.468,.113,iron,metal);
  b(x,.912,v-.113,.474,.269,.044,steel,metal);
  b(x,1.018,v-.34,.54,.193,.15,iron,metal);
  b(x,.846,v-.085,.136,.043,.015,bronze,brass);
  for(const s of [-1,1])b(x+s*.189,.79,v+.554,.032,.248,.042,iron,metal);
  b(x,.82,v+.482,.482,.04,.183,iron,metal);
  b(x,1.038,v+.582,.644,.046,.246,honey);
  b(x+.093,1.084,v+.579,.315,.044,.205,paper,linen);
  b(x+.083,1.128,v+.58,.314,.005,.204,rice,linen,-.035);
}

// Individual slugs become a short run of raised faces. Side combs, rows and
// varied lead heights preserve the open shadow between neighboring sorts.
function cases({b,roll,emit}){
  if(!MESH.inLeafSorts){
    const rows=[];
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){
      const x=-.49+i/2,y=.01+j/2,p=(u,v)=>[x+u,y+v,0];
      quad(rows,[p(0,0),p(.45,0),p(.45,.42),p(0,.42)],[0,0,1]);
    }
    lay('inLeafSorts',rows);
  }
  const oak=[.288,.129,.042],z=-14.287;
  for(let k=0;k<3;k++){
    const x=-3.945+k*.96;
    b(x,.008,z,.887,.116,.501,black,metal);
    b(x,.124,z,.954,.747,.55,walnut);
    for(let j=0;j<7;j++){
      const y=.143+j*.102,p=j===4&&k===1?.17:0;
      b(x,y,z+.269+p,.903,.092,.03,shade(oak,.72+.49*roll()));
      b(x,y+.019,z+.292+p,.133,.052,.019,bronze,brass);
      b(x,y+.029,z+.304+p,.106,.029,.008,paper,linen);
      for(const s of [-1,1])b(x+s*.287,y+.033,z+.3+p,.115,.028,.049,steel,metal);
      if(p){
        b(x,y+.003,z+.339,.873,.016,.188,walnut);
        for(let i=0;i<14;i++)b(x-.396+.061*i,y+.019,z+.345,.054,.018+.046*roll(),.154,shade(steel,.6+.86*roll()),metal);
      }
    }
    b(x,.871,z,.956,.073,.59,honey);
    b(x,.946,z-.249,.93,1.551,.049,shade(walnut,.38));
    for(const s of [-1,1])b(x+s*.462,.944,z-.039,.032,1.554,.453,oak);
    for(let j=0;j<11;j++){
      const y=.944+.14*j;
      b(x,y,z-.026,.89,.016,.407,oak);
      b(x,y+.004,z+.181,.887,.024,.017,honey);
      for(let i=0;i<10;i++){
        const u=x+(i-4.5)*.089,h=.021+.094*roll();
        if(i)b(u-.0445,y+.016,z-.018,.008,.124,.361,shade(oak,1.25));
        if((j+i+k*3)%17===0)continue;
        b(u,y+.016,z-.023,.078,h,.37,shade(steel,.36+.38*roll()),metal);
        emit('inLeafSorts',u,y+.016,z+.164,.074,h,.001,shade(bright,.47+.65*roll()),metal,0,.81,62);
        if((i+j)%4===0)b(u,y+.007,z+.191,.043,.017,.004,paper,linen);
      }
    }
    b(x,2.484,z-.034,.958,.075,.481,walnut);
    b(x,2.559,z-.03,.959,.032,.497,oak);
    b(x,2.45,z+.214,.186,.082,.019,bronze,brass);
    b(x,2.463,z+.226,.16,.053,.008,rice,linen);
  }
}

function graphics(){
  if(MESH.inLeafSun)return;
  const sun=[],ridge=[],wave=[];
  for(let i=0;i<32;i++){
    const p=j=>[.5*sin(j*PI/16),.5+.5*cos(j*PI/16),0],o=[0,.5,0];
    quad(sun,[p(i),p(i+1),o,o],[0,0,1]);
    const a=j=>[j/32-.5,(.5+.22*sin(j*.42)+.15*cos(j*.74))*.84,0];
    const b=j=>[a(j)[0],a(j)[1]+.2,0];
    quad(wave,[a(i),a(i+1),b(i+1),b(i)],[0,0,1]);
  }
  const skyline=[0,.22,.163,.418,.392,.64,.47,.83,1,.74,.821,.552,.639,.414,.337,.271,.123];
  for(let i=0;i<16;i++){
    const p=(k,h)=>[k/16-.5,.07+h*.93,0];
    quad(ridge,[p(i,skyline[i]),p(i+1,skyline[i+1]),p(i+1,-.07),p(i,-.07)],[0,0,1]);
  }
  lay('inLeafSun',sun);lay('inLeafRidge',ridge);lay('inLeafWave',wave);
}
// Three numbered relief prints hung to dry. 日, 山 and 月 are cut into
// separate registration blocks. The loose forme and ink tins sit below.
function hang(K){
  graphics();
  const {b,emit}=K;
  const glyphs=[
    [[0,0,1,1],[6,0,1,1],[1,0,5,.12],[1,.44,5,.12],[1,.88,5,.12]],
    [[0,0,1,.7],[3,.12,1,.88],[6,0,1,.7],[1,0,5,.12]],
    [[0,0,1,1],[6,0,1,1],[1,.25,5,.1],[1,.55,5,.1],[1,.89,5,.11],[4.75,0,1.25,.11]]
  ];
  for(const x of [-1.414,1.034])b(x,.982,-14.524,.036,1.509,.065,iron,metal);
  b(-.19,2.391,-14.491,2.539,.055,.074,steel,metal);
  for(let j=0;j<3;j++){
    const x=-.994+.804*j,z=-14.449,base=[rice,blue,[.963,.628,.332]][j],
      dark=[blue,rice,iron][j],first=[ochre,red,rice][j];
    b(x,1.394,z,.683,.997,.009,base,linen);
    for(const s of [-1,1])b(x+s*.212,2.344,z+.003,.029,.103,.036,honey);
    const mark=(n,u,y,a,w,h,c)=>emit('inLeaf'+n,x+u,y,z+a,w,h,.001,c,linen,0,.811,62);
    mark('Sun',.074-j*.061,1.81,.009,.371,.371,first);
    if(j===2)mark('Sun',-.122,1.859,.014,.314,.314,base);
    mark('Ridge',0,1.653,.021,.577,.312,j===1?ochre:red);
    mark('Ridge',0,1.616,.026,.58,.184,dark);
    for(let i=0;i<3;i++)mark('Wave',0,1.531+.025*i,.012,.573,.026,dark);
    b(x-.213,2.094,z+.013,.126,.199,.007,red,linen);
    for(const [a,bottom,w,h] of glyphs[j])
      b(x-.253+.0116*(a+w*.5),2.143+.103*bottom,z+.019,.0115*w,h*.103,.004,rice,linen);
    for(let i=0;i<=j;i++)b(x+.224+i*.019,1.457,z+.011,.01,.025,.006,dark,linen);
  }
}

function bench(K){
  const {b,cyl,roll}=K;
  const z=-14.21;
  for(const x of [-1.403,1.023])for(const s of [-1,1])b(x,.008,z+s*.286,.081,.907,.088,iron,metal);
  b(-.19,.194,z,2.384,.053,.633,walnut);
  b(-.19,.796,z,2.453,.12,.62,walnut);
  b(-.19,.916,z,2.618,.066,.754,honey);
  b(-.19,.936,z+.38,2.589,.029,.014,bronze,brass);
  for(let i=0;i<3;i++){
    const x=-.998+.626*i;
    b(x,.247,z,.582,.326,.514,shade(honey,1.27+.46*roll()),linen);
    b(x,.248,z+.263,.056,.324,.012,paper,linen);
    b(x+.124,.382,z+.258,.135,.081,.009,rice,linen);
    b(x,.573,z,.054,.006,.505,paper,linen);
  }
  for(let i=0;i<3;i++){
    const x=-1.35+i*.201;
    cyl(x,.982,z-.038,.171,.143,steel);
    cyl(x,1.006,z-.038,.175,.089,paper,linen);
    cyl(x,1.026,z-.038,.178,.046,[red,ochre,blue][i]);
    cyl(x,1.125,z-.038,.18,.014,bright);
    cyl(x,1.139,z-.038,.156,.004,[red,ochre,blue][i]);
  }
  // A loose forme in a steel chase with quoin, fixed furniture, and rules.
  b(-.254,.982,z+.036,.772,.014,.492,black,metal);
  for(const s of [-1,1]){
    b(-.254,.996,z+.036+s*.231,.772,.027,.024,bright,metal);
    b(-.254+s*.371,.996,z+.036,.029,.027,.435,bright,metal);
    b(-.254+s*.288,.996,z+.036,.131,.013,.42,walnut);
  }
  for(let j=0;j<9;j++){
    const w=.207+.201*roll(),a=-.454+w*.5;
    b(a,.996,z-.148+j*.046,w,.023,.041,steel,metal);
    b(a,1.019,z-.144+j*.046,w*.96,.003,.019,bright,metal);
  }
  for(let i=0;i<4;i++)b(.617+.011*roll(),.982+i*.034,z+.052,.545,.034,.398,shade(rice,.73+.25*roll()),linen,.062*roll()-.031);
  for(let j=0;j<6;j++){
    const x=.752+.119*(j%3),v=z-.18+.113*Math.floor(j/3);
    cyl(x,.247,v,.111,.465,shade(paper,.77+.33*roll()),linen);
    cyl(x,.712,v,.056,.003,walnut,wood);
  }
}

export function proofStudio(K){
  press(K,-.55,-12.08);
  cases(K);
  bench(K);
  hang(K);
  intake(K);
}

// Return desk, facing into the rear aisle. u increases to the viewer's
// right, d from the shelf back towards the aisle. Upper storage over a
// suspended wrapping roll as at
// https://www.valentinosdisplays.com/the-complete-packing-bench
function intake(K){
  const {roll,pick}=K, kraft=[.528,.292,.113],fawn=[.688,.452,.223],mint=[.267,.453,.366];
  const b=(u,y,d,w,h,t,c,m=metal)=>K.b(4.49-d,y,-12.29+u,t,h,w,c,m);
  const cyl=(u,y,d,r,h,c,m)=>K.cyl(4.49-d,y,-12.29+u,r,h,c,m);
  if(!MESH.inLeafRoll){
    const F=[];
    for(let i=0;i<20;i++){
      const ring=(j,s,r)=>[r*sin(j*PI/10),.5+r*cos(j*PI/10),s*.5];
      for(const s of [-1,1]){
        const r=s===1?.5:.132,a=(i+.5)*PI/10;
        quad(F,[ring(i,-1,r),ring(i,1,r),ring(i+1,1,r),ring(i+1,-1,r)],[s*sin(a),s*cos(a),0]);
        quad(F,[ring(i,s,.132),ring(i,s,.5),ring(i+1,s,.5),ring(i+1,s,.132)],[0,0,s]);
      }
    }
    lay('inLeafRoll',F);
  }
  const rollStock=(u,y,d,w,r,c)=>K.emit('inLeafRoll',4.49-d,y-.5*r,-12.29+u,r,r,w,c,linen,0,.744,62);
  const label=(u,y,d,w=.164)=>{
    b(u,y,d,w,.086,.005,rice,linen);
    for(let i=0;i<3;i++)b(u-.014,y+.067-i*.014,d+.004,w*(i===1?.42:.661),.005,.002,ink,linen);
    for(let i=0;i<8;i++)b(u+w*(i-3.5)*.073,y+.008,d+.004,w*(i%3?.024:.052),.021,.002,black,linen);
  };
  const carton=(u,y,d,w,h,t,c,marked=false)=>{
    const tape=pick([paper,shade(fawn,1.19),shade(kraft,.772)]);
    b(u,y,d,w,h,t,c,linen);
    b(u,y+h,d,.054,.004,t-.002,tape,linen);
    b(u,y+h*.51,d+t*.5+.002,.054,h*.49,.004,tape,linen);
    if(marked)label(u-w*.233,y+.071,d+t*.5+.002);
    else b(u-w*.214,y+.059,d+t*.5+.004,w*.272,.062,.008,rice,linen);
  };
  // Two bays share a timber top, with a steel crossbar for the roll spindle.
  for(const u of [-1.981,.341,1.624]){
    for(const d of [.082,.759]){
      b(u,.008,d,.094,.052,.097,black);
      b(u,.06,d,.062,.803,.064,iron);
    }
    b(u,.856,.064,.06,1.467,.069,iron);
    for(const y of [1.84,2.257]){
      b(u,y,.278,.045,.035,.486,steel);
      b(u,y-.118,.111,.046,.121,.039,steel);
    }
  }
  b(-.184,.142,.414,3.638,.056,.611,iron);
  b(-.184,.78,.413,3.64,.08,.764,steel);
  b(-.184,.859,.437,3.746,.061,.84,honey,wood);
  b(-.184,.869,.862,3.722,.026,.012,walnut,wood);
  for(const y of [1.874,2.29])b(-.182,y,.294,3.697,.034,.448,walnut,wood);
  for(let i=0;i<3;i++)carton(-1.579+i*.727,.198,.438,.641,.428,.475,shade(kraft,.78+.142*i));
  for(let i=0;i<6;i++){
    const h=.253+.065*(i%3);
    carton(-1.686+i*.604,2.324,.283,.531,h,.401,shade(kraft,.81+.48*roll()));
  }
  const reel=(y,d,r,c)=>{
    b(.982,y-.021,d,1.318,.043,.043,steel);
    rollStock(.982,y,d,1.062,r,c);
    for(const s of [-1,1]){
      const u=.982+s*.594;
      b(u,y-.042,(d+.074)*.5,.049,.084,d-.01,iron);
      rollStock(.982+s*.548,y,d,.032,r*.51,bronze);
    }
  };
  reel(.47,.479,.411,rice);
  reel(1.426,.326,.296,shade(kraft,1.26));
  // A cut end of paper hangs behind the guides.
  b(.982,1.107,.474,1.057,.317,.006,fawn,linen);
  b(.982,1.157,.489,1.237,.031,.021,bright);
  for(const u of [.391,1.573])b(u,1.14,.294,.029,.057,.41,iron);
  b(.982,.92,.537,1.008,.013,.551,mint,linen);
  for(let i=0;i<5;i++)b(.982,.933,.335+i*.102,1.003,.001,.003,iron,linen);
  for(let i=0;i<9;i++)b(.582+i*.1,.93325,.534,.002,.00175,.541,iron,linen);
  // Three bound volumes waiting on the ruled cutting surface.
  function volume(u,y,d,w,h,t,c){
    b(u,y,d,w,.008,t,c,linen);
    b(u,y+.008,d,w-.014,h-.016,t-.021,paper,linen);
    b(u,y+.008,d+t*.5-.004,w,h-.016,.008,c,linen);
    b(u,y+h-.008,d,w,.008,t,c,linen);
    b(u-.009,y+.022,d+t*.5+.002,w*.41,.008,.004,bronze,brass);
  }
  for(let i=0;i<3;i++)volume(.875+.021*i,.935+.055*i,.561,.39-i*.022,.055,.258,[red,iron,blue][i]);
  for(let i=0;i<4;i++){
    const d=.325+i*.119;
    cyl(1.367,.935,d,.112,.018,walnut,wood);
    cyl(1.367,.953,d,.087,.081,[red,kraft,paper,ink][i],linen);
    cyl(1.367,1.034,d,.112,.015,walnut,wood);
    cyl(1.367,1.049,d,.031,.003,black,metal);
  }
  // Parcel scale. The remote readout leaves room for oversize packages.
  const u=-.579;
  for(const s of [-1,1])for(const d of [.336,.708])cyl(u+s*.255,.92,d,.044,.032,black,metal);
  b(u,.952,.528,.601,.069,.451,steel);
  b(u,1.021,.528,.477,.016,.365,black);
  b(u,1.037,.528,.635,.035,.47,bright);
  b(u,.92,.185,.032,.589,.042,steel);
  b(u-.01,1.356,.184,.54,.201,.099,iron);
  b(u-.01,1.374,.237,.486,.163,.014,bright);
  b(u-.06,1.392,.25,.331,.124,.014,black);
  for(let i=0;i<3;i++)b(u+.166,1.395+i*.041,.253,.068,.031,.022,[red,mint,paper][i]);
  function digit(x,bars){
    const seg=[[0,.084,1],[-.023,.045,0],[.023,.045,0],[0,.042,1],[-.023,0,0],[.023,0,0],[0,0,1]];
    for(const j of bars){
      const [a,h,t]=seg[j];
      b(x+a,1.407+h,.2595,t?.038:.007,t?.007:.041,.004,[.496,.916,.532],linen);
    }
  }
  digit(u-.168,[0,1,2,4,5,6]);
  b(u-.118,1.407,.259,.012,.011,.004,mint,linen);
  digit(u-.061,[0,1,2,3,4,5,6]);
  digit(u+.024,[0,2,3,4,6]);
  carton(u,1.072,.523,.419,.226,.322,fawn,true);
  // Slotted pigeonholes and label printer feed.
  for(const y of [.92,1.238,1.556,1.836])b(-1.457,y,.236,.925,.035,.384,walnut,wood);
  for(const u of [-1.899,-1.455,-1.014])b(u,.951,.237,.031,.908,.378,honey,wood);
  for(let i=0;i<2;i++)for(let j=0;j<3;j++){
    const u=-1.68+i*.446,y=.955+j*.318;
    for(let k=0;k<2+j;k++)volume(u+.045*(roll()-.5),y+k*.052,.257,.344,.052,.271,pick([mint,ink,blue,red,kraft]));
    b(u,y-.029,.434,.127,.024,.014,bronze,brass);
    b(u,y-.024,.445,.107,.014,.008,paper,linen);
  }
  carton(-1.683,.92,.65,.499,.237,.33,kraft,true);
  b(.101,.92,.507,.296,.183,.422,iron);
  b(.101,1.103,.474,.287,.076,.34,steel);
  b(.101,1.035,.72,.242,.034,.014,black);
  b(.101,.939,.73,.164,.116,.006,paper,linen);
  label(.101,.954,.735,.146);
  for(let j=0;j<8;j++){
    const u=-1.755+j*.438;
    b(u,1.908,.273,.393,.203,.334,pick([blue,iron,steel,red]));
    b(u,1.965,.447,.139,.071,.015,paper,linen);
    for(let i=0;i<4;i++)b(u-.119+i*.08,2.111,.239,.055,.029+.093*roll(),.191,pick([paper,kraft,bright]),linen);
  }
}
