// Portland accessways separate the pedestrian route from parking. The
// planted bands are the existing pair of 3 m wide gaps between lot ends.
// https://www.portland.gov/code/17/15/020
// https://www.portland.gov/transportation/planning/122nd-plan/construction/ne-122nd-ave-crossings-project
// https://www.coopercarry.com/projects/bridgeport-village/
import {kit,metal,stone,wood,ink,paper,steel,mist,walnut,honey,shade} from './room-kit.js';
import {frame} from './room-sites.js';
import {MESH} from '../meshes.js';
const west=7227.91,east=7215.63,ring=7305.22;
const amber=[.923,.55,.035],cedar=[.47,.205,.081],spruce=[.034,.163,.124],lime=[.383,.566,.115];
const {PI}=Math;
// Seed 7's commercial strips face different directions. Use both gaps
// between parking courts and the existing north zebra of the roundabout.
function shops(w){
  const site=(type,x,z,seed)=>w.interiors.find(f=>f.type===type&&
    Math.hypot(f.x-x,f.z-z)<.008&&Math.abs(f.host?.seed-seed)<1e-7);
  const market=site('grocery',-80.836,7191.715,.410238177);
  const mall=site('mall',82.498,7247.876,.39119041);
  if(market&&mall)return {market,mall};
}
export function retailWalk(w,link,path){
  const two=shops(w);
  if(!two)return;
  const {market,mall}=two;
  const a=path(market),b=path(mall);
  b[0][2]=33.776;b[1][2]=33.863;
  const via=(x,z,h=.17)=>[x,z,w.plan.ground.at(x,z).y+h];
  const main=[
    via(-75.53,west,.196),via(-14.4,west,.196),
    via(-14.4,7267.12),via(-14.4,7305.22),
    via(-12.6,ring,.193),via(-11.46,ring,.064),
    via(-2.64,ring,.064),via(-1.6,ring,.242),via(1.6,ring,.242),
    via(2.64,ring,.064),via(11.46,ring,.064),
    via(12.6,ring,.193),via(14.4,7305.22),
    via(14.4,7263.32),via(14.4,east,.196),via(82.9,east,.196)
  ];
  link('Freshway to Alder Court',market.keys[2],mall.keys[2],[
    ...a.slice(1).reverse(),[...market.at(.318,6.36),32.712],
    [...market.at(-12,6.36),32.989],...main,...b]);
  if(mall.alder){
    const {delivery,florist}=mall.serviceRoutes;
    const stair=mall.upperRoute,foot=[0,stair[0][1],0];
    link('Entrance to the window seat',mall.keys[1],'alderpages',path(mall,[
      [0,1.9],foot,...stair,...mall.shopWalk.books]));
    link('Goods entrance to Willow','aldergoods','alderpastry',path(mall,[
      ...delivery,foot,...stair,...mall.shopWalk.pastry]));
    link('Goods entrance to florist','aldergoods','alderwrap',path(mall,[...delivery,...florist]));
  }
}

export function retailWay(w,batches,start){
  const sites=shops(w);
  if(!sites||w.alderWalk)return start;
  w.alderWalk=true;
  const land=(x,z)=>w.plan.ground.at(x,z).y;
  function add(x,z,r,build){
    const f=frame(x,land(x,z),z,0);
    const K=kit(f,168,{frontEdge:-500,H:0,accent:spruce});
    build(K,(u,v)=>land(x+u,z+v)-f.y);
    for(const {mesh,near,rows} of K.groups.values()){
      w.draws.push({mesh,near,first:start/12,count:rows.length/12,x,y:f.y+1.6,z,r,tenant:true});
      batches.push(rows);start+=rows.length;
    }
  }
  add(0,ring,16,crossing);
  add(-45,west,33,(K,h)=>{
    walk(K,h,-30.56,30.45);
    corral(K,h,-19.5);
    for(const [x,q] of [[-23.3,1],[-12.1,-1],[-2.5,1],[9.4,-1],[20.81,1],[25.73,-1]])
      planter(K,h,x,q);
  });
  add(49,east,37,(K,h)=>{
    walk(K,h,-34.45,34.94);
    for(const [x,q] of [[-28.1,-1],[-24.62,1],[-14.2,-1],[-3.4,1],[6.91,-1],[14.94,1],[21.2,-1]])
      planter(K,h,x,q);
    arbor(K,h,26.13);
  });
  for(const [key,label,x,z,h,a,b,pitch,fov] of [
    ['baywalk','Cart return',-70.134,7226.865,1.687,-63.52,7228.04,7,77],
    ['ringwalk','Pedestrian refuge',-14.43,7301.178,1.687,-4.78,7305.54,5,78],
    ['arcadewalk','Alder arbor',65.614,7215.35,1.62,77.47,7217.7,3,75]
  ]){
    const shot=w.shotsExtra[key]={x,y:land(x,z)+.17+h,z,yaw:Math.atan2(x-a,z-b)*180/PI,
      pitch,fov,mood:'day',dist:0};
    sites.market.looks.push({id:key,key,label});w.walkSpots.push(shot);
  }
  return start;
}
function crossing(K,h){
  const {b,emit:o,cyl}=K;
  // The curved sidewalk misses the asphalt edge by .26–.56 m.
  // Three separate cross-slope panels follow the crown of the road.
  for(const z of [-.932,0,.932]){
    const y=h(0,z);
    b(0,y+.091,z,3.226,.151,.932,mist,stone);
    for(const q of [-1,1]){
      b(q*1.331,y+.238,z,.48,.014,.88,amber,metal);
      o('inRamp',q*2.126,y+.055,z,.932,.187,1.04,mist,stone,q*PI/2);
      o('inRamp',q*12.025,y+.056,z,.932,.137,1.148,mist,stone,-q*PI/2);
      b(q*13.12,y+.072,z,1.06,.121,.932,mist,stone);
      b(q*12.896,y+.19,z,.506,.014,.88,amber,metal);
    }
  }
  for(const q of [-1,1]){
    // The original stripe shader supplies the transverse blocks. Frame
    // only the two outer edges and never paint over the existing mesh.
    for(const v of [-1.574,1.574])
      b(q*7.03,h(0,v)+.026,v,9.071,.017,.118,paper,stone,0,.28,148);
    const x=q*13.116,z=q*1.745,y=h(x,z)+.17;
    cyl(x,y-.027,z,.192,.194,steel);cyl(x,y+.147,z,.094,3.343,ink);
    b(x,y+.907,z-q*.082,.205,.356,.137,amber,metal);
    o('disc',x,y+.991,z-q*.158,.121,.121,.038,paper,metal,q>0?PI:0);
    b(x,y+2.602,z,.995,.171,.14,ink,metal);
    for(const s of [-1,1]){
      const a=s*.293;
      b(x+a,y+2.633,z+q*.078,.347,.111,.027,amber,metal);
    }
    o('valeDiamond',x,y+1.644,z+q*.086,.923,.923,.061,amber,metal);
    o('valeWalker',x,y+1.796,z+q*.119,.617,.617,.026,ink,metal,q<0?PI:0);
    o('disc',x,y+2.284,z+q*.122,.108,.108,.019,ink,metal);
    // Short return guard at the tip of the grass splitter.
    const a=q*1.198;
    for(const v of [-2.02,2.02]){
      cyl(a,h(a,v)+.189,v,.119,.704,spruce);
      cyl(a,h(a,v)+.766,v,.127,.091,amber);
    }
  }
}

// The strips fall across the path, not along it. Fit a ramp section to
// each measured grade. Expansion joints at 3.4 m interrupt long runs.
function walk(K,h,a,b){
  const {emit:o}=K,n=Math.ceil((b-a)/3.4),w=(b-a)/n;
  for(let j=0;j<n;j++){
    const x=a+w*(j+.5),top=h(x,1.041)+.205,rise=(top-h(x,-1.041)-.205)/.946;
    // A thin bedding strip in each expansion joint closes the gap to
    // the old lawn. Keep it below both sides where the end bays slope.
    if(j){
      const low=Math.min(top,h(x-w,1.041)+.205);
      o('inRamp',x-.5*w,low-rise-.007,0,.034,rise,2.074,steel,stone,PI,.38,148);
    }
    o('inRamp',x,top-rise,0,w-.009,rise,2.082,shade(mist,.91+K.roll()*.125),stone,PI,.12+j*.013,148);
  }
}
function planter(K,h,x,q){
  const {b,emit:o,roll}=K,z=q*1.312,y=h(x,z)+.136;
  const tint=roll()*.74+.48;
  b(x,y,z,2.826,.218,.488,shade(steel,1.25),stone);
  b(x,y+.21,z,2.717,.025,.373,walnut,stone);
  for(let i=-2;i<=2;i++){
    const k=.363+roll()*.211;
    o('valeSedge',x+i*.529,y+.23,z,k,k*1.254,k,shade(i%2?spruce:lime,tint),8207,roll()*PI,roll(),91);
  }
  b(x-1.229,y+.181,z,.143,.524,.143,spruce,metal);
  b(x-1.229,y+.703,z,.129,.093,.129,paper,metal);
  b(x-1.229,y+.795,z,.161,.044,.161,spruce,metal);
}
function corral(K,h,x){
  const {b,emit:o}=K,z=1.874,y=h(x,z)+.188;
  // Open end faces Freshway, clear of the nearest parking stall.
  b(x,y-.117,z,3.821,.117,1.592,steel,stone,0,.34,148);
  for(const q of [-1,1]){
    const a=z+q*.694;
    for(const u of [-1.701,.171,1.701]){
      b(x+u,y,a,.066,1.046,.067,spruce,metal);
      b(x+u,y+.84,a,.071,.132,.072,amber,metal);
    }
    for(const t of [.367,1.023])b(x,y+t,a,3.474,.067,.068,spruce,metal,0,.042,148);
    b(x+1.699,y+1.051,a,.084,1.307,.078,steel,metal);
  }
  b(x+1.699,y+.48,z,.072,.075,1.392,spruce,metal);
  b(x+1.68,y+1.787,z,.103,.715,1.549,spruce,metal);
  b(x+1.62,y+2.408,z,.023,.052,1.488,lime,metal);
  // A raised trolley silhouette on the endplate.
  b(x+1.61,y+2.052,z,.046,.223,.369,paper,metal);
  b(x+1.606,y+2.14,z-.185,.046,.173,.049,paper,metal);
  for(const q of [-1,1])o('disc',x+1.606,y+1.901,z+q*.12,.101,.101,.024,paper,metal,-PI/2);
  // Three nested carts. Only the one pulled free shows its whole basket.
  for(const u of [-1.056,.24,.712]){
    const a=x+u,t=u>.1?.39:.813;
    b(a,y+.142,z,t,.046,.482,steel,metal);
    for(const q of [-1,1]){
      b(a-t*.417,y+.146,z+q*.235,.048,.833,.044,mist,metal);
      b(a,y+.489,z+q*.243,t,.347,.032,[.102,.269,.205],metal);
      for(let j=0;j<3;j++)b(a,y+.534+j*.126,z+q*.263,t,.033,.018,spruce,metal);
      for(const p of [-1,1])o('disc',a+t*.335*p,y,z+q*.203,.153,.153,.064,ink,metal);
    }
    b(a-t*.417,y+.943,z,.067,.059,.579,amber,metal);
    b(a-t*.5,y+.489,z,.028,.338,.49,spruce,metal);
    b(a,y+.481,z,t,.035,.503,spruce,metal);
  }
}
function arbor(K,h,x){
  const {b,emit:o,roll}=K;
  for(const q of [-1,1]){
    const z=q*1.373,y=h(x,z)+.15;
    for(const a of [-2.424,0,2.424]){
      b(x+a,y-.078,z,.367,.575,.361,steel,stone);
      b(x+a,y+.467,z,.178,3.061,.176,cedar,wood,0,.47,148);
      b(x+a,y+.499,z,.189,.208,.187,spruce,metal);
    }
    b(x,y+3.369,z,5.752,.253,.195,walnut,wood,0,.451,148);
    // Bench between the columns on one side, planting on the other.
    b(x+q*1.214,y+.028,z,1.961,.376,.511,spruce,metal);
    for(let j=-1;j<=1;j++)b(x+q*1.214,y+.395,z+j*.182,2.121,.073,.17,honey);
    b(x-q*1.213,y+.027,z,2.071,.511,.536,steel,stone);
    for(let i=-1;i<=1;i++){
      const a=x-q*1.213+i*.634;
      o('valeSedge',a,y+.502,z,.651,.973,.725,i?lime:spruce,8207,roll(),roll(),91);
      o('valeSedge',a+.17,y+.502,z,.478,.721,.544,i?spruce:lime,8207,roll(),roll(),91);
    }
    b(x,3.692,z,5.211,.174,.36,spruce,metal,0,.67,148);
    for(let i=0;i<8;i++){
      const a=x-2.098+i*.57;
      if(MESH.inArcVine){
        const k=.477+.616*roll();
        o('inArcVine',a,3.795-k,z+q*.213,.894,k,.894,i%3?lime:spruce,8207,roll(),roll(),104);
        o('inArcVine',a-.212,3.803-k*.786,z-q*.167,.73,.786*k,.743,i%3?spruce:lime,8207,roll(),roll(),104);
      }
      o('valeSedge',a,3.84,z,.712,.78,.731,shade(i%2?lime:spruce,.742+.364*roll()),8207,roll(),roll(),91);
    }
  }
  for(let j=-5;j<=5;j++)b(x+j*.536,3.721,0,.126,.216,3.852,cedar,wood,0,roll(),148);
}
