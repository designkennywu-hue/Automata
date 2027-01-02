import {dishStep} from './job-dishes.js';
// The party flat has an open frontage beside the entry ramp. Keep the low
// wall, porch and street as built. Lay the loggia within the existing slab.
import {spill} from './job-spill.js';
import {wood,metal,brass,stone,china,tile,linen,walnut,steel,bronze,ink,
  mist,green,blue,paper,porcelain,honey,rust,shade} from './room-kit.js';

export const finishes=[
  {cloth:[.059,.177,.235],top:honey,lacquer:blue,pull:steel,deck:[.322,.278,.224]},
  {cloth:[.418,.142,.066],top:walnut,lacquer:green,pull:bronze,deck:[.272,.339,.261]},
  {cloth:[.112,.271,.213],top:[.221,.102,.062],lacquer:walnut,pull:bronze,deck:[.136,.184,.196]}
];

export function partyLoggia(f,S,K){
  const {jobSeed:seed,flip:F}=S,{lacquer,pull,deck}=finishes[seed-1];
  const b=(u,...p)=>K.b(u*F,...p),cyl=(u,...p)=>K.cyl(u*F,...p);
  const mug=(id,u,y,v,c,zone)=>{
    K.mug(u*F,y,v,c);
    f.cleanup.items.push({id,kind:'cup',zone,u:u*F,v,y,action:'collect',fragile:true});
  };
  const mark=(role,u,v,y)=>f.mark(role,u*F,v,y);
  // The cabinet fronts face into the room along -u. From the partition
  // towards the street, a single induction plate, prep strip and drained
  // inset basin share a 1.55 m run, with the fridge under the hob.
  const left=2.918,right=3.87,start=-.54,end=1.01,top=.908;
  const stonework=(a,bx,c,d)=>b((a+bx)/2,top-.042,(c+d)/2,bx-a,.042,d-c,porcelain,stone);
  b(3.46,0,.235,.769,.109,1.464,ink,metal);
  b(3.421,.109,.235,.858,.552,1.495,lacquer);
  b(3.421,.661,-.093,.858,.205,.839,lacquer);
  b(3.42,.661,.965,.86,.205,.074,lacquer);
  for(const u of [3.026,3.804])b(u,.661,.627,.066,.205,.602,lacquer);
  b(2.97,.119,-.185,.044,.73,.627,seed===1?mist:steel,metal);
  for(const z of [.384,.783])b(2.97,.119,z,.044,.73,.389,lacquer);
  for(const z of [-.185,.384,.783]){
    for(const t of [-.085,.085])b(2.929,.778,z+t,.038,.026,.026,pull,brass);
    b(2.899,.778,z,.022,.026,.196,pull,brass);
  }
  for(let j=0;j<5;j++)b(2.944,.168+j*.019,-.185,.008,.008,.472,ink,metal);
  // Leave a true cutout. The bowl reaches below the stone, with a drain
  // at the bottom and an overhanging mixer on the service side.
  const u=3.401,z=.636;
  stonework(left,right,start,z-.233);
  stonework(left,right,z+.233,end);
  stonework(left,u-.25,z-.233,z+.233);
  stonework(u+.25,right,z-.233,z+.233);
  b(u,.701,z,.5,.014,.466,mist,metal);
  for(const q of [-1,1]){
    b(u+q*.244,.715,z,.012,.195,.466,steel,metal);
    b(u,.715,z+q*.227,.476,.195,.012,steel,metal);
  }
  cyl(u,.715,z,.087,.006,ink);
  cyl(u,.721,z,.058,.002,mist);
  cyl(3.764,top,z,.071,.018,steel);
  cyl(3.764,top+.018,z,.033,.257,steel);
  b(3.617,top+.275,z,.336,.034,.036,steel,metal);
  cyl(3.469,top+.226,z,.033,.049,steel);
  b(3.761,top+.138,z-.063,.023,.023,.113,pull,brass);
  b(3.34,top,-.201,.606,.017,.567,ink,metal);
  K.emit('inHoop',3.376*F,top+.017,-.201,.409,.005,.409,mist,metal);
  for(let k=-1;k<=1;k++)cyl(3.074,top+.017,-.201+k*.061,.029,.004,k===1?rust:mist);
  // Recirculating hood mounted to the rear splashback, clear of the
  // existing framed print on the right wall.
  b(3.864,top,-.185,.066,1.328,.699,shade(lacquer,1.4),tile);
  b(3.661,1.782,-.185,.34,.454,.699,lacquer);
  b(3.403,1.69,-.185,.856,.092,.699,steel,metal);
  K.lit(3.12*F,1.671,-.185,.048,.019,.585,[1,.901,.708],2.14);
  for(let i=0;i<8;i++)b(3.226+i*.061,1.681,-.185,.031,.009,.501,ink,metal);
  b(3.416,top,.234,.552,.019,.212,honey);
  if(seed===1){
    // One orange waiting to be juiced and two squeezed halves.
    K.emit('inFruit',3.288*F,.927,.272,.126,.116,.126,[.919,.344,.027],china);
    for(const x of [3.448,3.589]){
      cyl(x,.927,.272,.116,.047,rust,china);
      cyl(x,.974,.272,.104,.002,[.955,.511,.088],china);
    }
  }else if(seed===2){
    b(3.361,.927,.227,.277,.014,.068,mist,metal);
    b(3.566,.928,.227,.145,.028,.063,walnut);
    b(3.302,.941,.226,.127,.009,.052,[.736,.155,.173],linen);
  }else{
    // Bamboo steamer and its lid, cooling on the induction ring.
    const y=top+.017;
    for(let i=0;i<2;i++){
      cyl(3.376,y+.094*i,-.201,.324,.094,honey,wood);
      cyl(3.376,y+.094*i+.008,-.201,.327,.016,walnut,wood);
    }
    cyl(3.376,y+.188,-.201,.336,.021,honey,wood);
    for(const q of [-1,1])b(3.376+q*.052,y+.209,-.201,.015,.048,.034,walnut);
    b(3.376,y+.257,-.201,.119,.015,.034,walnut);
  }
  mug('prep-cup',3.033,top,.253,blue,'counter');
  const add=(id,kind,zone,u,v,y,action,extra={})=>
    f.cleanup.items.push({id,kind,zone,u:u*F,v,y,action,...extra});
  const bottle=(id,u,v,y,zone,c,s)=>{
    K.bottle(u*F,y,v,c,s);
    add(id,'bottle',zone,u,v,y,'recycle',{fragile:true,destination:'recycling'});
  };
  const accent=[rust,[.631,.074,.143],green][seed-1];
  const stain=[[.609,.207,.02],[.253,.089,.034],[.189,.046,.018]][seed-1];
  // Leftover pulp, jam and chilli oil identify the dishes even at the sink.
  const dirty=(id,u,v,y,zone,count,width)=>{
    const height=width*.226,step=dishStep(height);
    for(let i=0;i<count;i++)K.emit('inDish',u*F,y+i*step,v,width,height,width,i%2?mist:porcelain,china);
    const base=y+height*.27+step*(count-1);
    spill(K,u*F,base,v,width*.57,width*.44,stain,{seed:seed+1});
    for(let j=0;j<3;j++){
      const x=u-.044+j*.026;
      K.emit(seed===3?'inBun':'inBread',x*F,base+.003,v+.029*Math.sin(3.9*j),
        .032,.015+j*.004,.027,j===0?accent:honey,linen,j*.3);
    }
    add(id,'dirty dishes',zone,u,v,y,'collect',{fragile:true});
  };
  // An open, collapsed carton lies on its wide side. Folded seams reach
  // the pour spout and the wet edge. Clear the full-height turning disk.
  const carton=(id,u,v,y,zone)=>{
    b(u,y,v,.193,.041,.119,paper,linen);
    b(u+.022,y+.041,v,.102,.003,.12,accent,linen);
    b(u+.019,y+.044,v,.044,.002,.089,paper,linen);
    b(u-.111,y+.007,v,.029,.028,.117,accent,linen);
    b(u-.133,y+.012,v,.016,.018,.038,paper,linen);
    add(id,'carton',zone,u,v,y,'collect');
  };
  const trash=(id,u,v,y,zone)=>{
    K.emit('inPillow',u*F,y,v,.151,.028,.114,paper,linen,.29*F);
    K.emit('inPillow',(u+.044)*F,y+.012,v+.028,.089,.037,.065,porcelain,linen,-.67*F);
    add(id,'used napkin',zone,u,v,y,'collect');
  };
  const wet=(id,u,v,y,zone,w,d,a)=>{
    spill(K,u*F,y,v,w,d,stain,{coating:id==='balcony-punch'?1:0,angle:a*F,seed:seed+(zone==='loggia'?1:2)});
    add(id,'spill',zone,u,v,y,'mop');
  };
  // A stack of used plates fills the real sink to a different depth after
  // each event. Place the bottle beside the tap, clear of the mixer lever.
  const plates=[6,8,4][seed-1];
  dirty('sink-stack',3.401,.636,.723,'counter',plates,.266);
  bottle('prep-bottle',3.012,.833,top,'counter',green,.89);
  if(seed===1){
    // Mixing vessel abandoned on the cold hob, with a ladle and two rinds.
    K.emit('inDish',3.376*F,.925,-.201,.431,.176,.431,blue,china);
    cyl(3.376,.97252,-.201,.268,.013,stain,china);
    // The ladle is flat on the cutting board alongside the rind.
    K.emit('inDish',3.177*F,.927,.184,.084,.027,.084,steel,metal);
    b(3.261,.952,.184,.103,.014,.018,steel,metal);
    b(3.411,.927,.184,.197,.039,.024,honey);
    add('bowl','punch bowl','counter',3.376,-.201,.925,'collect',{fragile:true});
    wet('orange-juice',2.653,.502,0,'floor',.725,.588,-.46);
    carton('juice-box',2.724,.211,0,'floor');
    for(let j=0;j<3;j++){
      const x=[2.39,2.683,2.502][j],v=[.128,-.181,-.296][j];
      K.emit('inFruit',x*F,0,v,.103,.067,.099,j===2?rust:[.96,.382,.013],china);
      add('orange-'+j,'food waste','floor',x,v,0,'collect');
    }
  }else if(seed===2){
    // An opened pastry carton. The missing slice has left a jam print.
    b(3.405,.93,-.201,.453,.017,.429,paper,linen);
    b(3.631,.947,-.201,.016,.452,.429,paper,linen);
    b(3.617,.989,-.201,.012,.362,.349,accent,linen);
    for(const q of [-1,1])b(3.405,.947,-.201+.206*q,.436,.075,.017,paper,linen);
    spill(K,3.376*F,.947,-.231,.178,.217,accent,{seed});
    for(let j=0;j<3;j++)b(3.269+.064*j,.949,-.163,.049,.032,.047,honey);
    add('cake-box','pastry carton','counter',3.405,-.201,.93,'collect');
    dirty('tea-plate',2.658,.642,0,'floor',1,.249);
    trash('icing',2.549,.337,0,'floor');
    wet('tea-floor',2.576,-.012,0,'floor',.707,.384,.62);
    carton('milk',2.658,.112,0,'floor');
  }else{
    add('steamer','bamboo steamer','counter',3.376,-.201,.925,'collect');
    dirty('saucer',3.305,.23,.927,'counter',2,.178);
    wet('broth',2.514,.287,0,'floor',.747,.568,-.4);
    trash('wipes',2.689,-.259,0,'floor');
    for(const q of [-1,1]){
      const x=2.414+q*.055;
      b(x,0,.644,.017,.013,.292,honey,wood,q*.173);
      add('stick-'+(q+1),'chopstick','floor',x,.644,0,'collect');
    }
    carton('stock',2.698,.521,0,'floor');
  }
  mark('kitchen sink',u,z,.715);mark('induction hob',3.376,-.201,top+.017);
  mark('refrigerator',2.948,-.185,.485);

  // A tiled outdoor floor above the existing parquet, bounded by the
  // facing wall, sliding screen tracks, the open side and the kitchenette.
  // The door panels stack at the street end, away from the main aisle.
  const finish=seed===1?steel:walnut;
  b(2.59,0,2.193,2.65,.012,2.19,deck,tile);
  b(3.87,.012,2.193,.082,.003,2.173,steel,metal);
  for(let i=0;i<26;i++)b(3.87,.015,1.162+.082*i,.061,.002,.022,ink,metal);
  b(3.409,0,1.052,1.036,3.215,.084,lacquer);
  b(2.598,2.392,1.052,2.658,.823,.084,lacquer);
  b(1.299,2.392,2.186,.103,.823,2.185,lacquer);
  b(1.299,2.337,2.186,.136,.055,2.185,ink,metal);
  b(2.098,2.337,1.052,1.586,.055,.136,ink,metal);
  b(1.299,.012,2.186,.081,.007,2.176,steel,metal);
  for(let j=0;j<4;j++){
    const x=1.299+j*.047;
    b(x,.019,3.086,.04,2.318,.371,finish,wood);
    for(let h=0;h<3;h++)b(x-.022,.081+h*.742,3.086,.006,.658,.286,lacquer);
  }
  b(1.255,.925,2.949,.046,.326,.036,pull,brass);
  for(const v of [1.132,.972])b(3.421,2.134,v,.937,.045,.076,pull,brass);
  // The street-side opening remains clear above the handrail. Fix the
  // supports to the existing low sill and leave the curtain at the return.
  for(const x of [1.585,2.51,3.453])b(x,.775,3.357,.042,.301,.049,steel,metal);
  b(2.519,1.076,3.357,2.13,.046,.067,pull,brass);
  // Narrow buffet along the fixed side wall. A low crate of empties,
  // standing dishes and the fallen pack leave the sliding door usable.
  const tx=3.581,tz=2.634;
  for(const q of [-1,1])for(const j of [-1,1])
    b(tx+q*.199,.012,tz+j*.358,.044,.632,.044,finish);
  b(tx,.644,tz,.536,.042,.879,seed===3?porcelain:honey,seed===3?stone:wood);
  mug('outside-cup',3.426,.686,2.367,seed===2?green:rust,'loggia');
  dirty('outdoor-plates',3.491,2.801,.686,'loggia',seed===3?5:2,.298);
  bottle('outdoor-drink',3.737,2.56,.686,'loggia',blue,.986);
  if(seed===2){
    trash('cake-paper',3.701,2.963,.686,'loggia');
    // Birthday streamers hang from the side of the buffet.
    for(let k=0;k<8;k++){
      const v=2.267+.104*k;
      b(3.339,.433-.094*(k%3),v,.014,.211+.094*(k%3),.047,[rust,paper,blue][k%3],linen);
    }
    const u=3.534,v=1.71;
    b(u,.012,v,.473,.019,.621,paper,linen);
    for(const q of [-1,1]){
      b(u+q*.227,.031,v,.019,.342,.621,accent,linen);
      b(u,.031,v+q*.301,.435,.342,.019,accent,linen);
    }
    b(u+.218,.373,v,.024,.402,.62,paper,linen);
    for(let j=0;j<3;j++)K.emit('inPillow',u*F,.031+.11*j,v,.411,.168,.533,j===1?blue:paper,linen,.063);
    add('tissue-box','empty gift box','loggia',u,v,.012,'collect');
    wet('balcony-tea',2.796,2.471,.012,'loggia',.64,.809,.4);
    carton('outside-carton',2.963,2.159,.012,'loggia');
    trash('balcony-ribbon',2.452,2.697,.012,'loggia');
  }else{
    const v=1.665;
    b(3.576,.012,v,.48,.055,.661,finish);
    for(const q of [-1,1]){
      for(const y of [.067,.204]){
        b(3.576+q*.226,y,v,.028,.088,.661,finish);
        b(3.576,y,v+.316*q,.424,.088,.029,finish);
      }
      for(const t of [-1,1])b(3.576+q*.198,.067,v+.288*t,.029,.225,.027,steel,metal);
    }
    if(seed===1){
      for(let i=0;i<5;i++)
        bottle('crate-'+i,3.458+.203*(i%2),v-.202+Math.floor(i/2)*.202,.067,'loggia',i%2?green:walnut,1.13-.092*(i%3));
      wet('balcony-punch',2.768,2.049,.012,'loggia',.712,.632,.47);
      carton('outside-carton',2.782,2.38,.012,'loggia');
      trash('wet-napkin',2.481,2.811,.012,'loggia');
      const u=2.833;
      dirty('fruit-plate',u,2.953,.012,'loggia',1,.223);
    }else{
      for(let i=0;i<2;i++)dirty('crate-'+i,3.526,v-.14+.29*i,.067,'loggia',i?6:8,.253);
      wet('balcony-sauce',2.583,2.764,.012,'loggia',.748,.49,-.588);
      carton('outside-carton',2.436,2.854,.012,'loggia');
      trash('packing-paper',2.911,2.364,.012,'loggia');
      for(let j=0;j<3;j++){
        K.emit('inBun',[2.406,2.576,2.871][j]*F,.012,[2.216,1.919,2.084][j],.074,.053,.089,paper,linen,j*.487);
        add('bun-'+j,'food waste','loggia',[2.406,2.576,2.871][j],[2.216,1.919,2.084][j],.012,'collect');
      }
      for(let i=0;i<12;i++)b(2.939+i*.085,.06,1.107,.04,1.984,.026,honey);
    }
  }
  // Use the existing four local lamp slots. Re-aim the front work light at
  // the sink and the porch light at the buffet under its visible fitting.
  b(3.392,2.192,1.134,.816,.056,.08,ink,metal);
  K.lit(3.392*F,2.169,1.134,.777,.023,.053,[1,.812,.584],2.2);
  const rear=K.lamps.slice(24,36);
  K.lamps.length=12;
  K.point(2.47*F,1.937,.31,3.61,[1,.902,.795],6.4);
  K.lamps.push(...rear);
  K.point(2.938*F,2.054,1.545,3.24,[1,.797,.588],6.05);
  mark('covered loggia',2.214,2.152,.012);
  f.cleanup.zones.push({id:'loggia',material:'tile'});
  f.cleanup.stops.push({id:'loggia',u:2.214*F,v:2.152});
  f.special.jobPartyKitchen=[1.072*F,1.433,1.435,-61*F,23,67];
  f.special.jobPartyLoggia=[1.182*F,1.542,1.178,-130*F,16,68];
}
