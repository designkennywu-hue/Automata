// Orchard Cottage. The west wing is a private garden room and washroom.
// Cooking, reading and delivery share the street side. The landing opens
// onto the operator's repair studio rather than another domestic kitchen.
import {wood,metal,stone,tile,linen,china,plaster,brass,ink,porcelain,walnut,steel,honey,
  lamp,green,blue,rust,bronze,mist,paper,shade} from './room-kit.js';
import {tube} from './under-base.js';
import {study} from './vale-study.js';
import {lay} from '../meshes.js';

const {PI,cos,sin}=Math,H=2.937,duck=[.097,.249,.237],olive=[.249,.286,.099],
  sand=[.563,.446,.299],oat=[.798,.718,.565],wine=[.232,.039,.018],
  sun=[.862,.352,.053],rose=[.647,.189,.112],fir=[.048,.085,.064];

function breakfast(K){
  const {b,emit,cyl,lit}=K;
  // A recessed toe kick runs under the dishwasher, drawers and oven.
  b(3.15,0,-3.719,5.352,.136,.492,walnut);
  b(3.15,.136,-3.681,5.401,.731,.594,honey);
  b(3.15,.867,-3.661,5.451,.058,.667,paper,stone);
  b(3.15,.925,-3.956,5.451,.163,.04,duck,tile);
  for(let i=0;i<8;i++){
    const x=.792+i*.673;
    if(i===1||i===4){
      b(x,.138,-3.333,.666,.72,.097,i===4?ink:mist,metal);
      if(i===4){
        b(x,.238,-3.276,.578,.395,.024,[.051,.075,.087],metal);
        for(let j=-1;j<=1;j++)b(x+j*.201,.746,-3.254,.061,.066,.067,steel,metal);
      }
      b(x,.683,-3.224,.573,.028,.072,steel,metal);
    }else{
      const n=i<3?1:3;
      for(let j=0;j<n;j++){
        const y=.142+.717*j/n;
        b(x,y,-3.365,.662,.717/n-.011,.05,j===2?olive:duck);
        b(x,y+.717/n-.077,-3.316,.218,.018,.05,bronze,brass);
      }
    }
  }
  b(1.125,.925,-3.647,.936,.018,.485,steel,metal);
  b(1.125,.943,-3.647,.861,.006,.409,[.077,.111,.126],metal);
  const tap=[];
  tube(tap,[[1.14,.937,-3.892],[1.14,1.241,-3.892],[1.14,1.311,-3.851],
    [1.14,1.319,-3.732],[1.14,1.296,-3.679],[1.14,1.207,-3.669]],.022,12);
  lay('valeTap',tap);emit('valeTap',0,0,0,1,1,1,steel,metal,0,.53,62);
  b(3.073,.925,-3.647,.751,.022,.542,ink,metal);
  for(const x of [2.917,3.245])for(const z of [-3.534,-3.779])
    emit('inHoop',x,.947,z,.219,.004,.219,steel,metal);
  cyl(3.249,.952,-3.556,.221,.138,blue,china);cyl(3.249,1.09,-3.556,.242,.013,mist);
  b(3.437,1.038,-3.556,.204,.029,.041,ink,metal);
  cyl(3.249,1.103,-3.556,.059,.022,ink);
  // Exhaust hood sits on the pier between two real garden windows.
  b(2.831,2.017,-3.827,.632,.92,.312,mist,metal);
  b(2.831,1.856,-3.697,1.131,.161,.584,steel,metal);
  lit(2.827,1.844,-3.51,.818,.013,.069,lamp,2.09);
  b(2.306,.927,-3.608,.644,.034,.333,honey);
  emit('inBread',2.204,.961,-3.62,.356,.119,.201,[.528,.185,.044],linen,.13);
  K.bottle(1.789,.925,-3.77,green);K.bottle(1.926,.925,-3.82,walnut,.79);
  for(const j of [0,1,2])K.bottle(4.035+.183*j,.925,-3.826,[olive,rose,blue][j],.83);
  K.plant(5.11,.925,-3.637,.601,porcelain);
  // Full-height cold storage against the return wall.
  b(5.539,0,-2.777,.914,2.105,.915,steel,metal);
  for(const [y,h] of [[.054,.627],[.695,1.339]]){
    b(5.049,y,-2.777,.082,h,.895,mist,metal);
    b(4.973,y+.099,-2.474,.074,h-.188,.036,ink,metal);
  }
  for(let j=0;j<3;j++){
    const z=-2.73-.129*j,y=1.571-j*.112;
    b(5.004-j*.004,y,z,.008,.199,.158,[paper,sun,oat][j],linen);
    b(4.996-j*.004,y+.157,z,.024,.039,.038,rust,metal);
  }
  const x=3.48,z=-1.353;
  K.pendant(x,1.862,z,H,0);K.point(x,1.784,z,4.817,lamp,2.36);
  cyl(x,0,z,.725,.046,walnut,wood);cyl(x,.046,z,.139,.645,ink);
  cyl(x,.691,z,1.283,.065,honey,wood);
  emit('inDish',x,.756,z,.366,.101,.367,porcelain,china);
  for(let i=0;i<5;i++)emit('inFruit',x+.085*cos(i*1.6),.798+.053*(i>>2),z+.086*sin(i*1.6),.109,.114,.109,[sun,rust,olive][i%3],china);
  for(const a of [-.03,PI/2+.218,PI+.067]){
    const X=x+sin(a)*.895,Z=z+.895*cos(a);
    emit('inSeat',X,.395,Z,.511,.081,.454,olive,linen,a);
    for(const k of [-1,1])for(const n of [-1,1])
      b(X+k*.174*cos(a)+n*.173*sin(a),0,Z-k*.174*sin(a)+n*.173*cos(a),.038,n===1?.834:.395,.041,walnut,wood,a);
    b(X+.186*sin(a),.647,Z+.186*cos(a),.467,.208,.052,honey,wood,a);
    emit('inDish',x+.461*sin(a),.756,z+.461*cos(a),.275,.027,.275,paper,china);
  }
  K.mug(3.773,.756,-1.023,blue);K.mug(3.18,.756,-1.052,rust);
}

function reading(K){
  const {b,cyl,emit}=K;
  // The indigo rug has a knotted border and asymmetric blocks of colour.
  b(4.12,.002,2.15,3.025,.014,2.761,blue,linen);
  for(const k of [-1,1]){
    b(4.12,.016,2.15+k*1.29,2.86,.004,.03,paper,linen);
    b(4.12+k*1.416,.016,2.15,.027,.004,2.571,paper,linen);
  }
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const x=3.185+i*.623,z=1.274+j*.568;
    emit('cyl',x,.016,z,.534,.004,.518,[duck,rose,sand,blue,sun][(j*4+i)%5],linen);
    emit('cyl',x-.099,.02,z-.068,.238,.004,.212,[paper,blue,rust][(j+i)%3],linen);
  }
  for(const x of [3.11,5.021])for(const z of [2.984,3.587])cyl(x,0,z,.059,.181,walnut,wood);
  emit('inSeat',4.067,.151,3.27,2.43,.278,.956,green,linen);
  for(let j=-1;j<=1;j++){
    const x=4.067+j*.698;
    emit('inSeat',x,.354,3.182,.707,.204,.81,duck,linen);
    emit('inSeat',x,.471,3.577,.705,.568,.245,duck,linen);
    if(j){
      emit('inSeat',x+j*.432,.317,3.244,.241,.44,.971,green,linen);
      emit('inPillow',x+j*.061,.537,3.293,.486,.442,.227,j===1?rose:sun,linen,j*-.28);
    }
  }
  const x=4.076,z=1.945;
  for(let i=0;i<3;i++)cyl(x+.334*cos(i*2.0944),.022,z+.221*sin(i*2.0944),.101,.373,walnut,wood);
  emit('cyl',x,.395,z,1.196,.061,.818,sand,stone,-.144);
  emit('inJar',x+.274,.456,z,.203,.273,.203,rust,china);
  K.mug(x-.288,.456,z-.134,porcelain);
  for(let j=0;j<3;j++)b(x-.179,.456+j*.026,z+.109,.339,.025,.231,[duck,paper,olive][j],linen,-.11*j);
  K.plant(5.62,0,3.41,1.278,rust);
  b(5.779,0,1.462,.391,.081,1.904,walnut);
  for(const i of [0,1,2]){
    const y=.081+.403*i;
    b(5.782,y,1.462,.452,.041,1.958,honey);
    if(i===2)continue;
    for(let j=0;j<17;j++){
      const h=.197+K.roll()*.152,z=.613+j*.101;
      b(5.746,y+.041,z,.237,h,.091,K.pick([honey,green,blue,porcelain,rose,ink]),linen);
      b(5.623,y+.079,z,.01,.016,.077,sand,linen);
    }
  }
  for(const l of [-1,0,1])b(5.785,.121,1.462+l*.949,.399,.767,.043,walnut);
  K.plant(5.766,.928,1.018,.496,paper);
  K.pendant(3.045,1.829,3.643,H,1);
  K.point(4.167,2.527,2.394,4.782,[1,.809,.56],1.91);
}

export function furnishCottage(K,U){
  breakfast(K);reading(K);gardenWing(K);study(U);loft(U);
  K.point(-3.813,2.518,-1.971,3.972,lamp,1.947);
  K.point(-3.713,2.471,1.629,3.691,[1,.846,.624],1.323);
  U.point(2.537,2.539,2.158,4.165,lamp,1.688);
  U.point(-.522,2.485,-.183,4.336,[1,.841,.599],1.227);
}

function gardenWing(K){
  const {b,emit,cyl,lit}=K;
  // Sliding doors at the two ends of the stair leave the narrow central
  // run intact. The washroom opens at the foot, the bedroom at the rear.
  b(-3.773,0,.129,4.511,H,.132,oat,plaster);
  b(-1.502,0,0,.128,H,4.239,porcelain,plaster);
  b(-1.499,2.305,0,.136,.632,8.033,oat,plaster);
  for(const k of [-1,1]){
    b(-1.51,0,k*3.848,.143,2.305,.329,porcelain,plaster);
    for(const z of [2.139,3.678])b(-1.51,0,k*z,.184,2.297,.077,honey);
    b(-1.506,2.297,k*2.918,.217,.105,1.788,honey);
    b(-1.623,.001,k*1.395,.058,2.284,1.58,walnut);
    for(let i=0;i<5;i++)b(-1.663,.059,k*(.813+.292*i),.035,2.158,.265,honey);
    b(-1.691,1.009,k*2.055,.034,.197,.044,bronze,brass);
    b(-3.795,0,.129+k*.085,4.424,.11,.039,honey);
  }
  b(-4.629,.004,-1.805,2.743,.016,2.892,olive,linen);
  for(let i=0;i<11;i++)b(-3.461,.02,-3.147+i*.265,.347,.003,.031,sand,linen);
  b(-5.852,.014,-1.974,.22,1.119,2.057,walnut);
  for(let i=0;i<16;i++)b(-5.721,.197,-2.91+i*.125,.052,.872,.093,honey);
  b(-4.698,.082,-1.974,2.077,.235,1.843,walnut);
  emit('inSeat',-4.688,.315,-1.974,2.078,.238,1.834,paper,linen);
  emit('inSeat',-4.454,.462,-1.974,1.691,.218,1.95,[.347,.481,.423],linen);
  emit('inSeat',-3.929,.565,-1.974,.594,.152,1.989,wine,linen);
  for(const k of [-1,1]){
    emit('inPillow',-5.404,.569,-1.974+k*.446,.464,.243,.813,oat,linen,k*.09);
    emit('inPillow',-5.097,.638,-1.974+k*.403,.36,.356,.547,k===1?olive:sun,linen,k*-.151);
    b(-5.361,0,-1.974+k*1.37,.586,.519,.549,honey);
    b(-5.063,.216,-1.974+k*1.37,.031,.256,.518,walnut);
    b(-5.029,.325,-1.974+k*1.37,.039,.039,.14,bronze,brass);
  }
  cyl(-5.354,.519,-.579,.243,.038,bronze,brass);
  cyl(-5.354,.557,-.579,.048,.31,ink);
  emit('inShade',-5.354,.802,-.579,.398,.262,.398,porcelain,linen);
  K.print(-4.104,.963,-.013,1.478,1.013,rose,PI,1);
  K.print(-2.747,1.061,-.013,.823,.739,olive,PI,2);
  K.plant(-2.329,0,-.51,.936,sand);
  K.pendant(-3.331,2.172,-1.83,H,1);
  K.books(-5.544,.519,-3.441,4);
  // Compact wet core beside the garden. Shower tray, tiled splashback,
  // wall-hung basin, towels and a laundry pair under the high street window.
  b(-3.811,.002,2.118,4.348,.022,3.743,mist,tile);
  b(-5.172,.024,1.012,1.527,.083,1.531,porcelain,stone);
  b(-5.178,.106,.232,1.612,2.481,.073,duck,tile);
  b(-5.121,.107,1.39,.237,.005,.237,steel,metal);
  b(-5.557,.821,.301,.048,1.483,.058,bronze,brass);
  b(-5.557,2.24,.529,.048,.049,.49,bronze,brass);
  cyl(-5.557,2.199,.739,.276,.051,steel);
  b(-5.51,1.036,.361,.278,.082,.133,steel,metal);
  b(-5.091,2.355,1.787,1.841,.036,.038,steel,metal);
  for(let i=0;i<9;i++){
    const x=-5.873+i*.081;
    emit('inHoop',x,2.292,1.781,.05,.066,.091,bronze,brass);
    b(x,.243,1.781,.109,2.063,.05,shade(oat,i%2?.83:1),linen,i%2?.684:-.684);
  }
  b(-3.472,.361,.532,1.379,.481,.551,honey);
  b(-3.472,.842,.533,1.438,.046,.583,porcelain,stone);
  emit('inDish',-3.472,.888,.548,.574,.145,.423,porcelain,china);
  cyl(-3.474,.888,.324,.04,.267,steel);b(-3.474,1.133,.402,.047,.053,.199,steel,metal);
  b(-3.472,1.159,.247,1.337,1.014,.085,walnut);
  b(-3.472,1.203,.296,1.239,.922,.016,mist,metal);
  lit(-3.472,2.193,.31,1.229,.071,.042,lamp,2.14);
  b(-2.372,.057,.362,.509,.796,.24,paper,china);
  emit('inPot',-2.372,.027,.672,.415,.381,.612,porcelain,china);
  emit('inSeat',-2.372,.397,.66,.449,.067,.638,oat,china);
  for(const x of [-4.743,-4.032]){
    b(x,.025,3.576,.692,.867,.704,porcelain,metal);
    b(x,.748,3.213,.634,.109,.026,steel,metal);
    emit('inSeat',x,.151,3.201,.531,.53,.104,ink,metal);
    emit('inSeat',x,.207,3.149,.419,.419,.067,blue,metal);
  }
  b(-4.384,.892,3.579,1.483,.057,.769,honey);
  for(let j=0;j<3;j++)emit('inSeat',-4.349,.949+j*.091,3.491,.44,.095,.445,[paper,duck,rose][j],linen);
  K.bottle(-4.936,.949,3.662,blue);K.bottle(-4.752,.949,3.616,green,.816);
  K.plant(-5.669,0,3.472,.866,olive);
}

function loft(U){
  const {b,cyl,emit}=U;
  // The daybed overlooks the garden. Sleeve bins and speakers sit
  // below the second sill, opposite the prints above the stairs.
  b(4.208,0,3.432,2.749,.261,.946,walnut);
  for(let i=0;i<4;i++){
    const x=3.221+i*.658;
    b(x,.042,2.939,.625,.183,.054,honey);
    b(x,.137,2.9,.166,.026,.028,bronze,brass);
  }
  emit('inSeat',4.214,.26,3.391,2.796,.233,.989,rust,linen);
  for(let j=0;j<4;j++)emit('inPillow',3.231+.657*j,.461,3.688,.625,.544,.319,[sun,wine,olive,rose][j],linen,.117*(j-2));
  emit('inPillow',3.309,.503,3.328,.52,.416,.24,duck,linen,-.461);
  b(3.797,.008,1.774,3.278,.02,2.124,sand,linen);
  for(let i=0;i<10;i++)b(2.316+i*.323,.028,1.774,.078,.006,2.105,i%3?paper:rust,linen);
  U.table(3.813,1.836,.465,.815);
  U.plant(5.641,0,1.152,.892,olive);
  U.pendant(2.919,1.746,3.583,H,0);
  b(1.23,0,3.69,2.191,.068,.491,walnut);
  for(let i=0;i<3;i++)b(1.23,.068+i*.397,3.677,2.307,.054,.542,honey);
  for(let j=0;j<=4;j++)b(.095+j*.566,.12,3.677,.044,.742,.54,walnut);
  for(let j=0;j<3;j++)for(let k=0;k<2;k++){
    const x=.149+j*.566;
    for(let i=0;i<10;i++)b(x+i*.048,.122+k*.397,3.592,.036,.323,.322,U.pick([blue,paper,wine,olive,rust,duck]),linen);
  }
  for(const x of [.337,2.145]){
    b(x,.916,3.584,.371,.527,.291,walnut);
    for(const [v,w] of [[.078,.243],[.36,.103]])emit('inSeat',x,.916+v,3.427,w,w,.057,ink,metal);
  }
  b(1.226,.916,3.663,.864,.114,.467,ink,metal);
  cyl(1.157,1.032,3.657,.387,.04,steel);cyl(1.157,1.072,3.657,.353,.012,ink);cyl(1.157,1.086,3.657,.116,.004,sun);
  b(1.433,1.137,3.646,.027,.021,.291,bronze,brass,.493);
  U.print(-1.347,1.055,1.292,1.321,.996,olive,PI/2,0);
  U.print(-1.347,1.107,-.047,.623,.882,rose,PI/2,1);
}
