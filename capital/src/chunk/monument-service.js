// Pond Optics. Park path at the west edge of the Exchange arcade.
// Precedents: the pale timber, deep blue fitting area and open windows at
// Cight Eyewear, Seoul, and the component displays in studio LETTAR's Zeus.
// https://curatedoptics.com/cight-eyewear-seouls-minimalist-atelier-that-celebrates-the-art-of-process/
// https://www.archdaily.com/1019987/zeus-eyewear-studio-lettar
// This smaller shop specializes in fitting and repairs. There is no exam room.
import {lay,MESH} from '../meshes.js';
import {quad,box} from './under-base.js';
import {frame} from './room-sites.js';
import {kit,metal,wood,tile,brass,stone,linen,china,ink,paper,steel,
  mist,honey,bronze,rust,porcelain,walnut,lamp,shade} from './room-kit.js';
import {register} from './property.js';
const {PI,sin,cos}=Math;
const slate=[.054,.088,.108],indigo=[.033,.093,.206],ash=[.59,.402,.203],
  barley=[.723,.568,.352],clay=[.326,.099,.042],black=[.013,.017,.021],
  cream=[.753,.698,.583],copper=[.433,.204,.084],sea=[.051,.263,.231],
  cloud=[.518,.597,.624],white=[.859,.882,.831],blue=[.481,.8,.93];

// A real pair is around 145 mm across. Closed front and rear surfaces
// keep the lenses clear against the backlight. Shared front for the sign.
function frames(){
  if(MESH.inPanto)return;
  for(const square of [false,true]){
    const F=[],n=12;
    for(const s of [-1,1]){
      const at=(i,j,k)=>{
        const a=i*PI*2/n,p=t=>square?Math.sign(t)*Math.sqrt(Math.abs(t)):t;
        return [s*.246+(.221-j*.043)*p(cos(a)),.5+(.488-j*.091)*p(sin(a)),.438+.057*k];
      };
      for(let i=0;i<n;i++)for(const k of [-1,1]){
        const Q=j=>[at(i,j,k),at(i+1,j,k)];
        quad(F,[...Q(0),...Q(1).reverse()],[0,0,k]);
        const a=(i+.5)*PI*2/n,j=k>0?0:1;
        quad(F,[at(i,j,-1),at(i+1,j,-1),at(i+1,j,1),at(i,j,1)],[k*cos(a),k*sin(a),0]);
      }
      const x=s*.47;
      box(F,x-.027,.563,.391,x+.027,.713,.482);
      box(F,x-.015,.574,-.448,x+.015,.68,.401);
      box(F,x-.015,.115,-.493,x+.015,.655,-.435);
    }
    box(F,-.058,.626,.398,.058,.735,.481);
    lay(square?'inRectangle':'inPanto',F);
  }
}

function shell(K){
  const {b,cyl,lit,emit,plaque}=K;
  // Found the shop over the shallow park slope. Three low approach
  // grades land on the west walk at x=-83.74. No cut into the arcade.
  b(0,-.602,-.304,8.1,.602,7.808,[.31,.314,.297],tile|64);
  for(let j=0;j<3;j++){
    const height=.348-j*.056;
    for(let i=-2;i<=2;i++)b(i*.97,-.35,4.158+j*1.107,.965,height,1.104,shade(mist,.85+.051*((i+j+2)%3)),stone);
    for(const x of [-2,2])b(x,height-.348,4.651+j*1.107,.622,.008,.042,copper,brass);
  }
  b(0,3.143,-.304,8.124,.249,7.862,cream,stone);
  b(0,3.368,-.069,8.411,.133,8.606,ink,metal);
  b(0,3.49,-.072,8.472,.047,8.651,copper,brass);
  for(const q of [-1,1]){
    const x=q*3.939;
    // High sidelights to the repair rooms and an open return by the bench.
    b(x,0,-2.412,.222,1.695,3.492,cream,stone);
    b(x,2.662,-2.412,.222,.481,3.492,cream,stone);
    b(x,0,-3.704,.267,3.141,.996,slate,stone);
    b(x,0,-.834,.24,3.143,.393,slate,stone);
    for(const z of [-3.184,-2.46,-1.731,-1.037])b(x,1.69,z,.115,.977,.039,ink,metal);
    b(x,1.651,-2.124,.284,.066,2.359,steel,metal);
    b(x,0,1.482,.222,q===1?.598:2.671,4.233,cream,stone);
    b(x,2.676,1.482,.222,.467,4.233,cream,stone);
    for(const z of [-.534,.711,2.109,3.412])b(x,.588,z,.133,2.113,.053,slate,metal);
    b(x,0,3.378,.233,3.143,.445,slate,metal);
    if(q>0)b(x,.562,1.473,.322,.073,4.13,steel,metal);
    // A bronze grille shields the west showcases, not the door.
    b(2.49*q,0,3.491,2.682,.453,.219,slate,stone);
    b(2.49*q,.417,3.49,2.731,.063,.344,ash);
    b(2.49*q,2.622,3.49,2.701,.524,.22,slate,metal);
    for(const a of [1.14,2.882,3.792])b(a*q,.004,3.491,.079,2.934,.184,ink,metal);
    for(let j=0;j<6;j++)b((3.05+j*.134)*q,.48,3.609,.041,2.131,.127,copper,brass,.36*q);
    b(q*1.029,.004,3.486,.142,2.718,.287,slate,metal);
    b(q*1.029,.741,3.687,.036,.864,.078,bronze,brass);
    b(2.763*q,2.776,3.601,2.523,.022,.052,bronze,brass);
    lit(q*1.034,2.519,4.073,.913,.037,.061,lamp,2.267);
    b(q*3.977,2.485,3.819,.102,.163,.902,slate,metal);
    b(q*3.929,0,3.624,.126,3.19,.133,copper,brass);
  }
  b(0,2.564,3.495,2.268,.578,.249,slate,metal);
  b(0,2.557,3.967,8.182,.125,.871,ink,metal);
  b(0,2.647,4.371,8.214,.068,.059,copper,brass);
  b(0,2.635,3.98,2.713,.68,.123,indigo,metal);
  plaque(.337,2.729,4.047,1.886,10,white);
  emit('inPanto',-.881,2.844,4.066,.769,.263,.043,barley,brass);
  // A framed optical trade mark and short brass screening rails face
  // the bindery lane. Keep the opposite pond windows unobstructed.
  b(-4.089,.336,1.369,.087,2.156,3.04,slate,metal);
  b(-4.14,.412,1.369,.038,1.981,2.88,indigo,metal);
  emit('inPanto',-4.214,1.179,1.369,1.848,.721,.098,barley,brass,-PI/2);
  for(let i=0;i<4;i++)b(-4.184,.663+i*.107,1.371,.033,.028,1.129+i*.196,copper,brass);
  lit(-4.229,2.376,1.37,.041,.038,2.811,lamp,1.962);
  for(const z of [-3.922,3.131]){
    cyl(-4.111,.052,z,.096,3.338,steel);
    for(const y of [.095,1.371,2.565])cyl(-4.111,y,z,.139,.051,copper,brass);
  }
  // Rear service hatch opens onto the paved spur along the arcade.
  b(-1.222,0,-4.099,5.221,3.143,.218,cream,stone);
  b(3.336,0,-4.099,.981,3.143,.218,cream,stone);
  b(2.116,0,-4.099,1.458,.764,.218,slate,metal);
  b(2.116,1.638,-4.099,1.458,1.506,.218,slate,metal);
  b(2.116,.751,-4.030,1.613,.071,1.215,steel,metal);
  for(const x of [1.413,2.818])b(x,.816,-4.103,.077,.847,.288,bronze,brass);
  lit(2.115,1.66,-4.217,1.197,.043,.019,blue,1.96);
  b(2.115,2.146,-4.417,1.918,.078,.821,ink,metal);
  for(let j=0;j<6;j++)b(2.124,1.742+j*.063,-4.215,1.371,.049,.04,steel,metal);
  // A runoff channel follows the hatch. The landing eases down from
  // 10.28 m at the wall to 10.11 m at the edge of the service lawn.
  for(let j=0;j<4;j++){
    const y=-.063-j*.052;
    for(let i=-1;i<=1;i++)b(2.115+i*.832,y-.391,-4.694-j*.959,.819,.391,.947,
      shade(mist,.712+.061*((i+j+1)%3)),stone);
  }
  b(2.117,-.064,-4.463,2.281,.015,.171,ink,metal);
  for(let j=0;j<25;j++)b(1.026+.091*j,-.043,-4.461,.049,.009,.158,steel,metal);
  // A packaged roof ventilator, with a pair of guarded fans.
  b(-1.978,3.531,-2.347,1.768,.457,.841,steel,metal);
  for(const x of [-2.359,-1.582]){
    cyl(x,3.979,-2.346,.694,.064,ink);
    for(let i=0;i<6;i++)b(x,4.042,-2.346,.024,.011,.62,mist,metal,i*PI/6);
  }
  for(let j=0;j<4;j++)b(-1.969,3.598+j*.092,-1.914,1.5,.049,.062,ink,metal);
}

function salon(f,K){
  const {b,emit,cyl,lit}=K;
  const pair=(x,y,z,i,turn)=>emit(i%2?'inPanto':'inRectangle',x,y,z,.147,i%2?.053:.046,.137,
    [ink,copper,indigo,rust,black,sea][i%6],i%2?metal:brass,turn);
  // Warm-lit frame rails and felted stock drawers.
  b(-3.648,.023,1.373,.337,2.618,3.494,barley);
  b(-3.527,0,1.367,.637,.777,3.519,ash);
  for(let i=0;i<6;i++){
    const z=.003+i*.546;
    b(-3.197,.136,z,.031,.542,.525,shade(ash,.921+.077*(i%3)));
    b(-3.161,.551,z,.064,.026,.171,bronze,brass);
  }
  for(let i=0;i<6;i++){
    const y=.762+i*.329;
    b(-3.347,y,1.376,.501,.046,3.502,cream,china);
    if(i)lit(-3.231,y-.017,1.352,.022,.019,3.401,lamp,1.927);
    if(i===5)break;
    for(let j=0;j<8;j++){
      if((j*13+i*5)%17===6)continue;
      const z=-.119+j*.431;
      b(-3.28,y+.046,z,.182,.044,.232,j%3===0?mist:porcelain,linen);
      pair(-3.274,y+.09,z,i*3+j,PI/2+.269*(K.roll()-.5));
    }
  }
  f.mark('illuminated frame display',-3.067,1.54,1.521);
  // Front pedestal, window samples and open case.
  b(-2.372,.061,2.723,.774,.815,.618,indigo,metal);
  b(-2.372,.876,2.723,1.121,.046,.682,paper,stone);
  for(let i=0;i<3;i++){
    const x=-2.746+i*.383,h=.086+i*.097;
    cyl(x,.921,2.761,.22,h,ash,wood);
    pair(x,.921+h,2.763,2+i,-.254+i*.221);
  }
  // Consultation area. A deep blue inset holds both swivel chairs
  // clear of the central through aisle.
  b(2.391,.006,1.417,2.507,.016,3.321,indigo,linen);
  b(2.52,.022,1.419,.711,.679,.372,ash);
  b(2.52,.699,1.419,1.554,.076,.864,barley);
  for(const q of [-1,1]){
    const z=1.419+q*.902;
    cyl(2.615,.022,z,.441,.034,ink);
    cyl(2.615,.056,z,.07,.402,bronze,brass);
    emit('inSeat',2.615,.405,z,.537,.115,.513,clay,linen);
    emit('inSeat',2.615,.478,z+q*.227,.533,.473,.132,clay,linen);
    pair(2.51,.778,1.419+q*.188,q===1?1:4,PI*(q+1)/2);
  }
  b(2.159,.775,1.39,.422,.032,.235,indigo,linen);
  pair(2.14,.808,1.372,5,-.197);
  cyl(2.963,.776,1.274,.21,.033,copper,brass);
  cyl(2.963,.807,1.274,.019,.262,copper,brass);
  emit('inSeat',2.963,.979,1.274,.263,.386,.058,copper,brass);
  emit('inSeat',2.963,1.002,1.307,.224,.349,.012,cloud,metal);
  K.pendant(2.44,1.798,3.14,1.419,1);
  f.mark('fitting mirror',2.011,1.444,.806);
  for(const x of [-2.052,2.052]){
    b(x,3.036,1.264,.135,.104,3.735,ink,metal);
    lit(x,3.012,1.264,.079,.025,3.498,lamp,2.311);
  }
  K.plant(3.317,.02,2.741,.799,sea);
}

function workshop(f,K){
  const {b,lit,cyl,emit,print}=K;
  // Continuous pass-through and high clear panes either side of a staff
  // doorway. The task lighting stays visible to the customer.
  for(const s of [-1,1]){
    b(s*2.463,0,-.662,2.733,1.029,.143,slate,metal);
    b(s*2.465,2.26,-.662,2.738,.882,.142,ash);
    b(s*2.463,1.023,-.662,2.804,.051,.308,barley);
    b(s*1.074,0,-.659,.093,2.444,.186,ink,metal);
    for(const i of [2.31,3.636])b(s*i,1.073,-.665,.043,1.22,.063,ink,metal);
    b(s*2.526,2.956,-2.036,.119,.182,2.164,steel,metal);
    lit(s*2.526,2.914,-2.036,.091,.044,2.051,blue,2.424);
  }
  b(0,2.433,-.659,2.211,.709,.186,slate,metal);
  emit('inRectangle',0,2.622,-.531,.769,.241,.083,bronze,brass);
  // Frame heater, inspection microscope and a small hand tool rail.
  K.counter(-1.245,-3.562,4.997,.652,.862,ash,white);
  b(-2.671,.862,-3.530,.519,.047,.417,slate,metal);
  cyl(-2.673,.909,-3.492,.293,.136,steel);
  cyl(-2.673,1.045,-3.492,.234,.011,black);
  for(let i=0;i<3;i++)b(-2.745+.074*i,1.055,-3.492,.018,.009,.141,copper,brass);
  b(-1.618,.862,-3.506,.52,.039,.337,indigo,linen);
  emit('inPanto',-1.603,.903,-3.485,.149,.057,.135,clay,metal);
  cyl(-1.801,.907,-3.609,.038,.581,steel);
  b(-1.674,1.416,-3.555,.268,.074,.142,ink,metal);
  cyl(-1.567,1.214,-3.489,.124,.337,white,china);
  cyl(-1.567,1.167,-3.489,.084,.085,steel);
  for(const x of [-1.592,-1.533]){
    cyl(x,1.541,-3.458,.038,.118,ink);
    cyl(x,1.649,-3.458,.052,.042,black);
  }
  b(-2.24,1.227,-3.966,2.491,.713,.048,barley);
  for(let i=0;i<8;i++){
    const x=-3.247+i*.159;
    b(x,1.348,-3.919,.054,.213,.041,i%3?ink:clay,metal);
    b(x,1.551,-3.921,.017,.219,.024,steel,metal);
    b(x,1.483,-3.898,.091,.025,.057,copper,brass);
  }
  for(let i=0;i<2;i++){
    b(-2.129,1.945+i*.378,-3.815,2.883,.059,.277,ash);
    for(let j=0;j<6;j++){
      const x=-3.325+j*.445,h=2.004+i*.378;
      b(x,h,-3.822,.382,.245,.252,j%3?slate:sea,metal);
      b(x,h+.096,-3.690,.167,.067,.018,paper,linen);
    }
  }
  // Removable covers are stored above the benches, clear of knee space.
  b(-3.772,.784,-2.022,.091,.632,1.532,ash);
  for(let i=0;i<5;i++){
    const z=-2.598+i*.282;
    b(-3.709,.889,z,.058,.351,.191,i%3?slate:sea,metal);
    b(-3.676,1.139,z,.019,.064,.106,paper,linen);
  }
  f.mark('repair microscope',-1.563,-3.318,.9);
  // Bench edger with sliding viewing hood, tracer and box for lens blanks.
  b(.277,.864,-3.586,1.171,.618,.631,white,china);
  b(.114,1.047,-3.246,.704,.382,.072,ink,metal);
  b(.123,1.094,-3.204,.58,.278,.026,slate,metal);
  b(.136,1.107,-3.174,.464,.043,.045,steel,metal);
  lit(.68,1.185,-3.264,.243,.159,.021,blue,1.108);
  for(let j=0;j<3;j++)b(.603+j*.079,1.075,-3.247,.048,.047,.039,j===2?sea:clay,metal);
  print(.359,1.625,-3.956,1.326,1.246,sea,0,1);
  f.mark('lens edging station',.359,-3.201,1.123);
  K.counter(3.484,-2.692,.609,2.193,.864,ash,cloud);
  for(const j of [-1,1]){
    b(3.473,.865,-2.689+j*.44,.383,.311,.716,indigo,metal);
    b(3.472,1.176,-2.689+j*.44,.395,.06,.731,mist,metal);
    b(3.266,.951,-2.689+j*.44,.049,.081,.318,paper,linen);
  }
  b(2.269,.824,-4.155,.427,.211,.396,clay,linen);
  b(2.27,1.036,-4.155,.273,.007,.219,paper,linen);
  for(const x of [2.107,2.433])b(x,.824,-4.155,.033,.216,.408,bronze,brass);
  f.mark('courier handover',2.115,-4.510,.822);
}

export function monumentService(world,batches,start){
  if(world.pondOptics)return start;
  const f=frame(-76.81,10.34,6802.13,-PI/2);
  const S={biome:'monument',type:'optics',offset:0,variant:1,flip:1,accent:indigo,H:3.153,frontEdge:3.419};
  Object.assign(f,{type:S.type,title:'Pond Optics',layout:'Frame salon and glazing room',
    volume:{center:0,w:8.1,H:3.55,back:-4.208},keys:['optics','eyewear','glazing'],looks:[],
    route:[[0,7.96],[0,5.222],[0,3.11],[0,.63],[0,-2.088]]});
  register(f,'monument',f.title,S);
  const K=kit(f,2,S);
  frames();shell(K);salon(f,K);workshop(f,K);
  for(const u of [-1.832,1.832])for(const v of [-2.112,1.622]){
    K.point(u,2.761,v,4.731,v<0?[.848,.918,1]:[1,.893,.749],v<0?2.751:2.313);
  }
  f.lights=new Float32Array(K.lamps);
  delete f.mark;
  for(const [key,u,v,h,a,pitch,fov] of [
    ['optics',0,7.96,1.65,0,-4,68],
    ['eyewear',.12,2.904,1.529,59,8,75],
    ['glazing',.176,-1.946,1.513,49,13,77],
    ['fitdesk',.221,.203,1.46,-117,13,65],
    ['lensdrop',1.006,-6.598,1.467,-154,7,65],
    ['pondside',-6.31,8.205,1.78,-37.6,-3,60]
  ]){
    const [x,z]=f.at(u,v);
    const shot={x,y:f.y+h,z,yaw:a-90,pitch,fov,dist:0,mood:'day',indoor:true};
    world.shotsExtra[key]=shot;
    world.walkSpots.push(shot);
    if(!f.keys.includes(key))f.looks.push({id:key,key});
  }
  world.pondOptics=true;
  world.interiors.push(f);
  world.places.push([f.title,...f.at(0,4.97),'optics']);
  for(const {mesh,near,rows} of K.groups.values()){
    world.draws.push({mesh,near,first:start/12,count:rows.length/12,x:f.x,y:f.y+1.731,z:f.z,r:8.11,tenant:true});
    batches.push(rows);
    start+=rows.length;
  }
  return start;
}
