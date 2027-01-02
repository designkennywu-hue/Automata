// A neighbourhood breakfast shop in the existing bistro next to Yuan.
// Measurements are in the tea merchant’s lane frame, +v towards the street.
// The right entrance, table, till and finished floor all belong to the host.
import {MESH,lay} from '../meshes.js';
import {kit,metal,stone,tile,linen,wood,china,ink,steel,porcelain,
  paper,walnut,honey,green,mist,shade} from './room-kit.js';

const {PI,sin,cos,abs}=Math;
const grid=stone|192, cream=[.736,.684,.483], celadon=[.116,.288,.247],
  jade=[.046,.151,.126], rust=[.347,.085,.028], scarlet=[.596,.063,.032],
  yolk=[.934,.409,.026], lead=[.113,.141,.151], putty=[.404,.369,.293],
  brown=[.179,.079,.043], tin=[.454,.501,.497], ash=[.208,.23,.206],
  chalk=[.779,.778,.688], soot=[.029,.037,.041], white=[1,.883,.641],
  navy=[.054,.103,.147], reds=[.351,.109,.087], glaze=[.067,.111,.128];

// Test the retail record *and* its fitted opening before replacing finishes.
// Another seed may give this plot a different tenant, depth or stair hand.
function survey(w,f){
  const occupied=w.retail?.some(t=>{
    if(t.use!=='bistro'||t.type!=='cafe'||abs(t.width-6.72)>.02||abs(t.depth-6.946)>.028)return false;
    const [u,v]=f.local(t.x,t.z);
    return abs(u-8.394)<.024&&abs(v-6.924)<.028;
  });
  if(!occupied)return;
  const D=w.data,found={};
  for(const d of w.draws){
    if(d.tenant||d.mover||d.mesh!=='box')continue;
    for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
      if(abs(D[i]-f.x)>12||abs(D[i+2]-f.z)>12||abs(D[i+3]+PI-f.a)>.0005)continue;
      const [u,v]=f.local(D[i],D[i+2]),y=D[i+1]-f.y,W=D[i+4],H=D[i+5],B=D[i+6];
      if(u<2.9||u>9.9||v<-.58||v>9.4)continue;
      const at=(x,z,h,width,height,depth)=>abs(u-x)<.021&&abs(v-z)<.021&&abs(y-h)<.015&&
        abs(W-width)<.021&&abs(H-height)<.014&&abs(B-depth)<.021;
      if(at(6.304,-.378,3.3,6.72,19.2,12.204))found.mass=i;
      else if(at(6.304,7.074,2.75,6.42,.55,1.3))found.hood=i;
      else if(at(4.97,7.754,2.779,1.91,.477,.067)&&D[i+7]===71&&D[i+11]===45)found.sign=i;
      else if(at(6.304,3.15,-.04,6.72,.09,7.546))found.floor=i;
      else if(at(5.294,4.224,.74,.67,.074,1.07))found.table=i;
      else if(at(5.294,-.013,.93,4.16,.085,.78))found.counter=i;
      else if(at(5.294,-.258,1.74,2.54,.635,.049))found.menu=i;
      else if(at(8.097,8.294,-.05,.5,1.05,1.7))found.scooter=i;
    }
  }
  if(['mass','hood','sign','floor','table','counter','menu'].some(k=>found[k]==null))return;
  return found;
}

function awning(D,s,K){
  const {b,lit,plaque}=K;
  // Refit the old sign frame as the steel carrier. The Chinese name is
  // read from the same atlas as the adjoining shop and printed once.
  D.set([tile|128,.439,.432,.371,.417],s.floor+7);
  D.set([metal,...jade,.718],s.hood+7);
  D.set([metal,...lead,.361],s.sign+7);
  D.set([metal,...jade,.619],s.menu+7);
  b(6.304,2.661,7.808,6.507,.714,.091,cream,metal);
  b(6.304,3.361,7.817,6.627,.102,.183,jade,metal);
  b(6.304,2.632,7.804,6.627,.085,.155,scarlet,metal);
  b(6.304,2.562,7.779,6.572,.073,.099,jade,metal);
  for(const s of [-1,1]){
    b(6.304+s*3.249,2.636,7.251,.062,.751,1.25,celadon,metal);
    for(let i=0;i<2;i++)b(6.304+s*2.216,2.812+.197*i,7.866,1.363,.086,.024,i?scarlet:jade,metal);
    lit(6.304+s*1.429,2.693,7.156,1.673,.038,.058,white,2.32);
  }
  plaque(6.304,2.699,7.885,2.675,31,scarlet);
  // Retracted spring roller and painted, folded steel channels. The left
  // channel sits back from the tea merchant’s arched entrance.
  for(const u of [3.122,9.485]){
    b(u,.051,6.536,.264,2.716,.151,ash,grid);
    for(let j=0;j<4;j++)b(u-.085+j*.056,.051,6.631,.027,2.571,.068,tin,metal);
    b(u,.05,6.673,.292,.314,.041,lead,metal);
  }
  for(let i=0;i<3;i++)b(6.305,2.493+.066*i,6.53,6.103,.048,.063,tin,metal);
  // Hold the worktop to the left of the existing entrance and keep the
  // full transverse path through the shop behind the dining booth.
  b(4.65,.139,6.112,2.327,.761,.656,steel,metal);
  b(4.65,.905,6.112,2.454,.078,.786,tin,metal);
  for(const x of [3.609,5.694]){
    for(const z of [5.826,6.382])b(x,.053,z,.11,.12,.102,lead,metal);
    b(x,.976,6.415,.044,1.534,.052,tin,metal);
    b(x,2.462,6.043,.044,.041,.793,tin,metal);
  }
  b(4.65,2.196,6.064,2.289,.287,.736,jade,metal);
  b(4.65,2.205,6.442,2.228,.246,.048,yolk,metal);
  b(4.65,2.13,6.412,2.349,.062,.093,tin,metal);
  lit(4.65,2.096,6.4,1.996,.037,.057,white,2.44);
  // Stamped drip trim and cleanable exhaust filters.
  for(let i=0;i<12;i++)b(3.732+i*.165,2.186,6.001,.125,.029,.425,steel,metal);
  for(const x of [3.932,4.61,5.312]){
    b(x,.213,6.468,.638,.591,.062,tin,metal);
    b(x,.712,6.52,.246,.037,.064,lead,metal);
    for(let j=0;j<4;j++)b(x,.303+j*.064,6.502,.34,.017,.011,ash,metal);
  }
}

function breakfast(K){
  const {b,cyl,emit,lit,bottle}=K;
  // Cast plate and folded dan bing, separated from the soy milk dispenser.
  b(4.341,.983,6.021,1.236,.078,.564,ink,metal);
  for(const x of [3.731,4.957])b(x,1.047,6.028,.032,.151,.607,steel,metal);
  b(4.351,1.055,6.326,1.252,.046,.029,steel,metal);
  for(const x of [3.972,4.302]){
    cyl(x,1.061,6.022,.289,.014,cream,china);
    cyl(x,1.075,6.022,.223,.009,[.935,.57,.087],china);
    for(let i=0;i<5;i++)b(x+.086*cos(i*1.44),1.084,6.025+.074*sin(i*1.44),.038,.004,.013,green,wood,i);
  }
  for(let i=0;i<3;i++)emit('inBread',4.684,1.063,5.946+.067*i,.224,.052,.056,shade(honey,1.36),wood,.095);
  b(4.3,1.068,5.811,.136,.014,.122,tin,metal,.07);
  b(4.3,1.08,5.677,.037,.027,.201,walnut,wood,.035);
  cyl(5.419,.988,5.997,.414,.157,jade);
  cyl(5.419,1.145,5.997,.407,.483,tin);
  cyl(5.419,1.628,5.997,.423,.042,lead);
  cyl(5.419,1.669,5.997,.099,.057,ink);
  b(5.419,1.211,6.233,.056,.066,.108,steel,metal);
  b(5.419,1.179,6.287,.042,.126,.043,scarlet,metal);
  for(const x of [5.001,5.128]){
    emit('inCup',x,.983,6.388,.098,.137,.098,porcelain,china);
    cyl(x,1.098,6.388,.087,.004,cream,china);
  }
  // Paper service sleeves, the top one open over a rolled pancake.
  for(let i=0;i<5;i++){
    b(3.931,.983+i*.013,6.414,.296,.013,.14,i%2?paper:chalk,linen,.076*i-.172);
  }
  emit('inBread',4.011,1.048,6.421,.241,.058,.068,honey,wood,-.061);
  b(3.89,1.051,6.421,.211,.064,.107,cream,linen,-.047);
  b(3.896,1.068,6.476,.072,.027,.006,scarlet,linen,-.047);
  // One collection clip per order hangs under the griddle hood.
  for(const [x,h] of [[3.79,.187],[3.961,.139],[5.421,.177]]){
    b(x,2.126-h,6.463,.131,h,.009,cream,linen);
    b(x,2.069,6.474,.034,.064,.017,jade,metal);
    b(x,2.016,6.469,.091,.017,.008,rust,linen);
  }
  for(const y of [1.214,1.537])cyl(5.419,y,5.997,.414,.046,steel);
  b(5.419,1.388,6.207,.146,.078,.023,scarlet,metal);
  // A bamboo basket, lids and steamer trays at different states of use.
  for(let i=0;i<3;i++){
    const y=1.015+i*.101;
    cyl(5.158,y,.013,.437,.102,i%2?walnut:honey,wood);
    cyl(5.158,y+.074,.013,.442,.022,cream,wood);
  }
  cyl(5.158,1.319,.013,.39,.01,walnut,wood);
  for(let j=0;j<6;j++)emit('inBread',5.158+.129*cos(j*1.05),1.328,.013+.129*sin(j*1.05),.116,.128,.116,paper,china);
  b(5.788,1.02,.063,.267,.062,.354,cream,china);
  bottle(5.782,1.082,.065,scarlet,.785);
  for(let i=0;i<3;i++)emit('inDish',6.909,1.015+.024*i,-.017,.282,.064,.282,porcelain,china);
  // Rear serving rail, service door and laminated order slips.
  b(8.714,1.255,-.248,.797,.692,.046,glaze,metal);
  b(8.31,.863,-.204,.052,.29,.093,tin,metal);
  b(5.291,1.62,-.24,2.721,.054,.182,honey);
  for(let i=0;i<6;i++){
    const x=4.251+.413*i;
    b(x,1.828,-.216,.31,.496,.029,i===3?yolk:paper,linen);
    b(x,2.232,-.197,.194,.044,.012,rust,metal);
    for(let j=0;j<3;j++)b(x,1.906+.096*j,-.197,.195+K.roll()*.063,.016,.012,ink,linen);
  }
  for(let i=0;i<2;i++){
    const x=7.579+i*.294;
    b(x,2.591,.029,.034,.552,.041,steel,metal);
    lit(x,2.48,.029,.181,.117,.177,white,1.96);
  }
  // Preserve the booth. The half-height ceramic lining continues underneath
  // the framed notices along the public aisle.
  for(const x of [3.152,9.453]){
    b(x,.053,2.953,.048,.873,6.56,jade,grid);
    b(x,.935,2.953,.073,.07,6.56,cream,china);
  }
  b(5.297,.815,3.829,.44,.037,.184,jade,metal);
  for(let j=0;j<2;j++)bottle(5.162+.116*j,.852,3.828,j?rust:green,.57);
  cyl(5.445,.852,3.828,.093,.122,cream,china);
  for(let j=0;j<6;j++)cyl(5.411+j*.012,.965,3.827,.009,.102+K.roll()*.046,honey,wood);
  // Pan rail and tea towel, facing the opening between galley and cart.
  b(3.238,1.787,2.398,.125,.046,1.842,steel,metal);
  for(let i=0;i<4;i++){
    const z=1.847+i*.352;
    b(3.266,1.287,z,.046,.511,.063,lead,metal);
    b(3.283,1.142,z,.047,.22,.166,i%2?tin:rust,metal);
  }
}

// An illustrated breakfast card on the return, angled to the pedestrian
// approach rather than blocking the lane with a pavement board.
function menu(K){
  const {b,emit}=K,a=-.756,x=9.366,z=6.811;
  const at=(u,v)=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)];
  function mark(mesh,u,y,v,w,h,d,c){
    const [X,Z]=at(u,v);
    emit(mesh,X,y,Z,w,h,d,c,mesh==='box'?metal:linen,a,.55,148);
  }
  for(const h of [1.204,2.061])b(9.407,h,6.677,.077,.056,.334,lead,metal);
  mark('box',0,.945,0,.787,1.351,.067,lead);
  mark('box',0,.986,.038,.718,1.266,.026,cream);
  mark('box',0,2.073,.058,.638,.134,.019,rust);
  if(MESH.inMedal){
    mark('inMedal',-.056,1.654,.058,.484,.354,.008,scarlet);
    mark('inMedal',-.056,1.703,.063,.393,.291,.008,chalk);
    mark('inMedal',-.033,1.741,.067,.197,.192,.008,yolk);
  }
  for(let i=0;i<4;i++){
    const y=1.122+i*.131;
    mark('box',-.087,y,.056,.367-.027*i,.033,.012,jade);
    mark('box',.212,y,.056,.103,.038,.012,i===1?scarlet:lead);
  }
  // Rivets, shutters and weathering at the most exposed steel jambs.
  for(const u of [3.115,9.486]){
    b(u,.371,6.689,.211,.096,.017,jade,metal);
    b(u,2.397,6.602,.25,.053,.119,tin,metal);
  }
  // Double-door cupboard and pivot fan above the pan rail.
  b(3.187,1.675,4.508,.136,.814,1.651,steel,metal);
  for(let i=0;i<2;i++){
    const v=4.103+.806*i;
    b(3.274,1.736,v,.054,.702,.766,celadon,metal);
    b(3.328,1.794,v+(i?-.28:.28),.061,.178,.033,tin,metal);
  }
  if(MESH.inIntake){
    b(3.317,1.733,5.798,.298,.069,.073,lead,metal);
    emit('inIntake',3.488,1.512,5.796,.459,.459,.095,lead,metal,PI/2,.4,148);
  }
}

// Horizontal rain hoods and enclosed balconies follow the vocabulary of
// Nanjichang. Room windows sit on the original back wall, so the slab edge,
// drying grille and upper hood all have different parallax from the pavement.
function sash(K,x,y,z,w,h,n,blind){
  const {b}=K;
  b(x,y,z,w,h,.075,lead,metal);
  b(x,y+.052,z+.041,w-.121,h-.103,.029,glaze,metal);
  const step=(w-.12)/n;
  for(let i=0;i<n;i++){
    const u=x+(i+.5-n*.5)*step;
    if(i===blind||i+1===blind&&n>3){
      b(u,y+.071,z+.072,step-.037,h-.174,.025,i===blind?chalk:putty,linen);
      for(const s of [-1,1])b(u+step*s*.328,y+.077,z+.091,.037,h-.19,.018,cream,linen);
    }else if((i+blind)%3===1){
      b(u,y+.068,z+.063,step-.025,h*.715,.022,[.139,.192,.19],metal);
    }
    if(i)b(u-.5*step,y+.033,z+.097,.041,h-.074,.058,tin,metal);
  }
  b(x,y+h*.761,z+.106,w-.079,.046,.071,tin,metal);
  b(x,y-.093,z+.102,w+.146,.095,.308,putty,stone);
  b(x,y+h,z+.083,w+.152,.077,.339,tin,metal);
}

function planter(K,x,y,z,w,col){
  const {b,emit,roll}=K;
  b(x,y,z,w,.215,.281,col,metal);
  b(x,y+.192,z,w+.064,.041,.319,shade(col,1.228),metal);
  b(x,y+.233,z,w-.042,.015,.23,brown,stone);
  for(let i=0;i<4;i++){
    const u=x+(i-1.5)*w*.248;
    if(MESH.inCourtLeaf)emit('inCourtLeaf',u,y+.217,z+.096,.344,.308+roll()*.409,.511,
      i%2?[.109,.297,.127]:[.196,.358,.069],8192|15,.553*i,.226,148);
    else emit('inBlade',u,y+.212,z+.104,.273,.396,.48,green,8192|15,.853*i,.216,148);
  }
}

// A split-system condenser stands off the tiles on two cantilever bars.
// Break up the repeating bays with a bench unit at street level and two
// higher units against the bedroom parapets, leaving the other bays open.
function air(K,x,y,z,k){
  const {b,emit}=K,clad=k?putty:chalk;
  for(const s of [-1,1]){
    b(x+s*.342,y-.092,z-.014,.063,.093,.617,lead,metal);
    b(x+s*.342,y-.331,z-.279,.062,.916,.045,lead,metal);
  }
  b(x,y,z,1.008,.631,.402,clad,metal);
  b(x+.328,y+.37,z+.209,.147,.062,.02,k?jade:scarlet,metal);
  b(x-.14,y+.042,z+.211,.572,.551,.027,lead,metal);
  if(MESH.inIntake)emit('inIntake',x-.144,y+.06,z+.264,.508,.508,.047,ink,metal,0,.473,148);
  for(let i=0;i<7;i++)b(x-.141,y+.099+i*.071,z+.29,.534,.014,.027,tin,metal);
  for(const dy of [.077,.156])b(x+.495,y+dy,z+.044,.187,.032,.043,ash,metal);
}

function bay(K,i){
  const {b}=K,y=5.06+i*3.2,x=4.958;
  const tray=[jade,ash,tin,putty,rust][i],width=[3.248,2.964,3.023,3.214,2.774][i];
  const h=i===2?1.941:1.763;
  // The stained edges follow the concrete sill, interrupted by recent repairs.
  b(4.985,y-.151,5.865,4.063,.143,.311,i===1?reds:putty,grid);
  b(4.985,y-.033,5.938,4.061,.041,.232,lead,metal);
  b(4.971,y+.022,5.813,3.961,.566,.043,i===3?putty:reds,grid);
  sash(K,x,y+.753,5.86,width,h,i===2?3:4,[2,3,-1,1,4][i]);

  // Two of the projected bays have thin horizontal grilles. One is a
  // continuous aluminium enclosure, another was repaired with a flat frame.
  const hBars=i===0||i===3, z=[6.89,6.321,6.772,6.528,6.143][i];
  const deep=z-5.823, w=width+.108, R=w*.5;
  b(x,y+.575,z-deep*.5,w+.12,.093,deep+.067,ash,metal);
  b(x,y+.85+h,z-deep*.5+.027,w+.178,.057,deep+.22,tray,metal);
  b(x,y+.782+h,z+.089,w+.178,.094,.058,tray,metal);
  for(const s of [-1,1]){
    const u=x+s*R;
    b(u,y+.641,z,.057,h+.234,.073,lead,metal);
    for(const dy of [.117,.933,1.57])b(u,y+.663+dy,z-deep*.5,.039,.042,deep,ash,metal);
    if(i!==4)b(u,y+.661,z-deep*.444,.039,h+.166,.048,tray,metal);
    b(u,y+.291,5.852,.079,.362,.109,lead,metal);
  }
  if(hBars){
    for(let j=0;j<10;j++)b(x,y+.733+j*.196,z+.022,w,.021,.033,tin,metal);
    for(const s of [-1,0,1])b(x+s*w*.257,y+.655,z,.024,h+.132,.028,tray,metal);
    if(!i){
      planter(K,4.198,y+.671,z-.211,1.129,redClay);
      planter(K,5.644,y+.671,z-.209,1.152,ash);
    }
  }else if(i===2){
    sash(K,x,y+.736,z,w,1.917,5,2);
    b(x,y+.623,z+.178,w+.159,.083,.071,celadon,metal);
  }else{
    const bars=i===1?16:11;
    for(let j=1;j<bars;j++)b(x+(j/bars-.5)*w,y+.654,z,.023,h+.161,.041,i===1?ash:tin,metal);
    for(const dy of [.151,.386,1.561])b(x,y+.679+dy,z+.029,w,.03,.039,tin,metal);
  }
  if(i===1||i===4)air(K,x+(i===1?1.182:-.786),y-.051,6.127,i===1);
  for(let j=0;j<5;j++){
    const u=x+(j-2)*.701;
    b(u,y+.462,z-deep*.5,.052,.108,deep+.071,steel,metal);
    b(u,y+.356-K.roll()*.131,5.844,.082,.107,.036,brown,metal);
  }
}

function porch(K,i){
  const {b,cyl}=K,y=5.06+i*3.2,x=8.309,side=i===2||i===4;
  sash(K,x,y+.197,5.882,1.892,2.372,3,[1,-1,2,1,0][i]);
  if(side){
    b(x,y,7.458,2.365,.872,.168,i===2?putty:celadon,grid);
    b(x,y+.869,7.458,2.396,.066,.244,tin,metal);
    sash(K,x,y+.967,7.447,2.369,1.854,4,i===2?1:3);
    b(x,y+2.854,7.515,2.377,.183,.186,ash,metal);
    return;
  }
  const z=i===3?7.302:7.464;
  b(x,y,z,2.375,.321,.178,i===1?redClay:putty,grid);
  b(x,y+.3,z,2.388,.077,.226,tin,metal);
  for(const h of [.477,1.014])b(x,y+h,z,2.446,.046,.079,tin,metal);
  for(let j=-6;j<=6;j++)b(x+j*.184,y+.366,z,.027,.683,.034,ash,metal);
  b(x,y+1.043,z,2.398,.067,.119,i===0?jade:tin,metal);
  if(i===1){
    // The rods are fixed to the returns below the original concrete slab.
    b(x,y+2.564,7.22,2.448,.038,.041,lead,metal);
    for(let j=0;j<4;j++){
      const u=7.536+j*.507,h=[1.173,.669,.711,1.319][j];
      b(u,y+2.556-h,7.219,.398,h,.041,[cream,reds,navy,chalk][j],linen);
      b(u,y+2.561-h,7.246,.39,.032,.017,tin,linen);
      for(const s of [-1,1])b(u+s*.122,y+2.527,7.22,.034,.076,.069,j?lead:yolk,metal);
    }
  }else if(i===3){
    planter(K,8.783,y+.001,6.942,.937,redClay);
    b(7.678,y+.08,6.504,.726,.94,.746,cream,metal);
    b(7.678,y+1.017,6.504,.747,.066,.761,steel,metal);
    cyl(7.678,y+1.081,6.501,.491,.023,lead);
  }else{
    // Baskets and an old timber shutter, visible from below the next balcony.
    planter(K,8.325,y+.377,7.214,1.44,lead);
    b(7.316,y+.022,6.528,.107,2.351,.996,brown,wood);
    for(let j=0;j<11;j++)b(7.383,y+.318+j*.162,6.557,.049,.071,.891,walnut,wood);
  }
}
const redClay=[.402,.135,.066];

function upstairs(K){
  const {b,cyl}=K;
  // Keep the original projecting return walls and each of the six slabs.
  // The half-height void over the kitchen contains its riser and condensers.
  b(6.305,3.299,5.757,6.706,19.206,.089,putty,grid);
  b(7.062,3.304,7.744,.139,20.111,.072,ash,grid);
  b(9.566,3.304,7.744,.143,20.111,.072,putty,grid);
  for(let j=0;j<5;j++){
    bay(K,j);
    porch(K,j);
  }
  // Rainwater, kitchen extract and sections of service conduit. Keep
  // both crossing power lines clear at 7.95 m above the original lane.
  for(const x of [3.069,6.844]){
    const r=x<4?.102:.075;
    cyl(x,3.313,6.005,r,19.258,x<4?ash:tin);
    for(let i=0;i<7;i++){
      b(x,3.566+i*3.071,5.887,.089,.048,.232,rust,metal);
      cyl(x,3.557+i*3.071,6.005,r+.022,.063,lead);
    }
  }
  b(4.586,3.387,6.176,2.253,1.208,.636,lead,metal);
  for(let i=0;i<8;i++)b(4.586,3.427+i*.143,6.514,2.121,.063,.052,steel,metal);
  air(K,6.348,3.7,6.136,false);
  b(8.327,3.324,6.386,2.333,1.582,.102,ash,grid);
  b(8.327,3.667,6.532,1.871,.813,.203,lead,metal);
  for(let j=0;j<4;j++)b(8.327+(j-1.5)*.438,3.732,6.634,.384,.687,.058,j===3?mist:glaze,metal);
  b(8.327,4.712,7.157,2.341,.149,.936,celadon,metal);
  b(4.981,20.94,5.875,4.102,.117,.253,ash,metal);
  for(const x of [4.013,5.801,8.319]){
    b(x,21.371,6.101,1.457,.71,.588,lead,metal);
    for(let j=0;j<4;j++)b(x,21.438+j*.159,6.428,1.36,.077,.096,tin,metal);
  }
  b(6.304,22.427,6.151,6.795,.157,1.051,ash,metal);
  b(6.304,22.586,6.935,6.688,.614,.11,putty,grid);
}

// The street generator records parked scooters as a 0.50 × 1.70 m rectangle.
// The tread, sidewall and hub use a shared, rounded profile along the axle.
export function ensureLaneWheel(){
  if(MESH.inLaneWheel)return;
  const faces=[],p=(i,r,d)=>[d,.5+r*sin(i*PI/9),r*cos(i*PI/9)];
  const profile=[[-.5,.002],[-.499,.374],[-.406,.465],[-.229,.5],[.229,.5],[.406,.465],[.499,.374],[.5,.002]];
  for(let i=0;i<18;i++)for(let j=1;j<profile.length;j++){
    const [l,h]=profile[j-1],[r,k]=profile[j],d=Math.hypot(k-h,r-l);
    const n=a=>[(h-k)/d,(r-l)*sin(a*PI/9)/d,(r-l)*cos(a*PI/9)/d];
    faces.push({P:[p(i,h,l),p(i,k,r),p(i+1,k,r),p(i+1,h,l)],N:[n(i),n(i),n(i+1),n(i+1)]});
  }
  lay('inLaneWheel',faces);
}

export function scooter(D,row,f,K,x=8.097,z=8.294,style=0){
  const {b,emit,cyl}=K;
  const paint=[jade,scarlet,navy,putty,ink][style],trim=[celadon,reds,lead,cream,ash][style];
  // Retain the original steel deck as the low central frame.
  const [X,Z]=f.at(x,z);
  D.set([X,f.y+.182,Z,f.a,.364,.074,1.073,metal,...lead,.644],row);
  ensureLaneWheel();
  for(const s of [-1,1]){
    const v=z+s*.598;
    emit('inLaneWheel',x,-.052,v,.118,.445,.445,ink,metal,0,.75,97);
    emit('inLaneWheel',x,.027,v,.145,.286,.286,tin,metal,0,.55,97);
    emit('inLaneWheel',x,.068,v,.154,.202,.202,lead,metal,0,.53,97);
    b(x+.095*s,.125,z+.573,.031,.582,.057,tin,metal);
    b(x+.148*s,.113,z-.47,.044,.115,.431,ash,metal);
    b(x+.177*s,.849,z+.383,.139,.058,.061,ink,metal);
    cyl(x+.158*s,.896,z+.398,.016,.123,tin);
    emit('inSeat',x+.162*s,.982,z+.401,.116,.065,.032,ink,metal);
    emit('inSeat',x+.162*s,.989,z+.38,.091,.05,.009,tin,metal);
    emit('inSeat',x+.14*s,.521,z-.736,.071,.048,.066,yolk,metal);
  }
  emit('inSeat',x,.267,z-.336,.438,.361,.848,paint,metal);
  emit('inSeat',x,.588,z-.333,.391,.131,.781,ink,linen);
  emit('inSeat',x,.359,z+.575,.283,.129,.435,trim,metal);
  emit('inSeat',x,.213,z+.382,.397,.506,.127,paint,metal);
  emit('inSeat',x,.41,z+.456,.351,.353,.146,trim,metal);
  cyl(x,.711,z+.408,.048,.151,ash);
  emit('inSeat',x,.793,z+.416,.295,.162,.166,paint,metal);
  emit('inSeat',x,.807,z+.489,.197,.119,.063,cream,china);
  b(x,.448,z-.765,.186,.076,.031,scarlet,metal);
  b(x,.326,z-.78,.165,.102,.022,chalk,metal);
  if(style===0||style===2){
    // Clip-on breakfast delivery box, narrower than the original footprint.
    b(x,.709,z-.559,.424,.216,.391,style?navy:rust,metal);
    b(x,.925,z-.556,.441,.049,.406,style?putty:scarlet,metal);
    b(x,.767,z-.763,.332,.043,.019,cream,metal);
    for(const s of [-1,1])b(x+s*.218,.847,z-.557,.022,.029,.31,cream,metal);
  }else{
    // Passenger grab rail, a small carrier and an optional locking top case.
    for(const s of [-1,1]){
      b(x+s*.194,.617,z-.569,.021,.023,.406,tin,metal);
      b(x+s*.194,.52,z-.686,.024,.112,.021,tin,metal);
    }
    b(x,.614,z-.759,.403,.026,.03,tin,metal);
    if(style===4){
      emit('inSeat',x,.67,z-.614,.451,.268,.387,lead,metal);
      b(x,.764,z-.802,.303,.054,.03,scarlet,metal);
    }
  }
  for(const s of [-1,1]){
    b(x+s*.099,.569,z+.497,.052,.076,.036,yolk,metal);
    b(x+s*.214,.456,z-.31,.021,.028,.343,tin,metal);
  }
}

export function teaNeighbour(w,batches,start){
  const f=w.interiors.find(t=>t.type==='tea');
  if(!f)return start;
  const host=survey(w,f);
  if(!host)return start;
  const K=kit(f,133,{biome:'city',type:'cafe',frontEdge:-Infinity,H:3.14,accent:jade});
  awning(w.data,host,K);
  breakfast(K);menu(K);
  upstairs(K);
  if(host.scooter!=null){
    // The breakfast bay is 20 mm below its shop sill. Reuse the batch
    // for the frame and wheels and align the tread to that asphalt.
    const bay={...f,y:f.y+.032},bike=kit(bay,134,{frontEdge:-Infinity,H:-1});
    scooter(w.data,host.scooter,bay,bike);
    for(const [key,g] of bike.groups){
      if(K.groups.has(key))K.groups.get(key).rows.push(...g.rows);
      else K.groups.set(key,g);
    }
  }
  w.breakfastShop=true;
  const [x,z]=f.at(6.304,4.506);
  for(const {mesh,near,rows} of K.groups.values()){
    w.draws.push({mesh,near,first:start/12,count:rows.length/12,x,y:f.y+11.52,z,r:13.42,tenant:true});
    batches.push(rows);start+=rows.length;
  }
  return start;
}
