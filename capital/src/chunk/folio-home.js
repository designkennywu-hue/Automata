// A custodian's apartment over the service court, behind the café vault.
// The plaster, beams and continuous shelf take their proportions from
// https://carlobelliniarchitetti.it/en/portfolio/appartamento-a-venezia/
// The 60 m² interior, two approaches and equipment are original to this site.
import {roomEnvelope} from '../room-camera.js';
import {frame} from './room-sites.js';
import {kit,metal,parquet,glow,wood,brass,ink,linen,porcelain,honey,
  stone,bronze,plaster,walnut,paper,shade,lamp} from './room-kit.js';
import {glazing} from './vale-glass.js';
import {register} from './property.js';
import {folioCourt,ascent,flights,rise} from './folio-court.js';
import {folioCart} from './folio-cart.js';
import {lay,MESH} from '../meshes.js';
import {quad,skin,tube} from './under-base.js';
import {folioDesk} from './folio-desk.js';
import {folioRooms} from './folio-rooms.js';
const H=3.35,offset=-3.512,axis=2.376,along=-14.54;
const white=[.786,.71,.589],soot=[.055,.065,.065],sage=[.05,.164,.141],
  peach=[.613,.385,.223],lime=[.629,.559,.453],ox=[.398,.076,.049];
const {PI,cos,sin}=Math;

function house(w,f,K){
  const {b,cyl,lit}=K,g=glazing(w,f);
  b(0,-.246,0,10.403,.227,6.375,lime,stone);
  b(0,-.019,0,10,.019,6,[.463,.259,.133],parquet);
  b(0,H,0,10.489,.216,6.481,white,plaster);
  b(0,0,-3.087,10.35,H,.174,white,plaster);
  b(-5.091,0,0,.182,H,6,white,plaster);
  // Window frames face out along the coffee house and across the service
  // passage. Preserve a clear middle panel for the operator's two sightlines.
  function sash(side,a,d,base,top,n){
    const step=(d-a)/n,m=(a+d)/2;
    const strip=(x,y,z,W,h,D,c,mat)=>side?b(z,y,x,D,h,W,c,mat):b(x,y,z,W,h,D,c,mat);
    const axis=side?5:3;
    strip(m,0,axis+.093,d-a,base-.042,.186,white,plaster);
    strip(m,base-.042,axis+.058,d-a,.042,.234,lime,stone);
    strip(m,top,axis+.093,d-a,H-top,.186,white,plaster);
    for(let j=0;j<=n;j++){
      const x=a+j*step;
      strip(x,base,axis+.056,.067,top-base,.115,sage,wood);
      strip(x,base+.042,axis-.006,.034,top-base-.074,.027,walnut,wood);
      if(j<n){
        strip(x+step/2,base+.136,axis+.122,step-.142,.043,.049,bronze,brass);
        strip(x+step/2,top-.41,axis-.024,.023,.394,.034,sage,metal);
      }
    }
    for(const y of [base,top-.414,top-.061])strip(m,y,axis+.049,d-a,.059,.123,sage,wood);
    strip(m,top+.045,axis+.225,d-a+.12,.131,.207,lime,stone);
    if(side)g.side(axis+.038,a,d,base,top,1);
    else g.end(a,d,base,top,top,axis+.038,1);
  }
  for(const [a,d] of [[-3,-2.77],[-.52,.483],[2.61,3]])
    b(5.093,0,(a+d)/2,.186,H,d-a,white,plaster);
  sash(true,-2.77,-.52,.875,2.7,3);
  sash(true,.483,2.61,.927,2.7,2);
  for(const [x,X] of [[-5.181,offset-1.038],[offset+1.038,-1.887],[1.527,2.025],[4.76,5.186]])
    b((x+X)*.5,0,3.093,X-x,H,.186,white,plaster);
  sash(false,-1.887,1.527,.924,2.769,4);
  sash(false,2.025,4.76,.683,2.769,3);
  g.finish(0);
  // Double doors hinge inwards, parked on either side of the entry.
  b(offset,2.53,3.093,2.076,H-2.53,.186,white,plaster);
  for(const s of [-1,1]){
    b(offset+1.035*s,0,3.063,.127,2.534,.334,walnut,wood);
    b(offset+1.041*s,.085,3.244,.079,2.439,.049,bronze,brass);
  }
  b(offset,2.439,3.072,2.206,.105,.336,honey,wood);
  b(offset,.001,3.088,1.959,.012,.183,bronze,brass);
  b(offset,2.661,3.202,.557,.272,.05,sage,metal);
  for(const x of [-.144,0,.144])b(offset+x,2.708,3.239,.049,.17,.024,bronze,brass);
  for(const s of [-1,1]){
    const x=offset+.973*s;
    b(x,0,2.509,.084,2.408,.971,walnut,wood);
    for(let i=0;i<3;i++)b(x-s*.049,.147+.762*i,2.499,.022,.592,.733,honey,wood);
    for(const y of [.205,1.056,2.117])cyl(x,y,2.99,.072,.154,bronze,brass);
    b(x-s*.091,.969,2.132,.067,.193,.074,soot,metal);
    b(x-s*.119,1.057,2.208,.052,.043,.201,bronze,brass);
  }
  // Planked soffit between irregular dark beams. The last beam bears
  // beyond the opening over the desk instead of dropping a mullion into it.
  for(let i=0;i<9;i++){
    const x=-4.697+1.176*i;
    b(x,3.116,0,.167+.013*(i%3),.2,6,shade(walnut,.73+.14*(i%4)),wood);
    for(const q of [-1,1])b(x,3.026,2.92*q,.201,.091,.151,walnut,wood);
  }
  for(let i=0;i<29;i++)b(0,3.315,-2.891+.2063*i,10,.035,.199,shade(honey,.721+.069*(i%4)),wood);
  for(const s of [-1,1]){
    b(0,H+.214,s*3.163,10.604,.217,.185,peach,stone);
    b(0,H+.428,s*3.175,10.651,.078,.297,lime,stone);
    b(s*5.133,H+.213,0,.184,.217,6.115,peach,stone);
    b(s*5.138,H+.427,0,.264,.075,6.035,lime,stone);
  }
  b(0,H+.217,.112,10.053,.025,5.928,[.222,.201,.158],stone);
  // High shelf directly above the salon casement with books stacked
  // between corbels. Keep a space for the curtain track and lamps.
  b(-.188,2.758,2.827,4.018,.061,.324,honey,wood);
  for(let i=0;i<6;i++){
    const x=-1.977+.639*i;
    b(x,2.572,2.919,.068,.186,.151,bronze,brass);
    if(i===1||i===4){
      for(let j=0;j<3;j++)b(x+.22,2.819+j*.057,2.827,.356,.057,.228,[sage,white,ox][j],linen,.052*(j-1));
    }else K.books(x,2.819,2.839,6);
  }
  for(const [x,z] of [[-3.579,.34],[.61,-1.54],[3.274,-1.638],[3.207,1.386]]){
    cyl(x,3.037,z,.239,.137,soot);
    lit(x,3.017,z,.143,.029,.133,lamp,1.52);
  }
  // Keep all four downlights in the same moving light bank as the home.
  for(const [x,z,r] of [[-3.39,-.692,4.157],[.574,-1.338,3.867],[3.445,.569,4.074],[-.097,1.79,3.881]])
    K.point(x,2.942,z,r,[1,.796,.579],1.781);
}
// A wool runner with repeating roundels and an irregular border. Bake all
// the inlay of each colour together so the pattern needs three submissions.
function textiles(){
  if(MESH.loggiaRose)return;
  const rose=[],leaf=[],rim=[],up=[0,1,0],fall=[],braid=[];
  const carpet=(F,t,h)=>quad(F,t.map(([x,z])=>[x,h,z]),up);
  const lozenge=(F,x,z,r,d,h)=>carpet(F,[[x-r,z],[x,z-d],[x+r,z],[x,z+d]],h);
  for(let i=0;i<5;i++){
    const x=(i-2)*.721;
    for(let j=0;j<16;j++){
      const at=(n,r)=>[x+cos(PI*n/8)*r,sin(PI*n/8)*r];
      carpet(j%2?rose:leaf,[at(j,.106),at(j+.5,.234),at(j+1,.106),at(j+.5,.054)],.001);
      carpet(rim,[at(j,.255),at(j+.5,.313),at(j+1,.255),at(j+.5,.257)],.001);
    }
    lozenge(rose,x,0,.045,.045,.001);
    if(i<4)for(const s of [-1,1])lozenge(leaf,x+.36,s*.205,.118,.163,.001);
  }
  for(const s of [-1,1]){
    for(let i=-17;i<=17;i++)lozenge(i%2?rim:rose,i*.107,.428*s,.044,.033,.001);
    for(const h of [.389,.477])carpet(rim,[[-1.88,s*h],[1.88,s*h],[1.88,s*(h+.009)],[-1.88,s*(h+.009)]],.001);
  }
  lay('loggiaRose',rose);lay('loggiaLeaf',leaf);lay('loggiaRim',rim);
  // A folded striped cover follows the front radius of the bench and
  // hangs free at the hem. Its stripes meet on the same grid.
  const profile=[[.493,2.743],[.501,2.617],[.49,2.514],[.488,2.19],
    [.486,2.092],[.463,2.029],[.414,2.004],[.33,1.996],[.18,1.99],[.097,1.983]];
  const pos=(i,j)=>{
    const [y,z]=profile[i],x=j/22,f=.012*sin(x*23+.113*i)+.004*cos(x*12);
    return [.25+x*.64+i*.004,y+(i<=5?f:0)+.007*cos(j*.74),z+(i>5?f:0)+x*.029];
  };
  for(let i=0;i<profile.length-1;i++)for(let j=0;j<22;j++)
    quad([1,3,17,18,20].includes(j)||i===8?braid:fall,
      [pos(i,j),pos(i+1,j),pos(i+1,j+1),pos(i,j+1)],i<5?up:[0,0,-1]);
  lay('loggiaWeave',fall);lay('loggiaStripe',braid);
  const lamp=[],neck=[[.011,0],[.078,.011],[.147,.066],[.181,.132],[.192,.211],
    [.178,.266],[.147,.301],[.108,.325],[.071,.35],[.051,.393],[.05,.427]];
  skin(lamp,neck.map(([r,h])=>Array.from({length:36},(_,i)=>{
    const a=i*PI/18,k=r*(i%3?.962:1);
    return [cos(a)*k,h,sin(a)*k];
  })),neck.map(([,y])=>[0,y,0]));
  lay('loggiaGlobe',lamp);
  const hook=[];
  tube(hook,[[0,.01,0],[0,.046,.087],[0,.092,.105],[0,.146,.103]],.012,10);
  lay('loggiaHook',hook);
}
// Continuous drip rail and masonry cornice, deep green folding shutters
// and an herb trough at the guard. Leave the operator's lower pane clear.
function casement(K){
  const {b,plant,cyl,lit}=K;
  b(0,H+.083,3.258,10.651,.111,.328,lime,stone);
  b(0,H+.196,3.343,10.658,.059,.239,bronze,brass);
  b(0,H+.256,3.41,10.681,.095,.092,sage,metal);
  for(const x of [-2.152,1.782,4.948]){
    const d=x===4.948?.325:.436;
    b(x,.827,3.233,d,1.948,.084,sage,wood);
    for(let i=0;i<16;i++)b(x,.926+.113*i,3.293,d-.074,.042,.069,shade(sage,1.66),wood);
    for(const y of [1.048,2.46])b(x,y,3.333,d+.039,.046,.038,soot,metal);
  }
  for(const x of [-4.699,-2.272]){
    b(x,1.821,3.252,.163,.391,.127,sage,metal);
    b(x,1.832,3.371,.167,.057,.197,bronze,brass);
    lit(x,1.881,3.381,.115,.312,.127,lamp,1.6);
    b(x,2.192,3.378,.221,.052,.204,sage,metal);
  }
  for(const x of [1.919,4.988]){
    b(x,-.152,3.204,.109,.292,.228,sage,metal);
    cyl(x,-.26,3.221,.106,.194,bronze,brass);
  }
  b(-.183,.768,3.257,3.491,.177,.245,lime,stone);
  b(3.404,.554,3.27,2.81,.118,.222,lime,stone);
  // Cantilever shelf clamped to the end return, carried by two brackets.
  for(const z of [3.854,4.618])b(-2.254,-.211,z,.073,.551,.072,sage,metal);
  b(-2.142,-.071,4.249,.418,.077,1.362,soot,metal);
  b(-2.136,0,4.244,.39,.384,1.326,ox,stone);
  b(-2.112,.379,4.244,.394,.073,1.394,peach,stone);
  b(-2.112,.449,4.244,.389,.026,1.351,ink,stone);
  for(const [i,s] of [.517,.723,.649].entries())plant(-2.136,.425,3.792+.457*i,s,ox);
}
function salon(K){
  textiles();
  const {b,cyl,emit:o,mug,plant,print}=K;
  const red=[.491,.058,.025],charcoal=[.047,.085,.091],marigold=[.756,.344,.068],
    foam=[.297,.514,.411],sand=[.804,.661,.424];
  b(-.161,0,1.28,3.842,.012,1.028,charcoal,linen);
  for(const [name,col] of [['loggiaRose',red],['loggiaLeaf',foam],['loggiaRim',sand]])
    o(name,-.161,.012,1.28,1,1,1,col,linen,0,.556,62);
  b(-.283,0,2.537,2.735,.098,.739,soot,wood);
  b(-.283,.098,2.529,2.816,.211,.837,walnut,wood);
  for(let j=0;j<3;j++){
    const x=-1.213+.93*j;
    b(x,.104,2.094,.91,.193,.045,honey,wood);
    b(x,.196,2.058,.231,.017,.031,bronze,brass);
    b(x,.211,2.047,.189,.011,.018,walnut,wood);
    o('inSeat',x,.306,2.492,.926,.167,.875,shade(red,1-.043*j),linen);
    o('inSeat',x,.465,2.821,.93,.411,.23,shade(ox,1+.055*j),linen);
  }
  for(const [x,c,a] of [[-1.355,marigold,.41],[-1.03,foam,.13],[.892,sand,-.31]])
    o('inPillow',x,.466,2.553,.453,.425,.226,c,linen,a);
  for(const [name,col] of [['loggiaStripe',white],['loggiaWeave',sage]])o(name,0,0,0,1,1,1,col,linen,0,.76,62);
  for(const [x,v,h,s] of [[-1.992,2.406,1.853,.96],[-1.658,2.183,2.067,.674]]){
    cyl(x,h+.395*s,v,.016,3.324-h-.395*s,ink);
    cyl(x,h+.405*s,v,.128*s,.069*s,bronze,brass);
    cyl(x,3.074,v,.141,.251,bronze,brass);
    o('loggiaGlobe',x,h,v,s,s,s,[1,.581,.206],glow,0,1.621,110);
  }
  const x=-2.045,v=2.347;
  cyl(x,0,v,.419,.039,soot);
  cyl(x,.037,v,.058,.548,bronze,brass);
  cyl(x,.558,v,.253,.052,walnut,wood);
  cyl(x,.61,v,.666,.044,porcelain,stone);
  cyl(x,.654,v,.646,.012,peach,stone);
  mug(x-.113,.666,v+.074,sage);
  for(let j=0;j<3;j++){
    const c=[ox,sage,white][j],a=.144-.056*j;
    b(x+.086,.666+j*.038,v-.054,.18,.038,.248,c,linen,a);
    b(x+.085,.673+j*.038,v-.06,.171,.024,.246,paper,linen,a);
  }
  plant(1.6,0,2.524,.917,ox);
  // Work apron, pegs and a small print in the narrow entry. Keep the
  // main floor and the washroom door clear of furniture.
  b(-4.561,1.445,-.242,.798,.16,.058,honey,wood);
  for(let i=0;i<3;i++)o('loggiaHook',-4.84+i*.273,1.498,-.214,1,1,1,bronze,brass);
  o('inSeat',-4.551,.711,-.083,.341,.718,.072,sage,linen);
  o('inSeat',-4.551,.856,-.037,.223,.183,.032,charcoal,linen);
  for(const s of [-1,1])b(-4.551+s*.043,1.411,-.109,.028,.203,.042,walnut,linen);
  print(-4.947,1.167,.948,1.278,.939,ox,PI/2,2);
  print(-2.541,1.224,-.235,.527,.697,ox,0,1);
  print(3.363,1.213,-.087,1.509,.934,sage,0,2);
  print(4.503,1.431,-.081,.475,.549,ox,0,0);
}

// Reject a group only when its padded box projects entirely inside an
// opaque wall. The perspective extrema on a box lie at its vertices if
// every vertex is beyond the wall. Test the two depth endpoints against
// the two lateral and vertical limits. Leave a near-plane allowance.
function hides(eye,front,far,u,v,x0,x1,y0,y1,lo,hi,bottom,top){
  if(eye<.6||front<.04)return false;
  const a=eye/(eye+front),b=eye/(eye+far);
  return u+(x0-u)*(x0>u?b:a)>lo&&u+(x1-u)*(x1>u?a:b)<hi&&
    v+(y0-v)*(y0>v?b:a)>bottom&&v+(y1-v)*(y1>v?a:b)<top;
}
function cover(c){
  // The local archive axes are world +Z and -X. Other orientations
  // remain fully visible. All limits are inset from opaque geometry.
  if(Math.abs(c.a+PI/2)>1e-6)return;
  return (d,x,y,z)=>{
    if(d.rx===undefined)return false;
    const u=z-c.z,v=c.x-x,h=y-c.y,X=d.z-c.z,V=c.x-d.x,Y=d.y-c.y;
    const a=X-d.rz,b=X+d.rz,l=V-d.rx,r=V+d.rx,p=Y-d.ry,q=Y+d.ry;
    // Actual apartment slab, its overhanging roof and the stair return.
    if(hides(6.49-h,p-6.49,q-6.49,u,v,a,b,l,r,-2.8,7.55,-17.69,-11.38)||
       hides(h-10.08,10.08-q,10.08-p,u,v,a,b,l,r,-2.83,7.589,-17.74,-11.337)||
       hides(-2.954-u,a+2.954,b+2.954,v,h,l,r,p,q,-17.63,-11.75,.04,10.03))
      return true;
    // The back of the bedroom and washroom partitions face the desk
    // and the lobby respectively. Never treat a door as a solid wall.
    if(hides(v+14.714,-14.714-r,-14.714-l,u,h,a,b,p,q,4.563,7.342,6.68,9.6)||
       hides(v+14.865,-14.865-r,-14.865-l,u,h,a,b,p,q,-2.61,-1.75,6.66,9.52))
      return true;
    // The café rear masonry has no glass. The bigger plane beyond it
    // covers the archive's plant shutters, stopping short of the arcade.
    return hides(v+8.92,-8.92-r,-8.92-l,u,h,a,b,p,q,-5.7,5.7,.03,4.1)||
      hides(v+9.987,-9.987-r,-9.987-l,u,h,a,b,p,q,-2.785,4.809,.04,6.31);
  };
}
export function folioHome(w,batches,start){
  const c=w.interiors.find(r=>r.keys.includes('linden'));
  if(!c||w.folioHome)return start;
  const [X,Z]=c.at(axis,along);
  const f=frame(X,c.y+rise,Z,c.a);
  const S={biome:'square',type:'home',offset,frontEdge:3.01,accent:sage,H,variant:2,flip:1};
  const A=kit(c,521,{...S,frontEdge:-100,H:-1}),K=kit(f,522,S);
  const [px,pz]=c.at(0,-13.516),rear=frame(px,c.y,pz,c.a);
  const radius=roomEnvelope(rear,15.62,8.647,rise+H),prev=w.cameraRadius;
  w.cameraRadius=p=>Math.min(prev?.(p)??.72,radius(p));
  Object.assign(f,{title:'Custodian’s loggia',type:'home',layout:'One bedroom over the archive court',
    keys:['loggiagate','loggiasalon','keeperaisle'],looks:[],
    volume:{center:0,w:10,d:6,H,back:-3},special:{
      loggiagate:[offset,3.831,1.65,0,6,79],loggiasalon:[-3.234,.961,1.501,-101,7,80],
      keeperaisle:[.824,-2.072,1.65,-156,9,79],highshelf:[1.828,.224,1.536,133,4,71],
      canalfront:[2.873,12.249,2.452,13,4,72]},
    route:[[offset,3.831],[offset,2.735],[offset,.804],[.827,.804],[.824,-2.072]],
    flights:flights.map(([u,v,dir,y])=>({x:u-axis,z:v-along,dir,y:y-rise,run:3.352,rise:1.656}))});
  w.folioHome=f;
  register(f,'square',f.title,S);
  const [x,z]=f.at(offset,3.08);
  Object.assign(f.property,{x,z,district:'Library court',housing:['Custodian’s loggia','Rent'],
    work:'Compare a page proof with the scan from the Reading Room. Send a colour target from the archive lockers.'});
  f.property.fixtures.length=0;
  f.mark('threshold',offset,3.08);f.mark('proof locker',5.28-axis,-11.017-along,1.27-rise);
  f.mark('proof receiver',7.964-axis,5.641-along,2.59-rise);
  f.mark('wall reader',7.126-axis,-4.491-along,2.615-rise);
  f.mark('stair call',-4.804-axis,-9.185-along,1.48-rise);
  const T=kit(c,523,{...S,frontEdge:-100,H:-1}),[cx,cz]=c.at(7.89,-.83),cart=frame(cx,c.y,cz,c.a);
  folioCourt(A);folioCart(c,T);house(w,f,K);casement(K);salon(K);folioRooms(f,K);folioDesk(f,K);
  delete f.mark;
  f.lights=new Float32Array(K.lamps);
  (w.lampZones??=[]).push({x:px,y:c.y+1.606,z:pz,lights:new Float32Array(A.lamps)});
  const labels={keeperbed:'Sleeping alcove',keeperbath:'Washroom',keepergalley:'Corner kitchen',
    lighttable:'Page cradle',folios:'Proof desk',sightline:'At the sill',highshelf:'Window library',
    canalfront:'Over the café',westlane:'Private passage',stepside:'Stair gate',midturn:'Half landing',
    transferarc:'Archive arcade',proofdrop:'Proof lockers',vaultside:'From the roof',upperturn:'At the landing'};
  function shot(site,key,[u,v,y,angle,pitch,fov]){
    const [x,z]=site.at(u,v);
    const pose=w.shotsExtra[key]={x,y:site.y+y,z,yaw:site.a*180/PI+angle,pitch,fov,mood:'day',dist:0,indoor:true};
    w.walkSpots.push(pose);
    if(!f.keys.includes(key))f.looks.push({key,id:key,label:labels[key]});
  }
  for(const [key,p] of Object.entries(f.special))shot(f,key,p);
  for(const [key,p] of Object.entries({
    westlane:[-6.774,4.431,1.58,-1,5,69],stepside:[-6.628,-7.338,1.471,-5,-6,76],
    midturn:[-6.493,-16.488,3.209,-142,-4,77],upperturn:[-4.307,-10.589,8.217,-79,7,73],
    transferarc:[6.688,-6.811,1.527,7,-4,68],proofdrop:[6.389,-12.131,1.776,127,17,68],
    vaultside:[-4.18,2.971,11.716,-21,19,72]}))shot(c,key,p);
  w.places.push([f.title,...f.at(offset,3.831),'loggiagate']);
  w.interiors.push(f);
  const path=pts=>pts.map(([x,z,h=0])=>[...c.at(x,z),c.y+h]);
  const reading=w.interiors.find(r=>r.type==='reading');
  const press=[[8.14,18.472],[8.14,22.946],[15.61,22.946]].map(([u,v])=>[...reading.at(u,v),reading.y]);
  const landing=path(ascent);
  const upper=f.route.slice(1,4).concat([[2.074,.804],[2.222,1.324]]).map(([u,v])=>[...f.at(u,v),f.y]);
  (w.highStreet??=[]).push(['Civic Press to the proof desk','pressdrop','folios',
    [...press,...path([[-6.779,10.2],[-6.779,-6.84]]),...landing,...upper]]);
  w.highStreet.push(['Café lane to the archive lockers','lindencart','proofdrop',
    path([[6.78,10.2],[6.78,-8.79],[6.128,-10.14],[6.128,-12.056]])]);
  const hiddenFrom=cover(c);
  for(const [part,o,r,y] of [[K,f,8.07,1.84],[A,rear,11.71,5.31],[T,cart,8.91,1.44]]){
    for(const {mesh,near,rows} of part.groups.values()){
      // The smallest knobs, loose papers and shaped brass fittings
      // share a 26 m tier. Keep the shell and large furniture intact.
      const range=part===K&&near<=42?26:near;
      w.draws.push({mesh,near:range,hiddenFrom,first:start/12,count:rows.length/12,x:o.x,y:o.y+y,z:o.z,r,tenant:true});
      batches.push(rows);start+=rows.length;
    }
  }
  return start;
}
