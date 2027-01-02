import {MESH,lay} from '../meshes.js';
import {wood,linen,tile,metal,brass,stone,china,glow,ink,bronze,paper,porcelain,
  rust,blue,green,steel,walnut,honey,mist,lamp,shade} from './room-kit.js';

const amber=[1,.491,.067],cyan=[.061,.582,.842],coal=[.023,.031,.047],jade=[.035,.217,.155];

// Local positions refer to the room, not the orientation of the parcel.
// Only the shell's three standard camera presets mirror with the tenant.
function preset({flip:F},x,z,h,yaw,pitch,fov){return [F*x,z,h,F*yaw,pitch,fov];}

// Flight control occupies the sheltered wall. The apron-facing side is used
// for incoming airframes and battery checks, with two clear bypass aisles.
export function flightOps(f,S,K){
  const {b,lit,cyl,emit}=K,{H}=S;
  runway(f,K);
  consoles(f,K);
  avionics(f,K);
  apron(f,K);
  // Cable trays follow the canopy rails. A pair of power drops terminate
  // at the fixed consoles, leaving the central runway board freestanding.
  for(const q of [-1,1]){
    const x=q*3.34;
    b(x,H-.624,.07,.319,.097,4.411,ink,metal);
    for(const u of [-.124,.124])b(x+u,H-.542,.07,.039,.087,4.407,steel,metal);
    for(const z of [-1.741,.438,1.893])b(x,H-.548,z,.045,.548,.043,steel,metal);
    for(let j=-1;j<=1;j++)cyl(x+j*.041,.811,-.376,.036,H-1.391,j?steel:rust,metal);
    b(x,.844,-.376,.178,.182,.136,ink,metal);
    lit(x,H-.648,.073,.139,.031,3.491,[.81,.909,1],1.7);
    // Flush lane edging. Both ship-service aisles return to the rear wall.
    for(const u of [1.293,2.689])b(q*u,.002,.053,.046,.006,3.97,amber,tile);
    for(let j=0;j<6;j++)b(q*1.493,.004,-1.776+j*.73,.26,.009,.047,paper,tile);
    // A weatherproof signalling jamb recessed into the hangar door edge.
    b(q*1.971,.021,3.64,.198,2.471,.212,coal,metal);
    b(q*1.975,1.336,3.786,.182,.743,.127,steel,metal);
    for(let i=0;i<3;i++)lit(q*1.975,1.403+i*.218,3.861,.107,.173,.049,[jade,amber,cyan][i],1.76);
    b(q*1.984,2.237,3.953,.093,.296,.702,steel,metal);
    b(q*1.887,-f.ramp.rise,4.752,.259,.164,.259,ink,metal);
    cyl(q*1.887,.148-f.ramp.rise,4.752,.134,.775,steel);
    for(let h of [.276,.55])cyl(q*1.887,h-f.ramp.rise,4.752,.14,.117,amber);
    cyl(q*1.887,.905-f.ramp.rise,4.752,.146,.051,ink);
  }
  b(0,2.401,4.061,4.549,.158,1.124,ink,metal);
  lit(0,2.486,4.633,3.788,.043,.044,[.721,.892,1],2.361);
  for(let i=-6;i<=6;i++)b(i*.319,2.389,4.052,.035,.041,.982,steel,metal);
  b(-1.977,1.044,3.825,.341,.215,.165,ink,metal);
  lit(-1.977,1.079,3.922,.227,.119,.027,cyan,1.48);
  f.mark('apron reader',-1.977,3.939,1.172);
  S.plan.inside=preset(S,0,2.762,1.76,-3,13,84);
  S.plan.rear=preset(S,.071,-1.953,1.53,113,11,82);
  f.special={...f.special,
    dispatch:[-1.796,1.898,1.574,47,15,79],
    airframe:[1.95,1.302,1.54,-64,19,78],
    service:[1.806,-1.423,1.49,-37,11,73],
    apron:[-.466,3.64,1.628,-106,10,55]};
}

function runway(f,{b,cyl,lit,emit}){
  const deck=[.089,.132,.136];
  b(0,.045,0,1.856,.118,1.404,ink,metal);
  b(0,.136,0,2.056,.647,1.599,steel,metal);
  for(const q of [-1,1]){
    for(let i=-1;i<=1;i++){
      b(.654*i,.174,.803*q,.617,.531,.027,coal,metal);
      b(.654*i,.608,.828*q,.254,.032,.042,mist,metal);
    }
    for(let i=0;i<6;i++)b(1.031*q,.238+.057*i,-.107,.025,.026,.913,ink,metal);
  }
  b(0,.749,0,2.276,.113,1.797,ink,metal);
  b(0,.861,0,2.029,.015,1.579,deck,tile);
  for(let j=-3;j<=3;j++){
    b(.268*j,.876,0,.006,.003,1.544,steel,linen);
    b(0,.876,.217*j,1.983,.003,.006,steel,linen);
  }
  // Scaled landing strip and parallel taxiway with illuminated hold points.
  for(const [k,w] of [[0,.246],[.335,.073]]){
    b(0,.88,k,1.847,.016,w,coal,metal);
    for(let i=-6;i<=6;i++){
      lit(.132*i,.899,k,.069,.008,.016,k?amber:mist,1.84);
      if(!k)for(const q of [-1,1])lit(i*.131,.899,.107*q,.022,.006,.012,cyan,2.12);
    }
  }
  for(const q of [-1,1]){
    b(.776*q,.881,.212,.069,.016,.196,coal,metal);
    for(let i=-2;i<=2;i++)b(.868*q,.898,i*.039,.091,.006,.017,paper,linen);
    for(let i=0;i<4;i++){
      const u=q*(.139+.225*i),h=.068+.029*((i+2)%3);
      b(u,.878,-.554,.182,h,.186,mist,metal);
      if(i===2)lit(u,.879+h,-.549,.028,.02,.027,rust,2.4);
      b(u,.878,-.375,.127,.033,.084,steel,metal);
    }
    b(q*.683,.879,.565,.449,.023,.219,steel,metal);
    for(let j=-1;j<=1;j++)cyl(q*.683+.125*j,.901,.576,.107,.013,ink);
    b(q*1.074,.861,0,.081,.056,1.461,steel,metal);
  }
  b(.038,.883,.57,.556,.073,.227,paper,stone);
  b(-.029,.954,.579,.123,.118,.113,steel,metal);
  b(-.029,1.071,.579,.182,.051,.157,blue,metal);
  f.mark('apron model',.032,.718,.963);
}

// Two individual desks feed a common vector display on the end wall.
// The teal strip is reflected in the local approach scope and table.
function consoles(f,{b,cyl,lit,emit}){
  const casing=shade(steel,.619);
  b(-3.433,.694,.131,.868,.097,3.974,coal,metal);
  for(const z of [-1.781,-.357,1.989]){
    b(-3.479,.034,z,.704,.681,.074,casing,metal);
    b(-3.451,.006,z,.798,.064,.105,ink,metal);
  }
  b(-3.69,.177,.055,.136,.246,3.692,ink,metal);
  // The chair backs tuck under the marked edge of the dispatch lane.
  for(let i=0;i<2;i++){
    const z=.928-1.724*i,x=-2.947;
    cyl(x,.059,z,.073,.354,steel);
    for(let j=0;j<4;j++){
      const a=j*Math.PI/2;
      b(x+.112*Math.sin(a),.056,z+.112*Math.cos(a),.036,.043,.258,ink,metal,a);
      cyl(x+.217*Math.sin(a),.008,z+.217*Math.cos(a),.064,.072,ink);
    }
    emit('inSeat',x,.391,z,.468,.096,.492,shade(blue,.68),linen);
    b(x+.195,.295,z,.046,.621,.076,steel,metal);
    emit('inSeat',x+.206,.586,z,.114,.509,.483,coal,linen);
    for(const q of [-1,1]){
      b(x,.437,z+q*.234,.061,.206,.037,steel,metal);
      b(x,.629,z+q*.234,.264,.037,.073,ink,metal);
      const p=z+q*.369;
      b(-3.673,.786,p,.189,.049,.282,steel,metal);
      b(-3.681,.826,p,.059,.361,.073,steel,metal);
      b(-3.609,1.011,p,.098,.472,.725,ink,metal);
      lit(-3.554,1.041,p,.014,.404,.659,i?blue:coal,1.18);
      if(q>0) {
        for(let j=0;j<5;j++){
          lit(-3.537,1.071+j*.066,p-.204,.008,.024,.118,j===i?amber:cyan,1.63);
          lit(-3.537,1.074+j*.066,p+.066,.008,.024,.311-j*.043,mist,1.37);
        }
      } else {
        for(const s of [-1,1])lit(-3.536,1.245+s*.033,p,.009,.012,.566,mist,1.33);
        for(let j=-3;j<=3;j++){
          lit(-3.532,1.246,p+j*.078,.009,.011,.037,amber,1.74);
          lit(-3.536,1.325+j*.023,p+j*.049,.008,.015,.034,cyan,1.76);
        }
        lit(-3.532,1.335,p+.036,.008,.048,.048,jade,1.39);
      }
    }
    b(-3.204,.792,z,.19,.023,.453,casing,metal);
    for(let j=0;j<4;j++)b(-3.269+j*.042,.815,z,.026,.012,.406,ink,metal);
    b(-3.211,.791,z+.405,.264,.047,.229,casing,metal);
    for(let j=-1;j<=1;j++)b(-3.201,.839,z+.403+.058*j,.123,.031,.042,j?mist:rust,metal);
    // Docked hand radio, adjustable stick and rubber bellows.
    b(-3.384,.793,z-.569,.118,.207,.135,ink,metal);
    lit(-3.318,.879,z-.569,.024,.056,.082,cyan,1.53);
    cyl(-3.411,.982,z-.597,.015,.193,steel);
    cyl(-3.181,.793,z-.344,.086,.057,casing);
    cyl(-3.181,.848,z-.344,.026,.125,ink);
    b(-3.174,.947,z-.344,.063,.071,.065,ink,metal);
    b(-3.154,1.012,z-.344,.041,.015,.033,rust,metal);
    f.mark(i?'departure controls':'arrival controls',-3.111,z,.864);
  }
  b(-.621,1.099,-3.3,4.817,1.797,.21,ink,metal);
  lit(-.605,1.17,-3.188,4.661,1.651,.023,blue,.889);
  for(let i=-4;i<=4;i++)b(-.731+i*.461,1.218,-3.17,.009,1.449,.011,steel,metal);
  for(let i=-2;i<=2;i++)b(-.632,1.963+i*.292,-3.168,4.414,.008,.012,steel,metal);
  for(const q of [-1,1])lit(-.142,1.981+.112*q,-3.147,3.177,.032,.016,mist,1.218);
  for(let i=-5;i<=5;i++){
    lit(-.124+i*.275,1.98,-3.149,.141,.019,.021,amber,1.851);
    lit(-.336+i*.293,2.297+i*.079,-3.149,.173,.031,.021,cyan,1.78);
    if(i%3===0)lit(-.336+i*.293,2.266+i*.079,-3.135,.087,.099,.022,paper,1.641);
  }
  for(let i=0;i<6;i++){
    const y=1.365+i*.221;
    lit(-2.666,y,-3.144,.086,.065,.031,i===2?amber:jade,1.909);
    lit(-2.303,y,-3.143,.364+.107*Math.sin(i),.035,.031,mist,1.312);
  }
  // Air handling and computer drawers share the plinth below the display.
  b(-.569,.047,-3.093,4.75,.902,.612,casing,metal);
  for(let i=0;i<6;i++){
    const u=-2.533+i*.781;
    b(u,.14,-2.776,.725,.725,.038,ink,metal);
    for(let j=0;j<6;j++)b(u,.22+j*.082,-2.748,.636,.029,.026,steel,metal);
    lit(u+.219,.775,-2.743,.093,.029,.023,jade,1.896);
  }
  f.mark('equipment rack',-.149,-2.716,.601);
}

function avionics(f,{b,cyl,emit,lit}){
  // 900 mm bench, insulated work surface and a removable cradle. One
  // motor has its propeller off for balancing, parked in a separate tray.
  const x=3.359,z=.611;
  b(x,.83,.186,.933,.071,3.749,mist,metal);
  for(const p of [-1.274,1.687]){
    b(x,.034,p,.749,.801,.68,ink,metal);
    for(let i=0;i<5;i++){
      b(2.972,.125+i*.131,p,.029,.116,.62,i===0?rust:steel,metal);
      b(2.952,.193+i*.131,p,.021,.024,.45,ink,metal);
    }
  }
  b(x,.901,z,.795,.016,1.128,green,linen);
  for(const q of [-1,1]){
    b(x,.917,z+.143*q,.323,.086,.044,ink,metal);
    b(x,1.063,z,.044,.041,.669,coal,metal,q*.745);
  }
  emit('inPillow',x,.999,z,.209,.152,.398,porcelain,metal);
  b(x,1.121,z,.117,.044,.272,ink,metal);
  b(x,1.029,z+.187,.106,.098,.088,coal,metal);
  emit('disc',x,1.044,z+.235,.062,.062,.025,blue,china);
  for(const q of [-1,1])for(const j of [-1,1]){
    const u=x+.221*q,r=z+.238*j;
    cyl(u,1.047,r,.088,.088,ink);
    cyl(u,1.126,r,.079,.044,rust);
    cyl(u,1.164,r,.018,.037,steel);
    if(q<0&&j>0)continue;
    emit('inPillow',u,1.169,r,.298,.018,.039,ink,metal,q*j*.714);
  }
  b(x,.901,1.529,.433,.021,.293,ink,metal);
  b(x,.922,1.529,.382,.022,.24,steel,metal);
  emit('inPillow',x,.944,1.528,.302,.021,.04,coal,metal,.27);
  for(let i=0;i<4;i++)cyl(x-.119+i*.079,.943,1.618,.022,.018,rust);
  // Instrument case and upright test scope at the far end of the bench.
  b(3.517,.902,-.983,.439,.384,.691,ink,metal);
  lit(3.288,.951,-1.057,.037,.284,.413,blue,1.138);
  for(let i=-4;i<=4;i++)lit(3.263,1.077+.073*Math.sin(i),-1.055+i*.041,.014,.013,.037,cyan,2);
  for(let i=0;i<3;i++)b(3.255,.949+i*.114,-.751,.083,.071,.058,i?mist:rust,metal);
  for(let i=-1;i<=1;i++)b(3.106,.903,-.849+i*.147,.244,.032,.062,i?steel:rust,metal);
  // Separate ventilated charging lockers with trays and pack handles.
  b(2.861,.071,-3.166,1.659,2.281,.471,steel,metal);
  for(let j=0;j<3;j++){
    const y=.208+j*.624;
    for(const q of [-1,1]){
      const u=2.86+q*.389;
      b(u,y,-2.918,.73,.567,.064,coal,metal);
      b(u,y+.019,-2.794,.711,.058,.235,mist,metal);
      if(q===1&&j===1)continue;
      b(u,y+.077,-2.786,.435,.291,.196,j===2?steel:shade(blue,.72),metal);
      b(u,y+.121,-2.678,.195,.112,.032,paper,linen);
      b(u,y+.359,-2.758,.224,.07,.067,rust,metal);
      lit(u+.276,y+.478,-2.875,.098,.043,.045,j?jade:amber,1.911);
    }
  }
  for(let i=0;i<4;i++)b(2.864,2.092+i*.054,-2.923,1.506,.029,.081,ink,metal);
  f.mark('airframe cradle',3.153,z,1.035);
  f.mark('propeller tray',3.176,1.531,.971);
  f.mark('diagnostics',3.076,-1.044,1.051);
  f.mark('battery exchange',2.467,-2.634,1.128);
  // Exterior louvres and cassette seams follow the internal equipment run.
  for(const q of [-1,1]){
    for(let i=-3;i<=3;i++)b(4.219*q,.019,i*1.091,.033,3.817,.037,ink,metal);
    b(q*4.24,.964,-1.604,.105,1.39,2.928,coal,metal);
    for(let j=0;j<10;j++)b(q*4.312,1.012+j*.132,-1.604,.208,.063,2.81,steel,metal);
    b(q*4.251,1.398,1.665,.141,.971,1.154,steel,metal);
    b(q*4.319,1.462,1.665,.046,.841,1.034,ink,metal);
    for(const j of [-1,1])b(q*4.341,1.498,1.665+j*.243,.046,.753,.455,steel,metal);
  }
}

// Monument has a public banking room, a gated transfer arch and a shallow
// clearing room. This is independent of the compact branch in Towers.
export function monumentExchange(f,S,K,{ledger,deskLamp}){
  const {b,lit,cyl,emit,bench}=K,{H,accent:A,partition:v}=S;
  // Banded terrazzo strips tie the porch, queue and gate together.
  for(const q of [-1,1]){
    b(q*.979,.001,.014,.14,.008,6.822,A,stone);
    b(q*.865,.001,.014,.029,.008,6.822,bronze,brass);
    b(q*.743,.002,.014,.019,.008,6.822,honey,stone);
    for(let j=-3;j<=3;j++)b(q*.98,.009,j*.902,.082,.004,.082,mist,stone,Math.PI/4);
    // A pocket gate is shown drawn back into an opening of its own.
    b(q*1.542,.031,v-.173,.353,2.282,.113,walnut,wood);
    for(let i=-1;i<=1;i++)b(q*1.542+.121*i,.248,v-.248,.028,2.032,.052,bronze,brass);
    b(q*1.477,.008,v+.261,.124,2.054,.124,bronze,brass);
    b(q*1.478,1.061,v+.339,.142,.283,.06,ink,metal);
    lit(q*1.478,1.117,v+.378,.081,.092,.026,q>0?jade:amber,1.64);
  }
  b(0,2.57,v-.141,3.342,.067,.142,bronze,brass);
  emit('inArch',0,2.165,v+.166,2.549,.791,.102,A,stone);
  f.mark('registry gate',-1.451,v+.428,1.141);

  // Quiet side of the nave. A writing table ahead of the bench has a
  // recessed blotter, ledger and a brass rail for the blank forms.
  bench(-2.585,.119,2.141,-1,A);
  b(-2.615,.881,v+.137,1.913,1.368,.079,walnut,wood);
  b(-2.615,.942,v+.18,1.798,1.239,.048,A,wood);
  for(let i=-2;i<=2;i++){
    const y=1.494+i*.184;
    b(-2.615,y,v+.233,1.648,.029,.08,bronze,brass);
    for(let j=-1;j<=1;j++){
      const x=-2.554+j*.588;
      b(x,y+.031,v+.239,.407,.122,.071,ink,metal);
      for(let k=-1;k<=1;k++)b(x+.098*k,y+.069,v+.279,.059,.034,.016,i===1?mist:j<0?bronze:paper,china);
    }
  }
  b(-2.584,.984,1.989,2.078,.081,.739,paper,stone);
  for(const q of [-1,1]){
    const x=-2.584+q*.817;
    b(x,.015,1.989,.344,.102,.763,A,stone);
    b(x,.099,1.989,.237,.876,.543,walnut,wood);
    b(x,.862,1.989,.321,.123,.698,bronze,brass);
  }
  b(-2.57,1.066,1.988,1.151,.013,.518,shade(A,.82),linen);
  ledger(-2.714,1.079,1.966);
  deskLamp(-3.318,1.067,1.851);
  for(let i=0;i<3;i++){
    const x=-2.056+i*.134;
    b(x,1.068,1.881,.131,.069,.333,walnut,wood);
    b(x,1.135,1.911,.114,.023,.257,i?paper:porcelain,linen);
  }
  f.mark('forms',-1.851,2.058,1.173);
  for(const x of [-2.305,.006,2.37]){
    const y=x===.006?2.901:2.819;
    cyl(x,y+.209,1.392,.038,H-y-.191,bronze,brass);
    cyl(x,y+.21,1.392,.456,.066,bronze,brass);
    emit('inStool',x,y-.119,1.392,.451,.358,.451,lamp,glow,0,1.638,145);
    cyl(x,y-.129,1.392,.172,.057,bronze,brass);
  }
  teller(f,S,K);
  clearing(f,K,{ledger,deskLamp});
  exchangeFront(f,S,K);
  S.plan.inside=preset(S,-.137,2.824,1.536,-29,7,82);
  S.plan.rear=preset(S,-.137,-1.395,1.571,-44,8,85);
  f.special={...f.special,
    ticker:[-10.62,-.14,1.674,-91,-5.4,61],
    slip:[-8.24,5.62,1.711,-38,-3,70],
    teller:[2.45,2.501,1.485,-2,5,85],
    clearing:[-2.087,-1.721,1.443,13,15,81],
    strongroom:[.055,-1.301,1.405,1,4,77]};
}

function teller(f,{accent:A,partition:v},{b,lit,cyl,emit}){
  const x=2.567,z=.971;
  // The records side of the desk opens into a bank of transfer slots.
  // Keep the ledge shallower than the customer counter for the staff aisle.
  b(x,1.087,v+.137,1.902,.853,.136,walnut,wood);
  b(x,1.138,v+.209,1.786,.746,.031,A,metal);
  for(const q of [-1,1]){
    const u=x+q*.441;
    for(const y of [1.224,1.512]){
      b(u,y,v+.228,.648,.121,.027,ink,metal);
      b(u,y-.028,v+.266,.678,.033,.128,bronze,brass);
      if((y>1.4)===(q>0))b(u,y+.003,v+.263,.409,.047,.118,paper,linen);
    }
    lit(u,1.736,v+.231,.167,.047,.027,q<0?jade:amber,1.437);
  }
  b(x,.019,z,2.28,.145,.656,walnut,wood);
  b(x,.146,z,2.361,.773,.721,A,stone);
  b(x,.876,z,2.429,.066,.774,bronze,brass);
  b(x,.936,z,2.519,.075,.931,porcelain,stone);
  for(let j=-1;j<=1;j++){
    const u=x+1.149*j;
    emit('inColumn',u,1.012,z-.021,.118,1.239,.118,bronze,brass);
    b(u,.174,z+.381,.079,.704,.046,bronze,brass);
    b(u,1.011,z+.166,.039,.333,.376,bronze,brass);
  }
  for(const q of [-1,1]){
    const u=x+.572*q;
    b(u,.241,z+.379,.905,.538,.049,shade(A,1.255),metal);
    b(u,.293,z+.402,.792,.422,.024,A,metal);
    emit('disc',u,.36,z+.426,.291,.291,.026,bronze,brass);
    emit('disc',u,.391,z+.438,.229,.229,.033,A,china);
    emit('inArch',u,1.938,z-.019,1.175,.383,.124,bronze,brass);
    // Central opening under a raised grille. Each has a recessed transfer
    // tray, a counterweight rail above and a separately mounted receiver.
    b(u,1.341,z-.018,1.134,.052,.073,bronze,brass);
    for(let i=-4;i<=4;i++){
      const h=.569+.307*Math.sqrt(1-i*i/22);
      cyl(u+i*.102,1.384,z-.019,.024,h,bronze,brass);
    }
    b(u,1.878,z-.028,1.118,.038,.042,bronze,brass);
    b(u,1.011,z,.683,.026,.739,steel,metal);
    b(u,1.038,z,.595,.012,.674,ink,metal);
    for(const j of [-1,1])b(u+.318*j,1.034,z,.036,.049,.732,bronze,brass);
    b(u,1.046,z+.351,.178,.036,.069,bronze,brass);
    if(q<0){
      b(u,1.051,z+.095,.421,.03,.241,paper,linen,-.07);
      b(u,1.081,z+.099,.057,.01,.242,honey,linen,-.07);
      cyl(u,1.092,z+.099,.068,.019,rust,china);
    }
    b(u+.431,1.015,z+.221,.148,.189,.164,coal,metal);
    lit(u+.431,1.111,z+.307,.108,.065,.019,jade,1.48);
    for(let j=0;j<3;j++)b(u+.431,1.047+.021*j,z+.307,.076,.01,.017,steel,metal);
    b(u,2.256,z+.088,.263,.136,.062,A,metal);
    for(let j=0;j<(q<0?1:2);j++)lit(u+(q<0?0:(.063*j-.0315)),2.282,z+.125,.031,.078,.021,lamp,1.67);
    f.mark(q<0?'sealed documents':'transfer tray',u,z+.287,1.121);
  }
  b(x,2.327,z,2.597,.135,.339,walnut,wood);
  b(x,2.426,z,2.663,.06,.404,bronze,brass);
  for(const q of [-1,1]){
    b(x+q*1.153,2.384,.196,.067,.063,1.448,bronze,brass);
    lit(x+q*.557,2.299,z+.138,.732,.029,.039,lamp,1.61);
  }
}

function vaultDoor(f,K){
  // Recess the wheel into the rear wall return so that the door approach
  // remains clear at the end of the continuous lobby walk.
  const recess=.108;
  const b=(x,y,z,...args)=>K.b(x,y,z-recess,...args);
  const cyl=(x,y,z,...args)=>K.cyl(x,y,z-recess,...args);
  const emit=(kind,x,y,z,...args)=>K.emit(kind,x,y,z-recess,...args);
  const lit=(x,y,z,...args)=>K.lit(x,y,z-recess,...args);
  const face=(u,y,z,d,t,c,m=metal)=>emit('disc',u,y-d/2,z,d,d,t,c,m);
  b(0,.016,-3.337,2.558,2.619,.135,steel,metal);
  b(0,.043,-3.264,2.436,2.497,.052,coal,metal);
  for(const [z,d,t,c] of [[-3.214,2.32,.062,bronze],[-3.181,2.206,.045,steel],
    [-3.146,1.845,.043,coal],[-3.124,1.763,.025,bronze],[-3.096,1.661,.036,steel]]){
    face(0,1.271,z,d,t,c,c===bronze?brass:metal);
  }
  for(let i=0;i<18;i++){
    const a=i*Math.PI/9,x=Math.cos(a),y=Math.sin(a);
    face(.994*x,1.271+.994*y,-3.139,.093,.057,ink);
    face(.994*x,1.271+.994*y,-3.106,.051,.023,mist);
  }
  // Hinge bosses, cranked wheel and three displays in a brass fascia.
  for(const q of [-1,1]){
    const y=1.271+.495*q;
    b(-.855,y-.065,-3.113,.69,.134,.151,bronze,brass);
    cyl(-1.183,y-.176,-3.098,.171,.341,steel);
    cyl(-1.183,y+.156,-3.098,.174,.044,bronze,brass);
    face(-.574,y,-3.028,.095,.048,ink);
  }
  b(0,1.115,-3.068,.563,.319,.079,bronze,brass);
  b(0,1.237,-3.016,.627,.056,.066,steel,metal);
  b(0,.952,-3.017,.056,.628,.065,steel,metal);
  emit('ring',0,.922,-2.981,.679,.679,.055,bronze,brass);
  face(0,1.271,-2.987,.196,.089,coal);
  face(0,1.271,-2.94,.126,.034,mist);
  b(0,1.77,-3.062,.622,.202,.085,ink,metal);
  for(let i=-1;i<=1;i++)lit(i*.187,1.831,-3.008,.143,.068,.043,i===1?jade:lamp,1.229);
  f.mark('vault',0,-2.894-recess,1.271);
}

function clearing(f,K,{ledger,deskLamp}){
  const {b,cyl,emit,lit,counter,books}=K;
  vaultDoor(f,K);

  // Deposit boxes have two sizes and exchangeable label holders.
  b(2.545,.008,-3.086,2.328,2.472,.61,walnut,wood);
  b(2.545,2.468,-3.086,2.417,.066,.676,bronze,brass);
  b(2.545,.061,-2.787,2.213,2.335,.077,AgedBronze,brass);
  for(let j=0;j<7;j++)for(let i=0;i<4;i++){
    const u=1.729+.545*i,y=.171+j*.311;
    b(u,y,-2.721,.531,.299,.066,shade(steel,1.15-.055*((j+2*i)%4)),metal);
    b(u,y+.146,-2.679,.168,.069,.036,bronze,brass);
    b(u,y+.165,-2.651,.133,.041,.028,paper,linen);
    b(u+.193,y+.153,-2.671,.033,.044,.036,coal,metal);
  }
  f.mark('deposit boxes',1.739,-2.628,1.199);
  // A shallow glazed key cabinet along the return faces the deposit boxes.
  b(3.863,1.062,-1.65,.088,1.321,1.273,walnut,wood);
  b(3.807,1.118,-1.65,.039,1.221,1.182,shade(green,.673),linen);
  for(let row=0;row<3;row++){
    const y=1.498+row*.361;
    b(3.781,y,-1.649,.032,.053,1.139,bronze,brass);
    for(let j=-2;j<=2;j++){
      const z=-1.649+.213*j;
      b(3.741,y+.016,z,.071,.025,.027,steel,metal);
      if((j+row*2)%3===0)continue;
      b(3.721,y-.237,z,.025,.261,.023,bronze,brass);
      b(3.721,y-.195,z+.029,.026,.045,.057,bronze,brass);
      b(3.712,y-.114,z,.042,.095,.093,row===0?paper:rust,linen);
    }
  }
  f.mark('key return',3.689,-1.649,1.579);

  counter(-2.633,-2.945,2.152,.814,.856,walnut,porcelain);
  deskLamp(-3.453,.857,-2.989);
  ledger(-2.952,.856,-2.722);
  books(-3.043,.856,-3.233,6);
  // Counting machine, feed hopper, catch tray and tied packets.
  b(-2.14,.856,-2.978,.578,.295,.476,ink,metal);
  b(-2.14,1.067,-2.848,.532,.142,.299,mist,metal);
  lit(-2.143,1.11,-2.686,.191,.062,.041,cyan,1.147);
  b(-2.125,.869,-2.639,.45,.051,.212,steel,metal);
  for(const q of [-1,1])b(-2.14+.18*q,1.144,-3.09,.032,.206,.216,steel,metal);
  for(let i=0;i<5;i++)b(-2.135,1.153+i*.037,-3.099,.207,.021,.163,paper,linen);
  for(let i=0;i<3;i++){
    b(-2.134,.921+i*.029,-2.642,.267,.027,.147,i?paper:mist,linen);
    b(-2.112,.922+i*.029,-2.642,.047,.03,.151,honey,linen);
  }
  for(const q of [-1,1]){
    const u=q*2.561;
    b(u,2.601,-3.119,1.926,.076,.551,bronze,brass);
    lit(u,2.571,-2.927,1.752,.029,.105,lamp,1.723);
  }
  b(-2.597,1.429,-3.341,1.761,.963,.124,walnut,wood);
  b(-2.597,1.474,-3.267,1.679,.866,.044,jade,linen);
  for(let i=-1;i<=1;i++){
    const u=-2.588+i*.52;
    b(u,1.574,-3.234,.445,.665,.033,paper,linen);
    b(u,2.157,-3.205,.159,.118,.033,bronze,brass);
    for(let j=0;j<4;j++)b(u,1.823+.069*j,-3.217,.25+.053*Math.sin(i+j),.016,.013,ink);
    emit('disc',u+.074,1.672,-3.205,.098,.098,.028,rust,china);
  }
  f.mark('counting machine',-2.153,-2.542,1.112);
  f.mark('clearing ledger',-2.952,-2.593,.926);
}

const AgedBronze=[.213,.151,.056];

function exchangeFront(f,S,K){
  const {H,accent:A}=S,{b,emit,lit,cyl}=K;
  // The public shade structure and benches come from the original shell.
  // Bronze screens share their grid and leave the ramps at full width.
  for(const q of [-1,1]){
    const x=q*2.664;
    const seat=q*2.609;
    // Draining hardwood slats on bronze brackets. Feet bear on the upper
    // face of the original stone plinth at .077 m above the lobby datum.
    for(const k of [-1,1]){
      const u=seat+.844*k;
      b(u,.076,4.568,.098,.083,.617,bronze,brass);
      b(u,.141,4.519,.078,.327,.077,ink,metal);
      b(u,.435,4.568,.094,.099,.673,bronze,brass);
      b(u,.433,4.298,.071,.568,.069,ink,metal);
      b(u,.435,4.732,.061,.296,.061,bronze,brass);
      b(u,.716,4.504,.091,.046,.539,bronze,brass);
    }
    for(let j=0;j<6;j++)b(seat,.527,4.571+(j-2.5)*.107,2.036,.043,.097,shade(walnut,1+j*.032),wood);
    for(let j=0;j<3;j++)b(seat,.651+.127*j,4.346,2.036,.111,.043,shade(walnut,1+j*.056),wood);
    b(x,1.123,3.765,2.608,.106,.168,bronze,brass);
    for(let j=-4;j<=4;j++)b(x+.277*j,1.219,3.752,.034,1.078,.069,bronze,brass);
    b(x,2.248,3.756,2.576,.056,.166,bronze,brass);
    b(q*1.313,.016,3.693,.163,2.513,.175,A,metal);
    b(q*1.314,.069,3.798,.067,2.379,.034,bronze,brass);
    const u=q*1.393;
    b(u,1.911,3.955,.054,.236,.573,bronze,brass);
    cyl(u,1.53,4.172,.162,.402,ink);
    emit('cyl',u,1.574,4.172,.174,.289,.174,lamp,glow,0,1.704);
    for(const y of [1.519,1.845])cyl(u,y,4.172,.222,.062,bronze,brass);
    if(q<0){
      stationReturn(f,S,K);
      continue;
    }
    // The blind returns are set out as three bays with an inset grille
    // between stone pilasters. Nothing projects into the pavement at eye level.
    b(q*4.237,.021,0,.117,.366,7.231,A,stone);
    b(q*4.247,H-.392,0,.123,.156,7.231,bronze,brass);
    for(let j=-1;j<=1;j++){
      const z=j*2.271;
      b(q*4.218,1.164,z,.09,2.054,1.442,A,metal);
      b(q*4.251,1.214,z,.089,1.944,1.338,ink,metal);
      for(let i=-2;i<=2;i++)b(q*4.304,1.231,z+i*.231,.043,1.911,.028,bronze,brass);
      for(const y of [1.195,2.132,3.103])b(q*4.308,y,z,.044,.051,1.341,bronze,brass);
      b(q*4.287,1.081,z,.236,.093,1.611,paper,stone);
    }
    for(let j=-1.5;j<=1.5;j++)b(q*4.231,.246,j*2.271,.103,H-.589,.237,porcelain,stone);
  }
  // The tall crown remains visible on the way up from the square.
  for(let j=-7;j<=7;j++)b(j*.544,3.211,3.622,.069,H-3.363,.094,bronze,brass);
  for(const y of [3.198,H-.217])b(0,y,3.647,8.123,.097,.141,bronze,brass);
  f.mark('porch',0,4.151,.056);
}

// The two 3.36 m maintenance hatches on this site start at the toes of
// the shutters. The full-size charger and locker begin beyond z=6.66.
// Keep the cart and the power reel inside the painted hatch perimeter.
function apron(f,{b,cyl,lit,emit}){
  const x=3.774,z=4.879,ground=-.176;
  const wheel=(u,y,v,d,t,c)=>emit('disc',u,y-d/2,v,d,d,t,c,metal,Math.PI/2);
  for(const j of [-1,1]){
    const v=z+j*.558;
    b(x,ground+.129,v,1.614,.077,.074,steel,metal);
    for(const q of [-1,1]){
      const u=x+.766*q;
      wheel(u,ground+.164,v,.326,.144,ink);
      wheel(u+q*.072,ground+.164,v,.172,.028,mist);
      wheel(u+q*.093,ground+.164,v,.076,.018,steel);
      b(u-.102*q,ground+.136,v,.042,.263,.181,steel,metal);
    }
  }
  b(x,.161,z,1.814,.078,1.716,ink,metal);
  b(x,.236,z,1.802,.041,1.703,steel,metal);
  for(const q of [-1,1]){
    b(x+q*.839,.281,z,.039,.786,.043,ink,metal);
    b(x+q*.864,.216,z,.078,.121,1.722,amber,metal);
    b(x+q*.739,.188,z+.873,.236,.058,.036,rust,metal);
    b(x+q*.644,.229,z+.806,.045,.397,.045,steel,metal);
    b(x+q*.644,.597,z+.511,.045,.039,.608,steel,metal);
    b(x+q*.538,.285,z,.062,.082,1.261,coal,metal);
    for(const j of [-1,1]){
      b(x+q*.538,.344,z+.339*j,.057,.683,.074,coal,metal);
      b(x+q*.538,.409,z+.339*j,.063,.109,.086,amber,metal);
    }
  }
  b(x,.588,z+.824,1.327,.056,.057,coal,metal);
  // One rigid load pod between twin skids. Side latches and corner rub
  // rails echo the removable box on the service desk.
  b(x,.391,z,.848,.577,.685,shade(blue,.734),metal);
  b(x,.869,z,.884,.081,.717,steel,metal);
  for(const q of [-1,1]){
    b(x+q*.289,.395,z,.043,.567,.755,ink,metal);
    b(x+q*.289,.792,z-.378,.078,.118,.028,amber,metal);
    b(x+q*.523,.927,z,.122,.074,.924,steel,metal);
    b(x,.935,z+q*.334,1.135,.069,.065,coal,metal);
    b(x,.57,z+q*.345,.259,.112,.015,paper,linen);
    b(x,.603,z+q*.356,.13,.035,.016,coal,metal);
  }
  emit('inPillow',x,.979,z,.761,.333,.921,mist,metal);
  b(x,1.284,z,.454,.073,.586,ink,metal);
  b(x,1.041,z-.452,.316,.176,.107,coal,metal);
  for(const q of [-1,1]){
    emit('disc',x+.091*q,1.081,z-.505,.094,.094,.052,blue,china);
    for(const j of [-1,1]){
      const u=x+.653*q,v=z+.592*j;
      // Dual motors, folded props pinned along the airframe for transport.
      b(x+.431*q,1.091,z+.371*j,.082,.082,.691,coal,metal,q*j*.775);
      cyl(x+.269*q,1.061,z+.21*j,.123,.161,steel);
      cyl(u,.993,v,.152,.263,ink);
      cyl(u,1.089,v,.174,.071,q>0?rust:amber);
      for(const y of [.967,1.251]){
        cyl(u,y,v,.131,.037,steel);
        for(const side of [-1,1]){
          const a=j*q*(.41+side*.089);
          b(u-.248*j*Math.sin(a),y+.011,v-.248*j*Math.cos(a),.053,.024,.515,ink,metal,a);
        }
      }
    }
  }
  for(const q of [-1,1]){
    const u=x+q*.839;
    b(u,1.052,z,.076,.114,.073,amber,metal);
    lit(u,1.164,z,.076,.039,.074,amber,1.528);
  }
  f.mark('flight cart',x-.911,z,.391);
  f.mark('cargo pod',x,z+.391,.771);

  // A portable ground-power unit stays to the blind side of the hatch.
  const p=-4.741,c=4.924;
  b(p,-.071,c,1.038,.653,.723,shade(steel,.84),metal);
  b(p,.571,c,1.088,.074,.776,amber,metal);
  for(const q of [-1,1]){
    for(const j of [-1,1])wheel(p+.476*q,-.052,c+.261*j,.237,.145,ink);
    for(let k=0;k<6;k++)b(p,.039+.064*k,c+q*.369,.815,.029,.049,coal,metal);
    b(p+.416*q,.597,c,.053,.401,.06,steel,metal);
  }
  b(p,.972,c,.873,.057,.071,ink,metal);
  for(const u of [-4.178,-3.918])wheel(u,.366,c,.721,.043,amber);
  wheel(-4.048,.366,c,.624,.23,ink);
  wheel(-3.886,.366,c,.173,.067,steel);
  b(-3.846,.341,c+.104,.034,.04,.212,coal,metal);
  b(-3.79,.338,c+.193,.173,.041,.052,ink,metal);
  f.mark('ground power',-3.727,c,.373);
  // Motorised shutter casing, rooftop warning lamp and floodlight bar.
  b(0,2.606,3.821,4.309,.193,.322,steel,metal);
  for(const q of [-1,1]){
    const u=3.112*q;
    for(let j=0;j<5;j++)b(u,2.741+j*.15,3.63,1.487,.068,.053,ink,metal);
    b(u,3.579,3.763,.173,.112,.417,steel,metal);
    b(u,3.506,3.943,.684,.169,.129,ink,metal);
    lit(u,3.537,4.017,.592,.089,.034,[.777,.851,1],1.753);
  }
}

// The south return faces the station. The dial set into a stone surround
// draws on the station clock at Culture Station Seoul 284. The rate board
// is a fixed illustrative display, independent of the simulation clock.
// https://commons.wikimedia.org/wiki/File:Old_Seoul_Station_clock_(exterior).jpg
function stationFaces(){
  if(MESH.inExchangeHour)return;
  // A single stamped insert per face. Coordinates are in metres so the
  // fine strokes do not require a new sign atlas or a draw per segment.
  let F=[];
  function bar(x,y,X,Y,t,z=0){
    const a=X-x,b=Y-y,l=Math.hypot(a,b),u=-b*t/(2*l),v=a*t/(2*l);
    F.push({P:[[x-u,y-v,z],[X-u,Y-v,z],[X+u,Y+v,z],[x+u,y+v,z]],N:Array(4).fill([0,0,1])});
  }
  function radial(i,a,b,t,d){
    const angle=i*Math.PI/30,x=Math.sin(angle),y=Math.cos(angle);
    bar(a*x,.71+a*y,b*x,.71+b*y,t,d);
  }
  for(let j=0;j<60;j++)radial(j,j%5?.537:.468,.571,j%5?.009:.035,0);
  radial(10,-.088,.469,.038,.006);
  radial(50.833,-.071,.334,.056,.008);
  lay('inExchangeHour',F);
  // Maturities and indicative yields. The second column is visibly
  // separated from the instrument code even at the far end of the walk.
  F=[];
  const bits=[63,6,91,79,102,109,125,7,127,111];
  function label(text,x,y){
    for(const character of text){
      const X=x+.108,H=y+.203,m=(X+x)*.5,h=(H+y)*.5;
      if(character==='M'){
        bar(x,y,x,H,.02);bar(X,y,X,H,.02);
        bar(x,H,m,h,.02);bar(X,H,m,h,.02);
      }else if(character==='Y'){
        bar(x,H,m,h,.023);bar(X,H,m,h,.023);bar(m,h,m,y,.023);
      }else if(character==='.'){
        bar(x,y+.006,x+.025,y+.006,.025);
        x+=.071;continue;
      }else{
        const mask=bits[+character];
        if(mask&1)bar(x,H,X,H,.021);
        if(mask&2)bar(X,h+.005,X,H-.006,.022);
        if(mask&4)bar(X,y+.005,X,h-.006,.022);
        if(mask&8)bar(x,y,X,y,.021);
        if(mask&16)bar(x,y+.005,x,h-.006,.022);
        if(mask&32)bar(x,h+.005,x,H-.006,.022);
        if(mask&64)bar(x,h,X,h,.021);
      }
      x+=.161;
    }
  }
  for(const [j,[key,value]] of [['3M','3.18'],['1Y','3.42'],['5Y','3.75'],['10Y','4.01']].entries()){
    const y=1.386-.424*j;
    label(key,-.716,y);
    label(value,.206,y);
  }
  lay('inExchangeQuotes',F);
}

function stationReturn(f,S,K){
  stationFaces();
  const {b,emit}=K,A=S.accent,old=S.frontEdge,turn=-Math.PI/2;
  S.frontEdge=-Infinity;
  // Looking from the square, +x runs east. d measures the projection
  // from the masonry. The deepest shelf stops 57 cm short of the inlay.
  const face=(x,y,d,w,h,t,c,m=stone)=>b(-4.2-d,y,x,t,h,w,c,m);
  const round=(x,y,d,r,t,c,m=metal)=>emit('disc',-4.2-d,y-r/2,x,r,r,t,c,m,turn);
  const light=(x,y,d,w,h,t,c,power)=>b(-4.2-d,y,x,t,h,w,c,glow,0,power,151);
  const limestone=[.572,.54,.447],aged=shade(A,.68),ashlar=[.311,.319,.317];
  // Thicker quoins above a continuous granite base. No new posts beyond
  // the outer edge of the building, preserving the open processional axis.
  face(0,-.077,.065,7.21,.473,.151,A);
  face(0,.389,.094,7.267,.067,.21,bronze,brass);
  for(const x of [-3.426,-1.251,1.251,3.426]){
    face(x,.455,.129,.249,3.527,.277,limestone);
    face(x,.451,.161,.319,.23,.341,ashlar);
    face(x,3.742,.165,.319,.18,.347,ashlar);
    for(const u of [-.052,.052])face(x+u,.694,.271,.023,3.023,.017,bronze,brass);
  }
  face(0,3.898,.239,7.377,.193,.541,A,metal);
  face(0,4.084,.217,7.402,.084,.507,bronze,brass);
  face(0,3.777,.429,7.481,.121,.289,AgedBronze,brass);
  face(0,3.743,.565,7.464,.073,.06,bronze,brass);
  for(const x of [-2.344,0,2.344]){
    light(x,3.756,.36,1.633,.031,.072,lamp,2.484);
    face(x,.487,.034,1.798,3.193,.089,A,metal);
    face(x,.633,.077,1.673,2.921,.043,aged,metal);
  }
  // Counterfoil strip and gilt flip board in the western bay.
  const q=-2.342;
  face(q,.75,.145,1.811,.159,.322,ashlar);
  face(q,.898,.142,1.857,.063,.324,bronze,brass);
  for(let j=0;j<4;j++){
    const y=1.046+j*.424;
    face(q,y,.114,1.653,.378,.061,coal,metal);
    face(q-.037,y+.004,.147,.02,.366,.012,bronze,brass);
    face(q,y+.38,.147,1.673,.028,.055,AgedBronze,brass);
  }
  emit('inExchangeQuotes',-4.36,1.005,q,1,1,1,paper,glow,turn,1.583,121);
  face(q,2.818,.109,1.708,.567,.084,AgedBronze,brass);
  b(-4.374,2.892,q,1.632,.408,.046,A,71,turn,S.id+32,183);
  for(const s of [-1,1])face(q+.871*s,.959,.192,.05,2.513,.169,bronze,brass);

  // Large public dial. A second band follows the spring of the bronze
  // bezel. The two notice leaves below can be changed from the pavement.
  round(0,2.589,.121,1.648,.162,aged);
  round(0,2.589,.206,1.514,.128,bronze,brass);
  round(0,2.589,.254,1.352,.086,ink);
  round(0,2.589,.296,1.253,.038,paper,china);
  emit('inExchangeHour',-4.525,1.879,0,1,1,1,coal,metal,turn,.4,128);
  round(0,2.589,.362,.118,.062,bronze,brass);
  face(0,1.628,.179,1.97,.079,.371,bronze,brass);
  for(const s of [-1,1]){
    const x=.377*s;
    face(x,.673,.119,.682,.866,.071,walnut,wood);
    face(x,.738,.16,.569,.741,.023,paper,linen);
    face(x,1.322,.183,.27,.039,.011,ink,linen);
    for(let j=0;j<4;j++)face(x-.02,1.211-j*.067,.183,.383+.04*Math.cos(j+s),.016,.011,AgedBronze,linen);
    round(x+.138,.869,.189,.106,.021,rust,china);
  }
  // The eastern bay is a secure slip drawer served from the writing room.
  // Full-width sill, grille, queuing lamp and two separate form trays.
  const x=2.344;
  face(x,.926,.112,1.609,2.441,.063,coal,metal);
  for(let j=-4;j<=4;j++)face(x+j*.175,1.339,.191,.033,1.902,.07,bronze,brass);
  for(const y of [1.339,2.413,3.186])face(x,y,.207,1.634,.047,.095,bronze,brass);
  face(x,.791,.252,1.889,.148,.511,ashlar);
  face(x,.926,.286,1.916,.074,.536,bronze,brass);
  face(x,1.007,.243,.891,.279,.231,steel,metal);
  face(x,1.051,.367,.707,.147,.029,ink,metal);
  face(x,1.063,.401,.575,.024,.129,paper,linen);
  for(const s of [-1,1]){
    face(x+.683*s,1.001,.291,.327,.112,.367,walnut,wood);
    face(x+.683*s,1.112,.289,.27,.038,.311,s===1?paper:mist,linen);
    face(x+.823*s,1.005,.222,.066,2.367,.16,bronze,brass);
  }
  face(x,2.696,.271,.759,.334,.119,A,metal);
  light(x,2.815,.338,.467,.071,.029,[.49,.989,.761],2.031);
  light(x,2.301,.188,1.513,.034,.043,lamp,1.893);
  f.mark('statement slip drawer',-4.703,x,1.064);
  S.frontEdge=old;
}
