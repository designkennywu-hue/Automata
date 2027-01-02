// A small residential launch shelf in the single-leaf street window.
// Window-height handoff, jamb-mounted mailbox and removable landing surface
// https://jedsy.com/pages/gliders
// Triangulated Korean balcony equipment brackets and mounting plates
// https://www.etrs.co.kr/mall/view/2556972
// https://www.coupang.com/vp/products/6856912530
// Original shroud and address plate. All sizes are model estimates.
import {MESH,lay} from '../meshes.js';
import {quad,box} from './under-base.js';
import {bar} from './channel-letters.js';
import {brass,bronze,steel,metal,ink,china} from './room-kit.js';

const X=3.967,Z=5.157,T=4.18,pearl=[.776,.786,.692],tin=[.447,.466,.482],
  jade=[.017,.163,.147],slate=[.063,.092,.103],copper=[.53,.242,.081],
  amber=[.949,.443,.079],mint=[.081,.947,.689],ivory=[.909,.822,.62];

function profiles(){
  if(MESH.inFolioKnee)return;
  // Square channel with fitted end faces in section. Rotate the final
  // extrusions as units to mount the two knees below the threshold.
  const knee=[],roof=[],id=[],grip=[],landing=[];
  const side=(x,y)=>[[x-.5,y,-.5],[x+.5,y,-.5],[x+.5,y,.5],[x-.5,y,.5]];
  const P=side(0,0),Q=side(0,1);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    quad(knee,[P[i],P[j],Q[j],Q[i]],[[0,1,-1],[1,0,0],[0,-1,1],[-1,0,0]][i]);
  }
  quad(knee,P,[0,-1,0]);quad(knee,Q,[0,1,0]);
  // Shift the lower edge along z. Retain the actual sloped outward normals.
  for(const face of knee){
    face.P=face.P.map(([x,y,z])=>[x,y,.086*z+.914*(y-.5)]);
    face.N=face.N.map(([x,y,z])=>z?[0,-.914*Math.sign(z),.086*Math.sign(z)]:[x,y,z]);
  }
  lay('inFolioKnee',knee);
  const edge=[[-.5,.547],[-.5,1],[.5,.47],[.5,0],[.472,0],[.472,.149],[-.477,.653],[-.477,.547]];
  const point=([z,y],s)=>[s*.5,y,z];
  for(let i=0;i<edge.length;i++){
    const a=edge[i],d=edge[(i+1)%edge.length];
    quad(roof,[point(a,1),point(d,1),point(d,-1),point(a,-1)],[0,d[0]-a[0],a[1]-d[1]]);
  }
  for(const s of [-1,1])for(const indices of [[0,1,6,7],[1,2,5,6],[2,3,4,5]])
    quad(roof,indices.map(i=>point(edge[i],s)),[s,0,0]);
  lay('inFolioFoldedCap',roof);
  // F–02. Two identical enamel plates serve the operator and the street.
  for(const path of [[[.04,.075],[.04,.931],[.195,.931]],[[.041,.54],[.158,.54]],[[.25,.489],[.335,.489]],
    [[.438,.077],[.54,.077],[.586,.227],[.586,.768],[.544,.924],[.436,.924],[.391,.774],[.391,.223],[.438,.077]],
    [[.694,.755],[.751,.924],[.896,.924],[.942,.782],[.942,.586],[.691,.212],[.691,.077],[.961,.077]]]){
    for(let i=1;i<path.length;i++)bar(id,...path[i-1],...path[i],.085,0,.85+.052*(i%3));
  }
  for(const f of id)f.P=f.P.map(([x,y,z])=>[x-.5,y,z-.5]);
  lay('inFolioDockId',id);
  // Recessed drainage tread and a segmented two-tone landing witness.
  for(let j=0;j<13;j++)for(let i=0;i<3;i++)
    box(grip,-.47+.337*i,0,j*.077-.496,-.195+.337*i,1,j*.077-.446);
  lay('inFolioGrip',grip);
  for(let i=0;i<56;i++){
    if(i%14<2)continue;
    const p=(k,r)=>[r*Math.sin(k*Math.PI/28),.5,r*Math.cos(k*Math.PI/28)];
    quad(landing,[p(i,.489),p(i+1,.489),p(i+1,.457),p(i,.457)],[0,1,0]);
  }
  lay('inFolioWitness',landing);
}

export function folioLaunch(K,f){
  profiles();
  const {b,cyl,emit,lit}=K;
  // The existing sill rises to 4.1125. This offset bridge clears it and
  // leaves the shutter tracks outside a 1.086 m unobstructed opening.
  b(X,4.12,4.266,1.147,.059,.412,tin,metal);
  b(X,4.056,4.456,1.132,.064,.089,slate,metal);
  b(X,4.046,5.114,1.243,.097,1.284,slate,metal);
  b(X,4.143,5.114,1.196,.029,1.269,tin,metal);
  for(const s of [-1,1]){
    const u=X+s*.534;
    b(u,3.467,4.334,.153,.49,.048,tin,metal);
    b(u,3.913,4.456,.069,.127,.208,steel,metal);
    b(u,3.984,5.055,.081,.062,1.148,steel,metal);
    emit('inFolioKnee',u,3.526,4.891,.063,.47,1.104,tin,metal);
    for(const a of [-1,1])for(const y of [3.524,3.872])
      emit('disc',u+a*.052,y,4.363,.023,.023,.012,ink,metal);
    // Captive shutter tracks and a replaceable edge bumper at the mouth.
    b(X+s*.588,4.113,4.203,.066,1.266,.081,tin,metal);
    b(X+s*.575,4.182,4.158,.021,1.172,.013,ink,metal);
    b(X+s*.594,4.172,5.127,.047,.068,1.202,jade,metal);
    b(X+s*.572,4.196,5.124,.015,.042,1.177,steel,metal);
    for(let i=0;i<5;i++){
      const v=4.617+i*.251;
      lit(X+s*.591,4.24,v,.021,.007,.104,i===4?amber:mint,1.871);
      cyl(X+s*.53,4.172,v,.019,.006,slate);
    }
    emit('inFolioGrip',X+s*.463,4.172,5.124,.119,.005,1.168,steel,metal);
    // Outboard uprights and a sloping sheet-metal roof with folded drip.
    for(const v of [4.523,5.668]){
      b(X+s*.596,4.239,v,.032,1.103,.038,tin,metal);
      b(X+s*.596,4.258,v,.046,.062,.052,steel,metal);
    }
    b(X+s*.591,5.314,5.122,.065,.049,1.257,slate,metal);
    b(X+s*.597,5.355,4.529,.06,.06,.222,ink,metal);
    lit(X+s*.579,5.302,5.128,.017,.012,.889,ivory,1.27);
  }
  // Top box encloses the rolled screen above the open lower sash.
  b(X,5.397,4.373,1.294,.201,.217,slate,metal);
  b(X,5.359,4.358,1.179,.038,.092,tin,metal);
  for(let i=0;i<4;i++)b(X,5.411+i*.042,4.258,1.222,.024,.017,steel,metal);
  emit('inFolioFoldedCap',X,5.336,5.154,1.36,.143,1.365,jade,metal);
  b(X,5.317,5.744,1.244,.059,.069,slate,metal);
  b(X,5.314,5.781,.166,.044,.018,ink,metal);
  emit('disc',X,5.32,5.793,.031,.031,.014,tin,metal);
  emit('disc',X,5.326,5.802,.021,.021,.007,jade,china);
  // Elastomer landing puck and four low brass contacts. The two break
  // lines across the pad mark its release direction towards open air.
  cyl(X,4.172,Z,.809,.008,ink);
  emit('inFolioWitness',X,T,Z,.758,.002,.758,ivory,china);
  for(const s of [-1,1]){
    b(X+s*.122,T,Z,.044,.002,.276,ivory,china);
    for(const i of [-1,1]){
      cyl(X+s*.219,T,Z+i*.192,.049,.003,bronze,brass);
      cyl(X+s*.219,T+.003,Z+i*.192,.029,.002,copper,brass);
      b(X+s*.061,T+.001,Z+i*.253,.016,.002,.15,amber,china,-s*.924);
    }
  }
  b(X,T,Z,.199,.002,.043,ivory,china);
  // Raised enamel serial and brass wear strips on the approach face.
  b(X,4.051,5.759,.443,.089,.014,ink,metal);
  emit('inFolioDockId',X,4.061,5.77,.216,.068,.009,pearl,china);
  emit('inFolioDockId',X,5.413,4.248,.303,.131,.016,pearl,china,Math.PI);
  for(const s of [-1,1]){
    b(X+s*.42,4.057,5.76,.287,.064,.014,copper,brass);
    lit(X+s*.421,4.078,5.77,.201,.018,.008,s===1?mint:amber,1.65);
  }
  f.mark('launch shelf',X,Z,T);
  f.mark('shutter cassette',X,4.373,5.397);
}
