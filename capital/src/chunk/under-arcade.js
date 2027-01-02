// Switchyard, ground shop at the night market. The existing apron has
// three prize cranes on the street. Two doors serve the same workroom.
import {frame} from './room-sites.js';
import {register} from './property.js';
import {kit,tile,stone,china,metal,brass,linen,glow,sign,ink,steel,paper,porcelain,bronze,blue,mist,honey} from './room-kit.js';
import {MESH,lay} from '../meshes.js';
import {tube} from './under-base.js';

const {abs,cos,sin,hypot,PI}=Math, half=4.22566,front=3.6,back=-6.63163;
const milk=[.622,.642,.548],peach=[.743,.204,.051],cherry=[.428,.032,.098],
  jade=[.033,.238,.222],ocean=[.031,.118,.232],violet=[.263,.096,.387],
  gold=[1,.568,.125],ice=[.181,.875,1],rose=[1,.102,.318],egg=[.9,.814,.65],
  granite=[.118,.126,.158],clay=[.26,.148,.112],silverGrey=[.413,.444,.447],mosaic=stone|192;

// Identify the ground volume geometrically. A different seed, a missing
// set of shutters or the wrong pattern of street machines leaves it alone.
// Old inserts return to service in their original instancing groups.
function shop(w){
  const D=w.data,rows=[];
  for(const d of w.draws){
    if(d.tenant||d.mover||!['box','fwares','cxclaw'].includes(d.mesh))continue;
    if(d.r&&hypot(d.x-36.46,d.y-34.16,d.z-5457.84)>d.r+12)continue;
    for(let i=d.first*12,end=i+d.count*12;i<end;i+=12){
      const x=D[i],y=D[i+1],z=D[i+2],a=D[i+3];
      if(abs(x-36.4644)>5||abs(z-5457.842)>7||y<33.85||y>38.17||abs(a-.032597)>.0001)continue;
      rows.push({i,d,x,y,z,a,w:D[i+4],h:D[i+5],t:D[i+6],m:D[i+7]});
    }
  }
  const base=rows.find(p=>p.d.mesh==='box'&&abs(p.x-36.4644)<.002&&abs(p.z-5457.842)<.003&&
    abs(p.y-34.16)<.002&&abs(p.w-2*half)<.002&&abs(p.t-front+back)<.002&&p.h===4&&p.m===197);
  if(!base)return;
  const a=base.a+PI, [x,z]=frame(base.x,base.y,base.z,a).at(0,-(back+front)/2),f=frame(x,base.y,z,a);
  for(const p of rows){
    [p.u,p.v]=f.local(p.x,p.z);
    p.e=p.y-f.y;
  }
  const deck=rows.find(p=>abs(p.u)<.003&&abs(p.v+1.1658)<.003&&abs(p.t-10.932)<.002&&
    abs(p.w-8.551)<.002&&abs(p.h+p.e)<.003);
  const cranes=rows.filter(p=>p.d.mesh==='cxclaw'&&abs(p.v-5)<.004&&abs(p.u-.377)<1.01);
  const old=rows.filter(p=>abs(p.u)<3.69&&p.v>3.61&&p.v<4.31&&p.e>=0&&p.e<3.25);
  const shelving=old.filter(p=>p.d.mesh==='fwares');
  const trim=old.filter(p=>p.m===65);
  const stock=old.filter(p=>p.m===0&&p.e>.5);
  const table=old.find(p=>p.m===0&&p.e===0);
  const light=old.find(p=>p.m===7),door=old.find(p=>p.m===194);
  const posters=old.filter(p=>p.m===135);
  if(!deck||cranes.length!==3||old.length!==19||shelving.length!==1||trim.length!==7||
    stock.length!==6||!table||!light||!door||posters.length!==2)return;

  // Keep the floor, upper tower, entrance columns and adjacent tenants.
  // Recalculate a conservative enclosing sphere if an insert moved toward
  // the edge of its outdoor batch. The camera and shadow pass share it.
  function reuse({d,i},u,y,v,W,H,T,c,m,yaw=0,seed=.127){
    const [X,Z]=f.at(u,v),Y=f.y+y;
    D.set([X,Y,Z,a+yaw,W,H,T,m|(m&8192?16384:0),...c,seed],i);
    d.r=Math.max(d.r,hypot(d.x-X,d.y-Y-H/2,d.z-Z)+hypot(W,H,T)/2+.1);
  }
  reuse(base,0,3.771,(front+back)*.5,2*half,.229,front-back,milk,stone);
  reuse(shelving[0],-3.686,.098,-3.317,3.023,1.988,.694,clay,16,-PI/2);
  // The old window mullions now carry the stock shelves along the wall.
  for(let j=0;j<4;j++)reuse(trim[j],-3.691,0,-1.396+j*.865,.707,2.575,.052,steel,metal);
  for(let j=0;j<3;j++)reuse(trim[4+j],-3.698,.192+j*.824,-.099,.696,.064,2.619,mist,metal);
  stock.forEach((p,i)=>reuse(p,-3.681,.257+Math.floor(i/3)*.824,-.969+(i%3)*.869,
    .548,.34+.306*(p.w-.75),.662,i<3?blue:clay,linen));
  reuse(table,.157,.008,3.253,2.958,.964,.712,jade,mosaic);
  reuse(door,-.46,.02,.874,.158,2.542,3.798,granite,metal);
  reuse(light,0,3.082,3.741,7.208,.06,.113,rose,glow,0,1.812);
  for(let i=0;i<2;i++)reuse(posters[i],i?2.684:-2.468,2.645,3.723,1.617,.404,.039,i?ice:gold,sign,0,i?62:63);
  return f;
}

function building(f,K){
  const {b,emit,lit,point}=K;
  for(const q of [-1,1]){
    b(q*(half-.102),0,(front+back)*.5,.204,3.779,front-back,granite,mosaic);
    b(q*3.949,0,3.587,.438,3.79,.398,steel,metal);
    b(q*3.712,0,3.675,.058,2.612,.198,jade,metal);
    b(q*3.875,.034,3.813,.273,2.561,.147,ink,metal);
    lit(q*3.855,.257,3.892,.048,2.101,.024,q<0?gold:ice,2.641);
    // The deck projects 70 cm from the old face. Begin the ramps there.
    emit('inRamp',q*2.77,-.196,5.038,1.743,.196,1.481,granite,stone);
    for(const edge of [-1,1])emit('inRamp',q*2.77+edge*.896,-.196,5.038,.047,.229,1.481,q>0?jade:honey,metal);
    b(q*2.77,.001,3.037,1.762,.015,.946,ink,linen);
    for(let j=0;j<9;j++)b(q*2.77,.012,2.671+j*.092,1.647,.008,.026,steel,metal);
  }
  f.ramp={run:1.481,width:1.743,rise:.16,offset:2.77};
  b(0,0,back+.1,2*half-.407,3.78,.2,milk,stone);
  b(0,0,-1.518,8.043,.011,9.817,granite,tile|128);
  b(0,2.574,3.548,7.596,1.202,.304,ink,metal);
  b(0,3.754,3.895,7.529,.239,.592,steel,metal);
  for(const u of [-1.517,1.737])b(u,0,3.451,.213,2.58,.457,jade,mosaic);
  // A high transfer grille frames the counter between the two shutters.
  b(.141,.967,3.259,3.107,.064,.812,honey);
  b(.176,.139,3.621,2.623,.674,.036,ink,metal);
  b(.177,.179,3.649,2.469,.587,.025,clay,metal);
  b(.161,2.057,3.429,3.066,.467,.118,steel,metal);
  for(let j=0;j<6;j++)b(.165,2.111+j*.064,3.501,2.891,.024,.043,ink,metal);
  for(const u of [-1.284,1.508])b(u,1.031,3.422,.044,1.131,.098,mist,metal);
  b(.432,1.03,3.347,.463,.21,.374,ink,metal);
  lit(.432,1.131,3.538,.33,.084,.015,ice,1.591);
  b(-.656,1.031,3.299,.624,.037,.361,steel,metal);
  f.mark('parts counter',-.656,3.379,1.067);
  f.mark('service entry',-2.77,3.6);
  // Cable trough and suspended lighting run parallel with the machine rows.
  for(const u of [-2.477,1.885]){
    b(u,3.336,-1.455,.236,.166,9.246,steel,metal);
    for(const v of [2.291,-.684,-3.719]){
      b(u,3.19,v,.293,.161,2.316,ink,metal);
      lit(u,3.161,v,.239,.041,2.192,u>0?ice:egg,1.763);
      b(u,3.496,v,.058,.291,.059,steel,metal);
    }
  }
  for(const v of [2.682,-1.391,-5.494]){
    b(0,3.481,v,8.064,.27,.228,granite,stone);
    b(0,3.377,v-.172,8.036,.058,.068,peach,metal);
  }
  point(2.26,2.917,1.114,5.591,[.54,.805,1],2.993);
  point(1.833,2.774,-1.939,4.896,[1,.613,.756],2.22);
  point(-2.294,2.937,.214,5.826,[1,.781,.493],2.288);
  point(-.202,2.687,-4.78,5.988,[.883,.951,1],2.964);
}

// Both rows of machines and the open service test jig use the same
// injection-moulded capsule, three-finger picker and two-part cable.
function parts(){
  if(MESH.inPickClaw)return;
  const F=[];
  for(let i=0;i<3;i++){
    const a=i*PI*2/3;
    tube(F,[[.141,.962],[.43,.661],[.415,.321],[.163,.062]]
      .map(([r,y])=>[cos(a)*r,y,sin(a)*r]),.046,5);
  }
  lay('inPickClaw',F);F.length=0;
  tube(F,[[0,.013,0],[0,.278,0],[0,.724,0],[0,.988,0]],t=>t>.95||t<.05 ? .191 : .494,7);
  lay('inPrize',F);F.length=0;
  // Round token and control knob seen from the open side of the cabinet.
  tube(F,[[0,.5,-.499],[0,.5,.259],[0,.5,.487],[0,.5,.494]],t=>t>.97 ? .012 : t>.6 ? .405 : .492,12);
  lay('inCoin',F);F.length=0;
  tube(F,[[0,.994,0],[.206,.883,0],[.346,.621,0],[.354,.261,0],[.247,.094,0],[.047,.017,0]],.017,5);
  lay('inTestLead',F);
}

function picker(K,x,y,z,drop,s){
  const {b,emit}=K;
  b(x,y-drop,z,.019,drop,.019,ink,metal);
  b(x,y-drop-.062,z,.131*s,.085,.128*s,steel,metal);
  emit('inPickClaw',x,y-drop-.061-.198*s,z,.235*s,.201*s,.235*s,mist,metal);
}

function publicFloor(f,K){
  const {b,emit,lit,plaque}=K;
  // The existing three machines on the apron had only a suspended head
  // and ledge. Finish their mechanisms in place against the market floor.
  for(let j=0;j<3;j++){
    const x=1.357-.98*j;
    emit('inPickClaw',x,.908,5,.251,.201,.25,mist,metal);
    b(x-.092,.691,5.469,.021,.101,.024,steel,metal);
    emit('inPrize',x-.092,.768,5.471,.061,.061,.061,j?peach:jade,china);
    lit(x+.098,.7,5.466,.066,.021,.062,[ice,egg,gold][j],1.725);
    b(x,.017,5.43,.419,.267,.028,ink,metal);
    b(x,.093,5.449,.374,.163,.021,steel,metal);
    b(x,.398,5.438,.236,.141,.052,mist,metal);
    b(x-.062,.434,5.471,.022,.082,.012,ink,metal);
    f.mark('street crane',x,5.473,.702);
  }
  // Double-stacked capsule machines with a prize window, token bezel,
  // turning handle and hinged collection flap in each cabinet.
  b(3.745,.009,.268,.539,.118,4.441,ink,metal);
  const palette=[peach,blue,jade,violet,cherry,honey,ocean];
  for(let i=0;i<7;i++){
    const z=2.161-i*.631;
    for(let j=0;j<2;j++){
      const y=.122+j*.946,k=(i+j*3)%7,c=palette[k];
      b(3.731,y,z,.531,.925,.617,milk,china);
      b(3.445,y+.374,z,.076,.517,.583,c,metal);
      b(3.399,y+.449,z,.041,.399,.513,ink,metal);
      b(3.405,y+.021,z,.124,.311,.552,c,metal);
      b(3.337,y+.059,z+.101,.021,.171,.244,ink,metal);
      b(3.318,y+.164,z+.102,.021,.051,.223,mist,metal);
      emit('inCoin',3.315,y+.084,z-.119,.191,.191,.088,porcelain,china,-PI/2);
      b(3.264,y+.152,z-.117,.046,.044,.149,ink,metal);
      for(let n=0;n<3;n++){
        const v=z+(n-1)*.151;
        emit('inPrize',3.37,y+.471,v,.142,.172,.128,n===k%3?egg:palette[(n*2+k+1)%7],china);
      }
      lit(3.363,y+.784,z,.047,.031,.48,[gold,rose,ice][(i+j)%3],1.497);
    }
  }
  b(3.713,2.011,.27,.613,.105,4.441,steel,metal);
  lit(3.399,2.037,.27,.025,.041,4.287,ice,1.881);
  f.mark('capsule refill',3.304,.27,1.677);
  // Full-height crane cabinets. Recessed illuminated toy shelf, track,
  // controls with a short stick and token return below the front lip.
  for(let i=0;i<3;i++){
    const z=2.118-i*1.035,c=[cherry,ocean,jade][i],j=[ice,rose,gold][i];
    b(.071,.015,z,.896,.768,.989,c,metal);
    b(-.319,.78,z,.118,.99,.986,steel,metal);
    lit(-.246,.878,z,.041,.773,.872,j,.633);
    b(.117,1.747,z,.972,.361,.993,c,metal);
    lit(.611,1.863,z,.033,.187,.838,j,1.567);
    for(const q of [-1,1])b(.496,.774,z+.462*q,.041,1.026,.067,mist,metal);
    b(.105,1.69,z,.079,.064,.906,steel,metal);
    picker(K,.11,1.693,z+(i-1)*.178,.209+.073*i,.876);
    for(let k=0;k<9;k++)emit('inPrize',.023+(k%3-.5)*.194,.781,z+(Math.floor(k/3)-1)*.236,
      .186,.185+.022*(k%2),.184,palette[(i+k)%7],linen);
    b(.568,.786,z,.328,.107,.654,ink,metal);
    b(.652,.891,z-.161,.035,.106,.031,steel,metal);
    emit('inPrize',.652,.964,z-.162,.081,.078,.081,peach,china);
    lit(.654,.893,z+.173,.074,.032,.073,j,1.711);
    b(.516,.127,z,.048,.312,.494,ink,metal);
    b(.539,.21,z,.035,.211,.426,mist,metal);
    f.mark('claw cabinet',.623,z,.89);
  }
  // A partial glazed transom divides the colour of the two work zones.
  b(2.135,2.549,-2.182,3.824,.716,.144,jade,mosaic);
  b(3.747,.009,-2.179,.554,2.551,.135,jade,mosaic);
  b(.167,.01,-2.185,.201,3.252,.177,steel,metal);
  b(.167,2.778,-1.603,.201,.315,1.073,steel,metal);
  plaque(1.917,2.661,-2.097,1.822,31,paper);
  lit(1.861,2.529,-2.15,2.461,.041,.146,gold,1.869);
}

function workshop(f,K){
  const {b,lit,emit,plaque}=K;
  // Delivery side of the stock rack. Open return totes sit across from
  // packed cartons on the shelf. The opposite aisle stays clear for play.
  b(-.994,.014,.533,.851,.767,2.657,jade,metal);
  b(-.996,.774,.542,.936,.071,2.723,honey);
  for(let j=0;j<3;j++){
    const z=1.399-j*.854;
    b(-1.056,.848,z,.677,.297,.731,[peach,ocean,steel][j],metal);
    b(-1.056,1.144,z,.615,.015,.681,ink,metal);
    b(-1.402,.959,z,.018,.108,.337,paper,linen);
    for(let n=0;n<5;n++)emit('inPrize',-1.219+.172*(n%3),1.109,z-.154+Math.floor(n/3)*.233,
      .139,.145,.144,[mist,cherry,peach,jade,blue][(n+j)%5],china);
  }
  f.mark('refill totes',-1.224,.55,1.108);
  f.mark('parcel store',-3.385,-.095,1.207);
  f.mark('component stock',-3.379,-3.208,1.39);
  // Colour bands on spare-part bins, matching the three service totes.
  for(let j=0;j<3;j++){
    const y=.099+[0,.36,.68][j]*1.988;
    b(-3.342,y,-3.316,.046,.073,3.023,[peach,ocean,steel][j],metal);
    for(let k=0;k<4;k++)b(-3.313,y+.01,-4.434+.727*k,.017,.051,.268,paper,linen);
    for(let n=0;n<2;n++){
      const v=-.969+j*.869,t=.26+n*.824;
      b(-3.404,t+.056,v,.018,.086,.649,n?bronze:mist,linen);
      b(-3.398,t+.178,v+.08,.025,.104,.25,paper,linen);
      b(-3.383,t+.206,v+.109,.011,.045,.153,ink,linen);
    }
  }
  b(-3.678,0,-3.315,.66,.099,2.968,ink,metal);
  b(-3.781,2.218,-.109,.374,.297,2.306,ink,metal);
  lit(-3.569,2.235,-.109,.048,.22,2.194,ice,.936);
  // Dispatch printer above the totes on the service side of the screens.
  b(-.666,1.582,.271,.281,.582,1.221,ink,metal);
  lit(-.822,1.677,.431,.031,.364,.702,ice,.86);
  b(-.832,1.687,-.115,.069,.226,.198,steel,metal);
  b(-.872,1.463,-.122,.022,.252,.123,paper,linen);
  // Bench runs across the back, square to both entrances. The rails,
  // carriage and pendant test an actual picker outside the cabinet.
  b(-.473,.011,-5.922,4.75,.862,.923,steel,metal);
  b(-.462,.866,-5.916,4.841,.087,1.022,honey);
  b(-.524,.956,-5.871,4.542,.015,.847,jade,linen);
  b(-1.905,.078,-5.447,1.496,.71,.056,granite,metal);
  for(let i=0;i<4;i++){
    b(-1.904,.102+i*.168,-5.412,1.424,.149,.036,jade,metal);
    b(-1.904,.197+i*.168,-5.381,.522,.024,.029,mist,metal);
  }
  for(const x of [-.913,1.292])for(const z of [-6.192,-5.567]){
    b(x,.964,z,.062,1.13,.062,silverGrey,metal);
    b(x,.967,z,.128,.054,.128,ink,metal);
  }
  for(const z of [-6.192,-5.567]){
    b(.19,2.064,z,2.268,.078,.068,steel,metal);
    b(.19,2.118,z,2.231,.018,.084,bronze,brass);
  }
  for(const x of [.22,.464])b(x,2.135,-5.883,.049,.052,.752,mist,metal);
  b(.342,2.051,-5.827,.366,.183,.272,peach,metal);
  b(.348,2.228,-5.826,.189,.089,.136,steel,metal);
  picker(K,.341,2.058,-5.827,.363,1.64);
  b(.342,.973,-5.87,.844,.056,.589,ink,metal);
  for(let j=0;j<4;j++)emit('inPrize',.089+j*.166,1.018,-5.844,.162,.164,.157,
    [egg,violet,peach,blue][j],china);
  f.mark('gantry test',.343,-5.735,1.352);
  // Test station with power supply, trace display, rotary keys and
  // leads. A second cabinet is open for board exchange on the right.
  b(-1.946,.976,-6.066,1.264,.706,.542,granite,metal);
  b(-2.147,1.113,-5.787,.691,.402,.051,ink,metal);
  lit(-2.149,1.143,-5.757,.638,.346,.011,jade,.683);
  for(let i=0;i<13;i++)lit(-2.43+.047*i,1.287+.093*sin(i*.94),-5.745,.046,.039,.018,ice,2.013);
  for(const j of [0,1]){
    emit('inCoin',-1.554,1.131+j*.214,-5.76,.163,.163,.077,mist,metal);
    emit('inTestLead',-1.744+j*.337,.592,-5.621,.331,.523,.135,j?peach:ink,metal,-PI/2);
  }
  f.mark('electrical test',-1.929,-5.685,1.274);
  b(3.222,.016,-5.677,1.371,2.051,1.19,ocean,metal);
  b(3.225,.161,-5.077,1.189,1.687,.074,ink,metal);
  for(let j=0;j<2;j++){
    const u=3.012+.469*j;
    b(u,.817,-5.023,.396,.774,.047,jade,metal);
    for(let k=0;k<6;k++)b(u,.881+k*.112,-4.984,k%2 ? .226 : .299,.072,.034,k%3?ink:bronze,metal);
    b(u,.307,-4.979,.351,.282,.114,mist,metal);
    emit('inTestLead',u,.524,-4.959,.292,.421,.168,j?cherry:peach,metal);
  }
  b(3.872,.148,-4.512,.085,1.762,1.128,blue,metal);
  for(let j=0;j<5;j++)b(3.812,1.299+j*.078,-4.568,.051,.034,.699,mist,metal);
  lit(3.223,1.776,-4.99,1.131,.033,.083,ice,1.568);
  f.mark('cabinet electronics',3.262,-4.931,1.183);
  b(-.618,2.754,-6.137,4.558,.119,.524,ink,metal);
  lit(-.619,2.716,-6.007,4.439,.049,.171,egg,2.114);
  plaque(-1.769,1.978,-6.389,1.634,11,blue);
  // Peg rail behind the jig, with a hanging spare picker and paired
  // gripper jaws. Keep a light background directly behind the live claw.
  b(.705,1.153,-6.396,3.217,1.172,.065,mist,mosaic);
  b(.705,1.993,-6.345,3.214,.163,.058,blue,metal);
  for(const [i,x] of [-.372,1.19,1.737,2.08].entries()){
    b(x,1.992,-6.261,.043,.061,.201,bronze,brass);
    for(let k=0;k<=i;k++)b(x+(k-i*.5)*.039,2.077,-6.308,.017,.049,.017,egg,metal);
    if(i===0){
      picker(K,x,2.026,-6.233,.109,1.428);
      continue;
    }
    if(i===3){
      emit('inTestLead',x,1.425,-6.224,.411,.611,.296,cherry,linen);
      continue;
    }
    for(const side of [-1,1]){
      const u=x+side*.089;
      b(u,1.658,-6.261,.054,.311,.061,steel,metal);
      b(x+side*.057,1.637,-6.263,.104,.063,.074,peach,metal);
      b(x+side*.058,1.941,-6.255,.156,.045,.082,ink,metal);
    }
  }
  b(-.041,.018,-5.459,2.082,.686,.085,jade,metal);
  for(const x of [-.528,.443]){
    b(x,.045,-5.413,.948,.642,.027,granite,metal);
    b(x,.517,-5.384,.287,.057,.039,mist,metal);
  }
  b(1.321,.047,-5.456,.462,.328,.057,ink,metal);
  for(let i=0;i<5;i++)b(1.32,.089+i*.052,-5.41,.396,.024,.043,mist,metal);
  // Side cable runs serve the bench from above, away from the handoff.
  for(let i=0;i<3;i++){
    const x=-3.241+i*.094;
    b(x,.036,-6.362,.042,3.686,.053,steel,metal);
    b(x,1.579,-6.352,.087,.052,.103,bronze,brass);
  }
  b(-3.144,1.818,-6.269,.447,.496,.281,blue,metal);
  lit(-3.141,2.145,-6.113,.296,.081,.043,gold,1.32);
  b(-3.139,1.903,-6.114,.151,.172,.057,cherry,metal);
}

export function underArcade(w,batches,start){
  const f=shop(w);
  if(!f)return start;
  const S={type:'repair',biome:'under',H:3.77,accent:jade,wall:granite,offset:2.77,variant:1,flip:1};
  Object.assign(f,{type:S.type,title:'Switchyard · Arcade repair',layout:'Prize machines and workshop',
    keys:['arcade-entry','cranes','gantry'],looks:[{id:'capsules',key:'capsules'},{id:'spares',key:'spares'}],
    volume:{center:(back+front)/2,w:half*2,back,H:S.H,d:front-back},
    route:[[2.77,7.96],[2.77,4.746],[2.615,2.76],[2.023,1.442],[1.864,-2.704],[1.39,-3.851]],
    alternate:[[2.77,7.96],[2.77,9.451],[-2.77,9.451],[-2.77,4.797],[-2.456,2.014],[-2.329,-3.851],[1.39,-3.851]]});
  register(f,'under',f.title,S);
  f.property.note='Refill capsule dispensers, sort returns and bring replacement parts to the crane test bench.';
  const K=kit(f,19,S);
  parts();building(f,K);publicFloor(f,K);workshop(f,K);
  f.lights=new Float32Array(K.lamps);delete f.mark;
  for(const [key,u,v,y,yaw,pitch,fov] of [['arcade-entry',2.77,7.96,1.65,4,-3,75],
    ['cranes',2.51,2.842,1.497,12,7,83],['gantry',1.39,-3.851,1.516,34,6,83],
    ['spares',-2.572,2.763,1.553,-7,7,79],
    ['capsules',2.77,7.96,1.49,208-f.a*180/PI,-6,76]]){
    const [x,z]=f.at(u,v);
    const shot=w.shotsExtra[key]={x,z,y:f.y+y,yaw:f.a*180/PI+yaw,pitch,fov,dist:0,mood:'night',indoor:true};
    w.walkSpots.push(shot);
  }
  w.places.push([f.title,...f.at(2.77,4.39),f.keys[0]]);
  w.interiors.push(f);
  for(const {mesh,near,rows} of K.groups.values()){
    w.draws.push({mesh,near,first:start/12,count:rows.length/12,x:f.x,y:f.y+1.79,z:f.z,r:9.46,tenant:true});
    batches.push(rows);start+=rows.length;
  }
  return start;
}
