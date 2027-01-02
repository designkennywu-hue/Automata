// Shift change. A lock keeper's room with a shared line of ply joinery.
// https://www.madxmen.com/carnation-court (green upholstered bedhead)
// https://littlemoredesign.net/vision-city-tsuen-wan (platform and reading ledge)
// https://www.adohk.com/casa-project/the-legend-1750-sqft (bent veneer edging)
// https://amazingarchitecture.com/apartments/plaster-ply-taipei-taiwan-by-paperfarm-inc
// https://www.gooood.cn/22sqm-flat-renovation-by-a-little-design.htm (seat drawers)
import {lay,MESH} from '../meshes.js';
import {skin,tube,quad} from './under-base.js';
import {wood,metal,linen,china,brass,glow,ink,porcelain,walnut,bronze,paper,shade} from './room-kit.js';

const {sin,cos,PI,abs,pow,sign,min,max}=Math;
const jade=[.027,.168,.152],pine=[.031,.092,.089],peacock=[.041,.294,.275],
  ochre=[.881,.44,.085],coral=[.686,.136,.076],cream=[.899,.799,.617],
  blush=[.816,.407,.268],blue=[.023,.067,.136],flax=[.594,.431,.259],
  oak=[.49,.272,.118],birch=[.662,.406,.206],opal=[.987,.602,.296];
const brushes=[jade,cream,ochre,coral],finish=.008;
const between=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n,i));
const round=(x,p)=>sign(x)*pow(abs(x),p);

function softGoods(){
  if(MESH.inLockRestDown)return;
  // Sewn edges taper at the corners. Tilt the scatter pillow's crown back
  // into the timber support. Both profiles share a broad, compressed base.
  for(const [key,p] of [['Down',.38],['Square',.53]]){
    const grid=[],centres=[],f=[];
    for(const t of [-1,-.92,-.69,-.38,-.13,0,.19,.4,.67,.915,1]){
      const w=pow(max(.0000000001,1-pow(abs(t),3)),p),y=(1+t)/2;
      const z=key==='Down'?0:.19*t;
      centres.push([0,y,z]);
      grid.push(between(19,j=>{
        const a=2*PI*j*19/20;
        const u=round(cos(a),p),v=round(sin(a),p);
        return [.5*w*u,y+.014*w*sin(a*4+t*3),z+w*v*(.49+.022*sin(6*a+t*4))];
      }));
    }
    skin(f,grid,centres);
    lay('inLockRest'+key,f);
  }

  // A woven cover drapes over three sides of the mattress. The coloured
  // areas share vertices at each pleat and stripe boundary. The corner
  // gathers and turn-back at the pillow end are part of the same surface.
  const fabrics=brushes.map(()=>[]);
  const across=[-.917,-.906,-.88,-.848,-.81,-.785,-.742,...between(24,t=>1.4*t-.7),
    .742,.785,.81,.848,.88,.906,.917];
  const along=[-.765,-.753,-.72,-.689,-.665,-.641,-.603,-.55,-.51,-.478,-.423,-.405,-.378,-.328,-.29,-.205,-.124,
    -.04,.045,.13,.21,.275,.341,.391,.425,.478,.51,.547,.61,.692,.735,.755,.764];
  const widths=[1,1,0,0,0,0,0,3,3,1,2,1,3,3,0,0,0,0,0,0,0,0,0,1,2,1,0,0,1,1,1,1];
  const point=(x,z)=>{
    const t=max(0,abs(z)-.738)/.179,e=max(0,-x-.605)/.16;
    const wave=.013*sin(21*x-8*z)+.009*cos(11*z-15*x)+.006*cos(49*z+5*x);
    const piping=.014*cos(PI*12*z)*cos(PI*12*x);
    const y=.312-.266*t*t-.222*e*e+.205*t*e
      +wave+piping+.043*max(0,1-abs(x-.692)/.075);
    return [x-e*e*(.009+.009*cos(z*35))+.018*sin(z*6),y,z+.017*sin(8*x+z)+t*.012*sin(25*x)];
  };
  const cloth=along.map(x=>across.map(z=>point(x,z)));
  // Estimate tangents on the continuous grid so the plaid does not make
  // a visible crease at each change of yarn colour.
  const normals=cloth.map((row,i)=>row.map((p,j)=>{
    const tangent=(A,B)=>B.map((u,k)=>u-A[k]);
    const [a,b,c]=tangent(row[max(0,j-1)],row[min(j+1,row.length-1)]);
    const [d,e,f]=tangent(cloth[max(0,i-1)][j],cloth[min(i+1,cloth.length-1)][j]);
    const x=b*f-c*e,y=c*d-a*f,z=a*e-b*d;
    const r=Math.hypot(x,y,z);
    return [x/r,y/r,z/r];
  }));
  const edge=p=>[p[0],p[1]-.028,p[2]];
  for(let i=0;i+1<along.length;i++){
    const a=cloth[i],b=cloth[i+1],n=across.length-1;
    for(let j=0;j<n;j++){
      let c=widths[i];
      if(i>=14&&i<=22&&j>=7&&j<31){
        // Narrow stepped diamonds on the field, alternating light and dark.
        const row=abs(i-18),col=abs((j-7)%6-2);
        if(row+col===2)c=1;
        if(row+col===0)c=(j<17?3:2);
      }
      fabrics[c].push({P:[a[j],a[j+1],b[j+1],b[j]],
        N:[normals[i][j],normals[i][j+1],normals[i+1][j+1],normals[i+1][j]]});
      if(i===0||i===along.length-2){
        const l=i?b:a;
        quad(fabrics[c],[l[j],edge(l[j]),edge(l[j+1]),l[j+1]],[i?1:-1,0,0]);
      }
    }
    for(const j of [0,n])quad(fabrics[widths[i]],[a[j],b[j],edge(b[j]),edge(a[j])],[0,0,j?1:-1]);
  }
  fabrics.forEach((f,i)=>lay('inLockRestFold'+i,f));

  // Pleated fabric hangs from the rail and gathers at the brass tie.
  const pleats=[],tie=[];
  const folds=[[0,1],[.48,.751],[.726,.55],[.77,.51],[.86,.544],[1.22,.762],[1.76,.929],[2.25,1],[2.30,1]];
  const rows=folds.map(([y,w])=>between(28,t=>[
    .362*(t-.5)*w+.019*sin(y*PI),
    y+(y===0?.02*sin(t*42):0),.072*w*cos(14*PI*t)+.023*sin(PI*y+t)]));
  for(let j=0;j<28;j++)for(let i=0;i<rows.length-1;i++){
    const a=rows[i],b=rows[i+1];
    for(const z of [-1,1])quad(pleats,[a[j],a[j+1],b[j+1],b[j]],[0,0,z]);
  }
  const band=t=>[.019+.139*cos(2*PI*t),.758,.081*sin(2*PI*t)+.005];
  tube(tie,between(21,band),.015,6,true);
  tube(tie,between(21,t=>{const p=band(t);p[1]+=.039;return p;}),.015,6,true);
  lay('inLockRestBlind',pleats);
  lay('inLockRestTie',tie);

  // A rounded corner on each side leads into the veneer arch.
  const f=[];
  const sweep=(z,s)=>{
    const path=[[.045,0,z],[.045,.81,z],
      ...between(10,t=>[.045,.81+.225*sin(PI*t/2),z+s*.225*(1-cos(PI*t/2))]).slice(1)];
    const inner=path.map(([x,y,v],i)=>{
      const a=PI*max(0,i-1)/20;
      return [x,y-.027*sin(a),v+.027*s*cos(a)];
    });
    const rear=p=>[-.044,p[1],p[2]];
    for(let j=0;j<path.length-1;j++){
      const a=path[j],b=path[j+1],c=inner[j+1],d=inner[j];
      quad(f,[a,b,c,d],[-1,0,0]);
      quad(f,[rear(a),rear(b),rear(c),rear(d)],[1,0,0]);
      quad(f,[a,b,rear(b),rear(a)],[0,1,-s]);
      quad(f,[c,d,rear(d),rear(c)],[0,-1,s]);
    }
  };
  sweep(-1,1);sweep(1,-1);
  lay('inLockRestArch',f);
  const arm=[];
  tube(arm,[[.134,0,0],[.134,.222,0],
    ...between(11,t=>[.002+.132*cos(PI*t),.222+.132*sin(PI*t),0]).slice(1),[-.13,.13,0]],.012,10);
  lay('inLockRestSwan',arm);
  const loop=[];
  tube(loop,between(16,t=>[.043*cos(2*PI*t),.059+.059*sin(2*PI*t),0]),.005,6,true);
  lay('inLockRestKeys',loop);
  // Low-profile 18-sided fasteners, timepiece and sun motifs.
  const disc=[];
  const dot=(a,z)=>[.5*cos(a*PI/9),.5+.5*sin(a*PI/9),z];
  for(let j=0;j<18;j++){
    for(const s of [-.5,.5]){
      const a=dot(s>0?j:j+1,s),b=dot(s>0?j+1:j,s);
      const n=[0,0,sign(s)];
      disc.push({P:[a,b,b,[0,.5,s]],N:[n,n,n,n]});
    }
    quad(disc,[dot(j,.5),dot(j+1,.5),dot(j+1,-.5),dot(j,-.5)],
      [cos((j+.5)*PI/9),0,sin((j+.5)*PI/9)]);
  }
  lay('inLockRestFace',disc);
}

function berth(k){
  const {b,emit,cyl}=k,mid=2.337;
  // Deep drawers pull out onto the clear floor at the foot.
  b(10.488,finish,mid,1.947,.099,1.515,walnut);
  b(10.459,.099,mid,2.116,.187,1.68,oak);
  for(let i=-1;i<=1;i++){
    const z=mid+.55*i;
    b(9.389,.104,z,.035,.176,.541,birch);
    b(9.365,.224,z,.022,.024,.15,walnut);
    b(9.352,.235,z,.015,.016,.155,bronze,brass);
  }
  b(10.455,.285,mid,2.176,.053,1.761,birch);
  emit('inSeat',10.445,.335,mid,2.083,.2,1.552,porcelain,linen);
  // Two different infill cushions between repeated bands of bent ply.
  b(11.566,.261,mid,.108,1.161,2.018,oak);
  for(const s of [-1,1])emit('inSeat',11.466,.472,mid+s*.46,.119,.809,.906,pine,linen);
  emit('inLockRestArch',11.481,.322,mid,1,1,1,birch,wood);
  b(11.481,1.33,mid,.09,.027,1.55,birch);
  for(const s of [-1,1])emit('inLockRestDown',11.118,.519,mid+s*.365,.49,.195,.729,
    s<0?paper:porcelain,linen,s*.045,undefined,46);
  for(const [i,c] of brushes.entries())emit('inLockRestFold'+i,10.054,.312,mid,1,1,1,c,linen,0,.39,46);
  emit('inLockRestSquare',10.813,.608,mid+.294,.445,.368,.247,ochre,linen,PI/2-.08,undefined,46);

  // A warm concealed strip below the high picture rail.
  b(11.523,2.32,mid,.194,.041,2.074,birch);
  b(11.485,2.297,mid,.045,.025,1.825,opal,glow,0,1.3,62);
  // Three small prints of the lights below the lock gates.
  for(const i of [-1,0,1]){
    const z=mid+.53*i;
    b(11.594,1.555,z,.052,.614,.458,walnut);
    b(11.554,1.581,z,.028,.561,.408,cream,linen);
    b(11.535,1.626,z,.012,.462,.33,[blue,pine,jade][i+1],linen);
    const x0=.048*i,r=.118-.023*i;
    emit('inLockRestFace',11.526,1.884+.047*i,z+x0,r,r,.009,[ochre,coral,cream][i+1],linen,-PI/2,undefined,62);
    for(let j=0;j<7;j++){
      const shift=.022*cos(2.5*j+i),h=.031+.08*abs(cos(j*2+i));
      b(11.522,1.637,z+(j-3)*.044,.015,h,.038,j%2===0?peacock:blue,linen,0,undefined,62);
      b(11.522,1.765+j*.012,z+x0+shift,.015,.006,.121-j*.01,birch,linen,0,undefined,62);
    }
  }
  // Notch behind the headboard for the reading lamp and induction pad.
  b(11.245,finish,1.018,.646,.456,.57,oak);
  b(11.221,.463,1.018,.703,.042,.596,birch);
  for(const y of [.129,.296]){
    b(10.906,y,.999,.043,.158,.515,flax);
    b(10.875,y+.102,.999,.03,.019,.109,bronze,brass);
  }
  cyl(11.413,.505,1.038,.178,.024,bronze,brass);
  cyl(11.413,.526,1.038,.025,.507,bronze,brass);
  emit('inLockRestSwan',11.279,1.026,1.038,1,1,1,bronze,brass,0,undefined,46);
  emit('inShade',11.149,1.03,1.038,.239,.17,.239,coral,metal);
  emit('cyl',11.149,1.018,1.038,.179,.016,.179,opal,glow,0,1.73,62);
  emit('inSeat',11.048,.505,1.162,.164,.016,.161,blue,metal,-.16);
  b(11.041,.521,1.169,.083,.01,.154,ink,metal,-.16);
  b(11.043,.532,1.168,.076,.004,.142,pine,china,-.16);
  b(11.038,.537,1.13,.033,.003,.008,[.17,.857,.548],glow,-.16,1.75,62);
  k.mug(11.119,.505,.843,cream);
}

function windowSeat(k){
  const {b,emit}=k;
  const x=7.855,v=3.238;
  b(x,finish,v,1.946,.092,.768,walnut);
  b(x,.094,v,2.102,.211,.856,oak);
  b(x,.302,v,2.117,.046,.88,birch);
  for(let i=-1;i<=1;i++){
    const u=x+i*.695;
    b(u,.102,2.801,.686,.193,.035,birch);
    b(u,.227,2.782,.159,.033,.011,walnut);
    b(u,.253,2.769,.178,.012,.031,bronze,brass);
  }
  // The low shelf beside the upholstered seat stays below the sill.
  b(7.567,.343,3.641,1.542,.422,.049,birch);
  emit('inSeat',7.579,.346,3.214,1.468,.121,.759,jade,linen);
  emit('inSeat',7.746,.457,3.556,1.136,.31,.149,pine,linen);
  b(6.834,.332,3.211,.068,.384,.82,birch);
  emit('inLockRestSquare',7.095,.455,3.237,.558,.406,.232,blush,linen,-PI/2+.169,undefined,46);
  emit('inLockRestSquare',7.478,.461,3.403,.42,.342,.203,cream,linen,-.216,undefined,46);
  emit('inLockRestDown',7.836,.463,3.166,.296,.11,.348,ochre,linen,.29,undefined,46);
  // Paperback on a small pile of second-hand charts.
  for(let i=0;i<3;i++){
    const y=.348+i*.041,a=.12*(i-1);
    b(8.612,y,3.351,.306,.041,.216,[pine,blue,coral][i],linen,a);
    b(8.61,y+.005,3.343,.288,.03,.218,cream,linen,a);
  }
  b(8.612,.472,3.351,.206,.008,.07,paper,linen,.12);
  b(8.612,.481,3.351,.131,.004,.022,jade,linen,.12);
  k.mug(8.518,.348,3.031,peacock);
  // Leave the window clear for lookout duty.
  b(6.982,2.855,3.537,.428,.058,.175,oak);
  b(6.982,2.905,3.567,.141,.175,.107,flax);
  emit('inLockRestBlind',6.975,.578,3.512,1,1,1,cream,linen,0,.174,62);
  emit('inLockRestTie',6.975,.578,3.512,1,1,1,bronze,brass,0,.674,62);
}

function storage(k){
  const {b,emit}=k;
  // A hanging cupboard, overhead doors and open pigeonholes share a
  // single back. Exposed edges alternate between ply and darker veneers.
  b(9.1,finish,.559,1.302,.121,.443,walnut);
  b(9.111,.115,.559,1.383,2.524,.493,oak);
  for(let i=0;i<3;i++){
    const x=8.66+.453*i;
    b(x,.127,.828,.442,1.922,.049,i===1?flax:birch);
    b(x,2.068,.828,.442,.56,.049,flax);
    b(x-.144,.893,.866,.026,.349,.036,walnut);
    b(x-.144,.973,.894,.018,.158,.026,bronze,brass);
    b(x,2.141,.856,.117,.019,.026,bronze,brass);
  }
  b(10.662,.483,.328,1.687,2.149,.076,oak);
  for(const y of [.493,1.274,1.666,2.025,2.596])b(10.661,y,.487,1.705,.042,.368,birch);
  for(const x of [9.84,11.481])b(x,.481,.495,.042,2.101,.374,flax);
  b(10.712,1.315,.49,.044,.705,.37,birch);
  b(10.28,.535,.541,.765,.478,.052,pine,linen);
  // A slotted coat board and three turned pegs carry the timepiece
  // and keys. The first peg remains available for a coat.
  for(let i=0;i<5;i++)b(10.285,.594+i*.086,.576,.72,.012,.018,jade,metal);
  for(const x of [10.018,10.277,10.549]){
    emit('inLockRestFace',x,.89,.6,.045,.045,.088,oak,wood);
    emit('inLockRestFace',x,.888,.651,.053,.053,.017,birch,wood);
  }
  b(10.281,.617,.62,.046,.271,.049,walnut,linen);
  emit('inLockRestFace',10.281,.691,.646,.087,.087,.044,bronze,brass);
  emit('inLockRestFace',10.281,.696,.673,.076,.076,.016,cream,china);
  b(10.291,.733,.686,.022,.005,.006,ink,metal);
  b(10.281,.734,.685,.004,.026,.005,ink,metal);
  emit('inLockRestKeys',10.55,.792,.613,1,1,1,bronze,brass,0,undefined,46);
  for(let i=0;i<3;i++){
    b(10.532+.019*i,.69-.016*i,.616,.013,.112+.015*i,.014,i===2?bronze:ink,brass);
    b(10.539+.019*i,.693-.016*i,.616,.018,.012,.016,bronze,brass);
  }
  for(const y of [1.316,1.708]){
    let x=9.877;
    const colors=[pine,blush,jade,cream,coral,blue,flax,ochre];
    for(let i=0;i<14;i++){
      const w=.031+.019*(.5+.5*cos(i*2)),h=.218+.068*cos(i*4+y),u=x+w*.5;
      const c=colors[(i+(y>1.5?4:0))%8];
      b(u,y,.533,w,h,.226,c,linen);
      b(u,y+h*.665,.649,w*.77,.037,.009,i%2?walnut:cream,linen,0,undefined,62);
      b(u,y+h*.216,.649,w*.84,.01,.009,bronze,brass,0,undefined,62);
      x+=w+.006;
    }
    for(let j=0;j<3;j++)b(11.106,y+j*.056,.54,.522,.051,.23,colors[j+(y>1.5?2:5)],linen);
  }
  // Luggage and fabric tabs catch the warm overhead light.
  for(let j=0;j<3;j++){
    const x=10.151+j*.51;
    emit('inSeat',x,2.066,.516,.477,.334,.282,j===2?pine:jade,linen);
    b(x,2.295,.655,.46,.026,.019,walnut,linen);
    b(x,2.211,.668,.158,.055,.015,cream,linen);
    b(x,2.224,.679,.094,.016,.011,walnut);
  }
}

export function keeperRest(k){
  softGoods();
  berth(k);
  windowSeat(k);
  storage(k);
  // A low woven mat keeps the line from the sliding door to the berth clear.
  const {b}=k;
  b(8.622,finish,1.847,1.232,.006,1.598,flax,linen);
  for(const s of [-1,1]){
    const z=1.847+.706*s;
    b(8.622,.014,z,1.224,.002,.078,coral,linen,0,undefined,62);
    b(8.622,.014,z-s*.081,1.224,.002,.021,pine,linen,0,undefined,62);
    for(let j=-11;j<=11;j++)b(8.622+j*.052,.009,z+s*.119,.026,.004,.059,birch,linen,0,undefined,62);
  }
}
