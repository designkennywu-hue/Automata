import {dishStep} from './job-dishes.js';
import {publicStation} from './station-reception.js';
import {restaurant} from './express-kitchen.js';
import {spill} from './job-spill.js';
import {partyLoggia,finishes} from './party-loggia.js';
// Work surfaces correspond to named spatial anchors in the property register.
// Keep the two-metre machine aisle clear of overhead stock and floor props.
import {wood,metal,linen,brass,stone,china,ink,bronze,paper,rust,steel,walnut,
  honey,mist,lamp,shade,green,blue,porcelain,tile} from './room-kit.js';

function chair(K,x,z,back,c){
  K.stool(x,z,.482,.462);
  K.emit('inSeat',x,.501,z+back*.207,.476,.395,.106,c,linen);
  for(const q of [-1,1])K.b(x+q*.17,.347,z+back*.202,.032,.397,.036,steel,metal);
}
function bin(K,x,z,c){
  K.cyl(x,0,z,.322,.463,ink);
  K.emit('inHoop',x,.443,z,.354,.049,.354,c,metal);
  K.b(x,.237,z+.158,.144,.094,.014,paper,linen);
}
function strip(K,x,y,z,w,H,c=paper){
  for(const q of [-1,1])K.cyl(x+q*w*.423,y,z,.018,H-y,ink);
  K.b(x,y,z,w,.091,.152,ink,metal);
  K.lit(x,y-.019,z,w-.073,.026,.122,c,3.6);
}
function racks(K,x,z,w,n,kind){
  const {b,roll,pick,emit,cyl}=K;
  const pitch=.382;
  b(x,.064,z-.222,w,pitch*n+.154,.059,steel,metal);
  for(const q of [-1,1])b(x+q*w*.48,0,z,.061,pitch*n+.152,.456,ink,metal);
  for(let j=0;j<n;j++){
    const y=.157+j*pitch;
    b(x,y,z,w,.038,.493,mist,metal);
    const count=Math.floor(w/.22),c=pick([honey,rust,green,paper,blue]);
    for(let i=0;i<count;i++){
      if(roll()<.139)continue;
      const u=x+(i-(count-1)/2)*.208;
      if(kind==='groceries'&&j%2){
        cyl(u,y+.04,z,.159,.247,shade(c,.78+roll()*.351),china);
        cyl(u,y+.288,z,.165,.021,bronze);
      }else{
        b(u,y+.039,z,.189,.219+roll()*.094,.266,kind==='stock'?honey:c,linen);
        b(u,y+.13,z+.135,.13,.061,.01,paper,linen);
      }
      if(i%3===0)b(u,y-.023,z+.253,.113,.056,.01,paper,linen);
    }
  }
}
function office(f,S,K){
  const {b,cyl,lit,screen,counter,mug,print,plant}=K,{flip:F,partition:v,H}=S;
  const x=-2.468*F,desk=2.52*F;
  // Frame the meeting table with a slatted acoustic return and whiteboard.
  b(x,.712,1.203,2.385,.079,1.081,honey);
  for(const q of [-1,1]){
    b(x+q*.911,.018,1.203,.081,.71,.839,ink,metal);
    for(const k of [-1,1])chair(K,x+q*.61,1.203+k*.874,k,blue);
    mug(x+q*.615,.794,1.15+q*.19);
    b(x+q*.686,.797,1.18-q*.176,.32,.009,.214,paper,linen,.093*q);
    const z=1.008+q*.732;
    counter(desk,z,2.217,.745,.782,mist,paper);
    for(let j=-1;j<=1;j+=2)screen(desk+j*.482,.784,z,.753);
    chair(K,desk,z+.699,1,ink);
    bin(K,desk+.83*F,z+.619,green);
    f.mark('private desk',desk,z,.784);
    f.mark('waste bin',desk+.83*F,z+.619,.45);
  }
  for(let i=0;i<8;i++)b(-1.251*F,0,v+.188+i*.119,.097,H,.066,walnut);
  b(x,1.031,v+.14,2.136,1.246,.098,ink,metal);
  b(x,1.084,v+.202,2.026,1.139,.041,porcelain,china);
  for(let i=0;i<9;i++)b(x-.848+i*.212,1.197,v+.23,.139,.294+.59*K.roll(),.019,i%3?blue:green,linen);
  strip(K,x,2.423,1.187,1.951,H);strip(K,desk,2.558,.217,2.271,H);
  counter(x,-2.831,2.259,.701,.871,steel);
  b(x,.874,-2.804,1.015,.426,.641,mist,metal);
  b(x,1.087,-2.467,.817,.104,.052,ink,metal);
  for(let i=0;i<5;i++)b(x,1.193+i*.009,-2.408,.293,.008,.242,paper,linen);
  print(desk,1.262,-3.3,2.261,1.019,blue);
  plant(desk,0,-2.576,1.077);
  f.mark('meeting room',x,1.203,.792);
}
function grocery(f,S,K){
  const {b,lit,counter,screen}=K,{flip:F,H}=S;
  for(const q of [-1,1]){
    const x=q*2.34;
    racks(K,x,-3.117,2.611,5,'groceries');
    b(x,2.147,-3.128,2.738,.317,.612,S.accent);
    lit(x,2.121,-2.85,2.604,.029,.057,paper,3.44);
    strip(K,x,2.622,.156,2.135,H);
    const produce=S.biome==='town'||(S.biome==='suburb'&&q===F);
    const u=q*(produce?2.503:2.891);
    if(produce){
      // Three stepped fruit trays with separate lips and price cards.
      const wide=S.biome==='town'?1.755:2.057;
      for(let j=0;j<3;j++){
        const z=-1.868+j*.832, h=1.055-j*.191;
        b(u,0,z,wide,h,.811,walnut);
        b(u,h,z+.369,wide,.164,.07,honey);
        b(u,h-.034,z+.414,.361,.175,.039,paper,linen);
        for(let i=-2;i<=2;i++)for(const k of [-1,1])
          K.emit('inFruit',u+i*.294,h,z+k*.17,.252,.233,.238,[rust,green,honey][(j+(q>0?1:0))%3],china);
      }
      if(q===F)f.mark('delivery crates',u,-1.036,.864);
      continue;
    }
    if(S.biome==='city'){
      b(u,0,-.979,1.226,.143,2.973,ink,metal);
      for(const t of [-1,1])b(u+t*.552,.126,-.976,.082,2.041,2.892,steel,metal);
      b(u,2.167,-.976,1.209,.241,2.971,S.accent,metal);
      lit(u,2.161,.537,1.02,.087,.044,paper,2.71);
    }
    for(let j=0;j<3;j++){
      const z=-1.912+j*.982;
      b(u,0,z,1.168,1.218,.948,steel,metal);
      b(u,1.218,z,1.103,.028,.893,ink,metal);
      for(let i=-2;i<=2;i++)for(let k=-1;k<=1;k++){
        const t=u+i*.195,y=z+k*.253;
        b(t,1.251,y,.17,.167,.236,K.pick([green,honey,mist,rust]),linen);
        b(t,1.419,y,.117,.007,.122,paper,linen);
      }
    }
  }
  counter(-F*2.28,1.523,2.32,.807,.918,S.accent,paper);
  b(-2.699*F,.921,1.513,.994,.057,.584,ink,metal);
  screen(-1.747*F,.923,1.49,.502);
  for(let i=0;i<5;i++)K.emit('inHoop',2.719*F,.066+i*.112,1.604,.807,.193,.807,green,metal);
  f.mark('checkout',-2.21*F,1.506,.963);f.mark('cold cabinet',2.371*F,-2.79,1.201);
  if(S.biome==='city')f.mark('delivery crates',2.891*F,-.93,1.25);
}
function police(f,S,K){
  const {b}=K,x=S.flip*2.423;
  publicStation(f,S,K);
  for(let i=-2;i<=2;i++)for(let j=0;j<5;j++){
    const u=x+i*.428,y=.079+j*.436;
    b(u,y,-3.028,.419,.427,.489,j%2?steel:blue,metal);
    b(u+.107,y+.231,-2.776,.152,.061,.039,bronze,brass);
  }
  b(0,2.536,3.84,3.475,.142,.922,blue,metal);
  f.mark('secure lockers',x,-2.731,1.157);
}
function construction(f,S,K){
  const {b,cyl,lit,screen,counter}=K,{flip:F,H}=S;
  // Covered pavement and temporary scaffold bound to the selected host.
  const top=Math.min(f.host.h-.26,8.64), residential=S.biome==='suburb', high=S.biome==='towers';
  for(const q of [-1,1]){
    for(const u of [2.165,3.923]){
      for(const z of [3.821,4.929])cyl(q*u,-.167,z,.081,top+.167,steel);
      for(let h=2.871;h<top;h+=1.773)b(q*u,h,4.326,.074,.094,1.238,steel,metal);
      for(let j=0;j<6;j++)cyl(q*u,.079+j*.236,4.929,.097,.113,honey);
    }
    for(let h=2.871;h<top;h+=1.773){
      b(q*3.047,h,4.438,2.013,.115,1.265,walnut);
      b(q*3.047,h+.113,5.061,2.044,.337,.066,green,metal);
    }
    lit(q*3.053,2.837,4.792,1.493,.028,.047,lamp,3.28);
    if(q===1&&!residential&&!high)for(const z of [-1.548,.266,2.101])b(-2.56*F,.029,z,1.981,.188,.294,honey);
  }
  const support=-2.641*F;
  if(residential){
    // Panelised timber construction. Two sawhorses hold the partly assembled
    // frame above the floor. An opening interrupts the stud spacing.
    for(const z of [-1.12,1.631]){
      for(const q of [-1,1]){
        const x=support+q*.507;
        b(x,.012,z,.102,.762,.119,walnut);
        b(x,.018,z,.156,.086,.583,walnut);
      }
      b(support,.767,z,1.417,.117,.182,steel,metal);
      b(support,.899,z,1.344,.122,.167,honey);
    }
    for(const q of [-1,1]){
      b(support+q*.625,.887,.211,.083,.143,3.814,honey);
      b(support+q*.559,1.027,.211,.059,.007,3.811,paper,linen);
    }
    for(let j=0;j<8;j++){
      const v=-1.648+.528*j;
      if(j===3||j===4)continue;
      b(support,.888,v,1.184,.14,.068,honey);
      for(const q of [-1,1])b(support+q*.59,1.031,v,.123,.014,.093,steel,metal);
    }
    b(support+.397,1.035,1.481,.084,.115,.518,ink,metal);
    b(support+.397,1.139,1.414,.122,.047,.163,rust,metal);
    f.mark('frame lift A',support,-1.12,1.035);f.mark('frame lift B',support,1.631,1.035);
  }else if(high){
    // Unitised facade cassettes on a transport skid with edge protectors,
    // lifting rings and a separate pair of counterweighted pick points.
    for(const v of [-1.119,1.631])b(support,.048,v,1.614,.167,.248,steel,metal);
    for(let i=-2;i<=2;i++){
      const u=support+i*.266;
      b(u,.218,.209,.13,1.779,3.272,blue,metal);
      for(const v of [-1.393,1.811])b(u,.216,v,.17,1.786,.073,mist,metal);
      for(const h of [.233,1.906])b(u,h,.209,.18,.112,3.327,ink,metal);
      b(u,1.519,1.858,.094,.267,.032,i%2?rust:honey,metal);
    }
    for(const v of [-1.12,1.631]){
      b(support,2.028,v,1.482,.095,.174,steel,metal);
      K.emit('ring',support,2.121,v,.233,.234,.045,bronze,brass);
      f.mark(v<0?'cassette lift A':'cassette lift B',support,v,2.224);
    }
  }else for(let j=0;j<3;j++)for(let i=-2;i<=2;i++){
    const x=-2.571*F+i*.352,y=.224+j*.291;
    for(const h of [y,y+.252])b(x,h,.262,.29,.037,4.021,steel,metal);
    b(x,y,.262,.043,.271,4.019,ink,metal);
  }
  for(let j=-1;j<=1;j++){
    const x=(2.738+j*.528)*F;
    if(residential){
      for(let i=0;i<4;i++){
        b(x,.023+i*.272,.732,.501,.261,.903,honey);
        b(x,.061+i*.272,1.19,.396,.152,.034,walnut);
      }
      continue;
    }
    if(high){
      b(x,.024,.542,.476,.184,2.031,steel,metal);
      b(x,.206,.542,.246,1.789,1.929,blue,metal);
      for(const h of [.296,1.776])b(x,h,.542,.328,.151,1.988,honey,metal);
      continue;
    }
    cyl(x,.025,.617,.477,1.435,steel);
    cyl(x,1.459,.617,.394,.092,bronze);
    cyl(x,1.552,.617,.133,.173,ink);
  }
  counter(2.572*F,-2.761,2.173,.949,.921,honey);
  screen(2.94*F,.924,-2.834);
  strip(K,-2.521*F,2.541,.166,1.937,H);
  if(!residential&&!high)for(const v of [-1.12,1.631]){
    b(-2.571*F,1.096,v,1.771,.067,.153,rust,metal);
    for(const q of [-1,1])b(-2.571*F+q*.88,.222,v,.051,.932,.149,rust,metal);
    f.mark(v<0?'beam lift A':'beam lift B',-2.571*F,v,1.163);
  }
  f.property.work=residential?'Inspect the prefabricated frame and deliver timber.':
    high?'Check the lifting eyes on a curtain-wall cassette.':'Stage steel beams and inspect scaffold joints.';
  f.mark('scaffold',2.165,4.929,2.871);
}
function arcade(f,S,K){
  const {b,emit,lit,counter,plaque}=K,{H}=S;
  // A hired bay in a larger host. Parallel kiosks frame the arcade aisle.
  for(let j=0;j<4;j++){
    const z=2.808-1.871*j;
    emit('inArch',0,2.148,z,4.196,H-2.182,.148,bronze,brass);
    for(const q of [-1,1]){
      emit('inColumn',q*1.967,0,z,.286,2.199,.286,walnut,wood);
      lit(q*1.934,1.843,z+.146,.086,.209,.091,lamp,2.82);
      if(j===3)continue;
      const u=q*2.971;
      counter(u,z-.943,1.449,.64,.866,j===1?green:walnut);
      b(u,2.257,z-.906,1.769,.466,.713,ink,metal);
      plaque(u,2.309,z-.537,1.428,(q<0?[10,15,13]:[1,5,9])[j],blue);
      if(!j)K.books(u-.512,.869,z-.889,11);
      if(j===1)K.plant(u,.867,z-.941,.772,rust);
      if(j===2)for(let i=-2;i<=2;i++)K.bottle(u+i*.234,.868,z-.946);
      f.mark('kiosk '+(2*j+(q===1?2:1)),u,z-.943,.868);
    }
  }
  for(const q of [-1,1])lit(q*.767,H-.218,0,.147,.09,6.476,paper,2.42);
}
// Coffee-table gatherings in the City studio. Coordinates are absolute within
// this tenancy. No prop is sampled in the entry or the pocket-door approach.
function partyStage(S,K,x,z,h,finish){
  const {flip:F,jobSeed:seed,H}=S,{b,cyl,emit}=K;
  if(seed===1){
    // The borrowed screen faces the singers across a narrow futon.
    // Two speaker towers flank it and a low mixer takes the left return.
    K.bench(x,.125,1.91,-1,finish.cloth);
    b(x,1.023,-.496,1.83,1.006,.096,ink,metal);
    K.lit(x,1.068,-.443,1.741,.91,.01,[.022,.053,.115],1.28);
    for(let i=0;i<23;i++){
      const w=.021+.247*Math.pow(.5+.5*Math.sin(.86*i),2);
      K.lit(x+F*(i-11)*.066,1.571-w/2,-.431,.046,w,.014,i<12?[.024,.62,.92]:[.97,.16,.24],1.34);
    }
    for(let j=0;j<2;j++)for(let i=0;i<6;i++){
      const width=(i+2*j)%3===0?.127:.171;
      K.lit(x+F*(i-2.5)*.198,1.18+j*.082,-.432,width,.038,.012,j&&i<4?[.98,.53,.061]:[.69,.75,.79],1.24);
    }
    for(const q of [-1,1]){
      const a=x+q*F*1.194;
      for(const [base,top] of [[0,.023],[.049,.889],[.915,1.14]])
        b(a,base,.108,.358,top-base,.437,ink,metal);
      for(const t of [.023,.889])b(a,t,.108,.368,.026,.447,bronze,brass);
      for(const t of [.221,.557,.916]){
        const size=t>.9?.136:.281;
        emit('disc',a,t,.33,size,size,.018,steel,metal);
        emit('disc',a,t,.342,size*.61,size*.61,.012,ink,metal);
      }
    }
    b(-3.576*F,0,1.27,.497,.092,1.09,ink,metal);
    b(-3.576*F,.092,1.27,.434,.688,.996,walnut);
    b(-3.576*F,.78,1.27,.511,.091,1.059,ink,metal);
    for(let j=0;j<9;j++){
      const v=.867+j*.101;
      b(-3.511*F,.871,v,.246,.009,.014,mist,metal);
      b((-3.54+.079*Math.sin(j))*F,.88,v,.04,.024,.071,j%3?porcelain:rust,metal);
      cyl(-3.716*F,.871,v,.051,.055,steel);
      K.lit(-3.355*F,.798,v,.008,.022,.059,j===5?[1,.09,.08]:[.06,.86,.68],1.36);
    }
  }else if(seed===2){
    K.bench(x,.147,2.416,-1,finish.cloth);
    K.print(-2.562*F,1.248,-.546,1.988,1.05,rust);
    // Three gifts and a bunch of balloons weighted down by the rear box.
    const present=(u,v,y,w,d,H,c,ribbon)=>{
      b(u*F,y,v,w,H,d,c,linen);
      b(u*F,y+H,v,w+.016,.039,d+.016,c,linen);
      b(u*F,y+H+.039,v,w+.016,.008,.061,ribbon,linen);
      b(u*F,y+H+.047,v,.061,.008,d+.016,ribbon,linen);
      for(const q of [-1,1]){
        b((u+q*(w+.007)/2)*F,y,v,.008,H,.061,ribbon,linen);
        b(u*F,y,v+q*(d+.007)/2,.061,H,.008,ribbon,linen);
        emit('inPillow',(u+.048*q)*F,y+H+.055,v,.096,.066,.082,ribbon,linen,.47*q);
      }
    };
    present(-3.426,1.132,0,.624,.614,.45,blue,honey);
    present(-3.498,1.832,0,.536,.526,.286,rust,paper);
    present(-3.062,1.867,0,.177,.197,.193,paper,green);
    for(const [u,v,y,c] of [[-3.62,.934,1.71,rust],[-3.252,1.268,1.898,blue],[-3.242,.927,1.326,[.84,.37,.021]],[-3.602,1.322,1.137,[.84,.263,.148]]]){
      cyl(u*F,.505,v,.009,y-.505,paper,linen);
      emit('inFruit',u*F,y,v,.379,.458,.379,c,china);
      cyl(u*F,y-.038,v,.031,.044,c,china);
    }
    for(let j=0;j<12;j++){
      const x=(-3.66+j*.211)*F,y=2.313+.23*Math.pow((j-5.5)/5.5,2);
      b(x,y,-.451,.18,.283,.013,[paper,honey,blue,rust][j%4],linen);
      b(x,y+.238,-.461,.228,.097,.014,bronze,linen);
    }
  }else{
    // A low, washable banquette and two-tier serving cart. Put a fresh
    // bamboo basket above the cart and keep the bowls on its lower rack.
    K.bench(x,.104,2.176,-1,finish.cloth);
    for(let j=0;j<14;j++)b((-3.635+j*.183)*F,.019,-.496,.078,H-.038,.093,walnut);
    for(let j=-1;j<=1;j++)K.pendant(x+j*.61*F,2.12+.16*Math.abs(j),z,H,1);
    for(const q of [-1,1])for(const r of [-1,1]){
      const u=(-3.48+.245*q)*F,v=1.39+.458*r;
      emit('inFruit',u,0,v,.094,.091,.094,ink,metal);
      cyl(u,.091,v,.034,.849,steel);
    }
    for(const y of [.142,.787]){
      b(-3.48*F,y,1.39,.534,.035,.953,honey);
      for(const q of [-1,1])b(-3.48*F,y+.035,1.39+.43*q,.523,.092,.032,walnut);
    }
    b(-3.48*F,.94,1.848,.521,.041,.039,steel,metal);
    for(let i=0;i<3;i++){
      cyl(-3.48*F,.822+.123*i,1.262,.433,.123,honey,wood);
      cyl(-3.48*F,.84+.123*i,1.262,.439,.019,walnut,wood);
      for(let j=0;j<3;j++)emit('inDish',-3.48*F,.177+dishStep(.072)*j,1.12+.257*i,.243,.072,.243,mist,china);
    }
    cyl(-3.48*F,1.191,1.262,.448,.03,walnut,wood);
    b(-3.48*F,1.221,1.262,.047,.048,.164,honey);
    for(let j=0;j<2;j++)K.mug((-3.602+.213*j)*F,.822,1.641,porcelain);
  }
  b(x,h-.067,z,1.622,.067,.861,finish.top);
  for(const q of [-1,1])b(x+q*.659,0,z,.065,h-.067,.717,ink,metal);
  if(seed<3)K.pendant(x,2.192,z,H,0);
}

function partyJob(f,S,K,x,z,y){
  const {jobSeed:seed,flip:F}=S,{b,cyl,emit}=K;
  const {story,seats,food,drinks,ring,wet,tint}=[
    {story:'Karaoke ended when someone dropped a microphone and knocked over the fruit punch.',
     seats:[[-3.06,2.54],[-1.72,2.74]],food:[-.37,-.145],drinks:[-.55,-.31,-.08],
     ring:[.456,-.2],wet:[-2.47,2.18],tint:[.233,.026,.012]},
    {story:'Birthday guests tore open gifts, left a cake half served and spilled tea on the rug.',
     seats:[[-2.812,2.93],[-3.06,2.32]],food:[-.19,-.051],drinks:[-.621,-.423,.12],
     ring:[.537,-.175],wet:[-1.932,2.306],tint:[.134,.046,.019]},
    {story:'A late hotpot supper left sauce on the parquet, dim sum in open trays and a trolley to clear.',
     seats:[[-2.89,2.293],[-2.28,2.793]],food:[-.142,-.098],drinks:[-.67,-.392,-.18],
     ring:[.636,-.188],wet:[-1.584,2.167],tint:[.149,.051,.015]}
  ][seed-1];
  const items=[],zones=[
    {id:'table',material:'wood'},{id:'floor',material:'parquet'},
    {id:'counter',material:'stone'},{id:'recycling',material:'metal'}
  ];
  const add=(id,kind,zone,u,v,y,action,more={})=>items.push({id,kind,zone,u,v,y,action,...more});
  const stops=[['table',-.225,1.785],['chairs',-.1,2.16],
    ['recycling',.965,1.756],['counter',1.572,.727]].map(([id,u,v])=>({id,u:u*F,v}));
  f.special={...f.special,jobParty:[-.085*F,2.69,.95,56*F,12,72]};
  f.cleanup={seed,story,zones,items,stops};
  const rug=seed===2,floor=rug?.012:0;
  if(rug){
    zones.push({id:'rug',material:'carpet'});
    const base=[.362,.189,.083];
    b(-1.873*F,0,2.326,1.256,.012,1.188,base,linen);
    for(const q of [-1,1]){
      b((-1.873+q*.563)*F,.012,2.326,.032,.002,1.114,paper,linen);
      b(-1.873*F,.012,2.326+q*.539,1.14,.002,.032,paper,linen);
      for(let j=0;j<25;j++)b((-2.458+j*.049)*F,.002,2.326+q*.622,.022,.006,.065,honey,linen);
    }
    spill(K,wet[0]*F,floor,wet[1],.872,.747,tint,{carpet:true,angle:.35*F,seed,base});
  }else spill(K,wet[0]*F,floor,wet[1],.804,.51,tint,{angle:-.5*F,seed});
  // Pull both chairs out from their usual places. The paired home positions
  // are local to the flat too, so a mirrored tenancy can restore them.
  seats.forEach(([u,v],i)=>{
    chair(K,u*F,v,1,i?blue:rust);
    add('chair-'+i,'chair','floor',u*F,v,0,'restore',{destination:{u:(i?-1.74:-2.62)*F,v:2.05}});
  });
  const cup=(id,u,v,h,zone,c)=>{
    K.mug(u,h,v,c);
    add(id,'cup',zone,u,v,h,'collect',{fragile:true});
  };
  cup('tea',x+(seed===2?-.621:.39)*F,z+.026,y,'table',seed===1?rust:porcelain);
  cup('second',x+(seed===2?.366:.62)*F,z+.275,y,'table',seed===2?green:blue);

  if(seed===1){
    // The grille rests on the floor, with a ribbed grip beside the lead.
    const u=-1.862*F,v=2.152;
    emit('inBread',u,0,v,.101,.092,.101,steel,metal);
    b(u,0,v-.141,.055,.062,.218,ink,metal);
    for(let i=0;i<4;i++)b(u,0,v-.124-i*.023,.061,.066,.009,bronze,brass);
    add('microphone','microphone','floor',u,v,0,'restore',{destination:{u:-3.519*F,v:1.62}});
  }else if(seed===2){
    // Shredded gift wrap and ribbon have landed on the rug.
    for(const [j,[u,v,w,d,c]] of [[-1.562,2.596,.188,.181,blue],[-1.458,2.066,.128,.157,rust],[-2.259,2.669,.154,.122,paper]].entries()){
      b(u*F,floor,v,w,.005,d,c,linen,.27*j*F);
      b(u*F,floor+.005,v,w*.89,.004,.029,paper,linen,.27*j*F);
      add('wrap-'+j,'gift wrap','rug',u*F,v,floor,'collect');
    }
  }else{
    zones.push({id:'cart',material:'wood'});
    for(let j=0;j<2;j++)add('cart-cup-'+j,'cup','cart',(-3.602+.213*j)*F,1.641,.822,'collect',{fragile:true});
    add('cart-steamer','basket','cart',-3.48*F,1.262,.822,'collect');
  }
  const a=x+food[0]*F,t=z+food[1];
  add('leftovers','food','table',a,t,y,'scrape');
  if(seed===1){
    emit('inDish',a,y,t,.394,.111,.394,green,china);
    for(let j=0;j<5;j++){
      const angle=j*1.257;
      emit('inFruit',a+.093*Math.sin(angle),y+.111*.27,t+.093*Math.cos(angle),
        .092,.097,.092,[ [.96,.404,.057],rust,green ][j%3],china);
    }
    emit('inFruit',a,y+.111*.27,t,.09,.108,.09,[.855,.478,.104],china);
  }else if(seed===2){
    const berry=[.683,.04,.047];
    emit('inDish',a,y,t,.464,.044,.464,porcelain,china);
    let h=y+.012;
    for(const width of [.344,.239]){
      for(let i=0;i<2;i++){
        cyl(a,h,t,width,.052,honey,wood);
        cyl(a,h+.052,t,width+.004,.024,i?paper:berry,linen);
        h+=.076;
      }
      for(let i=0;i<7;i++){
        const q=i*.897;
        emit('inFruit',a+Math.sin(q)*(width/2-.02),h,t+Math.cos(q)*(width/2-.02),.044,.051,.044,berry,china);
      }
    }
    for(let j=-1;j<=1;j++){
      const u=a+j*.053;
      cyl(u,h,t,.014,.122,[rust,blue,honey][j+1],linen);
      cyl(u,h+.122,t,.004,.012,ink,linen);
    }
    const part=x+.205*F;
    b(part,y,t,.154,.007,.179,porcelain,china);
    for(let i=0;i<2;i++){
      b(part,y+.007+i*.054,t,.103,.041,.129,honey);
      b(part,y+.048+i*.054,t,.106,.013,.132,i?paper:berry,linen);
    }
    add('slice','food','table',part,t,y,'scrape');
  }else{
    // A cold tabletop burner, open chilli broth and a tray of buns.
    b(a,y,t,.446,.071,.444,ink,metal);
    emit('inDish',a,y+.071,t,.421,.174,.421,mist,metal);
    cyl(a,y+.217,t,.359,.008,[.334,.069,.021],china);
    for(const q of [-1,1])b(a+q*.234,y+.186,t,.123,.029,.082,ink,metal);
    for(let j=0;j<7;j++){
      const theta=j*.898;
      emit('inBun',a+.115*Math.sin(theta),y+.205,t+.117*Math.cos(theta),.071,.057,.083,j%2?paper:green,linen);
    }
    const u=a+.451*F;
    b(u,y,t,.264,.011,.282,paper,linen);
    for(const q of [-1,1]){
      b(u+q*.127,y+.011,t,.01,.044,.282,paper,linen);
      b(u,y+.011,t+q*.136,.244,.044,.01,paper,linen);
      emit('inBun',u+q*.052,y+.011,t-.042,.091,.088,.101,paper,linen);
      b(u,y+.055,t+.094+q*.011,.282,.009,.009,walnut,wood);
    }
    add('tray','food','table',u,t,y,'scrape');
  }
  const bottle=(id,u,v,h,zone)=>add(id,'bottle',zone,u,v,h,'recycle',{fragile:true,destination:'recycling'});
  drinks.forEach((d,i)=>{
    const u=x+d*F,v=z+.237+(i%2)*.081;
    K.bottle(u,y,v,[green,blue,walnut][i],.74+i*.091);
    bottle('drink-'+i,u,v,y,'table');
  });
  const u=wet[0]*F,v=wet[1],item=x+ring[0]*F,ringZ=z+ring[1];
  b(item,y-.002,ringZ,.209,.002,.201,ink,linen);
  add('ring','keepsake','table',item,ringZ,y,'recover',{fragile:true});
  add('puddle','spill',rug?'rug':'floor',u,v,floor,rug?'blot':'mop');
  // The fallen enamel tumbler has a rolled lip and a recessed opening.
  // Carry its weight on both rims, with its mouth over the spill.
  const tx=u+.073*F,tz=v-.178;
  emit('disc',tx,floor,tz,.094,.094,.126,seed===2?rust:blue,china);
  emit('disc',tx,floor,tz+.067,.094,.094,.008,mist,metal);
  emit('disc',tx,floor+.006,tz+.072,.082,.082,.002,ink,metal);
  add('tipped','tumbler',rug?'rug':'floor',tx,tz,floor,'collect',{fragile:true});
  const drop=[u-.236*F,v+.075];
  K.bottle(drop[0],floor,drop[1],green,.85);
  bottle('empty',...drop,floor,rug?'rug':'floor');
  return {u,v,item,ringZ,floor,middle:items.find(o=>o.id==='drink-1')};
}
// The cleanup marks are placed from each room's actual table and bin.
// Local coordinates keep the pocket-door side and bedroom route free.
function party(f,S,K){
  const {b,emit,bench,counter,cyl,pendant}=K,{flip:F,H,biome}=S;
  const dining=biome==='town', family=biome==='suburb', skyline=biome==='towers', garden=biome==='future';
  const x=(dining?-2.43:family?-2.14:skyline?-2.32:garden?-2.39:-2.18)*F;
  const z=dining?1.351:family?1.635:skyline?1.54:garden?1.78:1.244;
  const h=dining?.781:skyline?.398:family?.451:garden?.69:biome==='city'&&S.jobSeed===3?.662:.493;
  const cleanup=biome==='city'&&S.jobSeed;
  const finish=cleanup&&finishes[S.jobSeed-1];
  const fabric=cleanup?finish.cloth:family?green:skyline?mist:garden?blue:dining?rust:shade(blue,1.36);
  const rug=(u,v,w,d,c)=>{
    b(u,.003,v,w,.009,d,c,linen);
    for(const q of [-1,1]){
      b(u+q*(w/2-.091),.012,v,.037,.004,d-.14,paper,linen);
      b(u,.012,v+q*(d/2-.084),w-.139,.004,.037,paper,linen);
    }
  };
  if(dining){
    // A long oak supper table with turned legs, chairs and used crockery.
    b(x,h-.083,z,2.176,.083,1.082,walnut);
    for(const i of [-1,1])for(const j of [-1,1]){
      cyl(x+i*.894,0,z+j*.433,.128,h-.08,honey,wood);
      chair(K,x+i*.585,z+j*.961,j,fabric);
      const u=x+i*.709,v=z+j*.312;
      emit('inDish',u,h,v,.302,.048,.302,porcelain,china);
      b(u-.203,h,v,.025,.019,.216,steel,metal,j*.13);
      if(i===j)emit('inBread',u,h+.034,v,.153,.091,.102,honey,wood);
    }
    b(x,h,z,.367,.009,1.08,rust,linen);
    for(const i of [-1,1])pendant(x+i*.624,2.117,z,H,0);
    K.print(-2.641*F,1.146,-.563,1.715,1.12,green);
  }else if(skyline){
    // Fan the seat, back and plinth together around a low stone table.
    cyl(x,0,z,2.508,.017,shade(blue,.671),linen);
    for(let i=-2;i<=2;i++){
      const a=i*.406,s=Math.sin(a),c=Math.cos(a);
      const put=(r,y,w,H,d,col,m)=>emit('inSeat',x+s*r,y,z-c*r,w,H,d,col,m,-a);
      put(1.327,.058,.592,.277,.759,ink,wood);
      put(1.316,.302,.639,.177,.838,fabric,linen);
      put(1.638,.383,.733,.565,.235,shade(fabric,.77),linen);
      if(i%2)emit('inPillow',x+s*1.429,.472,z-c*1.429,.451,.373,.18,i<0?blue:honey,linen,-a);
    }
    cyl(x,.018,z,.609,h-.088,bronze,brass);
    cyl(x,h-.07,z,1.279,.07,porcelain,stone);
    for(let j=0;j<3;j++){
      const u=x+(j-1)*.377,v=z+.173*(j%2), y=1.961+.165*j;
      cyl(u,y,v,.021,H-y,bronze,brass);
      emit('inLantern',u,y-.279,v,.28,.314,.28,lamp,7,0,1.63);
    }
    for(let i=0;i<12;i++)b((-3.53+i*.17)*F,.125,-.534,.084,H-.553,.123,walnut);
  }else if(family){
    rug(x,1.584,2.867,2.61,shade(honey,.61));
    bench(x,.176,2.759,-1,green);
    emit('inSeat',-3.229*F,.041,1.132,.677,.377,1.412,green,linen);
    emit('inSeat',-3.563*F,.216,1.132,.178,.591,1.428,shade(green,.86),linen);
    for(const i of [-1,1])emit('inPillow',x+i*.848,.458,.226,.457,.327,.201,i<0?rust:honey,linen,.18*i);
    b(x,.018,z,.749,.352,.511,honey);b(x,.37,z,1.284,.081,.863,paper,stone);
    for(let i=0;i<12;i++){
      const a=-2.714+K.roll()*.435;
      b(a*F,.017,2.21+.428*K.roll(),.067,.063,.087,K.pick([blue,honey,green,rust]),wood,K.roll());
    }
    K.print(-2.52*F,1.181,-.538,1.75,.887,blue);
    pendant(x,2.152,z,H,1);
  }else if(garden){
    bench(x,.384,2.176,-1,blue);
    cyl(x,0,z,.42,h-.07,bronze,brass);cyl(x,h-.07,z,1.331,.07,honey,wood);
    K.plant(-3.444*F,0,1.916,1.275,green);
    K.plant(-1.092*F,0,.117,.981,porcelain);
    K.stool(x,z+.892,.466,.48);
    pendant(x,2.168,z,H,1);
  }else if(cleanup){
    partyStage(S,K,x,z,h,finish);
  }else{
    // A rented studio with a futon, borrowed folding desk and speaker pair.
    bench(x,.147,2.416,-1,fabric);
    b(x,h-.067,z,1.622,.067,.861,honey);
    for(const q of [-1,1]){
      b(x+q*.659,0,z,.065,h-.051,.717,ink,metal);
      const u=(-3.61+q*.086)*F,v=1.391+q*.412;
      b(u,.016,v,.352,.823,.406,ink,metal);
      for(const t of [.198,.532])emit('disc',u+.18*F,t,v,.262,.262,.039,steel,metal,Math.PI*.5);
    }
    chair(K,x-.264*F,2.151,1,rust);
    K.print(-2.562*F,1.248,-.546,1.988,1.05,rust);
    pendant(x,2.192,z,H,0);
  }
  // Used bottles, glass ring, keepsake and a non-uniform puddle.
  const at=h+.002,job=cleanup?partyJob(f,S,K,x,z,at):null;
  const item=job?.item??x+.246*F,ringZ=job?.ringZ??z-.218;
  if(!job)for(let i=-1;i<=1;i++)K.bottle(x+i*.221,at,z+.206,K.pick([green,blue,walnut]),.71+.286*K.roll());
  emit('inHoop',item,at,ringZ,.136,.031,.136,bronze,brass);
  b(item,at+.029,job?ringZ+.065:z-.153,.041,.031,.04,green,china);
  const u=job?.u??(dining?-.956:family?-1.148:skyline?-1.246:garden?-1.434:-1.029)*F;
  const v=job?.v??(dining?1.043:family?2.158:skyline?2.3:garden?2.372:1.689);
  const floor=job?.floor??(family?.017:skyline?.018:.002);
  if(!job){
    for(let i=0;i<7;i++){
      const a=i*2.399;
      cyl(u+.121*Math.sin(a),floor+.0008*i,v+.116*Math.cos(a),.204+.13*K.roll(),.004,shade(walnut,.714),china);
    }
    K.bottle(u+.297*F,floor,v+.274,green,.85);
    for(let i=0;i<9;i++)b(x+.65*K.roll(),family||skyline?.018:.002,z+.57+K.roll()*.232,.066,.007,.021,K.pick([green,rust,honey]),linen,K.roll()*2);
  }
  const binX=(cleanup?1.097:skyline?2.582:2.353)*F, binZ=cleanup?3.126:dining?1.37:family?2.691:2.214;
  bin(K,binX,binZ,green);
  if(cleanup)partyLoggia(f,S,K);
  else {
    const side=3.276*F;
    counter(side,1.338,.74,2.592,skyline?.686:.908,skyline?ink:walnut,paper);
    const deck=skyline?.686:.908;
    K.mug(side,deck,1.673);
    if(family||dining)for(let j=0;j<5;j++)emit('inDish',side,deck+j*.041,1.072,.342,.072,.342,paper,china);
    else {K.screen(side,deck,.61,.542); K.books(side-.211,deck,2.11,4);}
  }
  // The back room is a bedroom, never a stockroom.
  const bed=-2.322*F;
  const width=family?1.067:skyline?1.918:dining?1.376:1.54;
  for(const layer of family?[0,1.042]:[0]){
    emit('inSeat',bed,.071+layer,-2.123,2.382,.369,width,walnut,wood);
    emit('inPillow',bed,.433+layer,-2.123,2.31,.195,width-.04,paper,linen);
    emit('inSeat',bed+.313*F,.616+layer,-2.123,1.678,.125,width-.09,fabric,linen);
    emit('inPillow',bed-.848*F,.617+layer,-2.123,.502,.17,width*.772,porcelain,linen);
  }
  if(family)for(const q of [-1,1])for(const t of [-1,1])
    b(bed+q*1.176,0,-2.123+t*.538,.106,1.924,.094,honey);
  counter(2.973*F,-2.957,1.623,.635,.81,fabric);
  K.print(bed,1.942-(family?0:.772),-3.321,1.778,family?.629:1.074,fabric);
  if(f.extra){
    const rear=-3.6-f.extra+.522;
    counter(-1.596*F,rear,1.95,.789,.779,walnut);
    K.screen(-1.63*F,.78,rear,.789);chair(K,-1.59*F,rear+.83,1,blue);
    K.bench(1.572*F,rear+.172,1.921,-1,fabric);
    K.pendant(-1.574*F,2.056,rear+.276,H,1);
    K.plant(2.19*F,0,rear+1.22,.797,green);
    f.mark('home desk',-1.63*F,rear,.783);
  }
  f.mark('keepsake',item,ringZ,at+.035);
  f.mark('spill',u,v,floor+.008);
  f.mark('bottles',job?.middle.u??x,job?.middle.v??z+.206,at);f.mark('recycling',binX,binZ,.462);
}
const workplaceTypes={office,quick:restaurant,grocery,police,building:construction,mall:arcade,party};
export function workplace(f,S,K){
  const fit=workplaceTypes[f.type];
  if(!fit)return false;
  fit(f,S,K);
  if(f.extra&&S.type!=='party'&&S.type!=='quick'){
    const z=-3.6-f.extra+.451;
    const goods={grocery:'groceries',mall:'groceries'}[S.type]||'stock';
    racks(K,-1.442*S.flip,z,2.167,5,goods);
    if(S.type==='office'||S.type==='police'){
      K.counter(1.439*S.flip,z,2.151,.663,.764,walnut);
      K.screen(1.476*S.flip,.764,z);
      chair(K,1.419*S.flip,z+.676,1,ink);
    }else racks(K,1.439*S.flip,z,2.222,4,'stock');
    strip(K,0,2.448,z+.928,1.894,S.H);
    f.mark('receiving',-1.441*S.flip,z,1.061);
  }
  return true;
}
