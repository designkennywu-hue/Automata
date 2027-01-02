// Civic Press. The Reading Room arcade ends against a blank plinth.
// The roof springs off it at local v=-2.358 and shelters the pavement
// to v=2.14, short of the pedestrian band. The counter faces the walk.
// Deliveries come from the charging court on the left.
// Typology: matali crasset, Kiosque, City of Paris (2017) and the city
// public furniture survey, Manifeste pour la beauté, livre 3 pp.118–119.
import {MESH,lay} from '../meshes.js';
import {quad} from './under-base.js';
import {frame} from './room-sites.js';
import {kit,metal,stone,wood,linen,brass,ink,steel,paper,porcelain,
  bronze,rust,honey,walnut,mist,shade} from './room-kit.js';

const PI=Math.PI, sea=[.033,.123,.112], deep=[.017,.071,.067],
  zinc=[.126,.231,.214], stonework=[.34,.315,.259], cream=[.84,.772,.54],
  gold=[.544,.348,.133], lamp=[1,.816,.54];

// A segmental copper vault, with closed tympana. The same profile,
// reduced to a narrow band, makes the standing seams on the roof.
function canopy(){
  if(MESH.inPressRoof)return;
  const F=[],profile=x=>1-4*x*x;
  for(let i=0;i<16;i++){
    const a=i/16-.5,b=a+.0625,h=profile(a),k=profile(b);
    quad(F,[[a,h,-.5],[a,h,.5],[b,k,.5],[b,k,-.5]],[0,1,0]);
    for(const q of [-.5,.5])
      quad(F,[[a,-.01,q],[b,-.01,q],[b,k,q],[a,h,q]],[0,0,q]);
  }
  quad(F,[[-.5,-.01,-.5],[-.5,-.01,.5],[.5,-.01,.5],[.5,-.01,-.5]],[0,-1,0]);
  lay('inPressRoof',F);
}

function shell(K){
  const {b,cyl,lit,emit,plaque}=K;
  canopy();
  // Continue the arcade's paving to the kiosk, keeping its 14 mm joints.
  // The last course meets the long promenade band at v=2.484.
  for(let j=0;j<6;j++)for(let i=-3;i<=4;i++){
    const z=-1.952+.805*j;
    const edge=j===5||i===-3||i===4;
    b(.193+i*.931,0,z,.917,.009,.791,
      shade(edge?[.214,.191,.145]:stonework,.85+K.roll()*.197),stone);
  }
  b(0,.01,-.538,4.114,.015,3.43,[.08,.071,.058],stone);
  b(0,0,-.545,3.925,.077,3.301,ink,stone);
  b(0,.071,-.536,3.861,.027,3.283,steel,metal);
  b(0,.098,-2.142,3.795,2.346,.119,deep,metal);
  // Two stone returns let the corner posts stand free from the plinth.
  for(const s of [-1,1]){
    b(2.138*s,0,-2.244,.217,3.606,.227,stonework,stone);
    b(2.138*s,.005,-2.163,.371,.269,.339,steel,stone);
    b(2.138*s,3.593,-2.164,.393,.138,.354,stonework,stone);
    for(const z of [-2.035,1.049]){
      const x=1.871*s;
      b(x,.077,z,.13,2.449,.137,deep,metal);
      b(x,.089,z,.167,.272,.179,sea,metal);
      b(x,2.175,z,.17,.182,.171,sea,metal);
      b(x,2.326,z,.201,.036,.199,gold,brass);
      b(x+.065*s,.361,z,.013,1.819,.024,bronze,brass);
    }
    // External gutter downpipes terminate in cast shoes.
    cyl(s*2.173,.117,-1.863,.088,2.494,zinc,metal);
    for(const y of [.167,.989,2.093])cyl(s*2.173,y,-1.863,.115,.031,bronze,brass);
    b(s*2.173,.037,-1.802,.144,.109,.218,deep,metal);
    b(s*2.173,.006,-1.588,.326,.03,.262,ink,metal);
    for(let i=-2;i<=2;i++)b(s*2.173+i*.062,.036,-1.589,.025,.009,.234,steel,metal);
  }
  b(0,2.347,-.483,3.943,.167,3.274,sea,metal);
  b(0,2.463,-.089,4.564,.065,4.427,walnut,wood);
  for(const x of [-1.855,1.855]){
    b(x,2.351,.76,.111,.124,2.626,deep,metal);
    b(x,2.268,1.353,.113,.084,.665,sea,metal);
  }
  b(0,2.523,-.087,4.718,.111,4.484,deep,metal);
  b(0,2.565,-.084,4.761,.029,4.514,bronze,brass);
  emit('inPressRoof',0,2.631,-.095,4.61,.612,4.46,sea,metal);
  for(let i=-4;i<=4;i++)emit('inPressRoof',0,2.634,-.091+i*.549,4.638,.648,.041,zinc,metal);
  for(const x of [-2.323,2.323])b(x,2.602,-.091,.116,.077,4.459,zinc,metal);
  // Enamel name between the two banks of vents.
  b(0,2.658,2.151,1.976,.461,.065,deep,metal);
  plaque(0,2.653,2.191,1.865,10,cream);
  for(const s of [-1,1]){
    for(let i=0;i<5;i++)b(s*(1.093+i*.175),2.705,2.149,.13,.297-.053*i,.025,zinc,metal);
    lit(s*1.141,2.421,1.88,1.571,.053,.05,lamp,2.71);
  }
  lit(0,2.318,-.38,1.825,.032,.173,lamp,2.3);
  // The city plan hangs on the end bay of the reading room, out of the
  // delivery queue and visible from the newsagent's staff entrance.
  b(1.377,3.723,-2.193,10.195,.147,.334,stonework,stone);
  b(1.377,3.696,-2.125,10.259,.037,.288,bronze,brass);
  b(4.255,0,-2.234,3.952,.297,.247,steel,stone);
  b(4.255,.298,-2.292,3.909,3.382,.132,shade(stonework,.841),stone);
  for(const x of [2.468,6.032])b(x,.298,-2.152,.163,3.398,.187,stonework,stone);
  b(4.255,2.637,-2.03,3.46,.109,.491,deep,metal);
  lit(4.255,2.616,-1.904,2.947,.027,.041,lamp,1.61);
  K.print(4.255,.659,-2.181,3.039,1.876,paper,0,0);
}

// Separate cover, masthead, colour woodcut, caption, and retaining lip.
// Thin piles held in a raked rack behind each panel. No texture atlas.
function broadsheets(K,x,y,z,n,rows,step){
  const {b,roll,pick}=K;
  const spot=(u,h,v,w,t,d,col,mat=linen)=>b(x+u,y+h,z+v,w,t,d,col,mat);
  const W=n*step;
  const colours=[rust,gold,[.169,.348,.382],[.466,.225,.109],[.103,.198,.325],sea];
  for(let j=0;j<rows;j++){
    const h=.328*j,v=(rows-1-j)*.094;
    spot(0,h,v,W+.076,.031,.219,deep,metal);
    spot(0,h+.041,v+.093,W+.054,.04,.02,bronze,brass);
    for(let i=0;i<n;i++){
      const X=(i-(n-1)/2)*step,H=.254+.061*roll(),w=step*(.806+.164*roll());
      const mast=pick(colours),body=(i+j*3)%5===1?ink:shade(paper,.774+roll()*.292);
      const dark=body===ink,face=dark?cream:ink;
      spot(X,h+.031,v-.01,w,H,.103,body);
      spot(X,h+H-.027,v+.043,w*.859,.041,.005,dark?paper:mast);
      const r=roll(), col=pick(colours);
      if((i+j*2)%3===0){
        spot(X-w*.152,h+.104,v+.044,w*.487,.071+.054*r,.006,col);
        for(let k=0;k<3;k++)spot(X+w*.247,h+.123+k*.027,v+.044,w*.238,.012,.005,face);
      }else if((i+j)%2){
        spot(X,h+.101,v+.044,w*.844,.079+.041*r,.006,col);
        spot(X+w*.167,h+.113,v+.049,w*.308,.018,.005,cream);
      }else{
        spot(X+(r-.5)*w*.24,h+.117,v+.044,w*.676,.071+.033*r,.006,col);
        spot(X,h+.092,v+.044,w*.686,.009,.007,face);
      }
    }
  }
}

function stand(K){
  const {b,cyl,stool,lit,print,mug,screen,books}=K;
  // Delivery side, adjacent to the arcade. The shutter above the receiving
  // shelf is raised. Its recessed bin opens straight onto the sort bench.
  b(-1.866,.098,-1.452,.11,2.254,1.055,sea,metal);
  b(-1.866,.098,.571,.11,2.254,.838,sea,metal);
  b(-1.866,.098,-.383,.107,.61,1.087,deep,metal);
  b(-1.866,1.273,-.383,.107,1.082,1.087,sea,metal);
  b(-1.796,.704,-.383,1.022,.048,1.144,steel,metal);
  for(let i=0;i<5;i++)b(-1.924,1.279+i*.064,-.383,.038,.046,1.068,zinc,metal);
  for(const z of [-.94,.167]){
    b(-1.942,.752,z,.082,.879,.053,bronze,brass);
    b(-2.092,.578,z,.349,.135,.051,ink,metal);
  }
  lit(-1.944,1.671,-.381,.04,.033,.986,[.257,.983,.65],2.125);
  print(-1.958,.427,.569,.729,1.556,cream,-PI/2,2);
  print(-1.959,.377,-1.45,.906,1.583,cream,-PI/2,1);
  // Side door: 1.1 m opening from the promenade return. Pocket leaf
  // travels behind the fixed rear casement. No hinged door in the walk.
  b(1.857,.098,-1.378,.112,2.25,1.249,zinc,metal);
  b(1.941,.107,-1.387,.041,2.218,1.158,sea,metal);
  b(1.979,1.011,-.927,.055,.263,.041,gold,brass);
  b(1.862,.098,.706,.136,2.263,.586,deep,metal);
  b(1.871,2.246,-.173,.164,.114,1.185,steel,metal);
  print(1.919,.394,.71,.473,1.611,paper,PI/2,2);
  // Rear bank of drawers and shelves. Bound files above, today’s tied
  // bundles below; the central working space stays open to the hatch.
  b(0,.098,-1.76,3.572,.785,.59,sea,metal);
  b(0,.873,-1.748,3.604,.064,.656,honey,wood);
  for(let i=-2;i<=2;i++){
    b(i*.677,.186,-1.455,.651,.617,.033,zinc,metal);
    b(i*.677,.714,-1.412,.178,.029,.064,bronze,brass);
  }
  for(const x of [-1.665,.067,1.665])b(x,.937,-1.868,.04,1.412,.409,walnut);
  b(0,1.575,-1.881,3.487,.037,.437,honey);
  books(-1.598,1.612,-1.796,12);
  books(.221,1.612,-1.793,7);
  b(1.247,1.615,-1.838,.51,.291,.317,steel,metal);
  b(1.253,1.741,-1.678,.288,.066,.017,paper,linen);
  broadsheets(K,.778,.938,-1.583,5,1,.235);
  function parcel(x,y,z,h){
    b(x,y,z,.476,h,.343,shade(paper,.785),linen);
    for(let i=1;i<4;i++)b(x,y+h*i/4,z,.481,.007,.353,mist,linen);
    for(const q of [-1,1])b(x+.156*q,y-.002,z,.028,h+.008,.357,rust,linen);
  }
  parcel(-1.097,.937,-1.664,.185);
  parcel(-.536,.937,-1.768,.232);
  parcel(-1.691,.752,-.511,.164);
  b(-1.881,.93,-.472,.094,.008,.162,porcelain,linen);
  stool(-.441,-.714,.709,.371);
  // Public counter with a short clear low transfer position next to
  // the card terminal and an independent pull-out rack of city maps.
  b(0,.098,.801,3.617,.701,.592,sea,metal);
  b(0,.797,.879,3.78,.055,.799,walnut,wood);
  b(0,.851,.888,3.798,.023,.812,gold,brass);
  b(0,.874,.891,3.826,.035,.826,honey,wood);
  screen(-.924,.909,.831,.416);
  mug(-1.413,.909,.836,cream);
  parcel(.482,.909,1.051,.106);
  b(.452,1.016,1.043,.304,.006,.187,paper,linen);
  b(.452,1.023,.993,.238,.003,.034,ink,linen);
  for(const x of [-1.455,1.45]){
    b(x,.913,1.029,.613,1.441,.074,deep,metal);
    broadsheets(K,x,.959,1.144,2,4,.254);
  }
  for(const x of [-1.315,1.282])broadsheets(K,x,.136,1.216,4,2,.239);
  for(let i=-3;i<=3;i++)b(i*.162,.146,1.123,.131,.57,.055,zinc,metal);
  b(0,.181,1.171,.685,.163,.067,ink,metal);
  for(let i=0;i<4;i++)b(0,.199+i*.04,1.207,.627,.018,.015,steel,metal);
}

export function squareKiosk(world,batches,start){
  const court=world.interiors.find(f=>f.type==='reading');
  if(!court||world.squareKiosk)return start;
  const [x,z]=court.at(11.22,18.858);
  const f=frame(x,0,z,court.a);
  const K=kit(f,317,{type:'records',biome:'square',variant:1,accent:sea,H:2.34,frontEdge:-Infinity});
  shell(K);
  stand(K);
  world.squareKiosk=true;
  for(const [key,u,v,y,yaw,pitch,fov] of [
    ['gazette',-4.97,5.677,1.65,-39.2,-3,61],
    ['firstedition',.672,2.881,1.493,17,8,70],
    ['pressdrop',-4.216,.778,1.413,-64,9,62]
  ]){
    const [X,Z]=f.at(u,v);
    const shot={x:X,y,z:Z,yaw:yaw+f.a*180/PI,pitch,fov,dist:0,mood:'day'};
    world.shotsExtra[key]=shot;
    world.walkSpots.push(shot);
  }
  for(const {mesh,near,rows} of K.groups.values()){
    world.draws.push({mesh,near,first:start/12,count:rows.length/12,x,y:1.896,z:z+1.385,r:6.19,tenant:true});
    batches.push(rows);
    start+=rows.length;
  }
  return start;
}
