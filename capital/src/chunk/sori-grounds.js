// Two approaches to the high part of the lawn. The front stairs are
// alongside a long return ramp. The pond path stays clear of the rail.
import {lay,MESH} from '../meshes.js';
import {tube,quad} from './under-base.js';
import {stone,metal,wood,brass,plaster,ink,bronze,steel,mist,honey,shade} from './room-kit.js';
const {PI,sin,cos}=Math;
const pewter=[.228,.248,.269],clay=[.397,.222,.149],slate=[.096,.102,.112],basalt=[.128,.124,.118],oak=[.359,.17,.065];
function rails(){
  if(MESH.inSoriRail)return;
  const F=[];
  const rail=(a,b,n)=>{
    const [x,y,z]=a,[X,Y,Z]=b;
    for(const h of [1.012,.584])tube(F,[[x,y+h,z],[X,Y+h,Z]],.025,7);
    for(let i=0;i<=n;i++){
      const t=i/n,u=x+(X-x)*t,v=z+(Z-z)*t,H=y+(Y-y)*t;
      tube(F,[[u,H-.12,v],[u,H+1.016,v]],.018,6);
    }
  };
  for(const u of [-.79,3.931])rail([u,0,7.052],[u,-.646,9.011],5);
  for(const v of [-4.018,-1.244])rail([10.609,0,v],[12.693,-.66,v],5);
  for(const v of [5.256,7.192])rail([-8.159,-.666,v],[-1.114,.002,v],11);
  rail([3.944,0,7.114],[8.87,0,7.114],8);
  rail([8.87,0,7.114],[8.87,0,4.568],4);
  lay('inSoriRail',F);
}
export function forecourt(K){
  const {b,emit,plant,cyl}=K;
  grasses();crossing(K);rails();emit('inSoriRail',0,0,0,1,1,1,steel,metal,0,.573,153);
  const slab=(x,X,z,Z,y,c)=>b((x+X)/2,-1.059,(z+Z)/2,X-x,1.059+y,Z-z,c,stone);
  slab(-9.602,9.599,4.067,5.229,-.006,pewter);
  slab(-1.068,9.012,5.203,7.323,-.002,pewter);
  slab(9.586,10.841,-4.286,-1.013,.002,pewter);
  // Continuous bedding below the narrow joints between approach stones.
  slab(-.9,4.051,8.837,9.848,-.69,basalt);
  slab(12.487,13.724,-4.18,-1.135,-.69,basalt);
  // Stone strips bridge the lawn seams before the public paths.
  for(let i=0;i<6;i++){
    const x=-.91+i*.833;
    slab(x,x+.822,8.958,9.855,-.673,shade(pewter,.9+(i%3)*.044));
  }
  for(let i=0;i<4;i++){
    const z=-4.185+i*.766;
    slab(12.513,13.733,z,z+.755,-.675,shade(pewter,.81+(i%3)*.084));
  }
  for(let i=0;i<4;i++){
    const y=-.1372*(i+1),z=7.313+i*.418,x=10.83+i*.431;
    slab(-.986,4.097,z,z+.432,y,shade(pewter,.878+.061*(i%2)));
    slab(x,x+.441,-4.112,-1.131,y,shade(pewter,.9+.045*(i%2)));
    b(1.55,y+.001,z+.361,5.065,.005,.027,mist,stone);
    b(x+.371,y+.001,-2.621,.027,.005,2.968,mist,stone);
    b(1.552,y-.06,z+.421,4.581,.031,.01,slate,metal);
  }
  // Keep the upper and lower ends continuous with the stone landing.
  slab(-8.161,-1.056,5.227,7.311,-.712,basalt);
  slab(-9.808,-8.119,5.226,9.603,-.679,pewter);
  emit('inRamp',-4.605,-.712,6.268,2.08,.711,7.111,pewter,stone,-PI/2);
  // Seats formed into the raised planter beside the reading room.
  for(const [x,z,w,d] of [[6.398,6.468,3.865,.941],[-4.527,4.7,5.607,.738]]){
    b(x,-.106,z,w,.537,d,slate,stone);
    b(x,.431,z,w-.105,.036,d-.118,basalt,stone);
    leaves(K,x-w*.27,z,.464,w*.35,6);
    leaves(K,x+w*.213,z,.464,w*.429,7,1);
    if(x<0)plant(x-w*.39,.466,z,.913,clay);
    for(let j=0;j<4;j++)b(x,.421,z-d/2-.046-j*.089,w+.013,.067,.077,shade(oak,1+.113*(j%3)),wood);
    for(const s of [-.38,.38])b(x+w*s,-.017,z-d/2-.178,.048,.437,.337,ink,metal);
  }
  // Low plinth and receiving instructions on the bindery corner.
  b(9.992,-.815,.982,.303,3.131,1.662,slate,metal);
  b(10.155,-.313,.982,.05,2.57,1.538,[.016,.091,.399],metal);
  for(let i=0;i<6;i++)b(10.191,1.073-i*.106,1.102-i*.029,.025,.052,1.011-i*.097,mist,metal);
  emit('inSoriIris',10.194,1.701,.982,.892,.892,1,mist,metal,PI/2,.916,161);

  for(const [x,z] of [[-7.531,7.403],[-2.418,7.461],[4.415,8.414],[12.541,-.897]]){
    cyl(x,-.976,z,.167,.932,ink,metal);
    emit('cyl',x,-.04,z,.153,.126,.153,[.976,.784,.536],7,0,1.76,102);
    cyl(x,.085,z,.176,.031,steel,metal);
  }
}

// Small grass tussocks, sword ferns and loose seed heads rooted in the
// soil rather than separate pots. Each blade bends down under its own tip.
function grasses(){
  if(MESH.inSoriTuft)return;
  let seed=821;
  const roll=()=>((seed=seed*16807%2147483647)/2147483647);
  const grass=[],fern=[],flowers=[];
  for(let i=0;i<37;i++){
    const a=i*2.413,r=.096+.341*roll(),h=.185+.266*roll(),w=.009+.021*roll();
    const pt=(t,k)=>[cos(a)*r*(t+.12)+sin(a)*k*w*(1-t*.997),
      h*(1.97*t-t*t*(.84+.87*r)),sin(a)*r*(t+.12)-cos(a)*k*w*(1-t*.997)];
    for(let j=0;j<3;j++){
      const l=j/3,L=l+1/3;
      quad(grass,[pt(l,1),pt(l,-1),pt(L,-1),pt(L,1)],[0,1,0]);
    }
  }
  for(let i=0;i<9;i++){
    const a=2.4*i,h=.317+.278*roll(),r=.375+.186*roll();
    const shoot=(t,k=0)=>[cos(a)*r*t+sin(a)*k,h*(1.75*t-t*t)+.31*Math.abs(k),sin(a)*r*t-cos(a)*k];
    tube(fern,Array.from({length:6},(_,j)=>shoot(j/5)),.006,3);
    for(let j=0;j<8;j++)for(const s of [-1,1]){
      const t=.226+j*.098,length=s*(.096+t*.053)*(1.1-t*t);
      quad(fern,[shoot(t),shoot(t+.057,length*.767),shoot(t+.137,length),
        shoot(t+.084,.24*length)],[0,1,0]);
    }
    const x=.222*cos(a),z=.222*sin(a);
    tube(flowers,[[x*.44,.08,z*.44],[x*.75,h*.863,z*.75],[x,h,z]],.006,3);
    tube(flowers,[[x,h-.015,z],[x*1.15,h+.09,z*1.15]],.021,4);
  }
  for(const [k,F] of [['Tuft',grass],['Fern',fern],['Heads',flowers]])lay('inSori'+k,F);
}
const greenery=[[.103,.198,.065],[.208,.276,.057],[.046,.159,.097],[.098,.208,.116]];
function leaves(K,x,z,y,w,n,id=0){
  for(let j=0;j<n;j++){
    const t=(j+.47)/n,u=x+(t-.5)*w,v=z+.107*sin(13*j+id);
    const s=.437+.515*K.roll();
    K.emit(j%4===1?'inSoriFern':'inSoriTuft',u,y,v,s,s*(j%4?.917:1.29),s,greenery[(j+id)%4],8207,j*2.391,K.roll(),95);
    if(j%5===2)K.emit('inSoriHeads',u,y,v,s,s*1.22,s,[.626,.376,.139],wood,j*.573,K.roll(),69);
  }
}
function crossing(K){
  // The handoff and its trolley stand on the low landing. The path goes
  // right up to the published edge of the bridge crossing.
  const {b,emit}=K;
  const pad=(x,X,z,Z,y,c)=>b(.5*(x+X),-1.043,.5*(z+Z),X-x,1.043+y,Z-z,c,stone);
  pad(9.611,13.737,-7.021,-4.288,-.664,pewter);
  pad(10.849,13.734,-4.306,-4.111,-.686,basalt);
  pad(9.61,13.737,-1.081,7.091,-.708,basalt);
  pad(10.842,13.721,-1.176,-1.071,-.691,basalt);
  pad(8.984,9.623,4.167,7.089,-.689,basalt);
  const tones=[[.316,.289,.248],[.221,.239,.249],[.252,.261,.274],[.257,.248,.227]];
  for(let i=0;i<11;i++){
    const v=-1.079+i*.742;
    let x=9.624;
    for(let j=0;x<13.707;j++){
      const l=13.723-x,d=l<1.73?l:.66+.866*K.roll();
      pad(x,x+d-.013,v+.008,v+.733,-.675+.005*K.roll(),tones[(i*3+j*13)%4]);
      x+=d;
    }
  }
  const back=[.056,.061,.052];
  // A thin runnel sits beside the locked drop box. Step-free at both ends.
  b(13.372,-.664,-5.434,.143,.011,2.51,slate,metal);
  for(let j=0;j<36;j++)b(13.372,-.653,-6.641+.068*j,.136,.004,.029,steel,metal);
  // The long edge of the corner planter follows the street. A second,
  // lower bed turns toward the water, leaving the ramp and stair clear.
  for(const [x,z,w,d,h] of [[10.973,2.338,2.278,4.641,-.389],[10.366,5.485,1.028,1.866,-.392],
    [6.741,7.886,3.826,.914,-.365],[-10.637,3.725,1.411,5.781,-.273]]){
    b(x,-1.178,z,w,h+1.178,d,pewter,stone);
    b(x,h,z,w-.18,.041,d-.18,back,stone);
    for(let i=0;i<Math.floor(d/.61);i++)leaves(K,x,z-d*.5+(i+.58)*.61,h+.04,w-.268,Math.ceil(w*2.721),i);
  }
  K.plant(11.394,-.347,2.658,1.835,clay);
  K.plant(10.652,-.347,3.702,.941,slate);
  K.plant(-10.613,-.232,4.102,1.509,slate);
  // Repeated grooves are confined to the apron and become a single block
  // at street distance. The grade bedding underneath stays continuous.
  for(const x of [11.812,12.882])
    b(x,-.678,5.336,.068,.024,3.332,bronze,brass);
}

