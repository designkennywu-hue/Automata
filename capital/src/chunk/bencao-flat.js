// Two pools of borrowed light in a restored shop dwelling. Dadaocheng plan precedent
// https://hhh.com.tw/cases/detail/17447 and observed Taipei dining/storage details
// https://decomyplace.com/n.php?id=10888  https://decomyplace.com/n.php?id=11860
// The floor plan and equipment are original and dimensioned to this particular stair.
import {MESH,lay} from '../meshes.js';
import {quad,tube,skin} from './under-base.js';
import {wood,stone,linen,metal,brass,plaster,tile,china,glow,shade,ink,paper,steel,
  porcelain,walnut,green,rust,blue,bronze} from './room-kit.js';

const {PI,cos,sin}=Math, east=PI/2;
const oak=[.405,.208,.089], elm=[.243,.105,.045], fern=[.077,.205,.145],
  butter=[.88,.446,.08], lake=[.129,.283,.316], silk=[.82,.733,.605],
  chalk=[.735,.695,.601], clay=[.649,.172,.092];

// Fixed local dispatch diagram. Work in screen millimetres, +u right from
// the seat. Batch both panels by ink, with a small depth bias per overlay.
const inks=[[.007,.026,.044],[.036,.15,.177],[.125,.651,.615],[.971,.367,.059]];
function dispatch(){
  const F=inks.map(()=>[]);
  let cx=475;
  function face(i,points,d=i){
    quad(F[i],points.map(([u,v])=>[(cx-u)*.001,v*.001,-d*.002]),[0,0,-1]);
  }
  function rect(i,u,v,w,h,d){
    face(i,[[u,v],[u+w,v],[u+w,v+h],[u,v+h]],d);
  }
  // Left: side elevation of a folded courier in its inductive dock.
  rect(0,-171,0,342,295);
  face(1,[[-148,100],[148,100],[107,59],[-107,59]]);
  rect(2,-144,101,288,8);
  face(2,[[-78,162],[78,162],[42,127],[-43,127]]);
  rect(2,-61,162,121,18);
  rect(3,-14,135,28,18);
  for(const s of [-1,1]){
    rect(2,99*s-44,201,88,8);rect(2,99*s-13,167,26,34);
    face(2,[[s*61,163],[s*86,170],[s*86,181],[s*61,177]]);
    face(2,[[s*34,127],[s*42,127],[s*54,109],[s*45,109]]);
    rect(3,110*s-8,71,16,17);
  }
  // Segmented battery and independent radio bars.
  rect(2,-147,231,116,42);rect(2,-31,243,7,18);
  rect(0,-141,237,104,30,3);
  for(let i=0;i<4;i++){
    rect(2,-136+i*19,241,14,22,4);
    rect(i<3?2:1,69+i*22,232,15,13+i*12);
  }
  rect(1,-144,23,288,8);rect(3,-144,23,209,8);
  // Right: narrow joined roofs and a broader cross lane between arcade
  // frontages. The return path starts in the south row and turns at a corner.
  cx=-475;
  rect(0,-265,0,530,295);
  for(const [u,w,h] of [[-253,51,83],[-195,42,96],[-111,48,72],[-56,62,79],[13,43,95],[103,73,92],[183,67,83]]){
    rect(1,u,112-h,w,h);
    rect(1,u,177,w,175-h);
    rect(2,u,104,w,8);
    rect(2,u,177,w,8);
  }
  for(const u of [-224,-92,30,122,206])rect(2,u,214,17,18);
  rect(2,-238,43,20,17);rect(2,-40,63,35,23);rect(2,204,47,20,32);
  for(const i of [-1,1])for(let j=0;j<3;j++)rect(1,i*74-15,134+j*10,30,5);
  rect(3,-172,138,255,11);
  rect(3,72,62,11,76);rect(3,83,62,55,11);
  rect(3,-172,149,11,79);
  face(3,[[-188,223],[-168,251],[-145,223],[-167,216]],4);
  rect(3,138,50,36,35);rect(0,146,58,20,19,4);
  F.forEach((faces,i)=>lay('bnDispatch'+i,faces));
}
function dwellingForms(){
  if(MESH.bnPouf)return;
  dispatch();
  // Profiled solid brassware, pleated-paper lantern and shallow carved feet.
  function turn(key,ry,N=12,k=1){
    const F=[], p=(a,r)=>Math.sign(a)*Math.abs(a)**r;
    const G=ry.map(([r,y])=>Array.from({length:N},(_,j)=>{
      const a=j*2*PI/N;return [p(sin(a),k)*r,y,p(cos(a),k)*r];
    }));
    skin(F,G,ry.map(()=>[0,.49,0]));
    for(const j of [0,G.length-1])for(let i=1;i<N-1;i++)
      quad(F,[G[j][0],G[j][i],G[j][i+1],G[j][i+1]],[0,j?1:-1,0]);
    lay(key,F);
  }
  turn('bnPouf',[[.35,0],[.467,.086],[.5,.32],[.49,.77],[.45,.94],[.321,1]],12,.4);
  turn('bnLacquer',[[.455,0],[.5,.22],[.5,.81],[.47,1]],16,.45);
  turn('bnTin',[[.46,0],[.5,.09],[.5,.94],[.44,1]],10);
  turn('bnPaper',[[.121,0],[.31,.06],[.436,.21],[.5,.44],[.481,.68],[.37,.865],[.189,1]],16);
  turn('bnPear',[[.14,0],[.395,.094],[.5,.343],[.43,.6],[.22,.847],[.18,1]],9);
  // Rounded dining chair back and splayed legs, laminations picked out by side light.
  let F=[];
  for(const i of [-1,1])for(const j of [-1,1])tube(F,[[i*.203,.006,j*.217],[i*.14,.424,j*.137]],t=>.015+.01*t,6);
  for(const i of [-1,1])tube(F,[[i*.147,.406,-.136],[i*.166,.672,-.202],[i*.15,.761,-.208]],.018,7);
  const crest=Array.from({length:11},(_,j)=>[.221*sin((j-5)*.28),.747-.027*Math.abs(j-5)/5,-.031-.183*cos((j-5)*.28)]);
  tube(F,crest,.035,8); lay('bnBendwood',F);
  F=[];tube(F,[[0,0,0],[0,.249,0],[.004,.302,0],[.028,.341,0],[.074,.351,0],[.16,.351,0],[.202,.338,0],[.223,.304,0],[.223,.262,0]],.015,8);
  lay('bnWater',F);
  // Hand-cut mountains printed in three overlapping inks, facing -X.
  for(let q=0;q<3;q++){
    F=[];
    const h=(u,i)=>[-.21,.004,.232][q]+.09*sin(u*12+q)+.036*sin(i*2.51+q);
    for(let j=0;j<28;j++){
      const l=j/28-.5,r=(j+1)/28-.5;
      quad(F,[[0,-.475,l],[0,h(l,j),l],[0,h(r,j+1),r],[0,-.475,r]],[-1,0,0]);
    }
    lay('bnRange'+q,F);
  }
  F=[];
  for(let j=0;j<20;j++){
    const p=i=>[0,.5*sin(i*PI/10),.5*cos(i*PI/10)];
    const end=p(j+1);
    quad(F,[[0,0,0],p(j),end,end],[-1,0,0]);
  }
  lay('bnSeal',F);
}
export function bencaoFlat(K,f){
  dwellingForms();
  const {b,emit,lit,plant,mug}=K;
  const sidewall=(f.volume?.w??9.463)/2-.184, jamb=sidewall+.012;
  const obj=(mesh,x,y,z,w,h,d,c,m=wood,a=0,r=62)=>emit(mesh,x,y,z,w,h,d,c,m,a,undefined,r);
  const tin=(x,y,z,d,h,c,m=metal)=>obj('bnTin',x,y,z,d,h,d,c,m);
  const round=(x,y,z,w,h,d,c,m=wood,a=0)=>obj('bnLacquer',x,y,z,w,h,d,c,m,a,148);
  const puff=(x,y,z,w,h,d,c,a=0)=>obj('bnPouf',x,y,z,w,h,d,c,linen,a,148);
  const lamp=(x,z,y,w,h)=>{
    tin(x,y+h-.014,z,.01,3.36-y-h,ink);tin(x,3.302,z,.103,.058,walnut,wood);
    obj('bnPaper',x,y,z,w,h,w,[1,.684,.32],linen,0,148);
    for(const [r,t] of [[.252,0],[.89,.21],[1.011,.44],[.97,.68],[.399,.978]])tin(x,y+t*h,z,r*w,.009,t===0?walnut:oak,wood);
    lit(x,y-.013,z,.118,.015,.116);
  };
  const chair=(x,z,a,c)=>{
    obj('bnBendwood',x,0,z,1,1,1,elm,wood,a,148);
    puff(x,.401,z,.422,.07,.432,c,a);
  };
  function stack(x,y,z,n,a=0){
    for(let i=0;i<n;i++){
      const c=[fern,clay,silk,blue,elm][i%5],t=y+.039*i,p=a+.081*sin(i*3.5+.6);
      for(const dy of [0,.034])b(x,t+dy,z,.241,.005,.179,c,linen,p);
      b(x,t+.005,z,.23,.029,.173,paper,linen,p);
    }
  }
  function still(x,y,z,s=1){
    obj('inJar',x,y,z,.219*s,.279*s,.219*s,fern,china);
    for(let i=0;i<3;i++){
      const p=i*2.35-.1,h=s*(.35+i*.081);
      tin(x+.016*sin(p),y+.24*s,z+.016*cos(p),.006*s,h,green);
      for(let j=0;j<4;j++){
        const t=p+j*3.12;
        obj('inBlade',x+.073*sin(t)*s,y+.243*s+h*(.51+j*.148),z+.073*cos(t)*s,.085*s,.079*s,.16*s,shade(fern,.95+.17*j),linen,t);
      }
    }
  }
  function range(x,y,z,w,h){
    b(x+.021,y-h/2,z,.09,h,w,walnut);
    b(x-.023,y-h/2+.023,z,.01,h-.046,w-.046,silk,linen);
    obj('bnSeal',x-.031,y+h*.235,z-.235*w,1,.228*h,.228*h,clay,linen);
    for(const i of [2,1,0])obj('bnRange'+i,x-.043+i*.004,y,z,w*.91,h*.91,w*.91,[green,lake,[.485,.55,.491]][i],linen);
  }
  // Pilot's strip between balcony and stair return, with offset displays to leave
  // the horizon ahead visible from the stool.
  const desk=-2.93;
  b(desk,.703,-1.666,2.773,.053,.606,oak);
  for(const x of [-4.113,-1.766]){
    b(x,.061,-1.652,.354,.64,.517,elm);
    b(x,0,-1.649,.294,.061,.482,ink,metal);
    for(let i=0;i<3;i++){
      b(x,.075+i*.207,-1.923,.341,.194,.028,oak);
      b(x,.22+i*.207,-1.948,.14,.018,.026,bronze,brass);
    }
  }
  for(const side of [-1,1]){
    const x=desk+side*.475,w=side<0?.569:.38;
    b(x,.756,-1.531,.217,.021,.159,steel,metal);b(x,.777,-1.495,.053,.235,.044,ink,metal);
    round(x,.864,-1.535,w,.327,.05,ink,metal);
    const u=desk+side*.286;
    round(u,.756,-1.827,.156,.048,.182,steel,metal);tin(u,.804,-1.831,.072,.02,ink);
    tin(u,.82,-1.827,.018,.065,steel);tin(u,.885,-1.827,.049,.031,ink);
    for(let i=0;i<3;i++)tin(u-.043+.04*i,.804,-1.882,.022,.01,i===0?clay:ink);
  }
  inks.forEach((c,i)=>emit('bnDispatch'+i,desk,.881,-1.562,1,1,1,c,glow,0,1.18,36));
  round(desk,.756,-1.786,.366,.022,.151,ink,metal);
  for(let j=0;j<4;j++)for(let i=0;i<11;i++)b(desk-.15+.03*i,.778,-1.831+.03*j,.026,.008,.026,j===0&&i===0?clay:steel,metal);
  stack(-3.96,.756,-1.612,3,.12);mug(-3.674,.756,-1.809,green);still(-1.77,.756,-1.558,.76);
  // Folding task arm clamped beside the papers. Base sits just clear of the
  // dispatch monitor, letting the operator work with window and lamp together.
  tin(-4.189,.756,-1.49,.161,.021,bronze,brass);
  tin(-4.189,.777,-1.49,.017,.579,bronze,brass);
  b(-4.037,1.338,-1.528,.326,.019,.022,bronze,brass,.222);
  tin(-4.19,1.312,-1.49,.049,.056,ink);
  obj('bnPaper',-3.884,1.237,-1.563,.192,.118,.192,fern,metal);
  lit(-3.884,1.222,-1.563,.081,.022,.08);
  chair(desk,-2.209,0,fern);
  f.mark('workstation',desk,-1.827,3.924+.815);

  // The street-facing salon. A rust and petrol textile separates it from the galley.
  b(2.686,.001,-3.315,2.735,.014,2.761,silk,linen);
  for(const [x,z,w,d,c] of [[2.21,-2.672,1.451,1.16,lake],[2.222,-4.065,1.468,.866,clay],[3.336,-2.68,.552,1.16,butter],[3.299,-4,.466,.996,fern]]){
    obj('bnPaper',x,.014,z,w,.007,d,c,linen);
  }
  for(let i=0;i<22;i++)b(1.464+i*.108,.015,-3.456,.071,.004,.027,green,linen);
  for(const v of [-4.32,-2.327])for(const x of [3.605,4.233])tin(x,.016,v,.062,.174,elm,wood);
  round(3.933,.178,-3.332,.982,.139,2.401,elm);
  puff(3.919,.302,-3.332,.987,.099,2.328,lake);
  for(let i=-1;i<=1;i++){
    const z=-3.332+i*.696;
    puff(3.882,.398,z,.916,.159,.694,shade(lake,1.26));
    puff(4.235,.534,z,.29,.497,.706,lake);
  }
  for(const i of [-1,1]){
    puff(3.93,.308,-3.332+i*1.127,.943,.392,.17,lake);
    obj('inPillow',3.921,.527,-3.332+i*.847,.29,.412,.435,i>0?clay:butter,linen,i*.41,148);
  }
  obj('inPillow',3.898,.54,-2.966,.224,.339,.44,silk,linen,-.145,148);
  range(4.488,1.937,-3.357,1.876,1.129);
  plant(4.007,0,-1.782,.699,elm);
  lamp(2.71,-3.027,2.16,.678,.463);
  // Low slatted dado and picture rail along the old party wall.
  b((4.466+jamb)/2,.119,-3.254,jamb-4.466,1.032,3.685,elm);
  for(let j=0;j<34;j++)b(4.454,.13,-5.046+.109*j,.028,.998,.059,oak);
  b(4.492,1.15,-3.254,.131,.041,3.69,oak);
  for(const [x,z,w,h,c] of [[2.582,-3.125,.905,.421,oak],[2.959,-3.96,.603,.323,rust]]){
    tin(x,.022,z,w*.44,h-.06,elm,wood);
    obj('bnTin',x,h-.056,z,w,.056,w,c,wood,0,148);
  }
  stack(2.451,.421,-3.216,2,.29);mug(2.798,.421,-3.069,paper);
  // Glazed stoneware dish of pears from the market.
  function fruit(x,y,z){
    obj('inDish',x,y,z,.333,.052,.333,green,china);
    for(const [i,j,k,c] of [[0,.067,.034,butter],[-.072,0,.032,clay],[.044,-.049,.031,butter],[.016,.006,.093,[.46,.563,.094]]]){
      obj('bnPear',x+i,y+k,z+j,.105,.113,.109,c,china);tin(x+i,y+k+.108,z+j,.009,.029,walnut,wood);
    }
  }
  fruit(2.964,.323,-3.954);

  // Single loaded galley. The sink is a recess in the cut slab, not an insert
  // over a solid worktop. A freestanding fridge anchors the blind end.
  b(4.212,.003,-6.952,.526,.117,3.586,ink,metal);
  b(4.193,.12,-6.952,.604,.727,3.595,oak);
  for(let i=0;i<6;i++){
    const z=-5.462-i*.596;
    for(const [h,t] of (i<2?[[.136,.697]]:[[.136,.33],[.477,.18],[.668,.165]])){
      b(3.869,h,z,.04,t,.584,shade(fern,i%2?1:1.085));b(3.83,h+t-.079,z,.043,.018,.194,bronze,brass);
    }
    b((jamb+4.187)/2,1.593,z,jamb-4.187,.825,.588,elm);
    b(4.178,1.609,z,.026,.792,.576,i===4?steel:oak,i===4?metal:wood);
  }
  b((jamb+4.464)/2,.9,-6.952,jamb-4.464,.69,3.59,chalk,tile);
  for(const [z,l] of [[-5.402,.484],[-7.551,2.409]])b(4.156,.849,z,.697,.05,l,porcelain,stone);
  for(const x of [3.863,4.445])b(x,.849,-5.995,.109,.05,.701,porcelain,stone);
  round(4.156,.847,-5.995,.462,.013,.683,steel,metal);
  tin(4.18,.861,-6.101,.084,.012,ink);
  obj('bnWater',4.423,.899,-6.055,1,1,1,steel,metal,PI);
  tin(4.406,.899,-5.767,.062,.152,green,china);tin(4.406,1.051,-5.767,.032,.06,ink);
  for(const v of [-6.403,-8.329])lit(4.233,1.574,v,.026,.014,v===-6.403?2.297:.628);
  b(4.254,1.523,-7.848,.412,.079,.73,steel,metal);
  b(4.143,.899,-7.793,.532,.027,1.032,ink,metal);
  for(const v of [-7.573,-8.017])for(const [d,h,c] of [[.329,.926,steel],[.306,.929,ink]])tin(4.164,h,v,d,.003,c);
  tin(4.164,.932,-8.017,.248,.169,rust,china);tin(4.164,1.101,-8.017,.263,.027,steel);tin(4.164,1.128,-8.017,.068,.045,ink);
  for(const s of [-1,1])b(4.164,1.029,-8.017+s*.153,.092,.023,.083,ink,metal);
  for(let i=0;i<3;i++){
    tin(4.334,.899,-6.507-i*.126,.103,.19,i===1?fern:clay,china);
    tin(4.334,1.089,-6.507-i*.126,.101,.02,oak,wood);
  }
  round(4.129,.899,-7.009,.344,.286,.331,silk,china);
  round(4.129,1.185,-7.009,.329,.041,.329,ink,metal);b(3.95,1.017,-7.009,.017,.067,.159,steel,metal);
  b(4.144,.028,-9.202,.707,1.895,.79,steel,metal);
  for(const [y,h] of [[.043,.697],[.759,1.146]]){
    round(3.785,y,-9.202,.082,h,.784,chalk,metal);b(3.716,y+.171,-8.933,.061,.421,.032,steel,metal);
  }
  for(let i=0;i<3;i++){
    b(3.74,1.433+.166*sin(i*4),-9.12-i*.149,.009,.164,.121,i===2?butter:paper,linen);
    b(3.727,1.563+.166*sin(i*4),-9.12-i*.149,.019,.028,.037,clay,metal);
  }
  f.mark('family kitchen',4.13,-5.974,3.924+.9);

  // Family table, paired pendant and recessed joinery against the stair.
  const dz=-6.911;
  round(2.062,.7,dz,.844,.06,1.672,oak);
  for(const i of [-1,1])for(const j of [-1,1]){
    tin(2.062+.333*i,0,dz+.701*j,.07,.7,elm,wood);
    chair(2.062+i*.607,dz+.414*j,-i*east+i*j*.081,j>0?fern:silk);
  }
  for(const i of [-1,1]){
    lamp(2.06,dz+.388*i,1.752,.375,.284);
    const x=2.06+i*.216,z=dz+i*.419;
    b(x,.76,z,.346,.007,.431,lake,linen);
    obj('inDish',x,.767,z,.227,.052,.227,silk,china);
    for(const s of [-1,1])b(x,.768,z-.139+s*.012,.234,.007,.008,walnut,wood,-s*.02);
    mug(2.069,.76,z+.12,clay);
  }
  still(2.091,.76,dz,.868);
  b(-1.346,.002,-7.142,.081,2.567,4.692,elm);
  b(-1.108,.101,-7.142,.409,.723,4.682,walnut);
  b(-1.104,.823,-7.142,.465,.048,4.715,oak);
  for(let i=0;i<8;i++){
    const v=-5.096-.585*i;
    b(-.886,.115,v,.043,.682,.57,oak);
    for(let j=0;j<6;j++)b(-.856,.139,v-.227+j*.091,.018,.622,.032,elm);
    b(-.836,.661,v+.182,.036,.104,.019,bronze,brass);
  }
  for(let i=0;i<4;i++)b(-1.114,.006,-4.98-1.437*i,.334,.112,.082,walnut);
  for(const y of [1.346,1.842,2.524])b(-1.169,y,-7.142,.328,.044,4.685,oak);
  for(const z of [-9.456,-8.023,-6.202,-4.827])b(-1.175,.871,z,.327,1.659,.047,elm);
  for(let i=0;i<3;i++)for(let j=0;j<9;j++){
    const z=[-6.073,-8.953,-7.511][i]+.077*j;
    const y=[.871,1.39,1.886][i],h=.221+.079*(1+sin(i+4.703*j));
    b(-1.167,y,z,.221,h,.069,[fern,walnut,paper,rust,blue][(i+j)%5],linen);
    b(-1.054,y+h*.706,z,.009,.019,.055,bronze,brass);
  }
  for(const z of [-5.566,-7.103,-8.73]){
    obj('inJar',-1.185,z===-5.566?1.39:.871,z,.217,.304,.217,z===-7.103?green:paper,china);
    stack(-1.151,1.886,z+.213,4,east);
  }
  still(-1.129,1.39,-7.34,.53);

  // Pair of bedrooms borrowing the rear windows. Side sliding leaves pocket
  // behind the linen walls, away from the 1.58 m turning space on the landing.
  for(const s of [-1,1]){
    b((jamb+.9795)*s/2,.001,-9.823,jamb-.9795,3.358,.106,chalk,plaster);
    b(1.039*s,.001,-12.675,.117,3.358,2.309,chalk,plaster);
    b(1.039*s,2.373,-10.698,.117,.985,1.644,chalk,plaster);
    for(const z of [-9.905,-11.488])b(1.038*s,.002,z,.154,2.319,.065,elm);
    b(1.038*s,2.322,-10.699,.161,.051,1.659,elm);
    b(1.126*s,.011,-12.231,.043,2.303,1.479,oak);
    b(1.155*s,1.072,-11.612,.024,.261,.046,bronze,brass);
    b(2.642*s,3.087,-13.659,3.045,.138,.328,elm);
    for(const j of [-1,1])for(let i=0;i<5;i++)
      b((2.602+j*(1.171+.061*i))*s,.284,-13.58,.084,2.801,.166,s<0?[.47,.396,.266]:lake,linen,.421);
    lamp(2.731*s,-11.655,2.448,.377,.264);
    const c=s<0?fern:lake, z=s<0?-12.405:-12.713,w=s<0?1.693:1.128;
    b(4.404*s,.014,z,.133,1.136,w+.168,elm);
    for(let j=0;j<12;j++)b(4.326*s,.437,z+(j-5.5)*w/12,.028,.678,w/14,oak);
    b(3.292*s,.015,z,1.816,.239,w-.209,walnut);
    round(3.29*s,.251,z,2.06,.089,w+.057,elm);
    puff(3.29*s,.336,z,2.04,.218,w,silk);
    puff(2.987*s,.475,z,1.542,.179,w+.052,c);
    puff(3.578*s,.623,z,.293,.064,w+.013,silk);
    puff(2.483*s,.622,z,.42,.067,w+.026,s<0?clay:butter);
    for(const j of s<0?[-1,1]:[0])obj('inPillow',3.997*s,.516,z+j*.374,.491,.214,.697,silk,linen,j*.088,148);
    const v=z+w/2+.322;
    b(4.083*s,.002,v,.485,.081,.396,walnut);
    round(4.083*s,.077,v,.584,.376,.499,elm);round(4.083*s,.452,v,.603,.034,.518,oak);
    tin(4.165*s,.486,v,.159,.041,bronze,brass);tin(4.165*s,.527,v,.022,.183,bronze,brass);
    obj('bnPaper',4.165*s,.699,v,.25,.254,.25,butter,linen);
    stack(3.914*s,.486,v,2,east);
  }
  // A second homework station at the single bed, shallow cupboards opposite.
  b(4.183,.711,-10.594,.594,.049,1.343,oak);
  for(const z of [-10.037,-11.147])b(4.219,0,z,.434,.711,.052,elm);
  chair(3.607,-10.519,east,fern);stack(4.179,.76,-10.196,4,east);mug(4.259,.76,-10.889,clay);
  b(4.12,.76,-10.589,.294,.01,.229,paper,linen,.135);b(4.168,.771,-10.537,.174,.009,.011,ink,metal,.45);
  // The child's cork wall carries a pinned leaf study and paint cards.
  b(4.505,1.268,-10.612,.107,.786,1.058,oak);
  b(4.439,1.331,-10.446,.022,.598,.424,silk,linen);
  for(let i=0;i<5;i++){
    b(4.428,1.338+i*.11,-10.889,.029,.084,.229,[butter,clay,lake,green,paper][i],linen);
    obj('inBlade',4.409,1.386+i*.096,-10.446,.033,.08,.216,shade(fern,.6+.21*i),linen,i%2===1?PI:0);
  }
  b(4.393,1.37,-10.438,.01,.482,.009,elm);
  for(const z of [-10.601,-10.303])b(4.417,1.862,z,.028,.031,.031,clay,metal);
  b(-4.208,.002,-10.418,.598,2.553,1.066,elm);
  for(let i=0;i<2;i++){
    b(-3.887,.07,-10.679+i*.517,.037,2.432,.506,oak);
    b(-3.857,1.013,-10.449+i*.059,.032,.321,.022,bronze,brass);
  }
  // Compact wet room, sliding door, laundry, basin, pan and shower riser.
  for(const [x,w] of [[-.708,.529],[.829,.293]])b(x,.001,-11.629,w,3.354,.109,chalk,plaster);
  b(.119,2.3,-11.629,1.125,1.054,.109,chalk,plaster);
  for(const x of [-.425,.667])b(x,.003,-11.628,.045,2.304,.132,elm);
  b(.121,2.296,-11.624,1.155,.044,.148,elm);
  b(-.714,.024,-11.719,.469,2.243,.047,fern);
  b(0,.001,-12.746,1.941,.015,2.03,steel,tile);
  b(0,.016,-13.771,1.965,2.836,.112,shade(fern,1.66),tile);
  b(-.62,.016,-12.153,.617,.814,.589,chalk,metal);
  // Front loading washer with a circular hatch on the aisle side.
  for(const [x,d,c] of [[-.306,.404,steel],[-.299,.34,ink],[-.292,.265,blue]])
    obj('bnSeal',x,.409,-12.129,1,d,d,c,metal,PI);
  b(-.612,.83,-12.154,.727,.051,.714,oak);
  round(-.589,.881,-12.162,.435,.104,.57,porcelain,china);
  round(-.575,.983,-12.162,.318,.009,.464,steel,metal);
  obj('bnWater',-.875,.881,-12.122,.636,.695,.636,steel,metal);
  b(-.957,1.233,-12.193,.024,.834,.741,steel,metal);lit(-.899,2.111,-12.193,.053,.042,.498);
  round(-.546,.016,-13.24,.303,.347,.376,paper,china);
  round(-.546,.347,-13.209,.402,.108,.662,porcelain,china);
  round(-.546,.451,-13.162,.385,.044,.515,paper,china);
  round(-.546,.382,-13.591,.442,.435,.188,porcelain,china);
  tin(.464,.812,-13.606,.027,1.537,steel);tin(.464,2.262,-13.342,.276,.038,steel);
  b(.464,2.294,-13.493,.022,.045,.324,steel,metal);
  b(.464,.866,-13.627,.311,.056,.134,steel,metal);
  b(.434,.016,-13.096,.159,.008,.159,ink,metal);
  for(let j=0;j<7;j++)b(.368+j*.022,.024,-13.096,.012,.005,.154,steel,metal);
}

