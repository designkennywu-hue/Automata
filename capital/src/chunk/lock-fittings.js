import {lockDining} from './lock-dining.js';
// The rental and the watch office share a structure, with independent
// public doors and separate circulation along the canal elevation.
import {metal,ink,glow,bronze,brass,china,tile,stone,plaster,wood,linen,walnut,honey,mist,steel,paper,porcelain,shade} from './room-kit.js';
import {lay,MESH} from '../meshes.js';
import {tube} from './under-base.js';
const jade=[.025,.144,.128],ochre=[.661,.234,.065],ash=[.487,.279,.131],
  sage=[.148,.292,.234],cream=[.727,.599,.417],amber=[1,.736,.464],navy=[.031,.087,.115];
function rails(){
  if(MESH.inLockTap)return;
  const tap=[],spring=[];
  tube(tap,[[0,0,0],[0,.264,0],[0,.31,.043],[0,.31,.174],[0,.27,.215],[0,.215,.215]],.017,9);
  lay('inLockTap',tap);
  const points=[];
  for(let i=0;i<201;i++){
    const a=i*.31416;
    points.push([.036*Math.sin(a),-.00119*i,.036*Math.cos(a)]);
  }
  tube(spring,points,.007,4);lay('inLockHose',spring);
}
function sink(K,x,y,v){
  K.b(x,y,v,.591,.016,.413,steel,metal);
  K.b(x,y+.015,v,.546,.004,.358,ink,metal);
  K.b(x,y+.018,v,.513,.004,.321,mist,metal);
  K.cyl(x,y+.022,v,.071,.004,ink,metal);
  K.emit('inLockTap',x,y,v-.245,1,1,1,steel,metal,0,.76,48);
  K.b(x+.074,y+.118,v-.24,.122,.029,.03,mist,metal);
}
function panel(K,x,v,w,h,c){
  K.b(x,.01,v,w,.097,.523,ink,metal);
  K.b(x,.105,v,w+.035,h-.168,.59,c,wood);
  if(h!==.894)K.b(x,h-.064,v,w+.058,.064,.634,porcelain,stone);
  for(let i=0;i<3;i++){
    K.b(x,.132+i*(h-.211)/3,v+.305,w-.021,(h-.211)/3-.01,.027,shade(c,1.04));
    K.b(x,.282+i*(h-.211)/3,v+.339,.263,.027,.028,bronze,brass);
  }
}
function home(K,E){
  const {b,lit,cyl,emit}=K;
  // The front door leads to the eating room. The bedroom is screened
  // from the desk. The same service wall carries sinks on opposite sides.
  b(6.641,.008,2.035,.115,3.072,3.523,ash);
  for(let i=0;i<9;i++)b(6.57,.293,.459+i*.39,.038,2.526,.042,walnut);
  b(10.02,.008,.219,3.274,3.072,.134,cream,plaster);
  b(10.031,.009,-3.429,3.246,3.071,.036,jade,tile);
  b(8.457,.008,-2.647,.141,3.073,1.62,cream,plaster);
  b(8.457,.008,-.169,.141,3.073,.661,cream,plaster);
  b(8.457,2.189,-1.168,.14,.894,1.351,ash);
  b(8.352,.009,-2.615,.043,2.261,1.471,ash);
  b(8.314,.891,-2.063,.037,.383,.036,bronze,brass);
  // Ceramic wet room, shower rail, drain, wall cabinet and laundry bin.
  b(10.073,.008,-1.636,3.062,.009,3.538,mist,tile);
  panel(K,9.16,-3.023,1.047,.818,jade);sink(K,9.16,.818,-3.03);
  b(9.16,1.195,-3.371,.914,1.026,.089,bronze,brass);
  b(9.16,1.229,-3.321,.848,.949,.017,mist,metal);
  lit(9.16,2.263,-3.242,.941,.021,.093,[1,.937,.79],1.722);
  b(10.268,.02,-2.89,.059,1.88,1.115,steel,metal);
  b(10.382,.023,-2.448,.061,.013,1.648,ink,metal);
  cyl(11.032,.83,-3.343,.034,1.267,steel);
  b(11.032,2.081,-3.117,.034,.041,.456,steel,metal);
  cyl(11.032,2.039,-2.917,.272,.052,steel);
  b(11.032,.893,-3.328,.344,.073,.104,steel,metal);
  cyl(10.917,.854,-3.269,.056,.12,bronze,brass);
  emit('inLockHose',11.11,1.267,-3.238,1,1.33,1,steel,metal,0,.2,28);
  b(11.19,.018,-.276,.428,.743,.206,porcelain,china);
  cyl(11.19,.019,-.552,.384,.379,porcelain,china);
  emit('inStool',11.19,.391,-.552,.415,.056,.569,mist,china);
  cyl(11.19,.761,-.261,.066,.008,steel);
  for(let j=0;j<3;j++)b(9.622,.58+j*.113,-.027,.619,.112,.284,j===1?sage:paper,linen);
  b(9.621,.537,-.033,.756,.041,.344,walnut);
  // Kitchen and pass. Staff can leave a dinner without entering the home.
  for(let i=0;i<4;i++){
    const x=5.472+i*.69;
    panel(K,x,-3.077,.654,.894,jade);
    b(x,1.618,-3.236,.674,.871,.393,ash);
    b(x,1.634,-3.029,.637,.84,.022,shade(ash,.927));
    b(x+.211,1.691,-3.008,.034,.133,.026,bronze,brass);
  }
  b(6.507,.83,-3.077,2.764,.064,.634,porcelain,stone);
  b(6.502,1.226,-3.425,2.727,.753,.04,paper,tile);
  lit(6.512,1.593,-3.091,2.669,.021,.051,amber,1.58);
  sink(K,7.53,.894,-3.059);
  b(5.88,.896,-3.046,.918,.022,.526,ink,metal);
  for(let j=0;j<2;j++){
    const x=5.672+j*.421;
    cyl(x,.919,-3.045,.303,.007,jade);
    cyl(x,.927,-3.045,.292,.005,ink);
    if(j)continue;
    cyl(x,.932,-3.044,.219,.158,steel);
    cyl(x,1.09,-3.044,.243,.025,sage);
    cyl(x,1.115,-3.044,.055,.042,ink);
    b(x-.211,1.041,-3.044,.267,.04,.038,ink,metal);
  }
  K.bottle(6.811,.894,-3.211,jade,.807);
  K.bottle(6.974,.894,-3.239,ochre,.948);
  b(8.108,.01,-2.924,.48,1.831,.722,mist,metal);
  for(const [y,h] of [[.04,1.155],[1.225,.596]]){
    b(8.108,y,-2.526,.467,h,.075,porcelain,metal);
    b(7.972,y+.097,-2.451,.03,h*.487,.065,steel,metal);
  }
  b(2.153,.009,-2.861,.851,1.339,.934,ink,metal);
  b(2.153,.101,-2.367,.788,1.195,.065,sage,metal);
  b(2.153,.412,-2.323,.624,.609,.027,steel,metal);
  b(2.153,.69,-2.282,.314,.041,.057,bronze,brass);
  // Matching external insulated door. The lane stays clear below the lip.
  E.b(2.175,.47,-3.772,1.021,.779,.143,ink,metal);
  E.b(2.175,.51,-3.862,.943,.699,.071,sage,metal);
  E.b(2.175,.886,-3.907,.632,.049,.036,bronze,brass);
  E.b(2.175,.426,-3.956,1.145,.072,.54,steel,metal);
  E.lit(2.519,1.099,-3.907,.113,.045,.019,[.163,.881,.636],1.8);
  // Dining nook and the operator's own bench face different views.
  lockDining(K);
  b(2.878,.702,3.366,2.341,.062,.72,ash);
  for(const x of [1.862,3.861])b(x,.009,3.391,.065,.692,.617,walnut);
  b(2.445,.764,3.411,.399,.034,.235,ink,metal);
  b(2.445,.795,3.389,.077,.304,.072,steel,metal);
  b(2.445,.927,3.337,.899,.528,.055,ink,metal);
  lit(2.445,.953,3.297,.853,.476,.013,[.03,.081,.11],1.337);
  // Elevation with signal gantries, paired lock gates and level traces.
  for(let i=0;i<13;i++){
    const u=2.119+i*.049;
    b(u,1.106,3.287,.002,.26,.004,[.079,.161,.211],metal);
    lit(u,1.007,3.282,.037,.013+.039*Math.cos(.7*i)**2,.008,i===3?amber:sage,2.121);
  }
  for(const s of [-1,1]){
    const x=2.477+s*.177;
    lit(x-.087*s,1.133,3.278,.161,.139,.008,[.054,.211,.231],1.661);
    lit(x,1.107,3.279,.029,.262,.008,[.22,.634,.54],1.352);
    lit(x,1.327,3.276,.019,.019,.006,s===-1?amber:[.132,.743,.453],1.91);
    for(let i=0;i<4;i++)lit(x-.09*s,1.146+i*.034,3.271,.127,.008,.005,[.094,.394,.353],1.61);
  }
  lit(2.363,1.365,3.281,.663,.013,.006,mist,1.793);
  for(let i=0;i<6;i++)lit(2.196-.007*i,1.12+i*.038,3.278,.082-.011*i,.013,.006,amber,1.419);
  b(1.666,1.426,-1.244,.076,.968,1.997,walnut);
  for(let i=0;i<3;i++){
    const z=-1.87+i*.638;
    b(1.721,1.489,z,.042,.843,.58,i===1?ochre:jade,linen);
    for(let j=0;j<7;j++)b(1.755,1.608+.091*j,z+.066*Math.sin(i+j*.641),.017,.056,.321-.045*Math.cos(j),j===5?ochre:cream,wood);
  }
  b(2.531,.769,3.194,.562,.022,.181,ink,metal);
  for(let i=0;i<4;i++)b(2.536,.793,3.133+.038*i,.526,.004,.027,steel,metal);
  K.stool(2.633,2.513,.454,.487);
  K.mug(3.692,.766,3.326,porcelain);
  b(3.36,.766,3.276,.238,.064,.244,navy,metal);
  cyl(3.36,.831,3.276,.057,.135,steel);
  cyl(3.36,.964,3.276,.093,.057,ink);
  K.books(1.867,.766,3.436,3);
}
function shift(K){
  const {b,cyl,lit,emit}=K;
  // Watch change. Keep the entrance, the console turn and the window
  // edge free. Parts are issued and returned to the west bench.
  for(let i=0;i<4;i++){
    const x=-10.981+i*1.259;
    b(x,.015,-3.138,1.243,.112,.51,ink,metal);
    b(x,.127,-3.12,1.239,2.267,.57,steel,metal);
    for(let j=0;j<2;j++){
      const u=x-.303+j*.609;
      b(u,.177,-2.821,.591,2.151,.033,j?navy:jade,metal);
      for(let m=0;m<6;m++)b(u,1.928+.039*m,-2.798,.351,.021,.023,ink,metal);
      b(u,1.477,-2.795,.173,.081,.018,porcelain,linen);
      b(u+.17,1.024,-2.778,.03,.243,.066,bronze,brass);
    }
    emit('inStool',x,2.392,-3.051,.344,.147,.393,i===2?paper:ochre,metal);
    b(x,2.402,-2.914,.274,.024,.233,i===2?paper:ochre,metal);
  }
  b(-11.211,.897,.299,.709,.072,4.622,ash);
  for(let i=0;i<4;i++){
    const z=-1.441+i*1.14;
    b(-11.282,.049,z,.561,.848,1.093,navy,metal);
    for(let j=0;j<6;j++){
      b(-10.987,.103+j*.128,z,.045,.117,1.049,j%2?steel:mist,metal);
      b(-10.958,.144+j*.128,z,.036,.028,.497,ink,metal);
    }
    b(-11.548,1.029,z,.076,1.24,1.099,jade,metal);
    for(let j=0;j<5;j++){
      const u=z-.404+j*.199,H=1.74+.067*Math.sin(j*5+i);
      b(-11.451,H,u,.167,.019,.029,steel,metal);
      b(-11.411,H-.342,u,.049,.369,.049,j%3?ochre:mist,metal);
      if((i+j)%3===0){
        b(-11.388,H-.069,u,.048,.091,.123,steel,metal);
        for(const s of [-1,1])b(-11.39,H+.021,u+.052*s,.043,.075,.029,steel,metal);
      }else if((i+j)%2===0)b(-11.403,H-.019,u,.089,.081,.168,steel,metal);
      b(-11.416,H-.38,u,.072,.164,.073,ink,metal);
    }
    if(i%2)K.bottle(-11.218,.97,z,ochre);
    else for(let j=0;j<4;j++)cyl(-11.132,.969+j*.047,z,.295,.047,j===3?bronze:steel,metal);
  }
  b(-11.384,2.37,.231,.466,.076,4.623,navy,metal);
  lit(-11.216,2.329,.272,.067,.041,4.447,amber,1.916);
  // Small bench vise, opposing jaws and sliding cross handle.
  cyl(-11.015,.969,-.994,.305,.067,steel);
  b(-11.016,1.03,-.994,.298,.116,.361,jade,metal);
  for(const z of [-1.108,-.866]){
    b(-11.015,1.099,z,.211,.142,.076,jade,metal);
    b(-11.015,1.231,z,.225,.047,.089,steel,metal);
  }
  b(-11.015,1.077,-.71,.041,.04,.203,steel,metal);
  cyl(-11.013,.993,-.622,.022,.291,mist);
  for(const h of [.988,1.284])cyl(-11.013,h,-.622,.037,.034,ink);
  // Shallow switchgear along the open entry.
  b(-2.207,.012,-2.291,1.015,2.024,1.744,steel,metal);
  for(let i=0;i<3;i++){
    const z=-2.827+i*.559;
    b(-2.728,.071,z,.039,1.902,.53,navy,metal);
    for(let j=0;j<4;j++){
      const y=.783+j*.246;
      b(-2.76,y,z,.031,.172,.387,ink,metal);
      for(let t=0;t<3;t++)lit(-2.784,y+.061,z-.108+t*.104,.018,.037,.04,t===1?amber:[.184,.857,.798],.835);
    }
  }
}
export function interiors(A,B,E){rails();shift(A);home(B,E)}

