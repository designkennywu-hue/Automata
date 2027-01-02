import {dishStep} from './job-dishes.js';
import {spill} from './job-spill.js';
import {MESH,lay} from '../meshes.js';
import {wood,linen,tile,metal,brass,stone,china,ink,steel,mist,bronze,porcelain,
  walnut,honey,paper,rust,blue,green,lamp,shade} from './room-kit.js';

const nickel=[.352,.383,.38],steelBlue=[.106,.218,.291];
// The spray arm follows a closed section over a bent centreline. An upright
// plate shares the rack's X axis, allowing clean plates to drain on edge.
function fittings(){
  if(MESH.inRinse)return;
  const quad=(list,a,b,c,d)=>{
    const [x,y,z]=b.map((n,i)=>n-a[i]),[u,v,w]=d.map((n,i)=>n-a[i]);
    const normal=[y*w-z*v,z*u-x*w,x*v-y*u],len=Math.hypot(...normal);
    if(len>1e-9)list.push({P:[a,b,c,d],N:Array(4).fill(normal.map(t=>t/len))});
  };
  const arm=[],dish=[];
  const tube=(i,j)=>{
    const a=i*Math.PI/18,t=j*Math.PI/4,r=.465+.035*Math.cos(t);
    return [.495*Math.sin(t),.816+(.161+.015*Math.cos(t))*Math.sin(a),-r*Math.cos(a)];
  };
  for(let i=0;i<18;i++)for(let j=0;j<8;j++)
    quad(arm,tube(i,j),tube(i+1,j),tube(i+1,j+1),tube(i,j+1));
  lay('inRinse',arm);
  const profile=[[-.46,.001],[-.46,.265],[.263,.486],[.43,.49],[.478,.456],[-.304,.236],[-.304,.001]];
  const point=([x,r],i)=>[x,.5+r*Math.cos(i*Math.PI/9),r*Math.sin(i*Math.PI/9)];
  for(let j=1;j<profile.length;j++)for(let i=0;i<18;i++){
    const u=profile[j-1],v=profile[j];
    quad(dish,point(u,i),point(u,i+1),point(v,i+1),point(v,i));
  }
  lay('inRackPlate',dish);
}

// Coordinates in metres, with +X always the service side, +Z the street.
// The main thoroughfare runs straight through the partition and annex.
export function restaurant(f,S,K){
  fittings();
  const {biome,partition:v,flip:F,accent:A,H}=S;
  const city=biome==='city',tower=biome==='towers',town=biome==='town',drive=biome==='suburb';
  const b=(x,y,z,w,h,d,c,m=metal,r=0)=>K.b(x*F,y,z,w,h,d,c,m,r*F);
  const part=(id,x,y,z,w,h,d,c,m=metal,r=0)=>K.emit(id,x*F,y,z,w,h,d,c,m,r*F);
  const cyl=(x,y,z,d,h,c,m=metal)=>K.cyl(x*F,y,z,d,h,c,m);
  const lit=(x,...args)=>K.lit(x*F,...args);
  const mark=(name,x,z,y)=>f.mark(name,F*x,z,y);
  const mug=(x,y,z,c)=>K.mug(x*F,y,z,c);
  const jobs=city && [1,2,3].includes(S.jobSeed);
  const line={f,S,K,F,v,A,H,city,tower,town,drive,b,part,cyl,lit,mark,mug,jobs};
  wash(line);cook(line);dining(line);panels(line);street(line);
  if(f.extra)pantry(line);
  S.plan.rear=[-.093,-1.818,1.531,65,10,73];
  S.plan.inside=tower?[.016,2.797,1.51,-42,7,77]:town?[.025,2.735,1.47,-34,6,73]:
    drive?[-.037,2.783,1.488,-41,9,84]:[.064,2.799,1.5,-35,7,76];
  f.special={...f.special,
    dishroom:tower?[-2.316*F,-1.745,1.508,8*F,13,85]:[-2.428*F,-1.789,1.46,4*F,11,82],
    pass:[2.456*F,-1.799,1.515,-2*F,12,83],
    banquette:[-.082*F,2.675,1.48,57*F,10,74]};
  if(jobs)resetScene(line);
}

// A thin ribbon of wash water follows the front edge of the sink. At the
// bend the section turns from horizontal to vertical, narrowing as it falls.
// Sections are [height, distance from the bowl centre, half width, roll,
// half thickness]. The ends disappear into the full basin and the wet tile.
function overflow({K,F,b,part},v){
  const water=[.302,.317,.321],x=-2.089;
  b(x,.703,v,.523,.212,.48,water,china);
  spill(K,x*F,.915,v,.431,.312,[.241,.219,.129],{seed:4});
  if(!MESH.inSinkRunoff){
    const sections=[
      [.914,.209,.081,0,.001],[.918,.24,.096,0,.003],
      [.918,.272,.11,0,.003],[.918,.322,.103,0,.0035],
      [.919,.349,.093,.13,.004],[.917,.356,.089,.46,.004],
      [.913,.361,.086,.97,.004],[.906,.364,.082,1.34,.004],
      [.884,.367,.069,1.52,.0045],[.818,.375,.045,1.56,.005],
      [.769,.379,.029,1.57,.005],[.711,.383,.022,1.57,.005],
      [.612,.389,.015,1.57,.006],[.423,.397,.011,1.57,.005],
      [.245,.402,.009,1.57,.005],[.002,.409,.008,1.57,.005]
    ];
    const faces=[],count=32;
    const rings=sections.map(([h,z,r,a,t])=>Array.from({length:count},(_,i)=>{
      const q=2*Math.PI*i/count,flow=Math.max(0,.919-h);
      const d=t*.48*Math.cos(q)*(1+.084*Math.sin(4*q+17*h));
      return [(.72*r*Math.sin(q)+.036*Math.sqrt(flow))/.24,
        (h+d*Math.cos(a))/.928,(z+d*Math.sin(a)-.31)/.22];
    }));
    // Shared tangent normals along and across the sheet, including the lip.
    const sub=(a,b)=>a.map((v,k)=>v-b[k]);
    const normals=rings.map((ring,j)=>ring.map((p,i)=>{
      const [a,b,c]=sub(rings[Math.min(j+1,rings.length-1)][i],rings[Math.max(j-1,0)][i]);
      const [u,v,w]=sub(ring[(i+1)%count],ring[(i+count-1)%count]);
      const n=[b*w-c*v,c*u-a*w,a*v-b*u],len=Math.hypot(...n);
      if(!(len>0))throw Error('Degenerate overflow normal');
      return n.map(k=>k/len);
    }));
    for(let j=1;j<rings.length;j++)for(let i=0;i<count;i++){
      const m=(i+1)%count;
      const strip=t=>[t[j-1][i],t[j][i],t[j][m],t[j-1][m]];
      faces.push({P:strip(rings),N:strip(normals)});
    }
    lay('inSinkRunoff',faces);
  }
  // Preserve the random stream of every subsequent object, even on the
  // trial where the seed field identifies the falling water shader.
  if(K.films){
    K.roll();
    K.emit('inSinkRunoff',(x+.064)*F,0,v+.31,.24,.928,.22,water,china,0,923);
  }else part('inSinkRunoff',x+.064,0,v+.31,.24,.928,.22,water,china);
  // The pool stays between the counter and the drain grate.
  spill(K,(x+.099)*F,0,v+.449,.641,.346,[.132,.194,.209],{seed:2,angle:-.18*F});
}

// Static snapshots of the same closing shift. Objects name their supporting
// stations in the same flipped room coordinates as the camera and route.
function resetScene({f,S,F,v,b,part,cyl,K,lit}){
  const seed=S.jobSeed, items=[],zones=[],stops=[];
  const station=(id,material,x,z)=>{
    zones.push({id,material});
    stops.push({id,u:x*F,v:z});
  };
  const task=(id,kind,zone,x,y,z,action,destination,fragile=false)=>{
    const row={id,kind,zone,u:x*F,v:z,y,action};
    if(destination)row.destination=destination;
    if(fragile)row.fragile=true;
    items.push(row);
  };
  station('return','tray',-1.29,.65);
  station('bin','steel',-1.46,-1.8);
  station('rinse','steel',-2.08,-1.8);
  station('washer','steel',-2.79,-1.8);
  station('rack','plastic',-2.86,-1.8);
  station('shelf','steel',-2.92,-1.8);
  station('prep','wood',1.58,-1.77);
  station('grill','tile',2.48,-1.77);
  const stories=[
    'The noon noodle rush left broth, chopsticks and a stack of red bowls on the landing.',
    'A drinks reception sent a rack of tumblers and two fragile cordials back after the washer was loaded.',
    'A clogged sink interrupted degreasing. The stockpot is soaking, the pan came back dirty and oil reached the tiles.'
  ];
  f.cleanup={seed,story:stories[seed-1],items,zones,stops};
  f.special.jobKitchen=[-2.211*F,-1.784,.923,11*F,-7,79];
  f.special.jobTray=[-.86*F,.48,1.56,43*F,24,48];

  // The operator stands between the overhead wash strip and the rear spot.
  // The wash hood has its own short diffuse strip below the top panel.
  const cool=[.813,.925,1],red=[.61,.052,.023],amber=[.93,.521,.041];
  K.point(-2.12*F,2.094,-2.49,3.38,cool,9.75);
  K.point(-2.808*F,1.425,-2.801,1.21,cool,1.8);
  lit(-2.804,1.464,-2.82,.46,.015,.048,cool,2.6);
  const z=v+.433, pale=[.42,.69,.69],olive=[.38,.42,.076];
  // The tray sits in front of the partition, outside the wash hood's pool
  // of light. A shielded strip on two brackets lights the dishes from the
  // customer side. Keep the rest of the dining room on its warmer lamps.
  const white=[1,.94,.835];
  for(const x of [-1.87,-1.372]){
    b(x,1.924,v+.099,.061,.143,.04,steel);
    b(x,1.981,v+.354,.034,.042,.47,nickel);
  }
  b(-1.621,1.938,v+.625,.703,.055,.111,steel);
  lit(-1.621,1.917,v+.625,.642,.021,.072,white,2.14);
  K.point(-1.51*F,1.869,v+.652,1.53,white,7.45);
  function bowls(x,y,a,n,width){
    for(let i=0;i<n;i++){
      const t=y+dishStep(.098)*i;
      part('inDish',x,t,a,width,.098,width,i%3===1?ink:red,china);
      part('inHoop',x,t+.092,a,width,.006,width,paper,china);
    }
    const top=y+dishStep(.098)*(n-1)+.054;
    cyl(x,top-.02754,a,width*.74,.02754,[.37,.113,.032],china);
    for(let j=0;j<5;j++)part('inFruit',x+.048*Math.sin(1.256*j),top,a+.045*Math.cos(1.256*j),
      .03,.013,.025,j%2?olive:paper,linen);
    for(const dx of [-.026,-.004])b(x+dx,top+.044,a,.011,.011,Math.max(.235,width+.036),honey,wood,.39);
  }
  const washZ=-2.967,drop=-1.4925;
  if(seed===1){
    bowls(-1.73,1.046,z,2,.241);
    bowls(-1.494,1.046,z+.031,1,.19);
    bowls(drop,.933,washZ+.059,8,.309);
    task('broth','food','return',-1.73,1.1+dishStep(.098),z,'scrape','bin');
    task('stack','bowls','return',-1.73,1.046,z,'collect','rinse');
    task('small','bowl','return',-1.494,1.046,z+.031,'collect','rinse');
  }else if(seed===2){
    const gx=-1.756;
    b(gx,1.046,z,.157,.009,.336,steelBlue,linen);
    for(let i=0;i<2;i++){
      const r=z+(i-.5)*.15;
      cyl(gx,1.055,r,.089,.012,pale,china);
      cyl(gx,1.067,r,.022,.07,mist,china);
      part('inCup',gx,1.137,r,.109,.11,.109,pale,china);
      part('inHoop',gx,1.241,r,.11,.008,.11,porcelain,china);
      task('glass-'+i,'glass','return',gx,1.055,r,'separate','rinse',true);
    }
    const x=-1.509,a=z-.046;
    cyl(x,1.046,a,.121,.235,blue,china);
    cyl(x,1.281,a,.056,.109,blue,china);
    cyl(x,1.142,a,.124,.085,paper,linen);
    cyl(x,1.367,a,.061,.024,bronze,brass);
    task('bottle','bottle','return',x,1.046,a,'collect','bin');
    b(drop,.933,washZ,.41,.043,.489,steelBlue);
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
      const u=drop+(i-1)*.119,a=washZ+(j-1)*.14;
      if(j===0&&i!==1){
        cyl(u,.976,a,.097,.217,blue,china);
        cyl(u,1.193,a,.049,.116,blue,china);
        cyl(u,1.104,a,.099,.061,paper,linen);
        part('inHoop',u,1.302,a,.053,.012,.053,pale,china);
        task('carafe-'+i,'bottle','rinse',u,.976,a,'separate','washer',true);
      }else{
        part('inCup',u,.976,a,.099,.192,.099,pale,china);
        part('inHoop',u,1.163,a,.099,.009,.099,paper,china);
      }
    }
    for(const q of [-1,1]){
      b(drop+.194*q,.976,washZ,.022,.106,.49,blue);
      b(drop,.976,washZ+.232*q,.366,.106,.026,blue);
    }
    task('tumblers','cups','rinse',drop,.976,washZ,'separate','washer',true);
  }else{
    const x=-1.671,a=z+.032;
    cyl(x,1.046,a,.264,.017,steel);
    part('inHoop',x,1.063,a,.264,.07,.264,ink,metal);
    b(x+.172,1.108,a,.084,.02,.045,steel);
    b(x+.237,1.105,a,.046,.027,.06,honey,wood);
    spill(K,x*F,1.063,a,.236,.197,[.084,.031,.008],{seed});
    task('pan','pan','return',x,1.046,a,'degrease','rinse');
    const db=drop-.029;
    cyl(db,.933,washZ,.362,.287,nickel);
    part('inHoop',db,1.22,washZ,.364,.032,.364,mist,metal);
    cyl(db,1.22,washZ,.346,.016,steelBlue,china);
    for(const q of [-1,1])b(db+q*.198,1.143,washZ,.042,.059,.127,ink);
    for(let i=0;i<3;i++)b(db-.012, .933+.043*i,washZ+.218,.278,.043,.054,amber,linen);
    b(db-.012,.651,washZ+.257,.278,.411,.024,amber,linen);
    b(db-.012,.721,washZ+.271,.277,.021,.006,rust,linen);
    task('pot','stockpot','rinse',db,.933,washZ,'degrease','washer');
    task('cloth','cloth','rinse',db-.012,.933,washZ+.218,'collect','bin');
    overflow({K,F,b,part},washZ);
  }

  // A load in progress, then a separate receiving shelf above the mugs.
  if(seed===1)task('landing','dirty bowls','rinse',drop,.933,washZ+.059,'rinse','washer');
  if(seed===2)for(let i=-1;i<=1;i++)
    part('inRackPlate',-2.793+i*.105,.94454,washZ,.031,.246,.246,paper,china);
  task('basket','wash basket','washer',-2.793,.915,washZ,seed===2?'wash':'load','rack');
  for(const u of [-3.734,-3.301])b(u,1.412,-3.236,.035,.327,.058,steel);
  b(-3.518,1.729,-3.076,.533,.028,.37,nickel);
  for(let i=0;i<3-seed;i++)
    part('inDish',-3.638+i*.24,1.757,-3.061,.222,.063,.222,porcelain,china);
  task('dry','clean plates','rack',-3.497,.94454,washZ,'store','shelf');

  // The cutting board occupies the usual spare bowl spot on the pass.
  const board=1.664, end=seed===2?-.16:.13;
  b(board,1.065,v,.772,.04,.451,honey,wood);
  b(board-.31,1.105,v,.025,.004,.428,green,linen);
  for(let j=0;j<seed+2;j++){
    const x=board+end+(j%3-1)*.087, r=v+(j<3?-.073:.055);
    part('inFruit',x,1.105,r,.079,.047,.083,[olive,rust,paper][seed-1],linen);
    task('trim-'+j,'food','prep',x,1.105,r,'clear','bin');
  }
  // Drips from the grease drawer land on the tile, clear of the drain.
  const oil=[.148,.065,.017],x=[2.453,2.278,2.69][seed-1],r=-2.307;
  spill(K,x*F,0,r,seed===3?.51:.23,.191,oil,{seed,angle:.17*F});
  task('oil','grease','grill',x,.001,r,'degrease');
  for(let i=0;i<seed+1;i++)
    spill(K,(x+.27+i*.079)*F,0,r+.055+.034*(i%2),.066-.006*i,.043,oil,{seed:i});
}

function wash({b,part,cyl,lit,mark,mug,tower,town,drive,jobs}){
  // The washer accepts a nominal 500 mm rack. Most rooms have a straight
  // stainless run. In Towers the loaded rack leaves through the side of the
  // machine, onto a draining board along the return wall.
  const sink=tower?-2.414:-2.089, machine=tower?-3.203:-2.793;
  const inlet=machine+.373,z=-2.967;
  const tray=(x,v,clean,turn=false)=>{
    const c=clean?steelBlue:shade(rust,.86);
    b(x,.915,v,.498,.032,.498,c);
    for(const q of [-1,1]){
      for(const y of [.951,1.006]){
        b(x+q*.239,y,v,.024,.027,.497,c);
        b(x,y,v+q*.239,.487,.027,.024,c);
      }
      for(let i=-2;i<=2;i++){
        b(x+i*.103,.937,v+q*.236,.021,.095,.021,c);
        b(x+q*.229,.953,v+i*.091,.027,.073,.019,c);
      }
    }
    if(clean)for(let j=-2;j<=2;j++){
      const plate=town?paper:porcelain;
      part('inRackPlate',x+(turn?0:j*.071),jobs ? .94454 : .953,v+(turn?j*.071:0),.031,.246,.246,plate,china,turn?Math.PI/2:0);
    }
  };
  // Open sink, perimeter rails and off-centre waste container below the
  // landing. The clean and dirty trays never have to cross one another.
  const right=-1.198,drop=(sink+.302+right)/2;
  b((inlet+right)/2,.861,z-.309,right-inlet,.053,.094,nickel);
  b((inlet+right)/2,.861,z+.309,right-inlet,.053,.094,nickel);
  b(drop,.855,z,right-sink-.302,.06,.655,nickel);
  b((inlet+sink-.268)/2,.855,z,sink-.268-inlet,.06,.655,nickel);
  b(sink,.657,z,.566,.032,.519,shade(steel,.664));
  for(const q of [-1,1]){
    b(sink+.279*q,.658,z,.035,.257,.547,mist);
    b(sink,.658,z+.255*q,.546,.257,.03,nickel);
    b(sink+q*.288,.899,z,.023,.034,.584,porcelain);
    cyl(right-.033,0,z+q*.263,.046,.865,steel);
  }
  cyl(sink,.689,z,.122,.009,ink);
  cyl(sink,.695,z,.072,.008,mist);
  cyl(sink,.292,z,.07,.363,nickel);
  b(sink,.257,z-.194,.092,.082,.491,nickel);
  b(drop,.056,z,.382,.599,.445,shade(steel,.386));
  b(drop,.651,z,.414,.069,.481,rust);
  b(drop,.45,z+.227,.251,.067,.024,mist);
  for(let j=0;j<2;j++)cyl(drop+.119*(j*2-1),.009,z+.139,.079,.056,ink);
  // Glassware gets its own mat on the cleanable edge of the landing.
  b(drop,.915,z,.431,.018,.515,shade(rust,.69));
  if(!jobs){
    for(let j=0;j<3;j++)mug(drop-.135+j*.133,.935,z-.15,j===1?honey:paper);
    for(let j=0;j<3;j++)part('inDish',drop,.935+j*.036,z+.081,.211,.054,.211,porcelain,china);
    part('inFruit',drop-.047,1.047,z+.103,.075,.024,.053,rust,linen);
  }
  b(sink,1.103,-3.323,.127,.135,.13,steel);
  b(sink,1.106,-3.238,.063,.049,.162,nickel);
  cyl(sink,.917,z-.192,.036,.747,mist);
  for(let j=0;j<8;j++)cyl(sink,1.297+j*.041,z-.192,.052,.019,steel);
  part('inRinse',sink,.917,z,.026,.891,.409,mist);
  cyl(sink,1.407,z+.192,.03,.239,steel);
  cyl(sink,1.222,z+.192,.052,.209,ink);
  part('inShade',sink,1.187,z+.192,.084,.069,.084,nickel);
  b(sink+.036,1.297,z+.19,.022,.113,.035,rust);
  b(sink,1.106,z-.193,.278,.049,.051,nickel);
  for(const q of [-1,1])cyl(sink+q*.116,1.154,z-.193,.05,.031,q<0?blue:rust);
  // Accessible pump compartment below, open three-sided wash hood above.
  b(machine,.026,z,.663,.109,.593,ink);
  b(machine,.127,z,.719,.782,.665,steel);
  b(machine,.198,z+.342,.656,.592,.033,nickel);
  for(let i=0;i<6;i++)b(machine,.237+i*.028,z+.361,.482,.009,.016,ink);
  b(machine,.72,z+.371,.314,.028,.057,steel);
  b(machine,.906,z,.761,.009,.692,mist);
  b(machine,.917,z-.315,.69,1.017,.083,nickel);
  for(const q of [-1,1]){
    b(machine+q*.347,.911,z-.237,.046,1.064,.096,steel);
    b(machine+q*.318,1.359,z+.096,.048,.204,.039,ink);
    b(machine+q*.318,1.348,z+.242,.046,.04,.319,nickel);
  }
  tray(machine,z,false);
  b(machine,1.519,z,.744,.47,.684,mist);
  b(machine,1.479,z,.765,.052,.702,steel);
  b(machine,1.345,z+.395,.684,.039,.043,nickel);
  b(machine,1.735,z+.353,.403,.132,.026,ink);
  lit(machine-.081,1.759,z+.371,.173,.081,.016,[.088,.423,.65],1.67);
  for(let i=0;i<3;i++)lit(machine+.057+i*.042,1.788,z+.372,.022,.024,.015,i===0?lamp:green,1.69);
  // Rack stop, underside brace, drying rails and nested spare baskets.
  const x=tower?-3.256:-3.497,r=tower?-1.879:z;
  const w=tower?.696:.613,d=tower?1.51:.676;
  b(x,.856,r,w,.059,d,mist);
  b(x,.227,r,w,.041,d,steel);
  for(const q of [-1,1]){
    for(const side of [-1,1])cyl(x+.242*q,.006,r+d*.396*side,.041,.851,nickel);
    b(x+(tower?.268*q:0),.906,r+(tower?0:.264*q),tower?.026:w,.027,tower?d:.029,steel);
  }
  for(let j=0;j<3;j++){
    b(x,.273+j*.099,r,.509,.087,.518,shade(steelBlue,1.03+j*.132));
    b(x,.348+j*.099,r,.531,.021,.533,mist);
  }
  const rackZ=tower?-1.557:z;
  tray(x,rackZ,true,tower);
  const left=tower?-3.661:-3.825;
  const rear=(left+right)*.5;
  // Tile and splash rail follow the real back wall to the annex reveal.
  b(rear,.791,-3.339,right-left,1.469,.074,town?paper:shade(mist,1.221),tile);
  b(rear,.913,-3.265,right-left,.183,.048,steel);
  b(rear,2.173,-3.215,right-left,.071,.333,nickel);
  lit(rear,2.149,-3.087,2.167,.027,.044,[.723,.878,1],1.34);
  if(!tower){
    for(const x of [machine-.559,machine-.907])b(x,.928,-3.132,.022,.491,.023,steel);
    b(machine-.725,1.379,-3.074,.533,.033,.363,steel);
    for(let i=0;i<3;i++)mug(machine-.867+.14*i,1.412,-3.048,drive?rust:porcelain);
  }
  b(rear,.001,-2.181,1.892,.01,.126,steel);
  for(let i=0;i<19;i++)b(rear+(i-9)*.092,.011,-2.181,.047,.006,.083,ink);
  mark('soiled landing',drop,z+.22,.971);
  mark('fragile cups',drop,z-.15,.995);
  mark('pre-rinse',sink,z+.152,1.067);
  mark('dishwasher',machine,z+.28,1.186);
  mark('clean dishes',x,rackZ+.115,1.082);
  mark('waste bin',drop,z+.254,.59);
}

function cook({b,part,cyl,lit,mark,H,v,tower,town,city,drive,jobs}){
  const x=2.536,z=-2.957;
  b(x,.049,z,2.514,.852,.736,steel);
  b(x,.892,z,2.585,.058,.819,mist);
  b(x,.943,-3.31,2.6,1.329,.114,town?paper:tower?blue:drive?porcelain:mist,tile);
  if(drive){
    for(let j=0;j<16;j++)b(1.338+j*.159,1.869,-3.247,.15,.148,.021,j%2?rust:paper,tile);
    b(x,1.845,-3.237,2.58,.022,.027,steel);
  }
  // Refrigerator drawers, compressed door seals and a removable grease pan.
  for(let i=0;i<3;i++){
    const u=x+(i-1)*.81;
    b(u,.15,-2.579,.791,.647,.061,ink);
    for(let j=0;j<2;j++){
      b(u,.168+j*.316,-2.539,.745,.289,.039,nickel);
      b(u,.391+j*.316,-2.509,.531,.037,.042,steel);
    }
    cyl(u,.005,z+.248,.073,.077,ink);
  }
  b(2.479,.814,-2.541,.602,.067,.057,ink);
  b(2.479,.825,-2.508,.173,.042,.058,bronze,brass);
  b(2.42,.951,z,1.095,.049,.592,ink);
  if(drive||tower)b(2.42,.998,z,1.066,.025,.569,shade(steel,.507));
  else for(let i=-4;i<=4;i++)b(2.42+i*.103,1,z,.021,.023,.52,nickel);
  // Separate ingredient rail with three shallow gastronorm pans.
  for(let i=0;i<3;i++){
    const r=z+(i-1)*.231;
    b(1.582,.952,r,.495,.088,.214,nickel);
    b(1.582,1.041,r,.447,.017,.184,shade(steel,.517));
    const leaf=shade(green,1.277);
    const fillings=town?[paper,rust,honey]:tower?[honey,leaf,porcelain]:drive?[blue,rust,paper]:[rust,honey,leaf];
    for(let j=-2;j<=2;j++){
      const u=1.58+j*.081;
      if(town)b(u,1.056,r,.059,.046,.145,fillings[i],linen,.14*Math.sin(j));
      else if(tower)b(u,1.056,r+.019*Math.sin(j+i),.067,.049,.099,fillings[i],linen,j*.357);
      else part('inFruit',u,1.056,r+.033*Math.sin(i*5+j),.088,.062,.095,fillings[i],linen);
    }
  }
  b(3.396,.952,z,.724,.109,.596,steel);
  if(town){
    b(3.396,1.058,z,.694,.42,.581,walnut,wood);
    b(3.396,1.123,z+.298,.616,.261,.024,ink);
    lit(3.396,1.149,z+.311,.541,.037,.01,[1,.305,.076],1.66);
    for(let i=0;i<3;i++)part('inBread',2.167+i*.244,1.023,z,.192,.121,.274,honey,wood);
  }else{
    for(const q of [-1,1]){
      const u=3.399+.17*q;
      b(u,1.061,z,.31,.013,.533,ink);
      if(drive){
        cyl(u,1.078,z,.256,.06,nickel);
        cyl(u,1.138,z,.229,.01,ink);
        cyl(u,1.148,z,.191,.013,paper,china);
        part('inBread',u,1.158,z,.087,.035,.087,shade(honey,1.63),linen);
        b(u,1.108,z+.208,.045,.043,.223,ink);
      }else if(tower){
        cyl(u,1.084,z,.255,.188,steel);
        cyl(u,1.258,z,.269,.03,nickel);
        cyl(u,1.285,z,.076,.049,ink);
      }else{
        b(u,1.07,z,.26,.034,.411,honey);
        for(let i=0;i<7;i++)b(u+(i-3)*.041,1.061,z+.192,.013,.101,.016,mist);
        b(u,1.137,z+.222,.038,.038,.268,ink);
      }
    }
    for(const u of [2.179,2.559]){
      if(city)cyl(u,1.023,z,.237,.029,shade(walnut,.73),linen);
      if(drive){
        for(let j=0;j<2;j++)cyl(u,1.023,z-.141+j*.28,.214,.02,shade(honey,1.39+j*.22),linen);
      }
      if(tower)for(let j=0;j<4;j++){
        b(u+j*.04,1.023,z-.136+j*.086,.21,.052,.06,j%2?honey:paper,linen,-.21);
      }
    }
  }
  // Extraction hood extends beyond the hot equipment on its operator side.
  b(2.734,2.311,-2.88,1.125,H-2.311,.661,steel);
  b(2.699,2.077,-2.791,2.21,.268,1.014,nickel);
  b(2.699,2.134,-2.273,2.239,.062,.03,steel);
  for(let i=-5;i<=5;i++)b(2.699+i*.182,2.043,-2.866,.133,.037,.574,ink);
  lit(2.699,2.037,-2.374,1.791,.041,.037,lamp,1.312);
  // Paper order slips, hanging tongs and clean service bowls at the pass.
  b(2.514,1.796,-3.197,2.218,.044,.049,steel);
  for(let i=0;i<5;i++){
    const u=1.557+i*.177;
    b(u,1.614,-3.164,.146,.207,.018,i===1?honey:paper,linen);
    for(let j=0;j<3;j++)b(u,1.665+.037*j,-3.153,.092,.012,.009,steel,linen);
  }
  // Spatula, ladle and tongs clipped to the same rail as the orders.
  for(const u of [2.521,2.698,2.881])cyl(u,1.453,-3.188,.024,.351,town?walnut:steel,town?wood:metal);
  b(2.521,1.343,-3.188,.115,.134,.026,ink);
  for(let i=-1;i<=1;i++)b(2.521+.029*i,1.367,-3.174,.01,.063,.012,steel);
  part('inDish',2.698,1.401,-3.143,.134,.079,.136,nickel);
  for(const u of [2.861,2.901]){
    b(u,1.374,-3.188,.017,.207,.026,steel);
    b(u,1.359,-3.19,.021,.061,.054,ink);
  }
  b(2.881,1.565,-3.187,.051,.042,.025,ink);
  if(!jobs)for(let j=0;j<4;j++)part('inDish',1.638,1.065+j*.037,v,.294,.074,.294,porcelain,china);
  b(3.415,1.066,v,.618,.028,.372,steel);
  for(let i=0;i<3;i++)b(3.422,1.097+i*.087,v,.459,.079,.311,tower?paper:honey,linen);
  mark('grease trap',2.479,-2.461,.849);
  mark('griddle',2.388,-2.703,1.047);
  mark('prep pans',1.584,-2.715,1.115);
  mark('hot pass',3.416,v+.171,1.124);
}

function dining(L){
  const {K,F,v,H,A,town,city,tower,drive,b,cyl,part,mug,lit,mark}=L;
  const seat=tower?[.093,.201,.175]:town?shade(green,1.22):drive?rust:[.064,.116,.17];
  function caddy(x,y,z,sugar=false){
    b(x,y,z,.286,.036,.141,walnut,wood);
    for(const q of [-1,1]){
      const u=x+.086*q;
      cyl(u,y+.037,z,.058,.114,sugar?porcelain:q<0?rust:honey,china);
      part('inShade',u,y+.148,z,.061,.062,.061,sugar?steel:paper);
    }
    b(x,y+.036,z,.089,.118,.073,nickel);
    b(x,y+.147,z,.074,.039,.052,paper,linen);
  }
  function table(x,z,w,d){
    cyl(x,.002,z,.422,.039,ink);
    cyl(x,.039,z,.088,.646,steel);
    b(x,.68,z,w-.092,.035,d-.08,ink);
    b(x,.712,z,w,.054,d,tower?paper:town?honey:mist,town?wood:stone);
    caddy(x-.159,.766,z+.186,town||tower);
    mug(x+.132,.767,z-.139,town?blue:paper);
    part('inDish',x-.119,.767,z-.111,.221,.06,.221,porcelain,china);
  }
  function booth(x,z,width,q,side){
    const rect=(id,u,y,d,w,h,l,c,m=linen)=>part(id,x+(side?d:u),y,z+(side?u:d),side?l:w,h,side?w:l,c,m);
    rect('box',0,.055,0,width-.069,.303,.568,walnut,wood);
    rect('box',0,.252,.277*q,width,.814,.154,shade(seat,.714));
    const n=Math.round(width/.586);
    for(let i=0;i<n;i++){
      const u=((i+.5)/n-.5)*width;
      rect('inSeat',u,.352,-.039*q,width/n-.014,.126,.561,shade(seat,1.271));
      rect('inSeat',u,.473,.209*q,width/n-.017,.541,.142,seat);
    }
    rect('box',0,1.057,.272*q,width,.036,.178,drive?paper:walnut,wood);
  }
  // Return ledge on the dining side of the partition. Recessed bin, tray
  // stack and rinse marker face away from the food hand-off counter.
  const r=v+.433;
  b(-1.621,.056,r,.709,.831,.554,shade(A,.76));
  b(-1.621,.319,r+.278,.579,.394,.031,ink);
  b(-1.621,.533,r+.301,.503,.169,.029,steel);
  b(-1.621,.862,r,.752,.061,.659,nickel);
  for(let j=0;j<3;j++)b(-1.621,.924+j*.045,r,.516,L.jobs&&j<2 ? .045 : .032,.383,shade(rust,.841+j*.066),tile);
  b(-1.621,1.281,v+.145,.581,.228,.077,A);
  for(let i=0;i<3;i++)b(-1.621,1.326+.051*i,v+.191,.273+i*.074,.021,.017,paper,china);
  mark('tray return',-1.621,r+.195,1.068);
  if(drive){
    // Family diner. Two upholstered facing benches and a shared table.
    for(const q of [-1,1])booth(-2.691,1.448+q*.828,2.027,q,false);
    table(-2.686,1.448,1.716,.734);
    for(const q of [-1,1])part('inDish',-2.686+q*.552,.766,1.391,.24,.063,.24,paper,china);
  }else if(tower){
    // A lunch ledge along the window. Stools read across the room to the
    // ordering terminals, with the banquette tucked around the corner.
    booth(-3.411,.318,1.669,-1,true);
    table(-2.743,.379,.651,.71);
    b(-2.664,1.004,2.855,2.067,.065,.482,paper,stone);
    for(let i=-1;i<=1;i++){
      const u=-2.668+i*.687;
      b(u,0,2.948,.044,1.011,.297,bronze,brass);
      K.stool(u*F,2.137,.732,.398);
      part('inHoop',u,.29,2.137,.331,.031,.331,bronze,brass);
      part('inCup',u,1.07,2.788,.093,.203,.093,i?A:paper,china);
    }
  }else if(town){
    booth(-3.508,1.252,2.827,-1,true);
    for(const z of [.497,1.971]){
      table(-2.746,z,.686,.858);
      K.stool(-2.076*F,z,.454,.409);
      part('inPillow',-1.87,.494,z,.12,.409,.432,shade(walnut,1.222),wood);
      cyl(-1.872,.145,z,.044,.401,walnut,wood);
    }
  }else{
    booth(-2.978,-.143,1.682,-1,false);
    table(-2.887,.611,.887,.737);
    b(-3.477,.973,2.088,.559,.058,1.921,honey,wood);
    for(let j=0;j<3;j++){
      const z=1.437+j*.682;
      b(-3.582,0,z,.137,.978,.061,steel);
      K.stool(-2.647*F,z,.692,.403);
      part('inCup',-3.435,1.031,z,.085,.147,.085,j===1?A:paper,china);
    }
  }
  // Keep a continuous service aisle of at least .98 m from shelf to till.
  const front=drive?1.156:v+1.636;
  // Order counter, metal kick and ribbed tile apron.
  const x=tower?2.708:2.583,w=tower?2.158:2.348;
  b(x,.034,front,w-.102,.851,.631,shade(A,.721),town?wood:tile);
  b(x,.034,front+.32,w-.14,.106,.046,tower?bronze:ink,metal);
  b(x,.871,front,w+.048,.083,.743,tower?paper:town?honey:mist,town?wood:stone);
  for(let j=0;j<17;j++){
    const u=x+((j+.5)/17-.5)*(w-.118);
    b(u,.143,front+.328,(w-.118)/17-.009,.712,.041,
      shade(town?walnut:A,1.01+.041*(j%3)),tower?metal:town?wood:tile);
  }
  if(!town&&!tower)for(let j=0;j<5;j++)b(x,.207+.144*j,front+.349,w-.092,.008,.008,paper,tile);
  lit(x,.85,front+.344,w-.073,.017,.027,lamp,1.39);
  K.screen((x+.697)*F,.956,front,.486);
  caddy(x+.225,.957,front+.203,town);
  mark('order counter',x+.643,front+.161,1.156);
  if(tower){
    b(3.453,.066,1.984,.547,.847,1.729,walnut,wood);
    b(3.45,.876,2.022,.638,.078,1.693,paper,stone);
    for(let i=0;i<11;i++)b(3.164,.124,1.263+i*.147,.045,.75,.073,bronze,brass);
    for(const z of [1.597,2.434]){
      b(3.402,.914,z,.104,.28,.174,steel);
      b(3.336,1.179,z,.072,.561,.414,ink);
      lit(3.293,1.21,z,.021,.492,.369,blue,1.34);
      for(let j=0;j<4;j++)lit(3.277,1.285+j*.087,z,.014,.032,.217+j*.027,mist,1.11);
    }
    for(let j=-1;j<=1;j++)part('inDish',x-.464,.955+j*.044+.044,front,.442,.096,.421,paper,china);
  }else if(town){
    for(let i=0;i<3;i++){
      const u=x-.829+i*.347;
      part('inDish',u,.955,front,.277,.051,.278,porcelain,china);
      part('inBread',u,1.002,front,.248,.159,.195,honey,wood);
    }
    for(const q of [-1,1])cyl(x-.435+q*.598,.953,front,.038,.537,bronze,brass);
    b(x-.435,1.479,front,1.271,.081,.596,walnut,wood);
    lit(x-.435,1.461,front,1.137,.027,.197,lamp,1.368);
  }else if(drive){
    const u=x-.595;
    b(u,.957,front,.716,.799,.474,steel);
    b(u,1.146,front+.247,.613,.386,.013,ink);
    for(let i=0;i<3;i++){
      const t=u+.188*(i-1);
      b(t,1.509,front+.269,.164,.171,.061,[blue,rust,green][i]);
      cyl(t,1.413,front+.33,.042,.134,mist);
    }
    b(u,1.097,front+.298,.662,.053,.197,nickel);
  }else{
    for(let i=0;i<3;i++){
      const u=x-.795+.325*i,h=.277+.042*i;
      b(u,.955,front,.288,h,.198,honey,linen);
      b(u,.935+h,front,.299,.048,.086,paper,linen);
      b(u,1.048,front+.101,.191,.105,.021,A,linen);
      b(u,1.089,front+.119,.12,.019,.017,paper,linen);
    }
  }
  mark('collection',x-.456,front+.189,1.003);
  const z=v+.306;
  for(let j=-1;j<=1;j++){
    const u=x+j*.727;
    b(u,1.98,z,.701,.583,.071,town?walnut:ink,town?wood:metal);
    b(u,2.017,z+.038,.643,.497,.026,town?green:blue);
    for(let i=0;i<4;i++){
      lit(u-.081,2.078+i*.092,z+.061,.29+.141*K.roll(),.021,.014,i===3?lamp:mist,1.219);
      lit(u+.229,2.072+i*.092,z+.061,.071,.027,.012,shade(lamp,.76),1.471);
    }
  }
  for(const q of [-1,1]){
    const u=-2.743+q*(drive?.542:.173),r=drive?1.432:1.364+.753*q;
    K.pendant(u*F,2.105,r,H,tower?1:town?2:0);
    cyl(x+.767*q,2.549,z,.019,H-2.549,steel);
  }
  // Colour changes at the kitchen threshold. A flush inset sits beneath
  // the seating and leaves the upper surface of the approach mat clear.
  b(-2.581,.001,1.19,2.762,.008,3.718,shade(A,tower?.686:.525),tile);
  b(-1.254,.009,1.183,.044,.003,3.673,town?bronze:paper,brass);
}

function panels({b,K,A,F,tower,town,drive,city,lit,v}){
  const print=(z,y,w,h,i,side=-1)=>K.print(side*3.955*F,y,z,w,h,A,-side*F*Math.PI/2,i);
  if(tower)print(1.128,1.167,2.212,1.028,0);
  if(town){
    // Botanical panels above each pair of seats, ceramic jars by the oven.
    for(const z of [.49,1.951])print(z,1.221,1.023,1.15,2);
    print(1.711,1.249,1.714,1.064,1,1);
  }
  if(drive){
    print(1.434,1.199,1.83,1.018,1);
    for(const q of [-1,1])print(1.481+q*.571,1.317,.846,1.04,q>0?2:0,1);
  }
  if(city){
    // Night service. A station diagram and service dots above the lunch rail.
    b(-3.952,1.271,1.425,.096,.876,2.961,ink);
    for(const [i,c] of [rust,honey,steelBlue].entries()){
      const y=1.465+i*.233;
      b(-3.896,y,1.435,.043,.069,2.734,c);
      for(let j=0;j<7;j++){
        const z=1.439+(j-3)*.393;
        b(-3.868,y-.022,z,.024,.113,.107,paper,china);
        if(j%2===0)lit(-3.85,y,z,.025,.059,.044,c,1.94);
      }
    }
    for(const z of [.653,1.825])b(-3.855,1.427,z,.021,.614,.037,porcelain,china);
    print(1.891,1.228,1.607,.957,2,1);
  }
  if(town||drive){
    // The smaller restaurants have no annex. Place the shift roster and
    // service logs at the end of the kitchen, between the two splashbacks.
    b(0,1.137,-3.357,1.641,1.059,.087,walnut,wood);
    b(0,1.183,-3.303,1.553,.967,.036,town?honey:green,linen);
    for(let j=-1;j<=1;j++){
      const x=j*.484,y=1.412+.133*Math.cos(j*2+v);
      b(x,y,-3.277,.387,.458,.022,j===0?paper:porcelain,linen);
      b(x,y+.411,-3.247,.121,.089,.039,steel);
      b(x,y+.335,-3.257,.309,.039,.022,A);
      for(let i=0;i<5;i++)b(x-.025,y+.05+.055*i,-3.257,.245+.061*Math.cos(i),.016,.018,ink);
    }
  }
}

function street({b,part,lit,A,city,tower,town,F,S,f,K,mark}){
  const center=F*S.offset;
  if(town){
    // Shaded cloth bays leave the centre clear for the hanging lanterns.
    for(const q of [-1,1]){
      for(let i=0;i<5;i++)part('inAwning',q*(1.792+.494*i),2.199,4.034,.493,.445,.873,A,linen);
      b(q*2.811,2.24,4.459,2.525,.035,.044,bronze,brass);
      const x=center+q*1.462;
      b(x,2.184,3.855,.035,.535,.037,ink);
      part('inShade',x,2.087,3.855,.347,.14,.347,walnut,wood);
      lit(x,1.865,3.855,.126,.231,.126,lamp,1.794);
      b(x,1.829,3.855,.198,.037,.203,bronze,brass);
      b(q*2.971,.503,3.791,1.689,.06,.412,walnut,wood);
      for(const j of [-1,1]){
        b(q*2.971+j*.677,.39,3.764,.066,.119,.329,walnut,wood);
        K.plant(F*(q*2.971+j*.407),.566,3.77,.494+.112*j*q,rust);
      }
    }
  }else if(tower){
    b(center,2.474,4.076,3.92,.125,1.147,ink);
    for(let j=0;j<12;j++)b(center+(j-5.5)*.313,2.432,4.076,.192,.054,1.027,walnut,wood);
    lit(center,2.472,4.656,3.755,.044,.019,[.677,.925,1],1.488);
    for(const q of [-1,1]){
      const x=center+q*1.677;
      for(let j=-1;j<=1;j++)b(x+j*.116,-f.ramp.rise,3.796,.054,2.482+f.ramp.rise,.336,bronze,brass);
      b(x,2.626,3.736,.639,.571,.207,walnut,wood);
    }
  }else if(city){
    b(0,2.465,4.067,8.317,.126,1.011,ink);
    lit(0,2.491,4.589,8.271,.035,.031,[1,.276,.126],1.861);
    for(let i=0;i<11;i++)b((i-5)*.756,2.43,4.057,.049,.061,.939,steel);
    const x=2.757;
    // After-hours collection shelf. The pavement and the till each have
    // an opening to the same bag bays, above the exterior sill.
    const sill=.585+.095*S.variant;
    for(const q of [-1,1]){
      b(x+q*.631,sill,3.479,.075,.95-sill,.274,steel);
      b(x+q*.631,.876,3.694,.076,.076,.703,steel);
    }
    b(x,sill,3.594,1.338,.95-sill,.048,shade(A,.682));
    b(x,.948,3.641,1.683,.067,.846,nickel);
    for(let j=0;j<3;j++){
      const u=x+(j-1)*.487;
      b(u,1.016,3.734,.291,.313,.178,honey,linen);
      b(u,1.12,3.829,.206,.111,.014,A,tile);
      b(u,1.31,3.734,.303,.058,.087,paper,linen);
      lit(u,.978,4.079,.149,.027,.019,j===1?lamp:green,1.83);
    }
    b(x,1.502,3.76,1.633,.059,.532,ink);
    for(const q of [-1,1])b(x+.789*q,1.016,3.873,.048,.529,.067,steel);
    mark('street pickup',x,3.955,1.18);
  }else{
    // Brushed fascia and a deep porch over the pickup end of the diner.
    b(.868,2.47,4.19,6.498,.169,1.273,porcelain);
    b(.867,2.391,4.827,6.557,.103,.15,rust);
    for(const x of [-2.141,3.944]){
      part('cyl',x,-f.ramp.rise-.23,4.616,.117,2.727+f.ramp.rise,.117,steel);
      part('cyl',x,-f.ramp.rise-.23,4.616,.207,.462+f.ramp.rise,.207,rust);
    }
    lit(.882,2.431,4.568,5.121,.039,.065,lamp,1.604);
    for(let j=0;j<9;j++)b(-3.653+j*.327,.314,3.642,.201,.176,.069,j%2?A:paper,tile);
  }
}

function pantry({b,lit,part,mark,f,H,tower}){
  // Enclosed supplies and refrigeration replace hundreds of loose plates in
  // the storeroom. An open cart accepts the rack cleared from the washer.
  const z=-3.6-f.extra+.476;
  for(const q of [-1,1]){
    const x=q*1.635;
    b(x,.024,z,1.966,.114,.62,ink);
    if(q>0){
      b(x,.135,z,1.933,1.994,.748,steel);
      for(const side of [-1,1]){
        const u=x+side*.467;
        b(u,.192,z+.394,.908,1.584,.079,nickel);
        b(u-side*.338,.669,z+.46,.045,.817,.065,ink);
        for(let j=0;j<5;j++)b(u,1.824+j*.051,z+.394,.806,.023,.056,ink);
      }
      lit(x,1.961,z+.44,.139,.074,.028,green,1.756);
    }else{
      for(const u of [x-.935,x+.935])b(u,.113,z,.055,2.048,.567,steel);
      for(let i=0;i<4;i++){
        b(x,.131+i*.47,z,1.917,.047,.645,nickel);
        for(let j=-1;j<=1;j++){
          const u=x+j*.591,y=.179+i*.47;
          b(u,y,z,.517,.298,.482,i%2?honey:tower?green:blue,linen);
          b(u,y+.295,z,.538,.039,.509,shade(i%2?honey:blue,1.331));
          b(u,y+.124,z+.245,.257,.097,.023,paper,linen);
        }
      }
    }
    b(x,2.524,z+.638,1.309,.067,.16,ink);
    lit(x,2.494,z+.651,1.161,.031,.137,lamp,1.48);
    b(x,2.591,z+.638,.047,H-2.591,.058,steel);
  }
  const u=-2.113,p=-4.871;
  for(const q of [-1,1])for(const k of [-1,1]){
    part('cyl',u+q*.283,.004,p+k*.397,.106,.096,.106,ink);
    b(u+q*.283,.087,p+k*.397,.035,.94,.036,steel);
  }
  for(let i=0;i<3;i++)b(u,.138+i*.33,p,.619,.041,.864,nickel);
  b(u,.846,p,.503,.102,.51,steelBlue);
  mark('receiving',-1.635,z+.373,1.061);mark('rack trolley',u,p,.899);
  mark('cold storage',1.635,z+.483,1.108);
}
