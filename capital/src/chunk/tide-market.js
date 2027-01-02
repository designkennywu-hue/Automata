// Thalassa. A covered market at skiff four, working from the water (-v)
// through a washing and packing bay to the ice slabs on the pier (+v).
// Observed references, not measured plans:
// Mykonos harbour. Marble counters under tensioned cloth and arched frames.
// https://dynamic-media-cdn.tripadvisor.com/media/photo-o/29/4c/f7/bc/caption.jpg?h=900&s=1&w=1200
// Aegina's catch from small boats, the covered market and nearby tavernas.
// https://www.greekgastronomyguide.gr/en/item/aegina-municipal-fish-market/
// https://weloveaegina.com/en/aigina/stroll-in-the-fish-market/
// Crates, loose ice, handwritten tickets and contrasting catch.
// https://www.travel.gr/wp-content/uploads/2022/11/shutterstock_1057833956-scaled.jpg
// https://www.aeginaportal.gr/images/xoves4/DSC_0012-psaragora.jpg
// The vaulted spans, dimensions, stair and layout are original to this pier.
import {MESH,lay} from '../meshes.js';
import {frame} from './room-sites.js';
import {register} from './property.js';
import {kit,wood,linen,metal,china,stone,brass,plaster,tile,ink,walnut,
  steel,honey,mist,bronze,shade} from './room-kit.js';
import {catchMeshes,trade} from './tide-market-stock.js';

const {PI,sin,hypot}=Math,deck=-.10,landing=-2.44;
const cream=[.802,.727,.551],wash=[.731,.703,.609],slab=[.545,.569,.543],
  azure=[.036,.179,.401],enamel=[.029,.096,.169],jade=[.036,.223,.205],
  ochre=[.937,.386,.061],iron=[.109,.138,.141],patina=[.151,.247,.201];
const palette={cream,wash,slab,azure,enamel,jade,ochre,iron,patina};
function face(F,a,b,c,d){
  const [x,y,z]=b.map((v,i)=>v-a[i]),[u,v,w]=d.map((p,i)=>p-a[i]);
  const N=[y*w-z*v,z*u-x*w,x*v-y*u],r=hypot(...N);
  if(r>1e-8)F.push({P:[a,b,c,d],N:Array(4).fill(N.map(k=>k/r))});
}
// Each canvas panel sags slightly between ribs. A rolled edge and sewn
// blue strip run perpendicular to the breeze at the two open ends.
function patterns(){
  if(MESH.inQuaySail)return;
  const cloth=[],rib=[],border=[];
  const curve=t=>1-.546*Math.abs(t*2-1)-.454*Math.pow(2*t-1,4);
  const pt=(i,k,j=0)=>[i/16-.5,curve(i/16)-j-.052*sin(k*PI),k-.5];
  for(let i=0;i<16;i++){
    for(let k=0;k<4;k++){
      const p=pt(i,k/4),q=pt(i,(k+1)/4),r=pt(i+1,(k+1)/4),s=pt(i+1,k/4);
      face(cloth,p,q,r,s);face(cloth,s,r,q,p);
    }
    const a=pt(i,0),b=pt(i,1),c=pt(i+1,1),d=pt(i+1,0),
      e=pt(i,0,.083),f=pt(i,1,.083),g=pt(i+1,1,.083),h=pt(i+1,0,.083);
    face(rib,a,b,c,d);face(rib,e,h,g,f);face(rib,b,f,g,c);face(rib,a,d,h,e);
    const high=pt(i,1),high2=pt(i+1,1);
    const low=pt(i,1,.124+.046*(i%2)),low2=pt(i+1,1,.124+.046*((i+1)%2));
    face(border,high,low,low2,high2);face(border,high2,low2,low,high);
  }
  lay('inQuaySail',cloth);lay('inQuayBeam',rib);lay('inQuayBraid',border);
  catchMeshes();
}
function sail(K){
  const {b,cyl,emit,lit,plaque}=K;
  // Rain sheds to the outer edges and the paired inner gutters. Centre
  // ridge is higher and narrower than the two public counter spans.
  for(const [u,w,y,h] of [[-3.218,4.024,2.968,.992],[3.218,4.024,2.968,.992],[0,2.482,3.364,1.08]]){
    for(let i=0;i<3;i++)
      emit('inQuaySail',u,y,-1.877+2.07*i,w,h,2.07,i===1?shade(cream,.916):cream,linen);
    for(let i=0;i<4;i++){
      const v=-2.912+2.07*i;
      emit('inQuayBeam',u,y-.032,v,w,h,.089,bronze,brass);
      if(i===0||i===3)emit('inQuayBraid',u,y+.001,v,w,h,.112,azure,linen,i===0?PI:0);
    }
    for(const j of [-.5,0,.5])
      b(u+w*j*.5,y+h*(j? .698: .905),.193,.052,.057,6.326,iron,metal);
    // Transverse tie under the flying ribs, outside of the headroom.
    for(const v of [-2.697,2.597])b(u,y-.17,v,w,.073,.073,patina,metal);
    if(u){
      b(u,2.886,-.84,.086,.077,3.884,steel,metal);
      lit(u,2.859,-.84,.07,.032,3.801,[.872,.975,1],2.573);
      K.pendant(u,2.205,1.739,2.934,0);
      b(u,2.895,1.75,.049,.922,.052,steel,metal);
    }
  }
  for(const x of [-5.116,-1.201,1.201,5.116]){
    const inner=Math.abs(x)<2, h=inner?3.397:3.023;
    b(x,2.891,.126,.139,.102,6.386,patina,metal);
    b(x,2.973,.099,.178,.053,6.381,enamel,metal);
    for(let i=0;i<4;i++){
      const z=i===3?2.588:-2.69+i*1.847;
      if(inner&&(i===1||i===2))continue;
      cyl(x,0,z,.097,h,bronze,brass);
      cyl(x,.004,z,.153,.168,iron);
      cyl(x,2.766,z,.131,.122,patina,metal);
      if(i===0||i===3){
        cyl(x,h-.055,z,.067,.626,bronze,brass);
        emit('inFruit',x,h+.542,z,.107,.107,.107,ochre,brass);
      }
    }
    if(inner){
      b(x,2.991,.154,.086,.357,6.285,azure,wood);
      for(let i=0;i<3;i++)b(x+Math.sign(x)*.055,3.062+.103*i,.139,.042,.046,6.214,cream,wood);
    }
    b(x,2.787,2.924,.065,.072,.68,bronze,brass);
  }
  b(0,2.78,2.596,2.363,.577,.176,enamel,metal);
  plaque(0,2.8,2.703,2.091,14,enamel);
  for(const h of [2.772,3.336])b(0,h,2.691,2.405,.037,.059,bronze,brass);
  b(0,3.345,2.568,.052,.454,.052,bronze,brass);
  for(const z of [-.842,1.228])b(0,3.115,z,2.389,.089,.071,patina,metal);
  // Enamel fish finial above the entrance.
  emit('inFishMark',0,3.66,2.621,1.329,.472,.185,azure,china);
  emit('inFishBand',0,3.66,2.621,1.329,.472,.185,cream,china);
  emit('inFishEye',0,3.66,2.621,1.329,.472,.185,ink,metal);
}
function shell(f,K){
  const {b,emit,cyl,lit}=K;
  b(0,-.193,0,10.504,.193,5.568,slab,tile|128);
  emit('inRamp',0,deck,3.198,2.055,.101,.828,slab,stone);
  emit('inRamp',0,deck,-3.163,2.053,.101,.758,slab,stone,PI);
  for(const q of [-1,1]){
    // Weather-resistant rear walls, lifted shutters and a straight opening
    // for a loaded hand trolley. Both exits are visible from the entry.
    const x=q*3.222;
    b(x,0,-2.675,4.052,.837,.208,wash,plaster);
    b(x,2.388,-2.675,4.052,.527,.208,wash,plaster);
    b(x,.831,-2.673,4.106,.069,.281,slab,stone);
    for(const i of [-1,1])b(x+i*1.813,.852,-2.679,.425,1.568,.2,wash,plaster);
    b(x,.897,-2.678,.069,1.493,.112,azure);
    b(x,2.102,-2.685,3.263,.065,.133,azure);
    for(const i of [-1,1])b(x+i*1.595,.907,-2.677,.077,1.483,.174,azure);
    b(x,.044,-2.792,4.071,.222,.064,azure,china);
    for(let j=0;j<4;j++)b(x,2.411+j*.106,-2.789,3.832,.071,.085,j?azure:enamel);
    b(q*5.148,0,-.887,.208,2.924,3.547,wash,plaster);
    b(q*5.153,.349,1.764,.182,.442,1.778,wash,plaster);
    b(q*5.159,.775,1.757,.241,.064,1.813,slab,stone);
    b(q*5.152,0,1.763,.21,.364,1.762,azure,china);
    b(q*5.266,.046,-.925,.062,.269,3.53,enamel,china);
    b(q*5.265,2.544,-.942,.067,.167,3.401,azure);
    // Three narrow, deeply shadowed exhaust louvres and a drain pipe.
    for(let j=0;j<3;j++){
      const v=.214-j*.786;
      b(q*5.262,1.476,v,.044,.73,.592,enamel,metal);
      for(let i=0;i<6;i++)b(q*5.298,1.517+i*.109,v,.079,.035,.563,mist,metal);
    }
    cyl(q*5.346,.118,-2.384,.107,2.832,patina);
    for(const h of [.166,1.184,2.505])b(q*5.283,h,-2.385,.215,.073,.148,bronze,brass);
    b(q*1.176,0,-2.672,.123,2.747,.23,azure);
    b(q*1.226,.02,-2.657,.277,.44,.351,slab,stone);
    b(q*1.169,0,2.524,.242,.406,.285,slab,stone);
    b(q*1.164,.376,2.523,.251,.049,.304,azure,china);
    b(q*1.155,.004,-.327,.071,.008,3.878,iron,metal);
    for(let i=0;i<24;i++)b(q*1.155,.012,-2.172+i*.16,.059,.006,.031,steel,metal);
  }
  b(0,2.49,-2.658,2.396,.404,.215,azure);
  lit(0,2.462,-2.702,1.622,.034,.064,[.634,.855,1],2.755);
  sail(K);
  f.mark('receiving door',0,-2.669);
}
function serviceWall(f,K){
  const {emit,b,lit}=K;
  // South gable seen from Tideway. A projecting
  // enamel fish is legible from the net mender's end of the pier.
  b(-5.307,.383,-.643,.128,.924,2.941,enamel,metal);
  b(-5.378,.434,-.643,.031,.813,2.814,cream,china);
  for(const [shape,c] of [['inFishMark',azure],['inFishBand',enamel],['inFishEye',ink]])
    emit(shape,-5.488,.496,-.657,2.21,.704,.226,c,china,-PI/2);
  for(const u of [-1.766,.43])b(-5.422,.764,u,.145,.166,.168,bronze,brass);
  b(-5.404,1.308,-.643,.313,.067,2.976,azure,metal);
  lit(-5.503,1.273,-.643,.063,.039,2.442,[1,.887,.54],1.948);
  f.mark('return stack',-5.633,1.788,.442);
}
// A fixed landing on the existing quay. The nearest part of the boat is
// over two metres from the concrete edge. Keep the stair inside 1.72 m.
function landingSteps(f,K){
  const {b,cyl,emit,lit}=K,x=3.54,v=-5.672,run=4.02,rise=deck-landing,n=15;
  b(4.426,deck-.191,v,1.772,.191,1.696,patina,metal);
  for(const a of [3.842,5.116]){
    b(a,-5.878,-6.211,.138,5.598,.138,walnut,wood);
    b(a,-.422,-5.651,.104,.151,1.753,steel,metal);
  }
  for(const [u,z,d,w] of [[5.28,v,1.656,.047],[4.436,-6.467,.047,1.746]]){
    for(const s of [-1,1])b(u+s*(w/2-.049),deck,z+s*(d/2-.049),.052,1.063,.054,steel,metal);
    for(const h of [.319,.689,.941])b(u,h,z,w,.04,d,bronze,brass);
  }
  for(let j=0;j<n;j++){
    const u=x-run*(j+.5)/n,y=deck-(j+1)*rise/n;
    b(u,y-.142,v,run/n+.006,.142,1.568,patina,metal);
    b(u+run/n*.407,y-.012,v,.043,.018,1.528,ochre,metal);
    if(j%3===0||j===n-1)for(const s of [-1,1])
      b(u,y-.061,v+.748*s,.039,1.116,.044,iron,metal);
  }
  for(const s of [-1,1]){
    emit('inRailFlight',x-run/2,landing+.969,v+.748*s,.051,rise/.982,run,bronze,brass,-PI/2);
    emit('inRailFlight',x-run/2,landing-.228,v+.748*s,.126,rise/.982,run,iron,metal,-PI/2);
  }
  b(-1.762,landing-.198,v,2.564,.131,1.659,iron,metal);
  for(let i=0;i<12;i++)b(-.584-.214*i,landing-.067,v,.209,.067,1.684,
    shade(honey,.6+.072*(i%4)));
  for(const u of [-2.914,-.613]){
    for(const w of [-6.351,-5.129]){
      cyl(u,-6.179,w,.186,4.013,walnut,wood);
      cyl(u,-2.289,w,.198,.068,steel);
    }
    b(u,-2.689,v,.096,.094,1.796,patina,metal);
    cyl(u,-2.753,-6.458,.169,.57,ink);
  }
  b(-2.251,-2.259,-6.385,.367,.065,.082,steel,metal);
  for(const s of [-1,1])b(-2.251+.107*s,landing,-6.385,.076,.185,.071,steel,metal);
  // Oiled rubbing piles and a mineral band at the high water line.
  for(const u of [-6.061,-3.611,5.762]){
    b(u,-6.012,-4.982,.242,5.919,.266,walnut);
    b(u,-3.365,-4.986,.257,.614,.284,[.052,.076,.049]);
    for(const h of [-2.843,-1.662,-.493])b(u,h,-4.986,.285,.104,.297,iron,metal);
  }
  b(-.085,-3.227,-4.848,12.16,.359,.084,[.122,.177,.119],stone);
  b(-.082,-.331,-4.864,12.169,.171,.096,slab,stone);
  // Tide staff, 10 cm marks, read from the boat beside the stringer.
  b(4.402,-3.458,-4.939,.229,2.91,.079,cream,china);
  for(let i=0;i<29;i++){
    const major=i%5===0;
    b(4.398+(major?0:.045),-3.429+i*.1,-4.986,major?.21:.12,.037,.019,
      i<7?azure:enamel,china);
  }
  // Fixed crate pulley. Keep both the cable and the chain bag clear of
  // the wheel path round the corner at the upper landing.
  const p=-2.274;
  cyl(p,deck,-4.676,.151,2.818,patina);
  cyl(p,deck,-4.676,.311,.359,iron);
  b(p,2.552,-5.278,.173,.196,1.517,patina,metal);
  b(p,2.344,-4.846,.205,.208,.536,iron,metal);
  cyl(p,.968,-5.961,.021,1.582,steel);
  emit('rigLoop',p,.781,-5.965,.136,.212,.054,bronze,brass);
  b(p,2.444,-5.945,.105,.164,.136,ochre,metal);
  b(p,.731,-4.562,.351,.382,.183,ochre,metal);
  b(p,.813,-4.453,.192,.137,.052,ink,metal);
  lit(p,2.443,-5.355,.083,.037,.416,[1,.722,.344],2.923);
  f.mark('skiff landing',-1.704,v,landing);
  f.mark('catch hoist',p,-5.96,.81);
  f.pierRoute=[[0,-4.061,deck],[4.308,-4.061,deck],[4.308,v,deck],
    [x,v,deck],[x-run,v,landing],[-1.704,v,landing]];
}
function visits(w,f){
  f.route=[[0,7.31],[0,3.589],[0,1.717],[0,-.334],[0,-2.303]];
  const views={
    thalassa:[0,7.31,1.65,0,-7,78],fishcounter:[-2.672,-.047,1.764,-171,26,69],
    icehouse:[0,-2.303,1.65,-110,12,75],fishquay:[-8.23,9.46,1.69,-41,-6,64],
    landfish:[6.69,-14.13,-.02,-205.7,-4,64],marketsteps:[4.92,-8.54,-1.39,-204.4,-15,77],
    weighfish:[2.044,3.568,1.638,-16,9,67],fillet:[-1.398,-.346,1.494,68,12,74],
    landingslip:[-1.704,-5.672,landing+1.65,-90,-12,78]
  };
  for(const [key,[u,v,h,yaw,pitch,fov]] of Object.entries(views)){
    const [x,z]=f.at(u,v);
    const shot=w.shotsExtra[key]={x,y:f.y+h,z,yaw:90+yaw,pitch,fov,dist:0,mood:'day',
      indoor:Math.abs(u)<5.13&&Math.abs(v)<2.84};
    w.walkSpots.push(shot);
    if(!f.keys.includes(key))f.looks.push({key,id:key});
  }
}
export function tideMarket(w,batches,start){
  if(w.tideMarket||!w.interiors.some(s=>s.keys[0]==='tideway'))return start;
  const f=frame(-582.17,13.16,6940.28,PI/2),S={type:'fishmonger',biome:'coast',
    offset:0,H:3.82,frontEdge:2.914,wall:wash,accent:azure,variant:0,flip:1};
  Object.assign(f,{type:S.type,title:'Thalassa · Fish market',keys:['thalassa','fishcounter','icehouse'],
    looks:[],layout:'Two marble fish counters, wash bench, ice store and separate skiff stair',
    volume:{center:0,w:10.505,d:5.568,H:4.46,back:-2.78}});
  register(f,'coast',f.title,S);
  [f.property.x,f.property.z]=f.at(0,3.627);
  [f.property.fixtures[0].x,f.property.fixtures[0].z]=f.at(0,2.783);
  f.property.note='Two fish counters facing the pier · hoist above the skiff landing';
  const K=kit(f,87,S),outer=kit(f,88,{...S,frontEdge:-100});
  patterns();shell(f,K);serviceWall(f,outer);landingSteps(f,outer);trade(f,K,palette,outer);
  for(const q of [-1,1]){
    K.point(q*3.211,2.175,1.749,4.763,[1,.904,.74],2.949);
    K.point(q*3.079,2.649,-1.328,4.317,[.763,.903,1],3.072);
  }
  f.lights=new Float32Array(K.lamps);
  visits(w,f);delete f.mark;
  w.places.push([f.title,...f.at(0,7.31),f.keys[0]]);
  w.interiors.push(f);w.tideMarket=true;
  for(const {groups} of [K,outer])for(const {mesh,near,rows} of groups.values()){
    w.draws.push({mesh,near,first:start/12,count:rows.length/12,x:f.x,y:f.y+1.379,z:f.z,r:10.369,tenant:true});
    batches.push(rows);start+=rows.length;
  }
  return start;
}
