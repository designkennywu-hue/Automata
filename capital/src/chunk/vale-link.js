// Keep the route on the surveyed Garden House and Freshway plots. The
// generated u,v grid curves in world space, so sample it for every block.
function parcels(w){
  const at=(type,x,z,seed)=>w.interiors.find(f=>f.type===type&&
    Math.hypot(f.x-x,f.z-z)<.008&&Math.abs(f.host?.seed-seed)<1e-7);
  const home=at('home',334.672,6842.049,.785128772);
  const market=at('grocery',-80.836,7191.715,.410238177);
  if(!home||!market)return;
  return {home,market};
}
function departure(w){
  const sites=parcels(w);
  if(!sites)return;
  const {home,market}=sites;
  const pad=w.infrastructure.find(p=>p.role==='charge'&&p.site===w.interiors.indexOf(home));
  if(pad&&Math.hypot(pad.x-345.174,pad.z-6848.455)<.007)return {home,market,pad};
}
export function gardenLink(w,link,path){
  const sites=departure(w);
  if(!sites)return;
  const {home,market,pad}=sites;
  const track=[[pad.x,pad.z,pad.y]];
  let last;
  function to(u,v,lift=.17){
    const [a,b,h]=last??[u,v,lift],n=Math.ceil(Math.hypot(u-a,v-b)/14)||1;
    for(let i=1;i<=n;i++){
      const [x,z]=w.W(a+(u-a)*i/n,b+(v-b)*i/n);
      track.push([x,z,w.plan.ground.at(x,z).y+h+(lift-h)*i/n]);
    }
    last=[u,v,lift];
  }
  // Driveway to the inner pavement, then turn along the back of the
  // commercial strip. Dip to the asphalt at the three residential mouths.
  to(319.063,13.8,.145);to(319.063,-4.591);to(111.38,-4.591);
  for(const v of [64.311,142.063,209.595]){
    to(111.38,v-5.63);to(111.38,v-4.34,.045);
    to(111.38,v+4.34,.045);to(111.38,v+5.63);
  }
  // Existing zebras at the service road, through road and divided avenue.
  // Stay on the near edge of the last one to clear the planted median.
  to(111.38,273.125);to(109.41,273.125);to(108.37,273.125,.06);
  to(101.63,273.125,.06);to(100.57,273.125);to(98.68,273.125);
  to(98.68,278.354);to(23.59,278.354);
  to(23.59,280.27);to(23.59,281.33,.06);to(23.59,293.34,.06);
  to(23.59,294.42);to(23.59,304.32);to(12.54,304.32);
  to(11.44,304.32,.06);to(-11.44,304.32,.06);to(-12.54,304.32);
  // Follow the western walk, then cross between parking courts in the
  // unmarked gap beyond the last stalls, never through a parked vehicle.
  to(-14.4,304.32);to(-14.4,355.15);to(-72.72,355.15,.15);
  const door=path(market);
  door[0][2]=32.72;door[1][2]=32.789;
  to(-72.83,381.1);
  link('Garden house to Freshway',home.keys[0],market.keys[2],[...track,...door]);
}
// Portland street references. Survey-inspired silhouettes and proportions,
// rather than replicas. The beacon lenses are static, as is the bus flag.
// https://www.portland.gov/transportation/planning/122nd-plan/construction/ne-122nd-ave-crossings-project
// https://www.portland.gov/transportation/engineering/accessible-signal-request
// https://www.portland.gov/bes/stormwater/about-green-streets
// https://www.landscapeforms.com/studio-431/studio-431-transit
import {kit,metal,stone,wood,ink,paper,steel,mist,walnut,honey,shade,porcelain} from './room-kit.js';
import {frame} from './room-sites.js';
import {MESH,lay} from '../meshes.js';
const {PI,sin,cos}=Math;
const indigo=[.027,.104,.297],fern=[.112,.313,.146],apple=[.342,.616,.068],
  sea=[.152,.358,.375],dark=[.042,.067,.072],yellow=[.966,.568,.027],maple=[.561,.247,.069];
export function gardenStops(w,batches,start){
  const sites=parcels(w);
  if(!sites||w.valeWayside)return start;
  w.valeWayside=true;
  profiles();
  const land=(x,z)=>w.plan.ground.at(x,z).y;
  // Rotate into the tangent of the bent block at each installation.
  function add(u,v,dir,build){
    const [x,z]=w.W(u,v),[X,Z]=w.W(u+cos(dir),v-sin(dir)),
      f=frame(x,land(x,z)+.17,z,Math.atan2(z-Z,X-x)),
      K=kit(f,138,{frontEdge:-500,H:0,accent:fern});
    build(K,(a,b)=>land(...f.at(a,b))-land(x,z));
    for(const {mesh,near,rows} of K.groups.values()){
      w.draws.push({mesh,near,first:start/12,count:rows.length/12,x,y:f.y+1.52,z,r:8.84,tenant:true});
      batches.push(rows);start+=rows.length;
    }
  }
  for(const [u,count] of [[134,2],[169,1],[228,3],[269,2]])
    add(u,-5.959,PI,K=>post(K,count));
  add(68.2,275.92,0,shelter);
  add(113.53,110.92,-PI/2,rest);
  // Low curbside strips receive runoff between rather than across drives.
  for(const v of [31.48,107.88,182.4,241.44])add(109.81,v,-PI/2,swale);
  add(109.58,275.052,0,beacon);
  add(100.42,271.198,PI,beacon);
  for(const [u,v,d] of [[21.64,279.99,0],[25.59,294.65,PI],
    [12.83,306.977,-PI/2],[-12.83,302.27,PI/2]])add(u,v,d,callBox);
  for(const [key,label,u,v,h,a,b,pitch,fov] of [
    ['valegreen','Rain garden',110.952,105.762,1.53,113.53,111.23,7,68],
    ['valecrossing','Crossing beacon',103.752,281.135,1.399,105.83,273.125,-4.2,73],
    ['valeshelter','Bus shelter',64.016,280.47,1.644,68.2,275.92,3,70]
  ]){
    const [x,z]=w.W(u,v),[X,Z]=w.W(a,b);
    const shot=w.shotsExtra[key]={x,y:land(x,z)+.17+h,z,yaw:Math.atan2(x-X,z-Z)*180/PI,
      pitch,fov,mood:'day',dist:0};
    sites.home.looks.push({id:key,key,label});w.walkSpots.push(shot);
  }
  return start;
}
function profiles(){
  if(MESH.valeSedge)return;
  // Fanned sedges. Broader outer leaves bow towards the inlet stones.
  const leaves=[];
  for(let j=0;j<21;j++){
    const a=j*2.4,dx=sin(a),dz=cos(a),k=(j+.2)/21;
    const n=[dx,.58,dz],point=(t,q)=>{
      const u=q*(.025-.023*t),r=.476*t*(1-.733*k);
      return [dx*r-dz*u,t*(1.179-.235*k)-(.897-.753*k)*t*t,dz*r+dx*u];
    };
    for(let i=0;i<3;i++){
      const t=i/3,p=t+1/3,P=[point(t,-1),point(t,1),point(p,1),point(p,-1)];
      leaves.push({P,N:Array(4).fill(n)},{P:P.slice().reverse(),N:Array(4).fill([-dx,.58,-dz])});
    }
  }
  lay('valeSedge',leaves);
  // Raised graphic on the pedestrian sign, readable from the side road.
  const flat=(P,z=0)=>({P:P.map(([x,y])=>[x,y,z]),N:Array(4).fill([0,0,1])});
  const strokes=[];
  for(const [x,y,u,v,r] of [[.07,.758,-.052,.436,.088],[-.052,.457,-.221,.135,.078],
    [-.036,.456,.098,.366,.08],[.098,.366,.165,.127,.076],[.046,.696,.21,.515,.06],
    [.21,.515,.212,.361,.054],[.031,.705,-.143,.622,.062],[-.143,.622,-.249,.456,.052]]){
    const l=Math.hypot(u-x,v-y),a=(v-y)*r/l,b=(x-u)*r/l;
    strokes.push(flat([[x+a,y+b],[u+a,v+b],[u-a,v-b],[x-a,y-b]]));
  }
  lay('valeWalker',strokes);
  const face=[[0,0],[.5,.5],[0,1],[-.5,.5]];
  const F=[flat(face,.5),{P:face.slice().reverse().map(([x,y])=>[x,y,-.5]),N:Array(4).fill([0,0,-1])}];
  for(let i=0;i<4;i++){
    const a=face[i],b=face[(i+1)%4];
    F.push({P:[[...a,-.5],[...b,-.5],[...b,.5],[...a,.5]],N:Array(4).fill([b[1]-a[1],a[0]-b[0],0])});
  }
  lay('valeDiamond',F);
}
function swale(K,h){
  const {b,emit:o,roll}=K;
  for(let j=-1;j<=1;j++){
    const x=j*2.147,y=h(x,0);
    b(x,y-.117,0,2.139,.169,1.109,[.122,.085,.044],stone);
    for(const s of [-1,1])b(x,y-.136,s*.584,2.144,.262,.092,mist,stone);
    if(j)b(x+j*1.014,y-.104,0,.108,.24,1.143,mist,stone);
    for(let i=0;i<5;i++){
      const u=x-.831+.412*i,k=.49+.224*roll();
      o('valeSedge',u,y+.036,.185*(i%2?1:-1),k,k*.97,k,
        i%2?[.205,.305,.071]:[.082,.217,.131],8207,roll()*PI,roll(),94);
    }
    for(let i=0;i<7;i++){
      const u=x-.877+.295*i;
      o('inBread',u,y+.045,.278*(i%2?1:-1),.183,.117,.203,shade(steel,.55+roll()),stone,roll(),roll(),54);
    }
  }
  // A grated sump at the low end, before the channel meets the kerb.
  const y=h(-3.389,0);
  b(-3.389,y-.152,0,.363,.183,.855,ink,metal);
  for(let i=0;i<9;i++)b(-3.389,y+.026,-.382+.095*i,.362,.034,.037,steel,metal);
}
function seat(K,x,z,length,col){
  const {b}=K;
  for(const q of [-1,1]){
    b(x+q*length*.382,-.097,z,.115,.489,.391,dark,metal);
    b(x+q*length*.382,.354,z-.197,.092,.487,.051,steel,metal);
    b(x+q*length*.43,.389,z+.087,.039,.277,.042,steel,metal);
    b(x+q*length*.43,.633,z,.039,.033,.398,steel,metal);
  }
  for(let j=0;j<5;j++)b(x,.384,z-.195+.097*j,length,.069,.085,shade(col,1+.036*j),wood);
  for(let j=0;j<3;j++)b(x,.518+.114*j,z-.157,length,.104,.056,col,wood);
}
function rest(K){
  const {b,emit:o,cyl:c}=K;
  b(0,-.125,.123,4.849,.176,2.746,mist,stone);
  seat(K,.653,.14,2.329,maple);
  // A small, two-door neighbourhood exchange for seeds and garden tools.
  for(const side of [-1,1])b(-1.356+.39*side,-.086,.098,.081,1.652,.087,honey);
  b(-1.356,.617,.115,1.183,.917,.458,fern);
  b(-1.356,.652,.348,1.112,.815,.029,walnut);
  for(let i=-1;i<=1;i++)b(-1.356+i*.551,.647,.383,.044,.848,.091,maple);
  for(const y of [.657,1.039]){
    b(-1.358,y,.359,1.099,.049,.147,honey);
    for(let j=0;j<5;j++){
      const x=-1.811+.201*j;
      if(j===2)continue;
      b(x,y+.05,.391,.156,.203,.068,[paper,yellow,ink,paper,mist][j],metal);
      b(x,y+.112,.431,.101,.074,.021,j%2?fern:maple,metal);
      o('inFruit',x,y+.117,.451,.053,.055,.018,j%2?yellow:paper,stone);
    }
  }
  b(-1.356,1.507,.137,1.298,.081,.699,fern,metal);
  o('gable',-1.356,1.585,.137,1.314,.287,.723,fern,metal);
  o('gable',-1.356,1.583,.504,1.129,.226,.038,porcelain,metal);
  for(const j of [-1,1])for(const i of [0,1]){
    const x=-1.356+j*(i?.061:.046),y=i?1.682:1.626;
    o('inFruit',x,y,.528,i?.112:.088,.077,.025,ink,metal);
    o('inFruit',x,y+.013,.542,i?.091:.067,.052,.018,yellow,metal);
  }
  b(-1.36,.561,.392,1.191,.075,.593,honey);
  for(const x of [-2.092,-.362,2.041]){
    const k=x>0?.971:.734;
    o('inPot',x,.052,-.392,k*.557,k*.547,k*.557,maple,stone);
    o('valeSedge',x,.039+k*.54,-.392,k,k,k,apple,8207);
  }
}
function shelter(K,h){
  const {b,emit:o,cyl:c,lit}=K;
  // Clear central boarding bay. Seat and windbreak stay inland of the
  // through walk. A shallow steel cap projects over the line diagram.
  b(0,-.171,.21,7.28,.201,3.124,mist,stone);
  // Follow the through pavement across the planting strip to the top of
  // the kerb. The public walk occupies z=1.605..3.205, the road begins
  // at 4.805. Preserve the crossfall and leave the road face exposed.
  const paving=(x,a,b)=>{
    const lo=h(x,a)+.009,hi=h(x,b)+.009,rise=(hi-lo)/.946;
    // The low lip of inRamp sits at .054 of the unit profile.
    o('inRamp',x,hi-rise,(a+b)/2,1.858,rise,b-a,mist,stone,PI,.29+.061*x+.042*a,148);
  };
  for(let j=-1;j<=1;j++){
    const x=1.866*j;
    paving(x,1.603,3.202);
    paving(x,3.212,4.795);
    b(x,h(x,4.608)-.004,4.608,1.841,.019,.138,yellow,stone);
  }
  for(let j=-2;j<=2;j++){
    const x=1.208*j;
    b(x,-.074,-.997,.127,2.741,.131,steel,metal);
    b(x,.033,-.997,.201,.129,.194,dark,metal);
    b(x,2.479,.076,.104,.151,2.879,mist,metal);
    b(x,2.39,-.831,.181,.114,.554,steel,metal);
    if(j<2){
      b(x+.604,2.613,.028,1.148,.077,2.688,[.391,.604,.618],metal);
      b(x+.604,.165,-1.017,1.109,.677,.067,j%2?indigo:sea,metal);
      for(let i=0;i<4;i++)b(x+.604,1.022+.129*i,-1.014,1.164,.056,.049,i===2?apple:sea,metal);
      for(const q of [-1,1])b(x+.605+.459*q,.181,-1.009,.059,2.306,.063,mist,metal);
    }
  }
  b(0,2.456,-1.016,5.091,.182,.191,steel,metal);
  b(0,2.519,1.493,5.097,.187,.12,dark,metal);
  b(0,2.594,1.561,5.092,.081,.041,apple,metal);
  lit(0,2.432,.072,4.852,.054,.092,paper,1.44);
  for(const s of [-1,1]){
    b(s*2.512,2.524,.041,.099,.184,2.909,dark,metal);
    b(s*2.379,.037,.122,.097,2.474,.111,steel,metal);
    for(let i=0;i<6;i++)b(s*2.388,.828+i*.136,-.477,.061,.079,1.121,i%3?sea:apple,metal);
    b(s*2.366,.205,-.475,.096,.491,1.129,indigo,metal);
    b(s*2.407,.252,-.446,.037,.453,.094,apple,metal);
  }
  seat(K,-.559,-.396,2.366,indigo);
  // Travel map and physical card reader on the open boarding side.
  b(1.803,.687,-.924,.928,1.506,.106,dark,metal);
  b(1.803,.741,-.857,.854,1.393,.04,paper,metal);
  b(1.804,1.936,-.832,.843,.191,.022,indigo,metal);
  b(1.587,.972,-.817,.047,.91,.013,fern,metal);
  for(let j=0;j<6;j++){
    const y=1.004+j*.149;
    o('disc',1.587,y,-.803,.091,.091,.025,j===2?yellow:sea,metal);
    b(1.873,y+.033,-.818,j%2?.319:.406,.021,.021,dark,metal);
  }
  b(2.178,.03,.281,.135,1.194,.162,indigo,metal);
  b(2.171,.931,.281,.284,.422,.231,dark,metal);
  lit(2.176,1.152,.406,.192,.136,.023,sea,1.381);
  o('disc',2.176,.993,.41,.107,.107,.019,apple,metal);
  c(-3.191,-.079,.301,.111,3.227,steel);
  c(-3.191,-.128,.301,.279,.267,dark);
  b(-3.191,1.927,.374,.643,1.196,.063,indigo,metal);
  b(-3.191,2.012,.415,.636,.147,.03,apple,metal);
  b(-3.191,2.41,.417,.438,.535,.035,porcelain,metal);
  b(-3.191,2.601,.443,.359,.219,.027,indigo,metal);
  for(const s of [-1,1]){
    b(-3.191+.137*s,2.339,.424,.084,.105,.031,paper,metal);
    o('disc',-3.191+.122*s,2.458,.447,.069,.069,.014,indigo,metal);
  }
  c(3.143,-.037,.618,.578,.881,dark);
  for(let i=0;i<12;i++){
    const a=i*PI/6;
    b(3.143+.282*sin(a),.108,.618+.282*cos(a),.118,.608,.052,steel,metal,a);
  }
  c(3.143,.756,.618,.636,.078,steel);
  c(3.143,.834,.618,.408,.009,ink);
}
function button({b,emit:o}){
  b(0,.841,-.084,.236,.387,.151,ink,metal);
  b(0,1.25,-.094,.243,.278,.056,paper,metal);
  b(0,1.317,-.129,.131,.145,.021,ink,metal);
  o('disc',0,.913,-.175,.17,.17,.052,yellow,metal);
  o('disc',0,.942,-.208,.112,.112,.02,steel,metal);
}
function callBox(K){
  const {b,cyl:c,emit:o}=K;
  c(0,-.16,0,.148,3.21,steel);
  c(0,-.142,0,.298,.309,dark);
  button(K);
  b(0,2.135,.091,.589,.627,.242,ink,metal);
  b(0,2.183,.222,.476,.527,.045,dark,metal);
  b(0,2.72,.266,.647,.063,.408,ink,metal);
  for(const s of [-1,1])b(.274*s,2.162,.257,.051,.572,.394,ink,metal);
  o('valeWalker',0,2.153,.253,.486,.445,.016,paper,metal);
  o('disc',.044,2.504,.257,.082,.082,.022,paper,metal);
}
function beacon(K,h){
  const {b,cyl:c,emit:o}=K;
  c(0,-.19,0,.102,3.645,steel);
  c(0,-.143,0,.303,.418,mist,stone);
  c(0,.247,0,.174,.114,dark);
  button(K);
  o('valeDiamond',0,2.324,.087,1.205,1.205,.065,yellow,metal);
  o('valeDiamond',0,2.367,.131,1.122,1.122,.023,ink,metal);
  o('valeDiamond',0,2.396,.149,1.063,1.063,.023,yellow,metal);
  o('valeWalker',0,2.483,.166,.864,.828,.018,ink,metal);
  o('disc',.078,3.151,.171,.121,.121,.017,ink,metal);
  b(0,2.032,.074,.969,.164,.146,ink,metal);
  for(const s of [-1,1]){
    b(s*.358,2.071,.155,.197,.084,.034,maple,metal);
    b(s*.358,2.142,.165,.229,.032,.128,dark,metal);
  }
  b(0,1.672,.098,.614,.294,.053,yellow,metal);
  for(let i=0;i<3;i++)b(-.14+.108*i,1.755+.061*i,.136,.143,.076,.023,ink,metal);
  b(-.181,1.725,.135,.052,.187,.023,ink,metal);
  b(-.112,1.721,.135,.182,.046,.023,ink,metal);
  // Curb warning panel set level on the pavement to either side of the
  // road. Local forward points toward the driver, the button faces back.
  const z=-1.897,y=h(.094,z);
  b(.094,y-.081,z,.916,.113,1.898,yellow,stone);
  for(let i=0;i<12;i++)b(.094,y+.031,z-.814+.148*i,.823,.012,.062,shade(yellow,.637),stone);
  b(.912,y-.084,z,.751,.108,1.992,mist,stone);
}
function post({b,emit:o},count){
  // Individual doors face the road. Shared rails signal adjacent
  // households without blocking the through walk or a driveway.
  const w=.091+.373*count;
  b(0,-.136,0,.11,1.074,.121,walnut);
  b(0,.883,0,w,.099,.291,honey);
  for(let i=0;i<count;i++){
    const x=(i-(count-1)*.5)*.373,c=[indigo,fern,mist][(count+i)%3];
    o('inSeat',x,.973,.014,.333,.269,.501,c,metal);
    b(x,.993,.258,.267,.194,.037,shade(c,.756),metal);
    b(x,1.144,.287,.071,.025,.039,porcelain,metal);
    if(i===0){
      b(x+.171,1.062,.127,.026,.312,.033,steel,metal);
      b(x+.171,1.295,.183,.029,.087,.122,[.735,.061,.027],metal);
    }
  }
}
