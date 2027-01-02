// Standalone shops. The front of the parcel is +Z. Side fittings use a
// separate wall frame so that brackets point out and meet the actual wall.
import {MESH,lay} from '../meshes.js';
import {wood,linen,tile,metal,brass,stone,china,ink,bronze,paper,porcelain,
  rust,blue,green,steel,walnut,honey,mist,lamp,shade} from './room-kit.js';
const bisque=[.65,.408,.213],plaster=[.493,.372,.246],aqua=[.048,.322,.324];
const ochre=[.814,.404,.067],indigo=[.032,.086,.188],rose=[.733,.038,.109];

function wall(K,side){
  const at=(u,v)=>[side*(4.2+v),-side*u];
  const b=(u,y,v,w,h,d,c,m=wood)=>{
    const [x,z]=at(u,v);K.b(x,y,z,d,h,w,c,m);
  };
  const lit=(u,y,v,w,h,d,c,p)=>{
    const [x,z]=at(u,v);K.lit(x,y,z,d,h,w,c,p);
  };
  const part=(name,u,y,v,w,h,d,c,m=metal,range)=>{
    const [x,z]=at(u,v);K.emit(name,x,y,z,w,h,d,c,m,side*Math.PI/2,undefined,range);
  };
  return {b,lit,part};
}

export function craftFront(f,S,K){
  // Outdoor finishes on the side walls must not inherit the room's four
  // indoor lights just because their local depth is behind the doorway.
  const edge=S.frontEdge;
  S.frontEdge=-Infinity;
  if(S.type==='wine')cellar(f,S,K);
  if(S.type==='pottery')atelier(f,S,K);
  if(S.type==='noodles')nightBar(f,S,K);
  S.frontEdge=edge;
}

function cellar(f,S,K){
  const {b,lit,emit}=K,x=S.offset,sill=shade(plaster,.743);
  // Rusticated jambs and a low segmental arch below the lettering.
  emit('inArch',x,2.172,3.688,2.639,.419,.246,plaster,stone);
  for(const q of [-1,1]){
    const u=x+q*1.242;
    for(let i=0;i<8;i++)b(u,i*.267,3.679,.206+.055*(i%2),.261,.211,shade(plaster,.877+.051*(i%3)),stone);
    b(u,2.11,3.671,.297,.093,.276,sill,stone);
    const {b:face}=wall(K,q);
    face(0,-.179,.036,7.243,.422,.105,sill,stone);
    face(0,3.172,.046,7.24,.135,.131,walnut);
    for(const k of [-1,1])for(let j=0;j<10;j++){
      const w=.372+.191*(j%2);
      face(k*(3.634-w/2),.24+j*.289,.047,w,.281,.112,j%2?sill:plaster,stone);
    }
    for(const a of [-1.741,.021,1.794]){
      const open=a===.021;
      face(a,.901,.021,1.16,1.669,.063,open?blue:ink);
      face(a,.805,.107,1.327,.116,.268,plaster,stone);
      face(a,2.526,.099,1.358,.137,.251,sill,stone);
      if(open){
        for(const t of [1.407,1.969])face(a,t,.063,1.116,.044,.045,honey);
        face(a,.924,.067,.048,1.615,.041,honey);
      }
      for(const k of [-1,1]){
        const u=a+k*(open?.576:.269);
        face(u,.953,.086,.519,1.537,.109,q<0?green:walnut);
        for(let i=0;i<9;i++)face(u,1.036+i*.161,.146,.472,.127,.069,shade(q<0?green:walnut,.973+.098*(i%3)));
        for(const y of [1.252,2.131])face(u+k*.084,y,.19,.425,.063,.043,ink,metal);
      }
    }
  }
  // A barrel on a low oak saddle. A second smaller cask is carried by
  // a wrought bracket at the public corner rather than projecting over traffic.
  // Place the tasting cask on the shop apron beside the door. The
  // opposite wall fronts the active tram line and needs the full setback.
  const lane={
    b:(u,y,v,...rest)=>b(u,y,3.6+v,...rest),
    part:(m,u,y,v,...rest)=>emit(m,u,y,3.6+v,...rest)
  },u=-2.994;
  for(const j of [-1,1]){
    lane.b(u+.238*j,-.171,.461,.094,.418,.725,walnut);
    lane.b(u,.032,.462+j*.217,.708,.094,.083,honey);
  }
  lane.part('inCellarTun',u,.108,.51,.706,.706,.862,honey,wood);
  lane.part('inCellarHoops',u,.108,.51,.716,.716,.866,ink,metal);
  lane.part('disc',u,.207,.916,.512,.512,.036,walnut,wood);
  lane.part('disc',u,.247,.939,.43,.43,.014,shade(honey,.891),wood);
  lane.b(u,.337,.993,.048,.061,.142,bronze,brass);
  lane.b(u,.286,1.047,.044,.117,.044,bronze,brass);
  lane.b(u,.412,1.04,.112,.028,.037,bronze,brass);
  f.mark('cellar tap',u,4.674,.371);
  const a=-2.36;
  lane.b(a,2.112,.079,.107,.826,.172,ink,metal);
  lane.b(a,2.822,.549,.071,.072,1.07,ink,metal);
  for(const q of [-1,1]){
    lane.b(a,2.433,.631+.186*q,.018,.419,.028,ink,metal);
    lane.b(a,2.714,.187+q*.069,.063,.126,.163,ink,metal);
  }
  lane.part('inCellarTun',a,2.077,.637,.411,.411,.514,honey,wood);
  lane.part('inCellarHoops',a,2.077,.637,.422,.422,.521,ink,metal);
  // Price card and a selection of bottles in a window box off the ramp.
  b(2.727,.701,3.744,1.342,.093,.389,walnut);
  for(const q of [-1,1])b(2.73+.547*q,.543,3.739,.072,.166,.317,honey);
  for(let i=0;i<4;i++){
    const x=2.237+i*.169,h=.336+.027*(i%2);
    emit('inBottleGlass',x,.794,3.789,.102,h,.102,i===1?rust:green,china);
    b(x,.881,3.841,.079,.104,.012,paper,linen);
  }
  b(3.079,.794,3.777,.416,.561,.073,walnut);
  b(3.079,.83,3.819,.373,.482,.025,green,linen);
  for(let i=0;i<4;i++)b(3.073,.915+.076*i,3.836,.176+.066*(i%2),.018,.013,paper,linen);
  b(2.724,2.323,3.726,1.209,.072,.298,walnut);
  lit(2.724,2.282,3.817,1.119,.049,.042,lamp,1.41);
  f.special={...f.special,cooperage:[-3.432,6.665,1.438,-11,11,71]};
}

// Profiled charger and a thin painted flower. A single pair of indexed
// surfaces serves every wall-mounted plate and the little noodle specials.
function plates(){
  if(MESH.stallPlate)return;
  const shell=[],petals=[],soup=[];
  const add=(list,a,b,c,d)=>{
    const [x,y,z]=b.map((n,i)=>n-a[i]),[u,v,w]=d.map((n,i)=>n-a[i]);
    const n=[y*w-z*v,z*u-x*w,x*v-y*u],l=Math.hypot(...n);
    if(l>1e-8)list.push({P:[a,b,c,d],N:Array(4).fill(n.map(t=>t/l))});
  };
  const point=(t,r,z)=>[r*Math.cos(t),.5+r*Math.sin(t),z];
  const profile=[[.001,-.189],[.334,-.189],[.462,.467],[.498,.5],[.499,.222],[.362,-.479]];
  for(let i=0;i<20;i++){
    const a=i*Math.PI/10,t=(i+1)*Math.PI/10;
    for(let j=1;j<profile.length;j++){
      const u=profile[j-1],v=profile[j];
      add(shell,point(a,...u),point(a,...v),point(t,...v),point(t,...u));
    }
    const left=point(a,i%2?.213:.483,.001),right=point(t,i%2?.483:.213,.001);
    add(petals,point(a,.001,.001),left,right,point(t,.001,.001));
    add(soup,point(a,.001,.001),point(a,.5,.001),point(t,.5,.001),point(t,.001,.001));
  }
  lay('stallPlate',shell);lay('stallFlower',petals);lay('stallSoup',soup);
}

function atelier(f,S,K){
  plates();
  const {b,lit}=K;
  const rack=wall(K,1);
  for(const q of [-1,1]){
    const {b:face}=wall(K,q);
    face(0,-.195,.023,7.198,.461,.139,walnut);
    face(0,.251,.089,7.209,.094,.214,honey);
    for(const k of [-1,1]){
      for(let j=0;j<10;j++){
        const w=.272+.176*((j+1)%2);
        face(k*(3.634-w*.5),.333+j*.307,.032,w,.298,.118,shade(rust,.677+.119*(j%3)),stone);
      }
    }
    for(let i=-4;i<=4;i++)face(.731*i,3.216,.137,.124,.329,.297,walnut);
    face(0,3.41,.153,7.209,.122,.347,honey);
  }
  // Small wall display on a steel grid with distinct rows of fired slips.
  rack.b(-1.578,.68,.077,2.671,1.991,.172,walnut);
  rack.b(-1.578,.751,.167,2.509,1.832,.044,indigo,tile);
  for(let i=0;i<9;i++)rack.b(-2.785+i*.298,.765,.193,.014,1.807,.013,bronze,brass);
  for(let i=0;i<6;i++)rack.b(-1.577,.903+i*.313,.191,2.451,.022,.022,bronze,brass);
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){
    const k=i+5*j,u=-2.529+i*.475,y=1.113+j*.547,d=.331+.09*((2*i+j)%3)*.5;
    const bg=[paper,aqua,porcelain,ochre,indigo][(k+2*j)%5];
    rack.part('stallPlate',u,y-.5*d,.246,d,d,.092,bg,china,92);
    rack.part('stallFlower',u,y-.323*d,.237,d*.646,d*.646,.007,
      bg===indigo?paper:bg===ochre?green:bg===aqua?ochre:(i+j)%2?rust:indigo,china,92);
  }
  // Unfired stock dries in pairs, away from passing customers.
  for(const u of [.389,2.55]){
    rack.b(u,-.163,.217,.104,1.97,.411,walnut);
    rack.b(u,1.791,.184,.141,.855,.324,honey);
  }
  for(let j=0;j<3;j++){
    const y=.298+j*.558;
    rack.b(1.478,y,.286,2.201,.076,.502,honey);
    for(let i=0;i<5;i++){
      const u=.706+i*.389;
      rack.part('inBisque',u,y+.077,.283,.266,.278+.042*((j+i)%4),.266,j===2?bisque:rust,china,84);
    }
  }
  f.mark('drying shelf',4.716,-1.458,.993);
  for(const q of [-1,1]){
    const u=q*2.737;
    b(u,2.176,3.981,2.416,.079,.856,walnut);
    for(let j=0;j<8;j++){
      b(u+.289*(j-3.5),2.248,3.979,.277,.081,.882,j%3===0?honey:rust,china);
      b(u+(.269*j-.945),2.801,3.635,.204,.309,.079,j%3?bisque:indigo,tile);
    }
    for(const p of [-1,1])b(u+p*.975,1.514,3.811,.063,.667,.066,honey);
    lit(u,2.137,4.021,1.677,.037,.05,lamp,1.589);
  }
  if(S.biome==='oldtown')kilnWindow(f,K);
  f.special={...f.special,atelier:[7.411,3.473,1.684,52,6,77]};
}

function nightBar(f,S,K){
  plates();
  const {b,cyl,emit,lit}=K,x=S.offset;
  // Noren falls well to either side of the drone approach, with the short
  // centre panels hemmed above the full working camera envelope.
  b(x,2.544,4.242,2.686,.048,.066,walnut);
  for(let i=-3;i<=3;i++){
    const h=Math.abs(i)<2?.144:Math.abs(i)===2?.44:.573;
    const u=x+i*.356;
    for(let j=-2;j<=2;j++){
      const v=4.248+.014*Math.cos(j*1.518+i);
      b(u+.068*j,2.562-h,v,.069,h,.027,i%3?paper:shade(paper,.842),linen);
      b(u+.068*j,2.584-h,v+.017,.068,.021,.012,indigo,linen);
    }
    if(Math.abs(i)>1){
      b(u,2.321,4.275,.094,.077,.019,rust,linen);
      b(u-.016,2.249,4.276,.026,.086,.018,rust,linen);
    }
  }
  for(let j=0;j<4;j++)b(-3.412+.449*j,.331,3.685,.397,.066,.114,steel,metal);
  // Day's specials face the open side of the street. The regular board
  // remains readable from the covered walkway beside the order locker.
  b(-2.991,.137,3.842,1.186,1.543,.124,ink,metal);
  b(-2.991,.195,3.912,1.073,1.417,.033,paper,linen);
  for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
    const u=-2.987+i*.346,y=.366+j*.424;
    emit('stallPlate',u,y-.125,3.981,.259,.259,.067,indigo,china);
    emit('stallSoup',u,y-.088,3.977,.185,.185,.006,[honey,rust,ochre][j],china);
    emit('stallSoup',u+.031,y-.027,3.984,.067,.067,.004,i?paper:bisque,china);
    emit('stallSoup',u+.034,y-.005,3.991,.036,.036,.004,i?ochre:rust,china);
    for(let k=0;k<3;k++)b(u-.053+.027*k,y+.022+.013*k,3.992,.017,.042,.008,k?green:ink,linen);
    b(u,y+.151,3.94,.186,.022,.021,ink,linen);
    b(u-.083,y+.197,3.94,.073,.028,.021,j===2?green:rust,linen);
  }
  for(const q of [-1,1])b(-2.991+q*.45,-.108,3.813,.061,.301,.08,steel,metal);
  lit(-2.994,1.613,3.936,.971,.032,.049,[1,.616,.377],2.026);
  f.mark('street menu',-2.968,4.064,1.228);

  for(const q of [-1,1]){
    const {b:face,part,lit:light}=wall(K,q);
    face(0,-.132,.034,7.233,.42,.14,ink,metal);
    face(0,.307,.043,7.239,.058,.081,rose,tile);
    for(let i=-3;i<=3;i++)face(i*1.059,.363,.028,.046,2.862,.059,ink,metal);
    face(0,2.738,.107,7.33,.184,.239,steel,metal);
    light(0,2.699,.222,7.282,.047,.045,q>0?rose:lamp,2.117);
    for(const t of [-1,1])cyl(q*4.352,-.108,.066+t*.084,.071,3.589,steel);
    const u=q*1.493;
    face(u,.933,.145,1.659,.896,.337,ink,metal);
    face(u,.971,.321,1.552,.819,.061,mist,metal);
    for(const j of [-1,1]){
      part('disc',u+.396*j,1.052,.358,.669,.669,.067,ink,metal);
      part('disc',u+.396*j,1.311,.411,.158,.158,.06,steel,metal);
      for(let i=0;i<8;i++)face(u+.396*j,1.112+i*.079,.447,.672,.023,.027,steel,metal);
      face(u+.57*j,.687,.252,.064,.24,.349,steel,metal);
    }
  }
  // The second face is towards the rear of the supply kiosk, reached
  // along the service alley. A wash-down panel and folded panel sign.
  const lane=wall(K,1);
  lane.b(-1.866,.612,.084,1.845,1.717,.146,ink,metal);
  lane.b(-1.866,.678,.182,1.742,1.614,.079,shade(indigo,.696),metal);
  for(let j=0;j<6;j++){
    const y=.827+j*.213;
    lane.lit(-2.027,y,.237,.653+.299*Math.cos(j*2),.038,.038,j===5?lamp:mist,1.329);
    lane.lit(-1.238,y,.236,.181,.053,.038,rose,1.722);
  }
  for(let j=0;j<4;j++)lane.b(-2.903,1.204+.272*j,.417,.077,.07,.868,steel,metal);
  lane.b(-2.891,1.089,.793,.141,1.483,.5,ink,metal);
  for(let j=0;j<4;j++){
    const u=4.993,h=1.241+.317*j;
    lit(u,h,3.026,.332,.254,.03,j%2?rose:lamp,1.615);
    b(u,h+.038,3.049,.101,.039,.032,ink,metal);
    b(u,h+.077,3.049,.203,.052,.032,ink,metal);
    for(let k=-1;k<=1;k++)b(u+k*.046,h+.154,3.048,.016,.033+.028*((j+k+1)%2),.026,ink,metal);
  }
  f.special={...f.special,lanterns:[7.613,4.829,1.529,44,2,79]};
}

// Hand-painted wares and the gridded tile surrounds of the Alfama studios
// are the reference. The display is shallow on the running-line elevation.
function kilnWindow(f,K){
  const {b,emit,lit}=K;
  const back=(x,y,v,w,h,d,c,m=wood)=>b(x,y,-3.6-v,w,h,d,c,m);
  const face=(mesh,x,y,v,w,h,d,c,m=china)=>emit(mesh,x,y,-3.6-v,w,h,d,c,m,Math.PI,.519,128);
  const glaze=[.035,.176,.237],cream=[.731,.671,.464];
  back(0,-.178,.046,8.33,.496,.116,shade(plaster,.699),stone);
  back(0,.312,.061,8.28,.114,.153,indigo,china);
  back(0,3.239,.059,8.34,.168,.17,walnut);
  back(0,3.363,.121,8.35,.079,.238,honey);
  // Sill, sliding lower lights and small transoms. The tools remain below.
  back(0,1.329,-.027,2.543,.102,.513,cream,stone);
  back(0,2.857,.015,2.406,.111,.323,walnut);
  back(0,2.913,.064,2.499,.131,.377,cream,stone);
  for(const q of [-1,1]){
    back(q*1.067,1.412,-.081,.127,1.487,.319,walnut);
    back(q*1.163,1.433,.024,.086,1.47,.146,glaze,china);
    back(q*.517,1.427,-.092,.033,1.441,.049,honey);
    back(q*.503,1.432,-.109,1.012,.048,.092,walnut);
    back(q*.103,1.527,-.046,.031,.181,.043,bronze,brass);
    back(q*.483,1.442,.119,.73,.114,.173,q<0?rust:ochre,china);
    for(let k=-1;k<=1;k++)for(let i=-2;i<=2;i++)
      emit('inFrond',q*.483+.192*k+.032*i,1.535,-3.729,.142,.18+.058*(k+1),.241,
        shade(green,.95+.11*i),8192+15,i*1.319+k,.59,86);
  }
  back(0,1.422,-.081,.073,1.464,.12,glaze);
  back(0,2.532,-.092,2.136,.058,.079,walnut);
  for(let j=-3;j<=3;j++)back(j*.261,2.575,-.044,.028,.29,.041,honey);
  // Two framed slip panels. The displayed palette follows the studio's
  // fired specimens; the left panel also vents the upper wall.
  for(const q of [-1,1]){
    const x=q*2.593;
    back(x,.516,.029,2.285,2.492,.094,indigo,china);
    for(let j=0;j<7;j++){
      const u=x+.312*(j-3);
      for(let k=0;k<8;k++){
        if(j>0&&j<6&&k>0&&k<7)continue;
        back(u,.573+.299*k,.089,.308,.294,.033,(j+k)%2?cream:glaze,china);
      }
    }
    back(x,.854,.085,1.622,1.817,.07,shade(cream,q<0?.892:1.02),stone);
    for(let i=-1;i<=1;i++)for(let j=0;j<(q<0?2:3);j++){
      const u=x+i*.472,y=1.177+j*.535,d=.317+.04*((j+2*i+4)%3),c=[glaze,rust,aqua,ochre,green,indigo][(i+3*j+q+8)%6];
      face('stallPlate',u,y-d*.5,.174,d,d,.083,c);
      face('stallFlower',u,y-d*.323,.16,d*.646,d*.646,.008,paper);
    }
    if(q<0){
      back(x,2.012,.132,1.291,.474,.085,ink,metal);
      for(let i=0;i<6;i++)back(x,2.026+.077*i,.189,1.294,.043,.083,green,metal);
    }
    back(x,3.047,.148,2.338,.109,.302,walnut);
    lit(x,3.033,-3.843,1.867,.028,.069,lamp,1.553);
  }
  f.special={...f.special,glazewindow:[.27,-1.862,1.864,8,-4,69]};
}
