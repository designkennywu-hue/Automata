// Shared profiles for fitted furniture. World-space collision and daylight
// use the same surfaces as the shaded pass. Each profile is built only once.
import {lay,MESH} from '../meshes.js';
import {wood,linen,metal,brass,china,tile,stone,ink,blue,paper,porcelain,
  green,steel,mist,honey,walnut,rust,lamp,bronze,shade} from './room-kit.js';
const {sin,cos,PI,hypot}=Math;
export const sky=[.145,.308,.374],copper=[.588,.144,.053],cream=[.825,.653,.451],
  blush=[.511,.263,.222],rose=[.356,.106,.111],lemon=[.779,.462,.062],
  pine=[.087,.239,.171],sage=[.262,.376,.242],oat=[.577,.469,.35];

function profiles(){
  if(MESH.inCrescent)return;
  // Wrap a closed sectional profile around a curved back or a lobed top.
  // The cut ends of the back are capped using triangles in profile space.
  function sweep(name, profile, spread, radius, samples){
    const faces=[],full=spread===2*PI,at=(i,k)=>{
      const t=spread*(i/samples-.5)+(full?0:PI), [r,y]=profile[k];
      const d=r*radius(t);
      return [d*sin(t),y,d*cos(t)];
    };
    for(let j=1;j<profile.length;j++){
      const [r,y]=profile[j-1],[r1,y1]=profile[j],dr=r1-r,dy=y1-y;
      const normal=i=>{
        const a=at(i-.032,j),b=at(i+.032,j),dx=b[0]-a[0],dz=b[2]-a[2];
        const l=hypot(dx,dz)||1, n=hypot(dr,dy);
        return [-dz/l*dy/n,-dr/n,dx/l*dy/n];
      };
      for(let i=0;i<samples;i++){
        const a=normal(i),b=normal(i+1);
        faces.push({P:[at(i,j-1),at(i+1,j-1),at(i+1,j),at(i,j)],N:[a,b,b,a]});
      }
    }
    if(!full)for(const i of [0,samples]){
      const t=spread*(i/samples-.5)+PI,q=i===0?-1:1,N=Array(4).fill([q*cos(t),0,-q*sin(t)]);
      for(let k=2;k<profile.length-1;k++){
        const a=at(i,0),b=at(i,k-1),c=at(i,k);
        faces.push({P:i?[a,b,c,c]:[a,c,b,b],N});
      }
    }
    lay(name,faces);
  }
  sweep('inCrescent',[[.385,0],[.442,.044],[.486,.61],[.5,.841],[.492,.94],
    [.453,1],[.405,.982],[.382,.895],[.374,.676],[.304,.137],[.326,.017],[.385,0]],PI*1.025,()=>1,26);
  sweep('inPetal',[[.002,0],[.373,0],[.421,.052],[.433,.319],[.433,.808],[.418,.99],
    [.369,1],[.002,1]],2*PI,t=>1+.098*cos(3*t+.351)+.048*sin(5*t),36);
  sweep('inGlobe',Array.from({length:13},(_,j)=>[.499*sin(.001+j*(PI-.002)/12),.5-.5*cos(PI*j/12)]),
    2*PI,()=>1,18);
  // A sheet with a rolled edge, weighted bottom and damped folds.
  const faces=[];
  const drape=(i,j)=>{
    const u=i/28,t=j/5;
    return [u-.5,t+.007*cos(u*PI*14)*(1-t),.464*cos(u*PI*14)*(.923-.33*t)+.033*sin(PI*t)];
  };
  for(let i=0;i<28;i++)for(let j=0;j<5;j++){
    const points=[drape(i,j),drape(i+1,j),drape(i+1,j+1),drape(i,j+1)];
    const n=points.map(([u])=>{
      const v=sin((u+.5)*PI*14)*14.3;
      return [v/hypot(1,v),0,1/hypot(1,v)];
    });
    faces.push({P:points,N:n},{P:points.slice().reverse(),N:n.slice().reverse().map(a=>a.map(v=>-v))});
  }
  lay('inDrape',faces);
}

// Keep component placements in metres, in the component's own frame.
// The frame mirrors with the shell, including doors and task anchors.
export function domestic(f,S,K){
  profiles();
  const F=S.flip;
  function frame(x=0,z=0,a=0){
    const c=cos(a),s=sin(a);
    const at=(u,v)=>[F*(x+c*u+s*v),z+c*v-s*u];
    const emit=(mesh,u,y,v,w,h,d,col,m=wood,turn=0,seed,limit)=>{
      const [x,z]=at(u,v);
      K.emit(mesh,x,y,z,w,h,d,col,m,F*(a+turn),seed,limit);
    };
    const b=(...args)=>emit('box',...args);
    const cyl=(u,y,v,d,h,col,m=metal)=>emit('cyl',u,y,v,d,h,d,col,m);
    const lit=(u,y,v,w,h,d,col=lamp,power=2.24)=>b(u,y,v,w,h,d,col,7,0,power,150);
    const place=fn=>(u,y,v,...rest)=>{const [x,z]=at(u,v);fn(x,y,z,...rest);};
    const mark=(role,u,v,y)=>f.mark(role,...at(u,v),y);
    return {b,emit,cyl,lit,mark,at,mug:place(K.mug),plant:place(K.plant),bottle:place(K.bottle)};
  }
  function globe(x,z,y,d){
    const {cyl,emit}=frame(x,z);
    const top=S.H-(z>-.63&&x<.227?.308:0);
    cyl(0,y+d-.04,0,.014,top-y-d+.063,ink);
    cyl(0,y+d-.025,0,d*.28,.076,bronze,brass);
    emit('inGlobe',0,y,0,d,d,d,[1,.648,.358],7,0,2.523,145);
  }
  function pottery(x,y,z,r,col,flowers=false){
    const {cyl,emit}=frame(x,z);
    emit('inJar',0,y,0,r,1.26*r,r,col,china);
    if(flowers)for(let j=0;j<7;j++){
      const t=2.39*j,v=r*.097*cos(t),u=r*.097*sin(t),h=r*(1.65+K.roll()*.657);
      cyl(u,y+1.022*r,v,.008,h-1.022*r,green);
      emit('inFrond',u,y+1.372*r,v,.073,r*.679,.248,green,linen,t);
      emit('inPillow',u,h+y,v,.098,.084,.103,[lemon,blush,cream,copper][j%4],linen,t);
    }
  }
  function chair(x,z,a,width,col){
    const {b,emit}=frame(x,z,a);
    for(const q of [-1,1])for(const r of [-1,1])b(q*.303*width,.007,r*.281*width,.038,.408,.038,walnut);
    emit('inSeat',0,.381,0,width*.906,.116,width*.914,col,linen);
    emit('inCrescent',0,.335,.039,width,.521,width,shade(col,.796),linen);
    emit('inPillow',0,.482,-.204*width,.468*width,.229,.346*width,cream,linen,.074);
  }
  return {frame,globe,pottery,chair};
}

// The cook line is 2.50 m long. Separate short worktop runs either side
// of the recessed sink leave a physical void below the rim.
export function galley(D,x,z,a,colour,{tall=true,tileColour=mist,rail=false}={}){
  const {b,cyl,emit,lit,mug,bottle,mark}=D.frame(x,z,a);
  const fridge=1.005,work=-.268;
  b(0,.018,0,2.489,.134,.535,ink,metal);
  b(work,.134,0,1.941,.699,.543,colour);
  for(let j=0;j<3;j++){
    const u=work+(j-1)*.641;
    if(j===0){
      b(u,.181,.28,.591,.633,.046,steel,metal);
      b(u,.234,.31,.542,.428,.023,ink,metal);
      b(u,.287,.324,.476,.31,.008,blue,metal);
      for(let q of [-1,1])cyl(u+q*.166,.733,.326,.042,.029,bronze,brass);
      b(u,.666,.352,.532,.037,.068,steel,metal);
    }else{
      const count=j===1?3:1;
      for(let k=0;k<count;k++){
        const dh=.669/count,y=.154+k*dh;
        b(u,y,.286,.628,dh-.016,.052,shade(colour,1.112));
        b(u,y+dh-.064,.331,.24,.017,.048,bronze,brass);
      }
    }
  }
  b(-.56,.831,0,1.392,.071,.651,porcelain,stone);
  b(.665,.831,0,.113,.071,.651,porcelain,stone);
  for(const q of [-1,1])b(.372,.831,q*.263,.475,.071,.125,porcelain,stone);
  b(.372,.837,0,.475,.014,.404,steel,metal);
  cyl(.372,.853,.043,.091,.009,ink);
  cyl(.372,.906,-.246,.037,.302,bronze,brass);
  b(.372,1.197,-.144,.037,.038,.241,bronze,brass);
  cyl(.372,1.162,-.039,.041,.061,bronze,brass);
  b(-.89,.902,0,.612,.018,.503,ink,metal);
  for(const q of [-1,1]){
    cyl(-.89+q*.142,.923,q*.091,.192,.007,steel);
    cyl(-.89+q*.142,.931,q*.091,.174,.006,ink);
  }
  cyl(-1.031,.941,-.091,.191,.099,colour,metal);
  cyl(-1.031,1.039,-.091,.193,.014,steel);
  b(-1.031,1.054,-.091,.065,.022,.027,walnut);
  for(const q of [-1,1])b(-1.031+q*.114,1.015,-.091,.055,.013,.029,steel,metal);
  const h=tall?2.108:.918;
  b(fridge,.149,-.003,.509,h-.149,.586,steel,metal);
  b(fridge,.173,.305,.491,.704,.064,shade(paper,.86),metal);
  if(tall)b(fridge,.908,.305,.491,1.164,.064,shade(paper,.94),metal);
  b(fridge+.166,.489,.357,.032,.332,.052,ink,metal);
  if(tall)b(fridge+.166,1.033,.357,.032,.618,.052,ink,metal);
  b(work,.906,-.339,1.979,.845,.076,tileColour,tile);
  for(let j=-4;j<=4;j++)b(work+j*.217,.919,-.298,.008,.806,.013,shade(tileColour,.641),stone);
  for(const y of [1.11,1.312,1.519])b(work,y,-.298,1.947,.008,.013,shade(tileColour,.641),stone);
  if(rail){
    for(let j=0;j<2;j++){
      b(work,1.671+j*.489,-.131,1.965,.041,.363,walnut);
      for(let i=0;i<6;i++){
        const u=-1.039+i*.294;
        if(j)emit('inJar',u,2.201,-.129,.147,.178+i%3*.03,.147,[pine,rust,blush][i%3],china);
        else if(i>2)mug(u,1.712,-.111,i%2?cream:blue);
        else for(let k=0;k<=i;k++)emit('inDish',u,1.711+k*.048,-.128,.208,.082,.208,paper,china);
      }
    }
  }else for(let j=-1;j<=1;j++){
    const u=work+.645*j;
    b(u,1.676,-.136,.633,.73,.351,colour);
    b(u,1.697,.056,.615,.682,.042,shade(colour,1.261));
    b(u+.216,1.776,.082,.028,.184,.042,bronze,brass);
  }
  lit(work,1.637,-.032,1.873,.039,.049,lamp,2.628);
  b(-.224,.907,-.067,.411,.039,.277,honey,wood,.149);
  bottle(-.482,.909,-.171,green,.648);
  mug(-.123,.947,-.071,cream);
  mark('hob',-.897,.024,.931);mark('kitchen sink',.372,.028,.854);
}

export function washroom(f,S,D,col){
  const {b,emit,cyl,lit,mark,plant,bottle}=D.frame(),x=2.454,y=S.H;
  const town=S.biome==='town',family=S.biome==='suburb',garden=S.biome==='future',service=S.biome==='towers';
  // Step-free wet room behind the service wall with a pocket screen that
  // retracts into the shower return. The wider opening faces the hall.
  b(3.195,.004,-2.09,1.548,.018,2.626,[.332,.312,.261],tile);
  b(x,0,-2.916,.09,y,.928,col,stone);
  b(x,2.289,-1.617,.09,y-2.289,1.726,col,stone);
  b(x,2.231,-1.639,.12,.072,1.817,walnut);
  b(x-.086,.032,-2.911,.049,2.174,.817,walnut);
  b(x-.142,.927,-2.612,.055,.296,.032,bronze,brass);
  b(3.157,.026,-3.319,1.387,2.495,.094,col,tile);
  b(3.827,.019,-2.082,.122,2.503,2.64,col,tile);
  b(3.143,.036,-2.849,1.227,.035,.829,porcelain,china);
  b(3.139,.072,-3.107,.586,.012,.076,steel,metal);
  for(let j=-4;j<=4;j++)b(3.139+j*.057,.082,-3.107,.032,.006,.045,ink,metal);
  const hardware=town||garden?bronze:steel;
  cyl(3.678,.903,-2.824,.031,1.299,hardware);
  b(3.517,2.183,-2.824,.343,.033,.029,hardware,metal);
  cyl(3.374,2.156,-2.824,.233,.031,hardware,brass);
  b(3.689,.98,-2.824,.156,.081,.324,hardware,brass);
  for(const q of [-1,1])cyl(3.649,1.058,-2.824+q*.121,.047,.037,steel);
  b(3.727,1.904,-2.824,.091,.033,.037,steel,metal);
  b(3.135,2.248,-2.419,1.263,.024,.026,steel,metal);
  emit('inDrape',2.584,.068,-2.419,.158,2.177,.119,garden?sage:town?oat:family?sky:cream,linen);
  for(let j=0;j<4;j++)b(2.531+.039*j,2.205,-2.416,.013,.074,.014,bronze,brass);
  // Vessel sinks in the artisan and garden homes. A moulded, integrated
  // basin leaves more clearance in the rental and service quarters.
  if(town||garden){
    b(3.541,.266,-1.977,.431,.426,.673,walnut);
    b(3.511,.68,-1.977,.489,.05,.705,porcelain,china);
    emit('inDish',3.479,.73,-1.977,.348,.153,.391,town?blue:porcelain,china);
    for(let j=-5;j<=5;j++)b(3.316,.285,-1.977+.059*j,.036,.371,.039,town?honey:pine);
    bottle(3.573,.734,-1.687,town?rust:green,.582);
  }else{
    if(family){
      b(3.513,.224,-1.959,.461,.536,.744,honey);
      for(const j of [0,1])b(3.268,.244+j*.246,-1.959,.044,.226,.723,walnut);
    }else{
      cyl(3.556,.025,-1.977,.078,.696,steel);
      b(3.578,.534,-1.977,.369,.179,.501,service?steel:blue,metal);
    }
    const c=service?steel:porcelain;
    b(3.511,.703,-1.977,.479,.064,.634,c,china);
    for(const q of [-1,1]){
      b(3.511,.763,-1.977+.277*q,.479,.091,.079,c,china);
      b(3.511+.201*q,.763,-1.977,.076,.091,.475,c,china);
    }
    cyl(3.502,.768,-1.977,.059,.011,ink);
  }
  cyl(3.699,.714,-1.977,.032,.287,steel);
  b(3.636,.981,-1.977,.155,.038,.032,steel,metal);
  const glass=[.238,.381,.414];
  if(family||town||garden){
    const d=family?.716:.577,h=town?.905:d;
    emit('disc',3.734,1.554-h/2,-1.977,d+.059,h+.059,.061,lamp,7,PI/2,1.922);
    emit('disc',3.687,1.583-h/2,-1.977,d,h,.052,hardware,brass,PI/2);
    emit('disc',3.644,1.603-h/2,-1.977,d-.04,h-.04,.037,glass,metal,PI/2);
  }else{
    b(3.713,1.081,-1.977,.092,.817,.659,service?ink:walnut);
    b(3.652,1.108,-1.977,.043,.767,.603,glass,metal);
    lit(3.613,1.953,-1.977,.083,.05,.638);
  }
  if(family||town||garden){
    for(const j of [0,1]){
      const h=1.249+.465*j;
      b(3.627,h,-1.226,.273,.044,.602,walnut);
      if(j===1&&garden)plant(3.619,h+.044,-1.257,.531,green);
      else if(j===1)for(let k=-1;k<=1;k++)bottle(3.607,h+.045,-1.226+.146*k,k?green:rust,k?.621:.882);
      else for(let k=0;k<3;k++)emit('inSeat',3.626,h+.046+k*.066,-1.229,.241,.068,.407,k===1?col:cream,linen);
    }
  }else{
    b(3.65,1.347,-1.202,.229,.816,.556,service?steel:walnut);
    for(const q of [-1,1]){
      b(3.516,1.368,-1.202+q*.134,.047,.769,.259,service?ink:sky,metal);
      b(3.481,1.445,-1.202+q*.043,.025,.196,.025,hardware,brass);
    }
    b(3.592,1.084,-1.202,.339,.029,.556,honey);
    for(const k of [-1,0,1])bottle(3.566,1.117,-1.202+k*.154,k?green:rust,.576);
  }
  if(family||service){
    b(3.069,.026,-1.644,.559,.017,1.271,family?sky:ink,linen);
    for(const q of [-1,1])b(3.069,.044,-1.644+.526*q,.535,.007,.052,family?cream:lemon,linen);
  }
  emit('inSeat',3.559,.011,-1.221,.385,.254,.303,porcelain,china);
  emit('inSeat',3.462,.235,-1.221,.568,.184,.387,porcelain,china);
  emit('inSeat',3.454,.412,-1.221,.526,.057,.373,paper,china);
  b(3.747,.411,-1.221,.111,.414,.381,porcelain,china);
  b(3.669,.798,-1.221,.044,.026,.102,steel,metal);
  lit(3.15,2.641,-2.093,.127,.061,2.142,[.927,.944,1]);
  b(3.15,2.697,-2.093,.156,y-2.697,2.164,shade(paper,.72),stone);
  mark('wash basin',3.476,-1.977,.866);mark('shower',3.157,-2.873,.079);
  f.special={...f.special,washroom:[1.625*S.flip,-1.562,1.436,-69*S.flip,5,86]};
}
