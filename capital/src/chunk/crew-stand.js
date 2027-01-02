// Ground support equipment under the Watch House sightline.
// The stand occupies only the solid slab east of the trench crossing.
// This is a parked static assembly. There is no driving or towing logic.
import {lay,MESH} from '../meshes.js';
import {quad,tube} from './under-base.js';
import {TUG} from './wall-size.js';
import {frame} from './room-sites.js';
import {kit,metal,stone,linen,wood,steel,ink,lamp,walnut} from './room-kit.js';
const {PI,sin,cos}=Math;
const ivory=[.794,.763,.66],mustard=[.938,.491,.019],tire=[.029,.031,.034],
  signal=[.649,.042,.012],moss=[.063,.168,.137],rail=[.113,.162,.16],slate=[.035,.077,.092];
function models(){
  if(MESH.inTugTyre)return;
  // Axle parallel to u. Duplicate tread only on the near shoulder.
  for(const [name,path] of [
    ['inTugTyre',[[.47,.272],[.5,.364],[.455,.457],[.324,.5],[-.324,.5],[-.455,.457],[-.5,.364],[-.47,.272],[.47,.272]]],
    ['inTugHub',[[.5,.001],[.5,.256],[.349,.282],[-.349,.282],[-.5,.256],[-.5,.001]]]
  ]){
    const faces=[];
    for(let j=0;j<20;j++){
      const a=PI*j/10,b=PI*(j+1)/10;
      const at=(angle,[x,r])=>[x,.5+r*sin(angle),r*cos(angle)];
      for(let i=1;i<path.length;i++){
        const p=path[i-1],q=path[i];
        quad(faces,[at(a,p),at(b,p),at(b,q),at(a,q)],
          [q[1]-p[1],(p[0]-q[0])*sin(a+.157),(p[0]-q[0])*cos(a+.157)]);
      }
    }
    lay(name,faces);
  }
  const wheel=[];
  tube(wheel,Array.from({length:17},(_,k)=>[.4258*sin(k*PI/8),.5+.35*cos(k*PI/8),.436*cos(k*PI/8)]),.046,6,true);
  for(let j=0;j<3;j++){
    const a=PI*2*j/3;
    tube(wheel,[[0,.161,.065],[.426*sin(a),.5+.352*cos(a),.436*cos(a)]],.031,5);
  }
  lay('inTugSteering',wheel);
}

function tractor(K){
  const {b,emit,cyl,lit}=K;
  models();
  // Short wheelbase and a dropped sill between the axle boxes.
  b(0,.213,0,1.187,.174,2.879,tire,metal);
  b(0,.365,0,1.463,.099,2.983,steel,metal);
  b(0,.449,.984,1.449,.487,1.073,ivory,metal);
  b(0,.931,.961,1.492,.097,1.106,ivory,metal);
  b(0,.442,-1.011,1.475,.439,.933,ivory,metal);
  b(0,.864,-1.023,1.513,.111,.973,mustard,metal);
  b(0,.313,1.514,1.583,.20,.133,tire,metal);
  b(0,.265,-1.496,1.503,.144,.138,tire,metal);
  for(const q of [-1,1]){
    for(const v of [-.992,.964]){
      emit('inTugTyre',q*TUG.halfTrack,.001,v,.243,.611,.611,tire,metal);
      emit('inTugHub',q*TUG.halfTrack,.001,v,.274,.61,.61,steel,metal);
      b(q*.843,.244,v,.058,.124,.125,ink,metal);
      b(q*.719,.631,v,.254,.055,.793,ivory,metal);
    }
    b(.727*q,.349,-.047,.201,.095,.949,ink,metal);
    for(const v of [-.541,.477]){
      b(.679*q,.686,v,.069,1.147,.064,tire,metal);
      b(.718*q,.899,v,.054,.974,.064,ivory,metal);
    }
    emit('inSeat',q*.329,.534,-.127,.497,.139,.482,slate,linen);
    emit('inSeat',q*.329,.642,-.338,.459,.412,.105,slate,linen);
    b(q*.329,.454,-.118,.324,.113,.384,ink,metal);
    b(q*.328,.487,.411,.501,.46,.165,ink,metal);
    b(q*.715,.853,-1.038,.044,.043,.683,rail,metal);
    b(q*.529,.627,1.525,.293,.194,.038,ink,metal);
    lit(q*.552,.651,1.549,.172,.122,.031,lamp,1.524);
    b(q*.557,.588,-1.486,.213,.131,.061,signal,metal);
    b(q*.731,.722,.989,.035,.098,1.027,mustard,metal);
    b(q*.785,1.239,.493,.179,.026,.022,rail,metal);
    b(q*.886,1.183,.494,.073,.159,.064,ink,metal);
    b(q*.886,1.191,.456,.065,.144,.015,steel,metal);
  }
  for(let i=0;i<6;i++){
    b(0,.581+i*.044,1.533,.634,.023,.029,tire,metal);
    b(-.719+i*.23,.33,1.585,.116,.145,.012,mustard,metal);
  }
  b(0,1.789,-.025,1.496,.094,1.233,ivory,metal);
  b(0,1.758,.574,1.424,.092,.053,rail,metal);
  b(0,.956,.475,1.375,.036,.059,tire,metal);
  b(0,1.003,.474,.039,.779,.049,rail,metal);
  b(0,1.668,.432,.352,.084,.061,ink,metal);
  cyl(.331,.905,.248,.033,.238,rail);
  emit('inTugSteering',.335,1.113,.211,.391,.181,.392,tire,metal);
  cyl(-.436,1.878,-.266,.15,.037,tire);
  emit('cyl',-.436,1.909,-.266,.109,.089,.109,mustard,7,0,1.367,116);
}

function cart(K){
  const {b,emit,cyl}=K;
  const z=-3.719;
  b(0,.241,z,1.297,.118,2.449,rail,metal);
  b(0,.532,z,1.652,.083,2.631,steel,metal);
  b(0,.343,-1.98,.126,.105,.936,mustard,metal);
  cyl(0,.31,-1.519,.088,.188,steel);
  for(const s of [-1,1]){
    for(const q of [-1,1]){
      const v=z+q*.879;
      emit('inTugTyre',.693*s,.002,v,.19,.474,.474,tire,metal);
      emit('inTugHub',.693*s,.002,v,.221,.474,.474,ivory,metal);
      b(.746*s,.592,z+q*1.244,.054,1.127,.048,moss,metal);
    }
    for(const h of [.618,1.174,1.588])b(.749*s,h,z,.038,.046,2.521,moss,metal);
    for(let k=0;k<6;k++){
      const v=z-1.092+.431*k;
      b(.789*s,.496,v,.048,.074,.346,k%2?ivory:mustard,metal);
      b(-.637+.258*k,.642,z+s*1.218,.081,.961,.045,rail,metal);
    }
    for(const y of [.689,1.548])b(0,y,z+1.223*s,1.517,.054,.079,moss,metal);
  }
  b(0,1.683,z,1.65,.067,2.632,moss,metal);
  for(let j=0;j<3;j++){
    const v=z-.798+j*.797;
    const h=.49+.123*j;
    b(.01,.62,v,1.235,h,.698,j===1?walnut:rail,wood);
    b(.01,.619+h,v,1.288,.054,.729,j===1?steel:moss,metal);
    for(const s of [-1,1]){
      b(.63*s,.822,v,.031,.133,.239,ivory,linen);
      for(const q of [-1,1])b(.65*s,.61,v+.223*q,.038,h+.068,.048,mustard,metal);
    }
    for(const q of [-1,1])b(0,.663+h,v+.223*q,1.329,.021,.051,mustard,metal);
  }
}

export function stand(w,batches,start,room){
  const site=frame(TUG.x,TUG.y,TUG.z,TUG.a);
  const K=kit(site,17,{frontEdge:-99,H:5}),{b,cyl,emit,lit}=K;
  tractor(K);cart(K);
  // A concrete strip ends just before the transverse trench. Keep the
  // walking route and the yellow taxi line free of the entire stand.
  for(const s of [-1,1]){
    b(1.142*s,.001,-1.608,.091,.011,8.644,ivory,stone);
    b(0,.002,-1.608+4.328*s,2.37,.011,.101,ivory,stone);
    for(let j=0;j<7;j++)b(s*1.331,.002,2.243-j*1.259,.303,.01,.097,mustard,stone);
  }
  // Telescopic mast and a shore power cabinet on the inside corner.
  cyl(1.664,.002,-4.913,.573,.111,steel);
  cyl(1.664,.092,-4.913,.159,2.386,mustard);
  cyl(1.664,2.356,-4.913,.093,1.977,rail);
  for(let j=0;j<5;j++)cyl(1.664,.283+j*.458,-4.913,.174,.086,tire);
  b(1.664,4.267,-4.918,.162,.119,1.156,ink,metal);
  for(const q of [-1,1]){
    b(1.664,4.348,-4.914+.283*q,.214,.296,.46,rail,metal);
    lit(1.546,4.361,-4.914+.283*q,.038,.246,.39,[.879,.928,1],1.329);
  }
  b(1.933,.044,-3.848,.671,.972,1.054,moss,metal);
  b(1.924,1.015,-3.838,.738,.054,1.116,steel,metal);
  b(1.607,.193,-3.845,.109,.692,.854,ink,metal);
  for(let j=0;j<3;j++)b(1.559,.666,-4.085+.195*j,.047,.096,.117,j===1?mustard:ivory,metal);
  for(let j=0;j<3;j++)emit('ring',1.514-j*.044,.263,-3.847,.52,.513,.041,tire,metal,PI/2);
  // Link the static assembly to the Watch House, which overlooks it.
  const watch=w.interiors.find(f=>f.keys.includes('watchhouse'))??room;
  const shot=w.shotsExtra.groundcart={x:407.049,y:331.516,z:6266.146,dist:0,yaw:47,pitch:6,fov:69,mood:'day'};
  w.walkSpots.push(shot);
  watch.looks.push({id:'groundcart',key:'groundcart',label:'Apron tug'});
  for(const {mesh,near,rows} of K.groups.values()){
    const [x,z]=site.at(0,-1.64);
    w.draws.push({mesh,near,first:start/12,count:rows.length/12,x,y:331.978,z,r:5.571,tenant:true});
    batches.push(rows);start+=rows.length;
  }
  return start;
}

