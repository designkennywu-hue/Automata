// Storage follows the low service ceiling and the clear window wall in
// A Little Design's Taipei apartment. https://arqa.com/en/architecture/17-6-square-meter-apartment.html
// Dimensions are in the pilot plan's window-to-door frame. The head of
// the bed is at the window and the equipment cradle faces the foot.
import {wood,linen,brass,china,metal,tile,stone,ink,mist,porcelain,
  green,steel,walnut,bronze,shade,lamp} from './room-kit.js';
import {roomMeshes} from './room-mesh.js';
import {camelliaHome} from './camellia-home.js';
const {PI,sin,cos}=Math;
const birch=[.553,.349,.175],oak=[.351,.179,.071],bone=[.808,.764,.631],
  rose=[.514,.133,.099],ochre=[.742,.424,.062],peach=[.68,.329,.218],
  pool=[.118,.327,.309],lichen=[.29,.396,.272],indigo=[.041,.118,.192],
  slate=[.112,.148,.179],rubber=[.019,.024,.029],steelBlue=[.235,.337,.363],
  silk=[.884,.862,.769],ice=[.391,.799,.748];

// Preserve handedness and all clear passages when the apartment is mirrored.
function fittings(K,plan){
  const {w,d,mirrored}=plan,F=mirrored?-1:1;
  const emit=(mesh,x,y,z,a,h,b,c,m=wood,turn=0,seed,near)=>
    K.emit(mesh,(x-w/2)*F,y,z-d/2,a,h,b,c,m,turn*F,seed,near);
  const box=(...v)=>emit('box',...v);
  const cyl=(x,y,z,D,h,c,m=metal)=>emit('cyl',x,y,z,D,h,D,c,m);
  const light=(x,y,z,a,h,b,c=lamp,p=2.18)=>box(x,y,z,a,h,b,c,7,0,p,50);
  const cup=(x,y,z,c)=>{
    emit('inCup',x,y,z,.086,.085,.086,c,china);
    cyl(x,y+.069,z,.067,.004,walnut,china);
    box(x+.043,y+.027,z,.034,.027,.022,c,china);
  };
  function stem(x,y,z,s,c){
    emit('inPot',x,y,z,.185*s,.16*s,.185*s,c,china);
    cyl(x,y+.15*s,z,.148*s,.01*s,walnut,stone);
    for(let j=0;j<9;j++){
      const a=j*2.4,k=s*(.62+.34*sin(a*.4));
      emit(j%2?'inFrond':'inBlade',x+.072*k*sin(a),y+.153*s,z+.072*k*cos(a),
        .129*k,.191*k,.244*k,shade(j%2?green:lichen,.86+.164*cos(j)),8207,a);
    }
  }
  return {box,cyl,light,emit,cup,stem};
}
function water({box:b,cyl,emit,light}){
  // Flush tiled tray with inset drain and an adjustable hand shower.
  b(.735,0,.435,1.445,.045,.842,porcelain,tile);
  b(.734,.045,.838,1.442,.01,.042,steel,metal);
  b(.755,.045,.127,.621,.006,.062,ink,metal);
  for(let j=0;j<9;j++)b(.49+j*.066,.051,.127,.033,.003,.054,steel,metal);
  b(.817,.861,.051,.053,1.341,.061,steel,metal);
  for(const y of [.883,1.964])b(.817,y,.067,.106,.081,.134,bronze,brass);
  b(.817,2.14,.212,.047,.048,.381,steel,metal);
  cyl(.817,2.042,.381,.043,.119,steel);
  cyl(.817,2.023,.381,.222,.033,bronze,brass);
  cyl(.817,2.017,.381,.19,.008,ink);
  b(.817,.972,.128,.271,.048,.071,pewter,metal);
  for(const q of [-1,1])cyl(.817+q*.099,1.018,.129,.049,.028,steel);
  b(1.231,1.118,.08,.386,.028,.139,steel,metal);
  for(const [i,c] of [lichen,rose,bone].entries()){
    const x=1.133+i*.096,h=.129+i*.024;
    cyl(x,1.147,.081,.076,h,c,china);
    cyl(x,1.147+h,.081,.039,.029,steel);
    cyl(x,1.193,.081,.078,.039,cream,linen);
  }
  // Folded bath towels and a clothes hook on the narrow shower return.
  b(1.361,1.786,.631,.039,.023,.405,bronze,brass);
  for(const z of [.432,.822])b(1.416,1.78,z,.108,.031,.038,bronze,brass);
  for(let j=0;j<6;j++)b(1.351+j%2*.025,1.167,.487+j*.062,.037,.626,.063,j%2?pool:shade(pool,.81),linen);
  for(const y of [1.224,1.259])b(1.326,y,.639,.012,.022,.362,cream,linen);
  // Small wall-hung vanity above the trap and an actual shadowed bowl.
  b(.197,.247,1.151,.361,.427,.443,birch);
  for(const y of [.266,.481]){
    b(.379,y,1.151,.021,.191,.426,bone);
    b(.397,y+.14,1.144,.018,.017,.149,bronze,brass);
  }
  b(.216,.674,1.151,.415,.049,.451,silk,stone);
  emit('inDish',.237,.723,1.155,.369,.107,.37,porcelain,china);
  cyl(.235,.753,1.154,.043,.008,ink);
  b(.051,.821,1.157,.096,.225,.045,steel,metal);
  b(.134,1.012,1.157,.211,.032,.037,steel,metal);
  b(.034,1.193,1.154,.061,.871,.459,bronze,brass);
  b(.071,1.22,1.154,.017,.814,.419,[.467,.599,.614],china);
  light(.092,2.043,1.154,.056,.024,.43,silk);
  // Compact wall-hung WC with concealed cistern, seat and dual flush.
  emit('inSeat',.164,.129,1.844,.294,.266,.301,porcelain,china);
  emit('inDish',.261,.166,1.849,.488,.256,.363,silk,china);
  emit('inHoop',.265,.409,1.849,.458,.044,.363,porcelain,china);
  emit('inSeat',.253,.424,1.849,.456,.036,.356,bone,china);
  b(.029,1.037,1.85,.049,.164,.227,mist,metal);
  for(const q of [-1,1])b(.062,1.091,1.846+q*.046,.029,.057,.077,steel,metal);
  // Full-height washlet tank cover and the shallow service cabinet above it.
  b(.092,.443,1.843,.182,.403,.39,porcelain,china);
  b(.229,.447,1.843,.116,.098,.375,bone,china);
  b(.099,.846,1.844,.198,.025,.427,steel,metal);
  b(.218,.552,1.661,.056,.043,.072,mist,metal);
  light(.223,.577,1.624,.017,.009,.005,ice,1.16);
  // Return the handrail to two studs beside the WC, leaving room for
  // seated use. The open underside keeps the tiled floor accessible.
  b(.295,.667,2.15,.51,.046,.046,steel,metal);
  for(const x of [.068,.524]){
    b(x,.667,2.196,.04,.046,.107,steel,metal);
    b(x,.641,2.234,.071,.093,.024,bronze,brass);
  }
  b(.291,.661,2.15,.318,.057,.055,walnut,wood);
  // Shallow recessed linen cabinet above the tank. The hand shower,
  // drain and mirror align with the existing wet wall.
  b(.097,1.467,1.86,.189,.607,.673,oak);
  for(let i=0;i<4;i++){
    b(.198,1.475,1.622+i*.159,.024,.585,.143,lichen);
    b(.216,1.503,1.622+i*.159,.014,.019,.048,bronze,brass);
  }
  b(.106,1.306,1.862,.209,.028,.667,birch);
  for(const z of [1.567,2.151])b(.068,1.333,z,.09,.134,.021,walnut);
  for(let i=0;i<3;i++)emit('inSeat',.114,1.334+i*.041,1.737,.187,.042,.274,i===1?cream:pool,linen);
  cyl(.113,1.334,2.017,.121,.091,silk,linen);
  cyl(.113,1.42,2.017,.047,.008,oak,wood);
  b(.02,.018,1.545,.038,.072,1.397,mist,tile);
  b(.028,1.085,1.391,.056,.094,.083,bronze,brass);
  cyl(.135,.724,1.314,.071,.107,rose,china);
  cyl(.135,.831,1.314,.024,.031,steel);
  b(.147,.859,1.314,.057,.013,.019,steel,metal);
  b(.134,.924,2.13,.203,.024,.08,steel,metal);
  cyl(.175,.948,2.094,.121,.102,silk,linen);
}
const pewter=[.398,.451,.417],cream=[.779,.674,.526];
function kitchenette(plan,{box:b,emit,cyl,light,cup}){
  // The approach sits between a full sink unit and a shallow induction
  // module. Recess the drawers rather than letting a long handle project
  // into the turning path. The deep return houses the waste and trap.
  const end=plan.d-.01,L=end-2.35,M=2.35+L/2,sink=2.624,fire=end-.232;
  const F=plan.kitchen;
  for(const [i,{lo,hi,depth:t}] of F.entries()){
    const z=(lo+hi)/2,span=hi-lo,dx=t-.096;
    b(dx/2+.012,.016,z,dx,.106,span-.025,walnut);
    b((t-.053)/2+.011,.122,z,t-.053,.582,span-.012,birch);
    if(i)b((t-.053)/2+.011,.704,z,t-.053,.15,span-.012,birch);
    const n=i===1?3:1;
    for(let k=0;k<n;k++){
      const y=.13+k*.715/n;
      b(t-.029,y,z,.027,.715/n-.012,span-.018,i===2?lichen:bone);
      b(t-.014,y+.715/n-.08,z,.006,.043,.187,walnut);
      b(t-.009,y+.715/n-.053,z,.009,.014,.193,bronze,brass);
    }
    if(i)b((t+.012)/2,.854,z,t-.012,.056,span,silk,stone);
  }
  // 160 mm deep welded stainless bowl. The carcass and worktop stop at
  // the rim, so the strainer is visible below the water line.
  const wet=F[0],z0=sink-.169,z1=sink+.169;
  const lintel=(x,X,z,Z)=>{
    const face=Math.min(X,wet.depth-.05);
    b((face+x)/2,.704,(z+Z)/2,face-x,.15,Z-z,oak);
    b((X+x)/2,.854,(z+Z)/2,X-x,.056,Z-z,silk,stone);
  };
  lintel(.012,wet.depth,2.35,z0);lintel(.012,wet.depth,z1,wet.hi);
  lintel(.012,.146,z0,z1);lintel(.47,wet.depth,z0,z1);
  b(.308,.744,sink,.324,.006,.338,steelBlue,metal);
  for(const side of [-1,1]){
    b(.308+side*.159,.75,sink,.006,.16,.338,steel,metal);
    b(.308,.75,sink+side*.166,.312,.16,.006,steel,metal);
    b(.308+side*.164,.91,sink,.018,.007,.364,mist,metal);
    b(.308,.91,sink+side*.173,.31,.007,.018,mist,metal);
  }
  cyl(.304,.75,sink,.077,.006,mist);
  cyl(.304,.756,sink,.057,.003,ink);
  for(let j=-1;j<=1;j++)b(.304+.013*j,.759,sink,.004,.003,.043,steel,metal);
  cyl(.092,.91,sink,.075,.02,steel);
  cyl(.092,.93,sink,.044,.259,steel);
  b(.187,1.169,sink,.224,.035,.04,steel,metal);
  cyl(.279,1.109,sink,.045,.068,steel);
  b(.092,.992,sink+.049,.023,.022,.086,bronze,brass);
  b(.092,1.009,sink+.084,.022,.095,.017,bronze,brass);
  for(let j=0;j<3;j++)b(.306,.91,2.376+j*.029,.28,.005,.009,mist,metal);
  b(.255,.91,fire,.404,.021,.397,rubber,china);
  emit('inHoop',.226,.932,fire,.302,.004,.302,steel,metal);
  cyl(.225,.933,fire,.222,.113,pool);
  cyl(.225,1.046,fire,.235,.022,steel);
  cyl(.225,1.068,fire,.059,.036,walnut,wood);
  b(.225,.997,fire-.161,.043,.038,.145,ink,metal);
  for(let j=0;j<3;j++)light(.419,.932,fire-.107+.056*j,.019,.005,.014,j?ice:lamp);
  const board=(fire+sink)/2-.018;
  b(.24,.91,board,.303,.023,.267,oak);
  for(let k=0;k<2;k++)emit('inFruit',.193+k*.086,.934,board+.059*k,.078,.067,.068,k?ochre:rose,china);
  // Seam trim at the wet end and a double outlet above the work board.
  for(const z of [2.369,end-.014])b(.053,.917,z,.013,.803,.018,mist,metal);
  b(.059,1.121,board+.065,.027,.104,.182,porcelain,china);
  for(const z of [board+.024,board+.106]){
    b(.074,1.129,z,.008,.083,.071,silk,china);
    for(const q of [-1,1])b(.079,1.161,z+.014*q,.007,.019,.006,ink,metal);
    b(.079,1.143,z,.007,.01,.012,ink,metal);
  }
  b(.027,.911,M,.039,.897,L-.018,[.524,.613,.554],tile|128);
  // Stacked oak storage below the low utility ceiling and an open shelf.
  const top=plan.serviceHeight-.079;
  b(.178,1.727,M,.341,top-1.727,L-.02,birch);
  for(let j=0;j<4;j++){
    const z=2.35+L*(j+.5)/4;
    b(.357,1.751,z,.028,top-1.759,L/4-.015,j===2?lichen:bone);
    b(.371,1.782,z,.024,.021,.151,bronze,brass);
  }
  light(.314,1.711,M,.049,.024,L-.052,silk);
  b(.123,1.318,sink+.112,.224,.034,.815,oak);
  cup(.126,1.354,sink-.165,rose);cup(.127,1.354,sink-.046,pool);
  for(let j=0;j<4;j++){
    const z=sink+.106+.11*j,h=.189+.031*(j%2);
    cyl(.144,1.352,z,.095,h,[mist,honeyTea,lichen,indigo][j],china);
    cyl(.144,1.351+h,z,.097,.024,birch,wood);
    b(.191,1.416,z,.013,.057,.051,cream,linen);
  }
  b(.249,1.577,fire,.444,.133,.441,steel,metal);
  for(let j=0;j<6;j++)b(.303,1.571,fire-.177+j*.068,.276,.011,.028,ink,metal);
}
const honeyTea=[.581,.295,.094];
function consoleSeat({box:b,cyl,emit,light,cup,stem}){
  // Corner-supported desktop with a recessed cable tray and two power
  // drops. The screens stay low to protect the operator's window view.
  const cx=2.271;
  for(const x of [1.654,2.904]){
    b(x,0,.301,.066,.704,.538,birch);
    b(x,.024,.307,.082,.036,.544,slate,metal);
  }
  b(cx+.018,.699,.311,1.352,.049,.589,birch);
  b(cx+.018,.706,.608,1.346,.031,.008,oak);
  b(cx,.554,.102,1.186,.048,.15,ink,metal);
  for(let j=0;j<3;j++)b(cx+.064*j,.601,.11,.016,.101,.019,j?slate:ochre,metal);
  for(const [j,x,a] of [[0,2.098,.094],[1,2.642,-.258]]){
    const z=j?.216:.174,w=j?.41:.649,h=j?.276:.367;
    b(x,.75,z,.231,.018,.151,steel,metal,a);
    b(x,.761,z-.031,.063,.37,.041,ink,metal,a);
    b(x,.857,z,w,h,.053,ink,metal,a);
    b(x+.034*sin(a),.872,z+.034*cos(a),w-.026,h-.031,.012,j?ochre:pool,71,a,j?65:71,62);
    light(x+.122,.86,z+.032-.122*sin(a),.016,.006,.011,ice);
  }
  // Hand rests and paired sticks retain space to reach the keyboard.
  b(cx,.751,.451,.489,.026,.152,slate,metal);
  for(let j=0;j<4;j++)for(let i=0;i<(j===3?5:12);i++){
    const pitch=j===3?.089:.038;
    b(cx+pitch*(i-(j===3?2:5.5)),.777,.401+j*.033,pitch-.005,.009,.026,i===0&&j===0?coralKey:mist,metal);
  }
  for(const q of [-1,1]){
    const x=cx+q*.401;
    b(x,.748,.479,.221,.034,.176,ink,metal,q*.041);
    cyl(x,.782,.464,.071,.034,steel);
    cyl(x,.816,.464,.032,.091,bronze,brass);
    emit('inPillow',x,.891,.465,.061,.066,.069,slate,metal);
    light(x,.937,.491,.015,.011,.018,q<0?ice:lamp,1.551);
    for(let j=0;j<3;j++)b(x+q*.072,.783,.429+j*.041,.026,.014,.023,j===0?ochre:pool,metal);
  }
  cup(2.891,.751,.436,rose);
  stem(1.677,.748,.186,.822,glassPot);
  // Low-profile upholstered swivel with lumbar bolster and swept feet.
  const X=2.246,Z=.798;
  for(let j=0;j<5;j++){
    const a=j*1.256637;
    b(X+.112*sin(a),.052,Z+.112*cos(a),.046,.032,.211,slate,metal,a);
    cyl(X+.202*sin(a),0,Z+.202*cos(a),.067,.053,rubber);
  }
  cyl(X,.068,Z,.114,.218,ink);
  cyl(X,.285,Z,.067,.1,steel);
  emit('inSeat',X,.362,Z,.493,.099,.466,indigo,linen);
  emit('inSeat',X,.428,Z,.502,.066,.469,shade(indigo,1.65),linen);
  for(const q of [-1,1])b(X+.17*q,.334,Z+.194,.046,.424,.035,ink,metal);
  emit('inSeat',X,.569,Z+.195,.469,.278,.119,indigo,linen);
  emit('inPillow',X,.488,Z+.086,.386,.154,.09,ochre,linen);
}
const coralKey=[.721,.155,.048],glassPot=[.081,.247,.206];
function couch(plan,{box:b,cyl,emit,light,stem}){
  const {w}=plan,X=w-.454,E=w-.9;
  // Bed raised on two wide drawers. The stitched runner wraps around the
  // long edges, with a turned-down top below two sleeping pillows.
  b(X,.034,1.214,.779,.211,1.934,oak);
  b(X,.225,1.214,.866,.041,2.016,birch);
  for(let j=0;j<2;j++){
    const z=.720+j*.984;
    b(E+.058,.047,z,.043,.178,.949,birch);
    b(E+.038,.152,z,.029,.03,.16,walnut);
  }
  emit('inSeat',X,.266,1.213,.863,.188,1.99,silk,linen);
  b(w-.061,.182,1.218,.069,.542,1.975,oak);
  b(w-.063,.721,1.22,.094,.036,1.967,birch);
  for(let j=0;j<3;j++)emit('inSeat',w-.131,.452,.583+.633*j,.156,.344,.641,slate,linen);
  emit('inPillow',X-.064,.455,.419,.617,.176,.377,bone,linen,.016);
  emit('inPillow',X-.022,.573,.45,.409,.257,.183,ochre,linen,-.054);
  emit('inPillow',X+.171,.464,.735,.286,.276,.282,rose,linen,.112);
  b(w-.037,1.326,.492,.043,.253,.089,bronze,brass);
  b(w-.159,1.477,.493,.266,.032,.036,bronze,brass);
  emit('inShade',w-.288,1.312,.493,.276,.189,.267,rose,metal);
  emit('cyl',w-.288,1.303,.493,.224,.015,.224,lamp,7,0,2.232);
  // Books and a small vine below an original block-print landscape.
  b(w-.127,1.336,1.58,.226,.039,1.148,birch);
  for(let j=0;j<7;j++){
    const h=.169+.063*(.5+.5*cos(2.279*j)),v=1.121+j*.047;
    b(w-.126,1.375,v,.174,h,.043,[pool,rose,cream,oak,lichen,ochre,indigo][j],linen);
    b(w-.216,1.426,v,.009,.014,.032,silk,linen);
  }
  stem(w-.149,1.375,1.978,.794,rose);
  b(w-.045,1.744,1.521,.049,.787,1.073,oak);
  b(w-.078,1.773,1.521,.021,.728,1.006,cream,linen);
  emit('disc',w-.091,2.058,1.71,.31,.31,.011,rose,linen,-PI/2);
  for(let i=0;i<9;i++)b(w-.101,1.82,1.128+i*.098,.012,.192+.104*cos(i*.659),.094,i<6?glassPot:shade(pool,1.606),linen);
  for(const y of [1.911,1.963,1.998])b(w-.112,y,1.79,.011,.009,.286,ochre,linen);
}
function service(plan,{box:b,cyl,emit,light}){
  const {w,d,h}=plan,X=w-.835,Z=d-.361,L=w-.276;
  // Low charging cradle with two conductive shoes, a removable floor
  // bot and a return plate for the cleaning head and gripper.
  b(X,.007,Z,.534,.051,.655,slate,metal);
  for(const q of [-1,1]){
    b(X+q*.208,.055,Z,.066,.048,.595,ink,metal);
    b(X+q*.205,.1,Z,.04,.014,.474,bronze,brass);
    cyl(X+q*.162,.061,Z-.149,.089,.042,steel);
  }
  b(X,.055,d-.083,.502,.406,.093,ink,metal);
  light(X,.397,d-.141,.28,.029,.028,ice);
  emit('inSeat',X,.098,Z-.031,.437,.161,.406,indigo,metal);
  emit('inSeat',X,.234,Z-.043,.412,.069,.37,bone,metal);
  cyl(X,.301,Z-.089,.157,.049,ink);
  cyl(X,.346,Z-.089,.124,.013,pewter);
  b(X,.198,Z-.242,.107,.046,.027,rubber,metal);
  light(X,.209,Z-.258,.07,.013,.008,ice);
  for(const q of [-1,1])b(X+q*.161,.167,Z-.233,.041,.051,.028,ochre,metal);
  // Perforated service panel, docked hand tools and spare cartridges.
  b(X,.579,d-.056,.506,1.182,.066,birch);
  for(let i=0;i<4;i++){
    const x=X+(i-1.5)*.109;
    b(x,.82,d-.104,.076,.188,.061,slate,metal);
    b(x,.844,d-.138,.063,.113,.017,i===1?rose:pool,metal);
    light(x,.972,d-.147,.045,.013,.012,i===3?lamp:ice);
    cyl(x,1.224,d-.117,.043,.151,[indigo,pool,rose,ochre][i]);
    cyl(x,1.372,d-.117,.014,.172,steel);
    b(x,1.292,d-.099,.059,.032,.099,bronze,brass);
  }
  b(X,.801,d-.129,.498,.028,.188,oak);
  b(X,1.756,d-.156,.528,.039,.298,birch);
  light(X,1.734,d-.268,.406,.023,.038,silk);
  // Continuous raceway from a switched isolation box to the charge shoes.
  b(X-.22,.312,d-.025,.037,.406,.038,steel,metal);
  b(X-.211,.482,d-.071,.081,.121,.07,bone,china);
  b(X-.205,.499,d-.112,.034,.082,.027,slate,metal);
  light(X-.205,.553,d-.128,.024,.014,.01,ice);
  b(X-.172,.443,d-.103,.075,.029,.037,ink,metal);
  b(X-.139,.424,d-.11,.028,.048,.031,ink,metal);
  for(let j=0;j<5;j++){
    b(X+.021,1.049+j*.029,d-.092,.423,.009,.009,oak);
    for(let q=0;q<4;q++)b(X-.134+q*.104,1.05+j*.029,d-.097,.012,.008,.008,ink,metal);
  }
  b(X,.663,d-.103,.39,.068,.038,steelBlue,metal);
  for(let k=0;k<9;k++)light(X-.151+k*.037,.684,d-.124,.023,.018,.01,k<6?ice:ochre,1.32);
  // Upper bridge avoids the pocket track. Door-side latch, switch and
  // storage share the wardrobe's datum without closing the landing.
  const cx=2.714;
  b(cx,2.306,d-.238,2.275,.766,.438,birch);
  b(cx,2.278,d-.247,2.293,.036,.473,oak);
  for(let j=0;j<4;j++){
    const u=cx+(j-1.5)*.568;
    b(u,2.323,d-.478,.557,.726,.047,j===3?lichen:bone);
    b(u,2.36,d-.509,.143,.021,.029,bronze,brass);
  }
  b(2.43,2.259,d-.421,.583,.022,.073,bronze,metal);
  light(2.43,2.254,d-.422,.509,.009,.049,lamp);
  b(3.081,1.126,d-.021,.112,.19,.036,bone,china);
  b(3.081,1.142,d-.042,.077,.118,.015,rubber,metal);
  light(3.081,1.28,d-.042,.036,.009,.012,ice);
  b(1.801,.957,d-.019,.099,.244,.034,bronze,brass);
  b(1.801,.983,d-.037,.067,.189,.019,ink,metal);
  b(1.801,1.087,d-.048,.052,.035,.023,steel,metal);
  // Tall wardrobe with a divided cubby at hand height, and infrequently
  // used equipment stored in the shallow overhead compartment.
  b(L,0,d-.337,.494,.604,.599,birch);
  b(L,1.226,d-.337,.494,h-1.546,.599,birch);
  for(const q of [-1,1])b(L+q*.226,.604,d-.352,.042,.622,.625,birch);
  b(L,.604,d-.054,.413,.622,.046,oak);
  const front=d-.659;
  for(const [y,H,c] of [[.046,.553,lichen],[1.245,.989,bone],[2.265,h-2.614,bone]]){
    b(L,y,front,.489,H,.043,c);
    b(L+.157,y+.062,front-.026,.034,.116,.017,bronze,brass);
  }
  b(L,.604,d-.351,.416,.027,.625,oak);
  for(let i=0;i<4;i++){
    const y=.63+i*.081;
    emit('inSeat',L,y,front+.177,.37,.083,.352,[cream,indigo,bone,lichen][i],linen);
  }
  b(L,.98,d-.353,.412,.031,.624,birch);
  b(L,1.011,front+.171,.32,.127,.337,slate,metal);
  light(L,1.069,front-.003,.124,.016,.012,ice);
}
// A flat-woven rug between the chair and the service wall. Adjacent
// coloured wefts share edges, so no pattern layer fights the top surface.
function runner(plan,{box}){
  const width=Math.min(1.38,plan.w-2.976),x=1.81+width/2;
  const length=Math.min(1.828,plan.d-2.104),z=1.382+length/2;
  const edge=width*.074,field=(width-2*edge)*.5;
  const cloth=(u,v,w,d,c)=>box(x+u,.012,v+z,w,.013,d,c,linen);
  for(const s of [-1,1]){
    cloth(s*(field+edge*.5),0,edge,length,indigo);
    for(let i=-7;i<=7;i++)box(x+i*width/16,.012,z+s*(length*.5+.027),.038,.008,.054,bone,linen);
  }
  const pitch=length/26;
  for(let i=0;i<26;i++){
    const v=(i-12.5)*pitch,j=i%13;
    if(j===0||j===12){cloth(0,v,field*2,pitch,ochre);continue;}
    const extent=field*(1-Math.abs(6-j)/6)*.891,inner=extent*.463;
    for(const s of [-1,1]){
      cloth(s*(field+extent)/2,v,field-extent,pitch,i<13?peach:lichen);
      cloth(s*(extent+inner)/2,v,extent-inner,pitch,i<13?pool:rose);
    }
    cloth(0,v,inner*2,pitch,Math.abs(j-6)<2?ochre:bone);
  }
}
export function pilotFurniture(f,K,plan){
  roomMeshes();
  const parts=fittings(K,plan);
  water(parts);kitchenette(plan,parts);consoleSeat(parts);couch(plan,parts);service(plan,parts);runner(plan,parts);
  camelliaHome(f,plan,parts);
}
