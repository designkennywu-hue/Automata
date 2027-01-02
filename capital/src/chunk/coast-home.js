// Tideway. Coordinates are in metres. +z is the pier lane and -z the water.
// The lower workroom is level with the service threshold. A separate door
// and straight flight take the household to an upper landing facing the boat.
import {MESH,lay} from '../meshes.js';
import {tideFittings} from './tide-fittings.js';
import {frame} from './room-sites.js';
import {register} from './property.js';
import {stairs} from './public-halls.js';
import {kit,wood,metal,stone,plaster as limewash,parquet,tile,brass,linen,china,ink,steel,mist,paper,
  blue,honey,walnut,bronze,rust,porcelain,lamp,green,shade} from './room-kit.js';

const {PI,cos,sin}=Math;
const plaster=[.776,.724,.597], sand=[.445,.354,.239], teal=[.018,.224,.249],
  sea=[.028,.098,.149], chalk=[.87,.826,.715], ochre=[.843,.404,.063],
  clay=[.486,.131,.068], pine=[.374,.218,.114], olive=[.279,.332,.132],
  canvas=[.809,.673,.416], brasswork=[.46,.304,.166], ash=[.252,.218,.18];
const level=3.12, roof=6.094, door=-.946, stair=3.614, run=3.988, startStair=2.39, landing=startStair-run, deck=-5.782;

// Build a wall between the actual aperture edges. Reveals and the opening
// share their dimensions on both faces, even where a shutter folds outside.
function elevation(K,y,z,openings){
  const {b}=K,outer=Math.sign(z), H=y?roof-level:level-.181;
  const post=(a,d,h=0,t=H)=>{if(d-a>.002&&t>0)b((a+d)/2,y+h,z,d-a,t,.226,plaster,limewash);};
  let start=-4.624;
  for(const [a,d,sill,head,trim=teal] of openings){
    const x=(a+d)/2,w=d-a;
    post(start,a);
    post(a,d,0,sill);
    post(a,d,head,H-head);
    start=d;
    for(const u of [a,d])b(u,y+sill,z,.094,head-sill,.257,trim);
    // Project the reveal below the plaster soffit while keeping its top fixed.
    b(x,y+head-.012,z,w+.134,.106,.256,trim);
    if(sill){
      b(x,y+sill-.057,z+outer*.046,w+.222,.075,.394,sand,stone);
      b(x,y+sill,z,w,.066,.116,trim);
      b(x,y+head-.284,z,w,.047,.063,trim);
      const n=Math.ceil(w/.857);
      for(let i=1;i<n;i++)b(a+i*w/n,y+sill,z,.042,head-sill,.074,trim);
    }
  }
  post(start,4.624);
}

// Small rubbed brass fittings and overlapping stiles catch the light on
// the sea-facing shutters. A partly folded pair leaves the full bay open.
function shutter({b},x,y,z,width,h,tint,a=0){
  const rect=(u,t,w,v,offset,d,c,m=wood)=>b(x+u*cos(a)+offset*sin(a),y+t,
    z-u*sin(a)+offset*cos(a),w,v,d,c,m,a);
  // The panel is housed in the frame. End the top and bottom rails at
  // the stiles so their end grain cannot share an exposed outside face.
  rect(0,.012,width-.024,h-.024,0,.058,shade(tint,.76));
  for(const q of [-1,1]){
    rect(q*(width/2-.034),0,.068,h,.033,.042,tint);
    rect(0,q>0?h-.079:0,width-.136,.079,.032,.042,tint);
  }
  const count=Math.max(3,Math.ceil((h-.17)/.153));
  for(let i=0;i<count;i++)rect(0,.083+i*(h-.17)/count,width-.138,(h-.17)/count-.011,.035,.028,tint);
  for(const j of [.143,h-.178])rect(0,j,width-.026,.038,.064,.011,brasswork,brass);
}

function abutments(f,K){
  const {b,lit,emit}=K;
  b(0,-.19,0,9.7,.19,7.7,[.291,.276,.224],tile|128);
  // A dry passage into the household and a broad cart opening into the loft.
  for(const [x,w] of [[door,3.092],[stair,1.797]]){
    emit('inRamp',x,-.114,4.259,w,.114,.828,sand,stone);
    b(x,-.013,3.848,w+.024,.019,.14,bronze,brass);
  }
  // Solid floor on the home side, with separate slabs at both stair landings.
  const upper=(x,z,W,D)=>b(x,level-.181,z,W,.181,D,[.386,.212,.093],parquet,0,z);
  // Slab ends bear against the side walls' inner faces at x=±4.624.
  upper(-1.038,0,7.172,7.694);
  upper(3.586,(landing-3.85)/2,2.076,landing+3.85);
  upper(3.586,(startStair+3.85)/2,2.076,3.85-startStair);
  b(2.544,0,0,.182,level-.181,7.344,plaster,limewash);
  // Only the stair void lacks a slab. Return the exposed stringer there.
  b(2.591,level-.181,(landing+startStair)/2,.086,.181,run,pine);
  b(2.544,level,.947,.182,roof-level,5.442,plaster,limewash);
  b(2.544,level+2.377,-2.699,.182,roof-level-2.377,1.85,plaster,limewash);
  stairs(f,K,stair,0,startStair,1.869,level,run,-1);

  for(const q of [-1,1]){
    const x=4.737*q;
    // Two deep punched openings on each return, split by a full-height pier.
    for(const [y,h] of [[0,level],[level,roof-level]]){
      const lo=y===0&&q===1?1.945:1.103,top=2.519;
      b(x,y,0,.226,lo,7.7,plaster,limewash);
      b(x,y+top,0,.226,h-top,7.7,plaster,limewash);
      for(const [v,w] of [[0,1.714],[-3.238,1.224],[3.238,1.224]])b(x,y+lo,v,.226,top-lo,w,plaster,limewash);
      for(const v of [-1.742,1.742]){
        b(x,y+lo-.061,v,.369,.068,1.88,sand,stone);
        for(const i of [-1,0,1])b(x,y+lo,v+.875*i,.137,top-lo,.051,teal);
        b(x,y+top-.041,v,.138,.057,1.761,teal);
        b(x,y+lo,v,.138,.059,1.761,teal);
      }
    }
    b(q*4.847,.001,0,.081,.373,7.718,ash,stone);
    b(q*4.862,level-.257,0,.124,.144,7.808,sand,stone);
  }
  // Lower and upper floor openings follow different room plans.
  elevation(K,0,3.737,[[-2.507,.615,0,2.427],[.961,2.108,1.048,2.336],[2.703,4.52,0,2.451,clay]]);
  elevation(K,0,-3.737,[[-4.181,-3.022,1.093,2.365],[-2.457,.565,0,2.427],[.927,2.086,1.093,2.365]]);
  elevation(K,level,3.737,[[-4.068,-2.187,.841,2.466],[-1.163,.013,1.007,2.439],
    [.636,2.133,1.822,2.412],[2.96,4.252,1.112,2.464]]);
  elevation(K,level,-3.737,[[-4.283,-2.396,.642,2.515],[-2.046,.45,.77,2.515],[.703,2.398,0,2.483]]);
  for(const q of [-1,1]){
    shutter(K,door+q*1.98,.053,3.923,.781,2.365,teal);
    shutter(K,door+q*2.737,.053,3.903,.694,2.365,shade(teal,1.27),q*.122);
    shutter(K,-3.124+q*1.209,level+.852,3.916,.474,1.617,teal,q*.18);
    shutter(K,-3.346+q*.948,level+.654,-4.057,.433,1.864,teal,PI+q*1.34);
    b(door,2.448,q*3.91,3.534,.155,.267,pine);
    for(let j=-3;j<=3;j++)b(door+j*.468,2.508,q*4.051,.036,.036,.014,bronze,brass);
    b(0,2.872,q*3.881,9.632,.146,.198,sand,stone);
  }
  // Tiled over-door light and a glazed number on the domestic jamb.
  b(stair,2.472,3.871,1.988,.127,.282,clay,stone);
  lit(stair,2.459,3.913,.956,.026,.087,lamp,2.17);
  b(2.389,1.515,3.871,.247,.294,.063,sea,china);
  for(let i=0;i<2;i++)b(2.337+i*.099,1.562,3.908,.048,.185,.011,chalk,china);
  b(2.629,1.032,4.018,.186,.338,.334,walnut);
  b(2.632,1.179,4.192,.123,.041,.021,ink,metal);
  // Lean timber canopy and a pair of amber bulkhead lamps.
  b(door,2.642,4.273,3.882,.079,.891,teal);
  for(const q of [-1,1]){
    b(door+q*1.715,2.487,4.264,.114,.167,.873,pine);
    b(door+q*1.73,2.058,4.004,.199,.313,.101,brasswork,brass);
    lit(door+q*1.73,2.103,4.066,.124,.197,.049,lamp,2.46);
  }
  for(let i=0;i<9;i++){
    const z=-3.419+.852*i;
    b(-1.092,2.773,z,7.034,.171,.139,pine);
    b(-1.092,roof-.129,z,7.034,.129,.117,shade(pine,.88));
  }
  b(0,roof,0,9.872,.212,7.892,plaster,limewash);
  for(const q of [-1,1]){
    b(q*4.733,roof+.212,0,.253,.419,7.722,plaster,limewash);
    b(q*4.733,roof+.631,0,.293,.073,7.801,clay,stone);
    b(0,roof+.212,q*3.736,9.21,.353,.224,plaster,limewash);
    b(0,roof+.565,q*3.736,9.224,.077,.272,clay,stone);
  }
  for(let j=0;j<3;j++){
    const x=1.463+j*1.049;
    b(x,roof+.212,1.351,.941,.26,1.786,steel,metal);
    b(x,roof+.468,1.351,.896,.019,1.736,sea,china);
    for(let i=-2;i<=2;i++)b(x,roof+.487,1.351+i*.311,.892,.006,.014,mist,metal);
  }
  // Vent stack, cap and corner downpipe, anchored through the floor line.
  b(-3.955,roof+.212,.536,.555,1.161,.511,plaster,limewash);
  b(-3.955,roof+1.373,.536,.675,.092,.637,clay,stone);
  for(let i=0;i<3;i++)b(-3.955,roof+1.119+i*.075,.273,.329,.042,.017,ink,metal);
  K.cyl(4.724,.086,3.978,.103,roof+.36,teal);
  for(let j=0;j<4;j++)b(4.724,.438+j*1.869,3.932,.142,.037,.237,brasswork,brass);
}

function guards(K,x,y,z,L,side=false){
  const n=Math.ceil(L/1.291),{b}=K;
  for(let i=0;i<=n;i++){
    const a=L*(i/n-.5);
    b(x+(side?0:a),y,z+(side?a:0),.065,1.023,.065,teal);
  }
  for(const t of [.186,.444,.705,1.006]){
    const r=t>1?.072:.033;
    b(x,y+t,z,side?r:L,r,side?L:r,t>1?pine:teal);
  }
}

function mooring(f,K){
  const {b,emit,cyl}=K;
  // End the galleries 118 mm inside the existing pier edge. The lower walk
  // is supported by the quay. The shade ribs land on the upper rail posts.
  b(0,-.123,-4.815,9.737,.11,1.936,ash,stone);
  for(let i=0;i<12;i++)b(0,-.016,-3.936-i*.159,9.693,.023,.151,shade(ash,.85+i%4*.067));
  b(0,level-.16,-4.824,9.789,.16,1.949,pine);
  b(0,level-.208,deck,9.889,.211,.135,teal);
  for(const x of [-4.719,-2.268,.552,2.618,4.718]){
    b(x,.004,deck+.106,.154,roof-.067,.154,teal);
    b(x,.005,deck+.106,.218,.32,.218,sand,stone);
    b(x,level-.31,-4.797,.142,.15,2.042,pine);
    b(x,roof-.099,-4.819,.109,.142,2.183,teal);
  }
  b(0,roof-.098,deck+.082,9.863,.133,.176,teal);
  for(let i=0;i<15;i++)b(0,roof+.037,-3.954-i*.138,9.838,.037,.073,shade(canvas,.86+(i%5)*.051));
  for(const q of [-1,1])guards(K,q*4.784,level,-4.819,1.931,true);
  guards(K,0,level,deck+.078,9.623);
  guards(K,-1.014,0,deck+.078,7.558);
  // Fixed landing on four piles. Inner face of the skiff starts at
  // z=-8.13. The fenders stop at -7.66, clear of the moored hull.
  const y=-2.58, v=-6.662, run=4.114, top=3.027;
  b(-3.047,y-.211,v,3.946,.144,1.626,teal);
  for(let j=0;j<18;j++)b(-4.904+j*.218,y-.067,v,.211,.067,1.639,shade(pine,.72+j%3*.069));
  for(const x of [-4.804,-1.295])for(const z of [-7.323,-6.04]){
    cyl(x,-5.982,z,.158,3.746,ash,wood);
    cyl(x,-2.327,z,.181,.056,steel);
  }
  for(let j=0;j<3;j++){
    const x=-4.417+j*1.303;
    cyl(x,y-.271,-7.506,.206,.592,ink);
    b(x,y,-7.27,.051,.136,.069,steel,metal);
    b(x,y+.101,-7.27,.336,.055,.058,steel,metal);
  }
  const t=run/16,r=-y/16;
  for(let i=0;i<16;i++){
    const u=top-(i+.5)*t,Y=-(i+1)*r;
    b(u,Y-.153,v,t+.007,.153,1.536,pine);
    b(u+t*.43,Y-.014,v,.041,.021,1.507,ochre,metal);
    if(i%3===0)for(const s of [-1,1])b(u,Y-.061,v+s*.718,.043,1.089,.043,steel,metal);
  }
  for(const s of [-1,1]){
    emit('inRailFlight',top-run/2,y+.96,v+s*.718,.048,-y/.982,run,bronze,brass,-PI/2);
    emit('inRailFlight',top-run/2,y-.217,v+s*.718,.127,-y/.982,run,steel,metal,-PI/2);
  }
  b(3.849,-.186,v,1.647,.186,1.783,pine);
  guards(K,3.854,0,-7.492,1.639);
  guards(K,4.637,0,-6.676,1.717,true);
  for(const u of [3.186,4.49]){
    b(u,-.539,-6.566,.117,.354,1.856,steel,metal);
    b(u,-5.42,-7.271,.175,4.91,.175,ash);
    for(const h of [-2.87,-.738])b(u,h,-7.271,.194,.095,.194,bronze,metal);
  }
  f.mark('skiff landing',-3.29,v,y);
}

// The existing concrete pier ends at v=-5.9. Fit bolted timber rubbing
// piles beyond each landing, with a fouled band at the normal waterline.
function quayWall({b,emit}){
  b(0,-.393,-5.919,18.446,.237,.126,ash,stone);
  b(0,-3.276,-5.935,18.431,.441,.127,[.071,.102,.067],stone);
  for(const q of [-1,1])for(const s of [5.57,8.828]){
    const x=q*s;
    b(x,-5.785,-6.141,.307,5.696,.312,pine);
    b(x,-3.323,-6.144,.321,.651,.321,shade(olive,.319),wood);
    for(const h of [-2.477,-.793,-.338]){
      b(x,h,-6.117,.343,.126,.441,h<-.4?shade(steel,.369):bronze,metal);
      for(const i of [-1,1])b(x+i*.081,h+.04,-6.345,.044,.044,.038,brasswork,brass);
    }
    b(x,-.122,-6.141,.323,.071,.333,ochre,metal);
    b(x,-2.36,-6.32,.174,1.55,.071,shade(ash,.586));
  }
  // A lifering on the guardrail, offset from the stairs and the mooring.
  b(1.493,.73,-5.794,.073,.261,.203,brasswork,metal);
  emit('rigLoop',1.493,.257,-5.874,.673,.689,.092,rust,china,PI);
  for(const q of [-1,1])b(1.493+q*.301,.554,-5.877,.085,.102,.098,chalk,linen);
}

function visits(w,f){
  const U=level;
  f.route=[[door,7.96],[door,4.26],[door,2.363],[door,-2.371],[door,-4.482]];
  f.upperFloor=U;
  f.upperRoute=[[stair,6.371,0],[stair,startStair,0],[stair,landing,U],
    [stair,-2.78,U],[1.324,-2.78,U],[.921,-.892,U],[-.718,-.892,U]];
  const views={
    tideway:[door,7.96,1.65,0,-13,77],
    mending:[door,2.943,1.452,36,8,74],
    netcart:[-6.10,6.8,1.42,157,18,54],
    quayarch:[-.946,4.04,1.65,115.5,1,47],
    boathouse:[door,-4.482,1.65,166,6,77],
    entryhall:[stair,6.371,1.65,0,-11,68],
    windowdesk:[-.718,-.892,U+1.65,0,13,75],
    desk:[-.728,-1.819,U+1.487,0,12,63],
    loggia:[1.65,-4.792,U+1.509,91,7,74],
    berthlook:[-2.32,1.542,U+1.635,111,9,54],
    cabin:[-.494,2.627,U+1.513,77,11,69],
    quaygalley:[-.377,-1.129,U+1.503,-116,12,78],
    quayside:[10.9,-18.3,5.74,149.22,9.72,49],
    netloft:[-3.7,12,1.85,-18.6,-7.3,60],
    berth:[7.2,-11.2,-.98,140.36,-10.7,67]
  };
  f.looks=[];
  for(const [key,[u,v,h,yaw,pitch,fov]] of Object.entries(views)){
    const [x,z]=f.at(u,v);
    const shot=w.shotsExtra[key]={x,z,y:f.y+h,yaw:f.a*180/PI+yaw,pitch,fov,dist:0,mood:'day',indoor:true};
    w.walkSpots.push(shot);
    if(!f.keys.includes(key))f.looks.push({id:key,key});
  }
}

export function coastHome(w,batches,start){
  const f=frame(-566.9,13.16,6965.3,-PI/2);
  const S={biome:'coast',type:'home',flip:1,variant:2,offset:door,accent:teal,wall:plaster,H:roof};
  Object.assign(f,{type:'home',title:'Tideway · Net loft',layout:'private stair over a working loft',
    volume:{center:0,w:9.7,H:roof+.82,back:deck},keys:['tideway','mending','boathouse']});
  register(f,'coast',f.title,S);
  f.property.housing=['Quayside home','Rent'];
  f.property.note='One bedroom above a net loft · private stair and skiff landing';
  const K=kit(f,2,S);
  abutments(f,K);
  mooring(f,K);
  workshop(f,K);
  sleeping(f,K);
  washroom(f,K);
  equipment(f,K);
  galley(f,K);
  sitting(f,K);
  veranda(K);
  quayWall(K);
  tideFittings(f,K,level);
  netCart(f,K);
  function lights(Y,target){
    for(const q of [-1,1])for(const s of [-1,1]){
      const x=q<0?-2.833:1.593;
      target.point(x,Y+2.574,s*1.847,4.96,s>0?[1,.764,.523]:[.839,.937,1],Y?2.845:3.179);
    }
    return new Float32Array(target.lamps);
  }
  f.lights=lights(0,K);
  (w.lampZones??=[]).push({x:f.x,y:f.y+level,z:f.z,volume:f.volume,local:f.local,lights:lights(level,kit(f,3,S))});
  visits(w,f);
  delete f.mark;
  w.places.push([f.title,...f.at(door,4.278),'tideway']);
  w.interiors.push(f);
  for(const {mesh,near,rows} of K.groups.values()){
    w.draws.push({mesh,near,first:start/12,count:rows.length/12,x:f.x,y:f.y+2,z:f.z,r:near<=62?14:11,tenant:true});
    batches.push(rows);start+=rows.length;
  }
  return start;
}

// A mending frame carries one sagging diamond mesh. Woven two ways in a
// single instanced draw, the cords open onto the real return windows.
function webbing(){
  if(MESH.inNetLoft)return;
  const points=[],nx=17,ny=10;
  const at=(i,j,k)=>{
    const u=i/nx,v=j/ny;
    return [u-.5,v*.915+.084-.084*sin(PI*u),.34*sin(4*PI*u+.73*v)*sin(PI*v)+k*.041];
  };
  for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)for(const k of [-1,1]){
    const a=at(i,j+(1-k)*.5,k),t=at(i+1,j+(1+k)*.5,k);
    const corner=(p,s)=>[p[0],p[1]+s*.0067,p[2]];
    const P=[corner(a,-1),corner(t,-1),corner(t,1),corner(a,1)];
    points.push({P,N:Array(4).fill([0,0,1])},{P:[...P].reverse(),N:Array(4).fill([0,0,-1])});
  }
  lay('inNetLoft',points);
}

function sink(K,x,y,v,L,D,finish){
  const {b,cyl}=K;
  b(x,y-.202,v,L,.076,D,steel,metal);
  for(const s of [-1,1]){
    b(x+s*(L-.046)*.5,y-.131,v,.046,.144,D,finish,china);
    b(x,y-.131,v+s*(D-.044)*.5,L-.092,.144,.044,finish,china);
  }
  const z=v-D*.5+.014;
  cyl(x,y,z,.043,.318,steel);
  b(x,y+.3,z+.116,.042,.036,.248,steel,metal);
  cyl(x,y+.251,z+.223,.04,.069,steel);
  for(const q of [-1,1])cyl(x+q*.14,y,z,.048,.063,q<0?teal:rust);
  cyl(x,y-.126,v,.072,.007,ink);
}

function workshop(f,K){
  webbing();
  const {b,lit,cyl,emit}=K,x=-3.489;
  // Bleached trestles and waxed floats ready to go back on a repaired seine.
  for(const q of [-1,1]){
    const z=.29+q*1.341;
    b(x,0,z,1.331,.117,.132,walnut);
    b(x,.383,z,1.193,.106,.127,pine);
    for(const s of [-1,1])b(x+s*.471,0,z,.12,.814,.126,pine);
    b(x-.348,.821,z,.078,1.523,.087,teal);
  }
  b(x,.074,.29,.112,.189,2.673,walnut);
  b(x,.784,.29,1.304,.082,3.02,pine);
  b(x-.348,2.275,.29,.072,.09,2.782,teal);
  emit('inNetLoft',x-.348,.892,.29,2.659,1.395,.508,ochre,linen,PI/2,0,62);
  for(let j=0;j<11;j++){
    const z=.29+1.327-j*.2654;
    const h=2.284-.117*sin(PI*j/10);
    emit('disc',x-.334,h-.049,z,.097,.097,.147,j%3?clay:paper,china);
    b(x-.327,h+.047,z,.022,2.319-h,.024,canvas,linen);
  }
  for(let j=0;j<3;j++){
    const z=1.312-.212*j;
    cyl(x+.289,.866,z,.17,.018,walnut,wood);
    cyl(x+.289,.884,z,.138,.233,[pine,teal,ochre][j],linen);
    cyl(x+.289,1.117,z,.17,.016,walnut,wood);
    cyl(x+.289,1.133,z,.042,.027,steel);
  }
  // A shuttle wound with yellow twine, gauge and needle box.
  b(x+.298,.867,.236,.078,.021,.423,paper,wood,.146);
  for(let i=0;i<9;i++)b(x+.298,.888,.122+i*.025,.093,.018,.021,ochre,linen);
  b(x+.389,.867,-.529,.249,.064,.374,sea,metal);
  b(x+.389,.931,-.529,.186,.007,.269,steel,metal);
  for(let j=0;j<4;j++)b(x+.315+j*.046,.937,-.559,.012,.009,.169,bronze,brass);
  K.stool(-2.289,.478,.492,.443);
  f.mark('net mending frame',x+.423,.24,.875);

  const wet=-3.46;
  b(wet,.035,-3.121,1.895,.132,.734,ash);
  b(wet,.164,-3.121,1.876,.505,.721,teal);
  sink(K,wet,.858,-3.148,1.518,.703,steel);
  b(wet,.67,-3.488,1.874,.179,.073,steel,metal);
  for(const q of [-1,1])b(wet+q*.833,.663,-3.119,.159,.196,.732,pine);
  for(let j=0;j<7;j++)b(wet+.833,.859,-3.381+.081*j,.13,.008,.026,ash);
  b(wet,.003,-2.441,1.511,.011,.188,ink,metal);
  for(let i=-8;i<=8;i++)b(wet+i*.086,.013,-2.441,.047,.011,.169,steel,metal);
  f.mark('wash trough',wet,-2.852,.876);

  // Cold stock arriving from the chandlery, reels and a rack of wet gear.
  for(const q of [-1,1])b(2.173,.045,1.317+q*1.259,.493,2.116,.067,walnut);
  for(let j=0;j<4;j++)b(2.136,.12+j*.619,1.317,.591,.078,2.512,pine);
  for(let j=0;j<6;j++){
    const z=.354+j*.368,x=1.967;
    emit('disc',x,1.451,z,.307,.307,.294,[clay,sea,canvas,ochre,green,pine][j],linen,-PI/2);
    emit('disc',x-.149,1.515,z,.179,.179,.051,walnut,wood,-PI/2);
    b(2.014,.819,z,.361,.368,.342,j%2?teal:sea,metal);
    b(1.825,.958,z,.021,.071,.211,paper,linen);
  }
  for(const z of [.493,1.268,2.127]){
    b(2.035,.197,z,.437,.371,.576,ash);
    b(1.798,.384,z,.044,.127,.306,ink,metal);
  }
  b(2.277,1.976,-1.687,.192,.114,2.536,teal);
  for(let j=0;j<3;j++){
    const z=-.842-j*.723,c=[ochre,teal,rust][j];
    b(2.081,1.989,z,.323,.063,.047,bronze,brass);
    emit('rigLoop',1.929,1.08,z,.379,.951,.084,canvas,linen,-PI/2);
    b(2.114,.702,z,.167,1.047,.521,c,linen);
    b(2.114,1.739,z,.125,.204,.228,c,linen);
    b(2.017,1.353,z,.043,.061,.545,paper,linen);
  }
  for(let i=0;i<2;i++){
    const u=.842+.771*i;
    b(u,.037,-2.729,.669,.441,.603,teal,metal);
    for(let q=0;q<3;q++)b(u,.082+q*.109,-2.424,.574,.056,.019,sea,metal);
    emit('rigCoil',u,.477,-2.729,.617,.114,.59,i?canvas:ochre,linen);
  }
  f.mark('marine supplies',1.086,-2.469,.514);
  for(const u of [-3.14,1.213]){
    for(const z of [-.871,1.551])b(u,2.482,z,.025,.348,.025,steel,metal);
    b(u,2.439,.343,.212,.096,2.759,sea,metal);
    lit(u,2.413,.343,.149,.031,2.589,porcelain,2.164);
  }
}

function equipment(f,K){
  const {b,emit,cyl,lit}=K,x=-.726,z=-3.058,U=level;
  b(x,U+.706,z,2.204,.065,.837,pine);
  for(const q of [-1,1]){
    b(x+q*.978,U,z,.079,.707,.713,teal,metal);
    b(x+q*.978,U+.001,z,.126,.037,.748,ash,metal);
  }
  b(x,U+.547,z-.233,1.904,.121,.076,ink,metal);
  // Display faces 64 and 65 are baked from the address register and its
  // measured neighbour distances, including nearby businesses on these piers.
  for(const q of [-1,1]){
    const u=x+q*.378,a=-q*.129;
    b(u,U+.772,z-.174,.239,.029,.173,steel,metal,a);
    b(u,U+.795,z-.192,.043,.413,.062,steel,metal);
    b(u,U+.919,z-.143,.729,.396,.054,ink,metal,a);
    b(u+.032*sin(a),U+.936,z-.143+.032*cos(a),.699,.364,.012,q>0?ochre:teal,71,a,q>0?65:64,74);
    lit(u+.314,U+.922,z-.069,.019,.007,.011,[.302,.926,.712],1.993);
  }
  b(x,U+.771,z+.147,.57,.021,.196,ink,metal);
  for(let i=0;i<3;i++)for(let j=0;j<11;j++)
    b(x+(j-5)*.048,U+.792,z+.111+i*.047,.039,.009,.035,mist,metal);
  for(const q of [-1,1]){
    const u=x+q*.472;
    b(u,U+.771,z+.127,.199,.041,.211,ink,metal);
    cyl(u,U+.812,z+.127,.029,.125,steel);
    emit('inStool',u,U+.936,z+.127,.079,.066,.078,q<0?teal:rust,metal);
  }
  const e=x+.763;
  b(e,U+.014,z,.315,.567,.637,ink,metal);
  for(let i=0;i<3;i++){
    const u=e+(i-1)*.092;
    b(u,U+.091,z+.332,.072,.431,.042,steel,metal);
    lit(u,U+.465,z+.355,.042,.027,.015,i?lamp:teal,1.82);
  }
  for(let j=0;j<3;j++)b(x-.864,U+.772+j*.031,z+.053,.274,.03,.401,j===0?sea:canvas,linen,j*.075);
  K.mug(x+.873,U+.771,z+.167,clay);
  const seat=-2.127;
  for(let i=0;i<5;i++){
    const a=PI*.4*i;
    b(x+.149*sin(a),U+.063,seat+.149*cos(a),.047,.051,.32,ink,metal,a);
    cyl(x+.286*sin(a),U+.006,seat+.286*cos(a),.057,.077,ink);
  }
  cyl(x,U+.093,seat,.07,.332,mist);
  emit('inSeat',x,U+.389,seat,.53,.106,.507,sea,linen);
  emit('inSeat',x,U+.451,seat+.211,.516,.265,.112,teal,linen);
  // An inset hatch faces the water directly off the private landing.
  b(stair,U+.851,-3.732,.872,.683,.319,sea,metal);
  for(const q of [-1,1]){
    const v=-3.732+q*.187;
    b(stair,U+.899,v,.777,.59,.063,teal,metal);
    b(stair,U+1.338,v+q*.051,.279,.036,.062,brasswork,brass);
    lit(stair-.273,U+1.201,v+q*.043,.046,.037,.027,[.252,.864,.636],2.008);
  }
  b(stair,U+.798,-4.238,.993,.063,.822,pine);
  for(const q of [-1,1])b(stair+q*.373,U+.626,-4.174,.06,.171,.481,teal,metal);
  f.mark('delivery hatch',stair,-4.355,U+.891);
  f.mark('workstation',x,z+.154,U+.798);
  f.mark('equipment locker',e,z+.358,U+.361);
}

function sleeping(f,K){
  const {b,emit,cyl,lit}=K,U=level, x=-3.509,z=2.065;
  // A dry pocket beside the sleeping alcove. Leave the head low enough to
  // open the side shutters and allow light along both sides of the mattress.
  b(-3.089,U,.628,3.094,roof-U,.123,plaster,limewash);
  b(-1.531,U,.89,.135,roof-U,.657,plaster,limewash);
  b(-1.531,U,3.367,.135,roof-U,.534,plaster,limewash);
  b(-1.531,U+2.284,2.158,.135,.69,1.907,plaster,limewash);
  b(-1.506,U+2.242,2.149,.226,.113,2.039,pine);
  b(-1.655,U+.039,3.387,.103,2.17,.945,teal);
  b(-1.579,U+.988,3.081,.058,.082,.127,bronze,brass);
  b(x,U,z,2.021,.311,1.519,shade(plaster,.874),limewash);
  b(x-.993,U+.27,z,.126,.715,1.794,pine);
  emit('inSeat',x+.062,U+.312,z,2.016,.226,1.525,chalk,linen);
  emit('inSeat',x+.346,U+.507,z,1.482,.133,1.571,canvas,linen);
  for(const q of [-1,1]){
    emit('inPillow',x-.681,U+.521,z+q*.365,.478,.188,.694,paper,linen,q*.047);
    const v=z+q*1.027;
    b(-4.247,U+.414,v,.521,.063,.446,pine);
    cyl(-4.257,U+.477,v,.125,.228,brasswork,brass);
    emit('inShade',-4.257,U+.694,v,.241,.147,.241,teal,metal);
    lit(-4.257,U+.679,v,.146,.022,.143,lamp,1.897);
  }
  b(x+.739,U+.639,z,.417,.029,1.579,teal,linen);
  for(const q of [-1,1])b(x+.739+q*.087,U+.667,z,.024,.006,1.534,chalk,linen);
  b(-2.036,U+.002,z,.594,.009,1.393,clay,linen);
  K.print(-3.193,U+1.034,.737,1.447,.974,teal,0,1);
  f.mark('sleeping berth',x+.519,z,U+.651);
}

function washroom(f,K){
  const {b,cyl,emit,lit}=K,U=level;
  // Narrow pocket door, tiled shower floor, glazed return and high window.
  b(1.477,U,1.498,2.011,roof-U,.126,plaster,limewash);
  b(.501,U,3.203,.133,roof-U,.852,teal,tile);
  b(.501,U+2.16,2.14,.133,.814,1.287,teal,tile);
  b(.496,U+.017,3.144,.057,2.11,.847,pine);
  b(.446,U+1.052,2.792,.055,.046,.081,bronze,brass);
  b(1.499,U+.001,2.598,1.844,.017,2.06,[.398,.474,.423],tile);
  b(1.985,U+.022,3.103,.873,.047,.953,chalk,stone);
  b(1.548,U+.068,3.304,.076,1.771,.643,[.138,.306,.315],tile);
  cyl(2.374,U+.86,3.224,.036,1.305,steel);
  b(2.21,U+2.155,3.224,.361,.032,.039,steel,metal);
  cyl(2.038,U+2.108,3.224,.173,.052,mist);
  cyl(2.059,U+.065,3.129,.149,.009,steel);
  b(2.269,U+.242,1.936,.268,.562,.412,chalk,china);
  emit('inSeat',2.022,U+.018,1.936,.554,.372,.394,porcelain,china);
  emit('inSeat',2.011,U+.392,1.936,.567,.042,.423,chalk,china);
  b(1.004,U+.229,3.354,.685,.422,.459,pine);
  sink(K,1.002,U+.835,3.298,.628,.465,porcelain);
  b(1.002,U+1.084,3.569,.597,.671,.038,mist,metal);
  lit(1.009,U+1.768,3.509,.556,.039,.049,lamp,1.96);
  f.mark('washroom',1.088,3.009,U+.839);
}

function galley(f,K){
  const {b,cyl,emit,lit}=K,U=level;
  // A 2.9 m single-wall kitchen is opposite the hall. Sink and shower
  // share the same service end. The hob backs onto a tiled stove recess.
  const x=2.135;
  b(2.409,U+.847,-.028,.059,.901,2.862,[.33,.434,.369],tile);
  b(x,U,-.028,.502,.115,2.78,sea,metal);
  for(let i=0;i<5;i++){
    const z=1.118-i*.58;
    b(x,U+.105,z,.577,.768,.573,i===3?steel:teal,i===3?metal:wood);
    if(i===3){
      b(1.838,U+.211,z,.026,.449,.474,ink,metal);
      b(1.805,U+.617,z,.058,.035,.399,steel,metal);
      for(let j=-1;j<=1;j++)b(1.821,U+.726,z+j*.135,.043,.05,.052,mist,metal);
    }else if(i!==4){
      b(1.834,U+.145,z,.035,.674,.535,shade(teal,.78+.163*(i%3)));
      b(1.803,U+.686,z,.029,.021,.214,brasswork,brass);
    }
  }
  b(x,U+.853,-.494,.66,.063,1.962,canvas,stone);
  b(x,U+.853,1.285,.66,.063,.269,canvas,stone);
  for(const q of [-1,1])b(x+q*.287,U+.853,.817,.085,.063,.664,canvas,stone);
  sink(K,x,U+.914,.815,.479,.653,chalk);
  b(x,U+.914,-.622,.527,.016,.513,ink,metal);
  for(const s of [-1,1]){
    cyl(x,U+.929,-.623+s*.123,.214,.012,steel);
    cyl(x,U+.939,-.623+s*.123,.183,.009,ink);
  }
  cyl(x,U+.944,-.746,.205,.131,rust,china);
  cyl(x,U+1.073,-.746,.218,.027,teal,metal);
  cyl(x,U+1.099,-.746,.064,.039,walnut);
  b(x,U+1.02,-.946,.051,.032,.231,walnut);
  b(x,U+1.76,-.623,.665,.097,.789,sea,metal);
  b(x+.095,U+1.856,-.623,.354,roof-U-1.856,.37,mist,metal);
  lit(2.019,U+1.747,-.624,.067,.019,.573,lamp,2.341);
  for(let j=0;j<2;j++){
    const y=U+1.522+j*.427;
    b(2.279,y,.627,.322,.047,1.411,pine);
    for(let k=j?0:2;k<4;k++){
      const z=.189+k*.273;
      cyl(2.276,y+.047,z,.142,.177,k%2?chalk:olive,china);
      cyl(2.276,y+.223,z,.146,.025,honey,wood);
    }
  }
  b(x,U+.915,.072,.403,.029,.511,pine,wood,-.08);
  for(let i=0;i<3;i++)emit('inFruit',x+.086*cos(i*2.1),U+.946,.109+.091*sin(i*2.1),.105,.093,.105,i===0?olive:ochre,china);
  b(1.804,U+.334,.524,.014,.394,.275,paper,linen);
  for(let i=0;i<3;i++)b(1.794,U+.368+i*.033,.524,.011,.014,.274,rust,linen);
  f.mark('galley',1.918,.101,U+.953);
}

function sitting(f,K){
  const {b,cyl,emit,lit}=K,U=level;
  // Whitewashed built-in daybed, broad ledge under the opening, painted
  // timber low table and a narrow rug woven from old sailcloth.
  b(-4.072,U,-1.552,1.096,.324,3.648,plaster,limewash);
  b(-3.081,U,-3.063,.902,.324,1.017,plaster,limewash);
  for(let j=0;j<3;j++){
    const z=-.252-1.097*j;
    emit('inSeat',-4.036,U+.315,z,.928,.172,1.087,canvas,linen);
    emit('inPillow',-4.388,U+.439,z,.298,.503,1.042,j===1?teal:chalk,linen,j*.043);
    emit('inPillow',-4.103,U+.481,z-.194,.323,.385,.399,[clay,teal,ochre][j],linen,j===1?-.28:.329);
  }
  emit('inSeat',-3.115,U+.315,-3.038,1.039,.171,.927,canvas,linen);
  for(const q of [-1,1])b(-4.071,U+.264,-1.584+q*1.728,1.067,.397,.127,plaster,limewash);
  const x=-2.713,z=-1.179;
  b(x,U+.002,z,1.491,.014,2.339,sea,linen);
  for(let i=0;i<16;i++)b(x,U+.016,z-1.089+.146*i,1.474,.003,i%3===1?.101:.044,i%4===0?clay:canvas,linen);
  emit('inSeat',x,U+.417,z,.841,.069,1.196,pine,wood,.099);
  for(const q of [-1,1])b(x+.031*q,U+.016,z+q*.408,.601,.406,.061,walnut,wood,.099);
  for(let i=0;i<3;i++)b(x,U+.486+i*.035,z-.144,.276,.034,.367,[sea,paper,rust][i],linen,.112*i);
  K.mug(x-.072,U+.488,z+.319,chalk);
  b(-3.237,U+.791,.464,1.748,.069,.214,pine);
  K.books(-3.986,U+.86,.467,7);
  K.print(-3.176,U+1.412,.523,1.419,.884,teal,PI,2);
  K.plant(-2.534,U+.86,.423,.339,clay);
  b(-2.727,U+2.151,-1.134,.021,.716,.021,bronze,brass);
  emit('inShade',-2.727,U+1.978,-1.134,.49,.268,.49,ochre,linen);
  lit(-2.727,U+1.967,-1.134,.345,.021,.346,lamp,2.776);
}

function veranda(K){
  const {b,emit,cyl}=K,U=level;
  // A pair of cloths clipped to the stern-side line; the rail in front of
  // the office stays open to the skiff. A potted herb shades the corner.
  b(-3.497,U+2.156,-5.603,2.374,.014,.014,canvas,linen);
  for(let j=0;j<3;j++){
    const u=-4.187+j*.681;
    emit('inSail',u,U+1.282+j*.086,-5.564,.553,.88-j*.086,.135,[chalk,clay,paper][j],linen);
    for(const q of [-1,1])b(u+q*.181,U+2.107,-5.604,.034,.095,.046,pine);
  }
  b(3.039,U+.003,-5.311,1.296,.256,.486,teal);
  b(3.039,U+.258,-5.311,1.245,.022,.44,ash,stone);
  for(let i=0;i<4;i++)for(let j=0;j<6;j++){
    const a=PI*j/3+i;
    emit('inBlade',2.572+.315*i+.097*sin(a),U+.269,-5.311+.152*cos(a),.129,.292+.09*(i%3),.402,j%2?olive:green,linen,a);
  }
  // Fold-down table below the end window and a little stack of crockery.
  b(-4.014,U+.69,-4.396,1.059,.046,.623,teal);
  for(const q of [-1,1])b(-4.014+.404*q,U,-4.491,.071,.699,.072,walnut);
  K.mug(-3.789,U+.736,-4.422,paper);
  cyl(-3.601,U,-5.061,.177,.439,pine,wood);
  cyl(-3.601,U+.438,-5.061,.402,.045,teal,wood);
  cyl(-3.991,U+.736,-4.424,.212,.022,canvas,china);
  // One branded pickup bay and its outgoing basket face the pier traffic.
  b(door,2.724,3.937,1.184,.308,.178,sea);
  K.plaque(door,2.769,4.049,.867,31,sea);
  for(const [x,z] of [[-4.382,4.38],[-3.704,4.667]]){
    b(x,.001,z,.567,.385,.497,teal,metal);
    b(x,.354,z,.591,.073,.516,sea,metal);
    for(let j=0;j<3;j++)b(x,.064+j*.084,z+.252,.377,.031,.014,ink,metal);
    emit('rigCoil',x,.419,z,.494,.104,.471,x<-4?canvas:ochre,linen);
  }
}

// Wet gear drains on a slatted handcart on the seaward side of the pier.
// Keep the north–south delivery line at x=-574.86 clear for the market run.
function netCart(f,K){
  const {b,emit}=K, [u,v]=f.local(-576.72,6957.94), y=-.1;
  const bar=(x,h,z,w,H,d,c,m=metal)=>b(u+x,y+h,v+z,w,H,d,c,m,0,.593,62);
  const item=(mesh,x,h,z,w,H,d,c,m=metal)=>emit(mesh,u+x,y+h,v+z,w,H,d,c,m,0,.719,62);
  for(const q of [-1,1]){
    const x=q*.551;
    bar(x,.106,0,.062,.062,.823,steel);
    for(const s of [-1,1]){
      item('disc',x,0,.368*s,.273,.273,.093,ink);
      item('disc',x,.051,.419*s,.171,.171,.012,chalk);
      item('disc',x,.094,.435*s,.085,.085,.026,steel);
      bar(x,.133,.251*s,.099,.167,.071,teal);
      bar(q*.713,.296,.375*s,.046,.436,.043,sea);
    }
    bar(0,.272,q*.283,1.53,.066,.067,teal);
    for(const h of [.405,.617]){
      bar(0,h,q*.401,1.473,.079,.028,teal);
      bar(q*.724,h,0,.028,.079,.737,sea);
    }
    bar(.749,.335,.291*q,.036,.761,.042,steel);
  }
  bar(.748,1.076,0,.053,.056,.658,sea);
  for(let i=0;i<9;i++)bar((i-4)*.169,.338,0,.151,.037,.782,i%3?pine:honey,wood);
  // Folded twine, cork line and the contrasting repair yarn match the loft.
  item('inSeat',-.212,.375,0,.934,.332,.692,green,linen);
  item('inSeat',-.215,.681,.008,.876,.197,.644,teal,linen);
  for(const q of [-1,1]){
    item('inNetLoft',-.215,.409,.351*q,.888,.485,.125,olive,linen);
    for(let i=0;i<6;i++)item('disc',-.583+i*.145,.817,.306*q,.114,.123,.143,i%3?ochre:paper,china);
  }
  for(const q of [-1,1]){
    const z=q*.17;
    item('cyl',.456,.376,z,.314,.31,.314,clay,china);
    item('cyl',.456,.671,z,.342,.038,.342,ochre,china);
    item('cyl',.456,.708,z,.289,.007,.289,walnut,wood);
    item('rigLoop',.454,.685,z,.292,.24,.037,steel);
  }
  f.mark('pier net cart',u,v,y+.874);
}
