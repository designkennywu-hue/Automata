// A redundant observation office on the raised apron, east of Operations.
// Public deliveries stop in the equipment room. The landing above gives
// independent access to the observation gallery and a one-person rental.
import {frame} from './room-sites.js';
import {register} from './property.js';
import {stairs} from './public-halls.js';
import {kit,wood,parquet,linen,brass,stone,tile,metal,china,ink,walnut,honey,bronze,
  green,blue,lamp,steel,paper,mist,porcelain,rust,shade} from './room-kit.js';

// Keep the rear return in place, but give the front landing 14 cm more
// depth so a machine leaving the second flight can stop before the sill.
const {PI}=Math, upper=3.4, start=7.406, heel=1.237, turn=-1.377, run=heel-turn, landing=2.274,
  left=1.975,right=3.525, floor=330.179;
const render=[.494,.464,.385],rail=[.072,.104,.109], cream=[.757,.68,.514],
  zinc=[.29,.355,.339], enamel=[.075,.179,.162], red=[.473,.076,.028],
  cloth=[.151,.255,.279], night=[.059,.097,.128],ochre=[.891,.405,.044];

function approach(K){
  const {b,emit,lit,cyl}=K;
  // White boundary of the pedestrian strip from the Ops crossing.
  // The far edge stops short of the apron drainage break.
  for(const s of [-1,1]){
    b(6.04-s*.513,-.171,11.85+s*.964,11.794+s*1.03,.005,.084,cream,stone);
    b(s*.943,-.171,8.503-s*.482,.079,.005,6.688-s*.964,cream,stone);
    for(let j=0;j<2;j++){
      const z=5.259+j*2.358;
      cyl(s*1.201,-.204,z,.261,.086,rail);
      cyl(s*1.201,-.119,z,.111,.883,ochre);
      for(let i=0;i<2;i++)cyl(s*1.201,.48+i*.147,z,.115,.064,rail);
    }
  }
  // Line outside the mail flap, independent of the main entrance.
  for(const x of [-1.76,-3.862])b(x,-.17,4.812,.065,.005,1.98,ochre,metal);
  for(let j=0;j<3;j++)b(-3.703+j*.85,-.171,5.802,.324,.005,.072,ochre,metal);
  emit('inRamp',0,-.186,4.33,1.996,.188,1.665,zinc,metal);
  for(const s of [-1,1]){
    b(s*1.366,.003,3.639,.142,2.671,.284,rail,metal);
    b(s*1.368,2.386,4.035,.127,.269,1.018,rail,metal);
    lit(s*1.363,2.365,4.116,.091,.026,.534,lamp,2.7);
  }
  b(0,2.657,4.064,3.024,.141,1.282,zinc,metal);
  b(0,2.589,4.715,3.037,.219,.054,red,metal);
  // Paired aviation-white bands are repeated at the flag side of the hatch.
  for(const x of [-1.312,-1.097,.928,1.144])b(x,2.593,4.745,.117,.212,.011,cream,metal);
  // Stencilled address, centred on the windward fascia.
  for(const x of [-.121,-.025,.116])b(x,2.627,4.747,.022,.141,.012,cream,metal);
  for(const y of [2.625,2.751])b(-.073,y,4.749,.119,.02,.012,cream,metal);
  b(.071,2.751,4.749,.112,.02,.012,cream,metal);
  b(1.384,1.358,3.799,.181,.289,.077,ink,metal);
  lit(1.381,1.54,3.841,.108,.027,.013,[.248,1,.632],1.85);
}

function shell(f,K){
  const {b,emit,cyl,lit}=K;
  b(0,-.31,0,9,.31,7,zinc,tile|64);
  b(0,0,-3.39,9,3.234,.22,render,stone);
  for(const s of [-1,1]){
    b(s*4.39,0,0,.22,3.234,6.56,render,stone);
    if(s>0)b(4.396,3.234,-.949,.208,.166,4.652,zinc,stone);
    b(s*4.554,-.236,0,.141,.582,7.113,steel,stone);
    for(const z of [-3.352,-.271,3.352]){
      b(s*4.55,.346,z,.205,2.87,.264,render,stone);
      b(s*4.571,2.941,z,.277,.296,.371,zinc,stone);
    }
    b(2.831*s,-.18,3.56,3.539,.532,.12,steel,stone);
    b(s*4.55,3.234,0,.1,.166,7,zinc,metal);
  }
  b(2.791,0,3.39,3.418,3.234,.22,render,stone);
  // Receiving flap passes through the wall, with separate inner and outer ledges.
  for(const [u,w] of [[-4.004,.992],[-1.6,1.038]])b(u,0,3.39,w,3.234,.22,render,stone);
  b(-2.813,0,3.39,1.39,1.047,.22,render,stone);
  b(-2.813,1.857,3.39,1.39,1.377,.22,render,stone);
  b(-2.813,1.014,3.405,1.526,.086,1.216,zinc,metal);
  b(-2.813,1.829,3.633,1.493,.126,.533,rail,metal);
  for(const s of [-1,1])b(-2.813+s*.694,1.097,3.451,.071,.74,.343,enamel,metal);
  b(-2.813,1.66,3.385,1.323,.181,.097,enamel,metal);
  lit(-2.807,1.806,3.737,.84,.023,.036,lamp);
  b(-2.813,1.835,3.903,1.476,.112,.031,red,metal);
  for(const x of [-3.371,-3.226])b(x,1.838,3.923,.081,.107,.012,cream,metal);
  f.mark('parcel hatch',-2.813,3.933,1.099);
  b(0,2.48,3.39,2.162,.754,.22,render,stone);
  b(0,2.357,3.422,2.283,.124,.247,rail,metal);
  for(const s of [-1,1])b(s*1.075,0,3.422,.079,2.359,.247,rail,metal);
  // Grooved lower plaster and weathered air intake on east side.
  for(const x of [-4.517,4.517]){
    b(x,.45,0,.04,.064,6.877,steel,stone);
    b(x,2.716,0,.04,.07,6.877,steel,stone);
  }
  b(-4.535,1.053,1.54,.146,1.462,2.168,rail,metal);
  for(let i=0;i<10;i++)b(-4.615,1.097+i*.139,1.536,.082,.067,2.086,i===8?steel:zinc,metal);
  for(const x of [-4.71,4.71]){
    cyl(x,-.146,-3.251,.11,6.657,zinc);
    for(const h of [.54,2.913,5.83])b(x,h,-3.25,.192,.085,.187,rail,metal);
  }
  // Return stair with half landing, leaving the rest of the core open.
  b(1.164,0,-.894,.146,6.374,4.766,render,stone);
  for(const h of [0,upper]){
    b(1.164,h+2.431,2.386,.146,h?.543:.803,1.794,enamel,metal);
    for(const z of [1.514,3.231])b(1.164,h,z,.222,2.432,.09,enamel,metal);
  }
  stairs(f,K,right,0,heel,1.484,upper/2,run,-1);
  stairs(f,K,left,upper/2,turn,1.484,upper/2,run,1);
  // Seat the landing 50 mm inside the walls. The slab must not share
  // either exterior face with the render on the rear service elevation.
  b(2.674,1.535,(turn-3.33)*.5,3.312,.165,3.33+turn,zinc,tile|64);
  b(2.769,3.234,(3.5+heel)*.5,3.462,.166,3.5-heel,zinc,tile|64);
  b(-1.731,3.234,0,5.538,.166,7,honey,parquet);
  b(2.665,3.234,-3.39,3.254,.166,.22,render,stone);
  b(3.458,4.378,heel-.014,1.612,.057,.069,walnut);
  for(let i=0;i<10;i++)b(2.733+i*.162,upper,heel-.015,.025,.994,.026,rail,metal);
  b(2.851,2.929,2.32,1.449,.303,.147,rail,metal);
  lit(2.851,2.904,2.322,1.336,.026,.129,lamp,2.14);
}

function lookout(K){
  const {b,cyl,lit}=K;
  // Strips of daylight above a low, insulated timber knee wall.
  // Lower shades screen the berth. The north side opens onto the gallery.
  function bay(offset,width,side,count,blind){
    const part=(u,y,v,w,h,d,c,m=metal)=>side
      ?b(-v-1,upper+y,u,d,h,w,c,m):b(u,upper+y,v,w,h,d,c,m);
    part(offset,0,3.391,width,.827,.218,enamel);
    part(offset,.032,3.269,width,.759,.029,honey,wood);
    part(offset,.803,3.374,width,.079,.366,walnut,wood);
    part(offset,2.573,3.39,width,.401,.22,enamel);
    part(offset,2.11,3.402,width,.055,.108,rail);
    for(let i=0;i<=count;i++){
      const x=offset+width*(i/count-.5);
      const w=i===0||i===count?.093:.052;
      part(x,.866,3.397,w,1.726,.127,rail);
      if(i===count)continue;
      const step=width/count;
      part(x+step/2,2.474,3.239,step-.025,.096,.117,bronze,brass);
      if(side?i>2:i!==blind&&i!==blind+1)continue;
      const l=side?(i===2?.454:1.549):(i===blind?.716:.348),shade=side?cloth:cream;
      part(x+step/2,2.468-l,3.221,step-.073,l,.032,shade,linen);
      part(x+step/2,2.437-l,3.221,step-.057,.037,.049,walnut,wood);
    }
  }
  bay(-1.231,6.538,false,6,4);
  bay(4.16,.68,false,1,3);
  // East side uses the same forged frame turned out one metre farther.
  bay(0,6.56,true,6);
  b(0,upper,-3.39,9,2.974,.22,render,stone);
  b(4.39,upper,0,.22,1.452,6.56,render,stone);
  b(4.39,upper+1.452,-.807,.22,1.522,4.946,render,stone);
  b(4.39,upper+2.406,2.473,.22,.568,1.616,render,stone);
  b(4.39,upper+1.444,2.473,.125,.969,.056,rail,metal);
  b(4.39,upper+1.9,2.473,.125,.056,1.616,rail,metal);
  b(2.929,upper+2.479,3.393,1.782,.495,.22,enamel,metal);
  for(const x of [2.037,3.821])b(x,upper,3.403,.12,2.497,.222,rail,metal);
  // Field balcony on the airfield elevation. The rail leaves a clear
  // sightline above 1.06 m for an operator seated at the old plotting desk.
  b(0,3.234,4.251,9.25,.166,1.5,zinc,metal);
  b(0,3.208,5.013,9.321,.22,.124,rail,metal);
  for(let i=-4;i<=4;i++)b(i*1.141,upper,4.966,.067,1.041,.067,rail,metal);
  for(const h of [.112,.442,.712,1.029]){
    b(0,upper+h,4.965,9.216,h>1?.059:.033,.046,rail,metal);
    for(const s of [-1,1])b(s*4.561,upper+h,4.238,.048,h>1?.059:.033,1.476,rail,metal);
  }
  for(const s of [-1,1]){
    b(s*4.579,-.182,4.851,.169,3.418,.182,enamel,metal);
    b(s*4.579,-.19,4.851,.312,.559,.312,zinc,stone);
    b(s*4.579,2.942,4.22,.219,.319,1.574,rail,metal);
    b(s*4.573,3.431,3.455,.174,2.946,.197,zinc,metal);
  }
  b(0,6.374,0,10.104,.135,8.434,cream,stone);
  b(0,6.508,0,10.186,.172,8.494,enamel,metal);
  b(0,6.68,0,10.22,.07,8.507,zinc,metal);
  for(let i=-4;i<=4;i++)b(i*1.049,6.268,.008,.072,.108,8.339,honey);
  for(const s of [-1,1])b(s*4.456,2.955,3.452,.207,.314,.421,zinc,metal);
  // Roof vent and striped weather mast.
  b(-2.268,6.749,-1.987,2.451,.58,1.334,zinc,metal);
  b(-2.268,7.327,-1.987,2.556,.087,1.411,rail,metal);
  for(let i=0;i<4;i++)b(-2.268,6.82+i*.122,-1.303,2.184,.051,.045,rail,metal);
  cyl(2.351,6.749,1.527,.673,.311,zinc);
  for(let i=0;i<6;i++)cyl(2.351,7.057+i*.418,1.527,.117-i*.006,.419,i%2?cream:red);
  for(const v of [.942,2.112]){
    b(2.351,8.72,v,.119,.064,1.169,rail,metal);
    cyl(2.351,8.545,v,.065,.84,steel);
  }
  cyl(2.351,9.562,1.527,.233,.155,rail);
  lit(2.351,9.717,1.527,.132,.147,.13,[1,.09,.024],3.25);
}

function equipment(f,K){
  const {b,cyl,lit,books,screen,mug,emit}=K;
  for(const x of [-2.534,.214]){
    b(x,3.092,.146,.212,.143,3.599,rail,metal);
    lit(x,3.066,.146,.148,.027,3.337,[.782,.924,1],2.445);
  }
  // A logging desk and physical shift cards below the weather display.
  b(-2.902,.872,-2.783,2.668,.074,.86,honey);
  for(const x of [-3.84,-1.977]){
    b(x,.054,-2.866,.642,.819,.688,enamel,metal);
    for(let j=0;j<3;j++){
      const y=.137+j*.224;
      b(x,y,-2.508,.593,.211,.044,cloth,metal);
      b(x,y+.133,-2.467,.189,.027,.057,bronze,brass);
    }
  }
  b(-2.924,1.527,-3.195,2.386,.854,.137,rail,metal);
  b(-2.924,1.565,-3.114,2.288,.757,.044,night,metal);
  // Two time-series strips on the analogue logger. A moving window is
  // implied by the cursor and differences between the last two readings.
  for(const y of [1.666,1.973])for(let i=0;i<18;i++){
    const v=.093+.061*Math.sin(i*.721+y*17)+K.roll()*.069;
    lit(-3.921+i*.085,y+v,-3.083,.074,.016,.022,i>14?lamp:[.219,.83,.652],1.57);
  }
  for(let i=0;i<5;i++)b(-2.11,1.654+i*.135,-3.078,.381,.035,.029,i%2?rust:mist,metal);
  screen(-3.196,.946,-2.876,.714);
  books(-2.369,.946,-2.974,4,true);
  mug(-3.941,.946,-2.584,red);
  f.mark('weather log',-2.646,-2.354,.946);
  b(-.627,1.416,-3.214,1.372,.921,.106,enamel,metal);
  for(let i=0;i<3;i++){
    const x=-1.044+i*.417;
    b(x,1.55,-3.142,.328,.626,.042,i===2?mist:cream,linen);
    b(x,2.122,-3.107,.161,.104,.03,bronze,brass);
    for(let j=0;j<4;j++)b(x,1.64+j*.109,-3.118,.221,.016,.009,j===3?red:steel,linen);
  }
  // Replaceable relay modules plugged into a continuous overhead trunk.
  b(-3.832,2.771,-.185,.421,.187,5.023,rail,metal);
  for(let i=0;i<3;i++){
    const z=i*.872-1.269;
    b(-3.901,.084,z,.723,2.076,.804,zinc,metal);
    b(-3.512,.186,z,.078,1.877,.733,rail,metal);
    for(let j=0;j<5;j++){
      const y=.226+j*.36;
      b(-3.454,y,z,.074,.311,.669,j+i===4?enamel:steel,metal);
      lit(-3.409,y+.067,z+.204,.024,.028,.104,i+j===2?lamp:[.169,.712,.506],1.88);
      b(-3.411,y+.132,z-.127,.024,.096,.302,ink,metal);
      b(-3.392,y+.156,z-.131,.027,.052,.242,cream,linen);
      b(-3.383,y+.081,z+.031,.095,.177,.023,bronze,brass);
    }
    for(const s of [-1,1])cyl(-3.864,2.16,z+s*.165,.068,.623,s>0?red:rail);
  }
  f.mark('relay module',-3.333,-.395,1.05);
  // Shallow open locker opposite the sorter.
  b(.857,.047,-1.781,.453,2.306,2.37,enamel,metal);
  for(let i=0;i<3;i++){
    const v=-2.524+i*.743;
    b(.607,.21,v,.103,2.036,.703,shade(zinc,1.13),metal);
    for(let j=0;j<4;j++)b(.549,1.783+.082*j,v,.024,.035,.378,rail,metal);
    b(.546,1.491,v,.031,.121,.227,porcelain,china);
    b(.51,1.022,v-.182,.092,.188,.051,rail,metal);
  }
  f.mark('equipment locker',.492,-1.767,1.082);
  b(-3.274,.133,2.111,1.131,.568,.753,rail,metal);
  b(-3.273,.701,2.11,1.171,.063,.799,honey);
  b(-3.464,.765,2.064,.613,.441,.53,bronze,wood);
  b(-3.466,1.206,2.066,.109,.007,.53,cream,linen);
  b(-3.894,1.812,2.146,.638,.073,1.591,walnut);
  for(let j=0;j<2;j++)emit('inSeat',-3.927,1.886+j*.114,2.108,.473,.116,.761,j?red:cloth,linen);
}

function flat(f,K){
  const {b,cyl,lit,emit,bottle,mug,plant,pendant}=K, Y=upper;
  // Bed and chart drawers under the drawn east shades, adjacent to
  // the private washroom at the rear service drop.
  b(-3.069,Y+.041,-2.455,2.245,.331,1.442,walnut);
  for(let i=0;i<3;i++){
    const u=-3.743+i*.684;
    b(u,Y+.096,-1.714,.642,.22,.049,honey);
    b(u,Y+.229,-1.669,.186,.027,.066,bronze,brass);
  }
  emit('inSeat',-3.069,Y+.369,-2.454,2.233,.206,1.449,paper,linen);
  emit('inSeat',-2.923,Y+.519,-2.451,1.923,.19,1.484,cloth,linen);
  emit('inSeat',-2.426,Y+.647,-2.449,.421,.097,1.498,red,linen);
  for(let j=0;j<2;j++)emit('inPillow',-3.877,Y+.563,-2.798+j*.685,.455,.244,.649,cream,linen,.123-j*.236);
  b(-3.801,Y+1.32,-3.143,.127,.289,.23,bronze,brass);
  lit(-3.801,Y+1.291,-3.094,.13,.03,.17,lamp);
  b(-2.718,Y+1.527,-3.136,1.587,.06,.289,walnut);
  K.books(-3.361,Y+1.588,-3.124,7);
  plant(-2.231,Y+1.588,-3.095,.279,cream);
  f.mark('berth',-2.92,-1.692,Y+.572);
  // Cabinet on the long wall follows the glazing reveal and stops short of
  // both bed and terminal. Integrated raised sink, spout and single hob.
  b(-3.91,Y+.042,-.032,.657,.79,2.406,enamel,metal);
  for(let j=0;j<4;j++){
    const z=-.926+j*.596;
    b(-3.568,Y+.119,z,.049,.706,.571,j===3?zinc:honey,j===3?metal:wood);
    b(-3.524,Y+.719,z,.079,.031,.22,bronze,brass);
  }
  b(-3.916,Y+.835,-.032,.796,.059,2.469,cream,stone);
  b(-3.866,Y+.894,-.643,.571,.025,.658,rail,metal);
  cyl(-3.86,Y+.918,-.639,.394,.014,steel);
  cyl(-3.86,Y+.932,-.639,.291,.185,enamel);
  cyl(-3.86,Y+1.116,-.639,.296,.028,mist);
  b(-3.86,Y+1.142,-.639,.115,.046,.076,rail,metal);
  b(-3.854,Y+.896,.219,.528,.015,.566,steel,metal);
  b(-3.854,Y+.911,.219,.478,.008,.512,rail,metal);
  cyl(-4.184,Y+.902,.224,.044,.277,bronze,brass);
  b(-4.067,Y+1.157,.224,.273,.036,.035,bronze,brass);
  cyl(-3.941,Y+1.091,.224,.036,.065,bronze,brass);
  bottle(-4.066,Y+.895,.604,green,.685);
  mug(-3.795,Y+.896,.916,red);
  f.mark('counter sink',-3.624,.222,Y+.918);
  b(-1.857,Y+.003,.335,2.695,.012,1.796,cloth,linen);
  for(const u of [-3.077,-.636])b(u,Y+.015,.334,.05,.005,1.773,cream,linen);
  pendant(-1.447,Y+2.427,.264,Y+2.966,0);
  // Privacy partition and sliding door pocket, accessible from the rug.
  b(-1.797,Y,-2.077,.119,2.961,2.416,enamel,metal);
  for(const x of [-1.537,.824])b(x,Y,-.917,.487,2.974,.131,enamel,metal);
  b(-.356,Y+2.416,-.917,1.878,.558,.131,enamel,metal);
  b(-.361,Y+2.416,-.851,2.016,.074,.068,walnut);
  b(.847,Y+.078,-1.885,.428,.738,.758,honey);
  b(.83,Y+.815,-1.887,.485,.055,.811,steel,metal);
  emit('inDish',.811,Y+.867,-1.882,.419,.131,.614,porcelain,china);
  b(1.009,Y+1.156,-1.886,.039,.766,.662,mist,metal);
  lit(.951,Y+1.956,-1.886,.098,.03,.571,lamp);
  cyl(.98,Y+.869,-2.167,.034,.221,bronze,brass);
  b(.911,Y+1.064,-2.167,.153,.03,.03,bronze,brass);
  b(-.313,Y+.002,-2.12,2.824,.028,2.281,mist,tile);
  emit('inStool',-1.297,Y+.034,-1.404,.696,.39,.472,porcelain,china);
  emit('inStool',-1.297,Y+.425,-1.404,.709,.042,.489,cream,china);
  b(-1.623,Y+.382,-1.399,.201,.428,.539,porcelain,china);
  b(-1.065,Y+.034,-2.634,1.234,.038,1.109,zinc,tile);
  cyl(-1.063,Y+.072,-2.554,.094,.007,rail);
  cyl(-1.117,Y+.822,-3.21,.043,1.301,steel);
  b(-1.113,Y+2.102,-2.98,.044,.031,.483,zinc,metal);
  cyl(-1.113,Y+2.043,-2.765,.305,.063,mist);
  for(const x of [-1.207,-1.029])b(x,Y+.97,-3.123,.049,.103,.201,x<-1.1?red:blue,metal);
  b(-.182,Y+1.515,-3.149,.694,.047,.218,walnut);
  bottle(-.29,Y+1.562,-3.134,enamel,.744);bottle(-.08,Y+1.562,-3.113,red,.58);
  f.mark('washbasin',.594,-1.885,Y+.958);
  for(const u of [.218,.886])b(u,Y+1.166,-3.168,.034,.051,.221,bronze,brass);
  b(.552,Y+1.167,-3.061,.701,.049,.045,bronze,brass);
  b(.476,Y+.592,-3.039,.385,.64,.072,cloth,linen);
  b(.476,Y+.679,-2.998,.384,.049,.013,cream,linen);
}

function consoleDesk(f,K){
  const {b,cyl,lit,emit,mug,plant}=K,Y=upper,x=-2.059;
  b(x,Y+.719,2.793,3.184,.068,.867,honey);
  for(const s of [-1,1]){
    const u=x+s*1.256;
    b(u,Y+.082,2.805,.542,.638,.699,enamel,metal);
    for(let i=0;i<2;i++){
      b(u,Y+.126+i*.277,2.439,.48,.258,.051,shade(zinc,1.14),metal);
      b(u,Y+.28+i*.277,2.395,.116,.027,.055,bronze,brass);
    }
  }
  // Paired screens on the retained plotting table frame the direct view
  // through the airfield windows between them. Controls face the seated eye.
  for(const s of [-1,1]){
    const u=x+s*.523;
    b(u,Y+.787,2.899,.333,.027,.246,ink,metal);
    b(u,Y+.814,2.94,.064,.236,.071,steel,metal);
    b(u,Y+.957,2.896,.75,.418,.062,ink,metal);
    lit(u,Y+.983,2.858,.701,.361,.016,[.026,.089,.117],1.778);
    for(let i=0;i<5;i++){
      const y=Y+1.014+i*.065;
      if(s<0){
        lit(u-.266,y,2.846,.064,.012,.014,lamp);
        lit(u-.106,y,2.846,.164,.012,.014,[.551,1,.856]);
      }else{
        lit(u+.267,y,2.846,.068,.019,.014,i===2?lamp:[.551,1,.856]);
        lit(u-.064,y,2.846,.202+.194*K.roll(),.014,.014,[.551,1,.856]);
      }
    }
    b(x+s*.475,Y+.789,2.569,.27,.051,.23,rail,metal);
    cyl(x+s*.481,Y+.841,2.579,.024,.09,steel);
    cyl(x+s*.481,Y+.931,2.579,.068,.052,ink);
  }
  b(x,Y+.789,2.514,.445,.039,.158,rail,metal);
  for(let i=0;i<4;i++)b(x,Y+.828,2.452+i*.034,.384,.008,.025,steel,metal);
  mug(x+1.082,Y+.788,2.642,cream);
  plant(-3.427,Y+.79,2.97,.521,rust);
  const z=1.918;
  cyl(x,Y+.072,z,.083,.346,zinc);
  for(let i=0;i<3;i++)b(x,Y+.026,z,.656,.058,.058,rail,metal,i*PI/3);
  emit('inSeat',x,Y+.394,z,.534,.118,.556,night,linen);
  emit('inSeat',x,Y+.475,z-.227,.55,.311,.141,cloth,linen);
  for(const q of [-1,1]){
    b(x+.268*q,Y+.391,z,.034,.276,.061,rail,metal);
    b(x+.268*q,Y+.657,z,.061,.061,.369,rail,metal);
  }
  f.mark('operator desk',x,2.372,Y+.787);
}

function visits(w,f){
  f.route=[[0,start],[0,3.263],[0,1.452],[-.202,-.64],[-.229,-2.178]];
  f.upperFloor=upper;
  f.upperRoute=[[-.435,7.605,0],[0,3.263,0],[0,landing,0],[right,landing,0],
    [right,heel,0],[right,turn,upper/2],[right,-landing,upper/2],
    [left,-landing,upper/2],[left,turn,upper/2],[left,heel,upper],
    [left,landing,upper],[.36,2.25,upper],[-.772,1.49,upper]];
  const views={
    watchhouse:[0,start,1.65,0,-12,71],
    switchroom:[-.192,2.401,1.583,38,8,78],
    relay:[-1.587,.214,1.523,75,13,74],
    entryhall:[-.435,7.605,1.65,-10,-5,72],
    windowdesk:[-.772,1.49,upper+1.65,134,16,79],
    desk:[-2.059,1.984,upper+1.529,178,15,75],
    nightshift:[-2.273,.578,upper+1.411,16,15,76],
    watchgalley:[-1.373,.743,upper+1.53,68,13,69],
    watchbath:[-.326,-.135,upper+1.594,-2,17,77],
    watchtower:[-10.23,11.88,3.042,-40,-4,57],
    watchrail:[2.842,4.27,upper+1.617,126,6,79]
  };
  f.looks=[];
  for(const [key,[u,v,h,yaw,pitch,fov]] of Object.entries(views)){
    const [x,z]=f.at(u,v);
    const shot=w.shotsExtra[key]={x,y:f.y+h,z,dist:0,yaw:yaw+180,pitch,fov,
      mood:'day',indoor:v<3.48&&u>-4.5};
    w.walkSpots.push(shot);
    if(!f.keys.includes(key))f.looks.push({key,id:key});
  }
}

export function watchHouse(w,batches,first){
  const f=frame(399.52,floor,6282,PI);
  const S={type:'home',biome:'wall',offset:0,H:6.374,accent:enamel,
    wall:render,frontEdge:3.386,flip:1,variant:1};
  Object.assign(f,{type:'home',title:'Watch House · Signal flat',layout:'Upper flat and weather office',
    volume:{w:9,H:6.374,center:0,d:7,back:-3.5},keys:['watchhouse','switchroom','relay']});
  register(f,'wall',f.title,S);
  f.property.housing=['Watch House','Rent'];
  f.property.note='Relay racks and receiving hatch below · flight line desk above';
  const K=kit(f,38,S);
  approach(K);shell(f,K);lookout(K);equipment(f,K);flat(f,K);consoleDesk(f,K);
  for(const h of [0,upper]){
    const L=kit(f,1,S);
    for(const [u,v] of [[-2.43,1.94],[-2.643,-1.838],[2.977,2.344],[.178,-2.037]])
      L.point(u,2.498+h,v,4.847,h?[1,.742,.523]:[.827,.905,1],h?2.15:2.482);
    const lights=new Float32Array(L.lamps);
    if(h)(w.lampZones??=[]).push({x:f.x,y:f.y+h,z:f.z,volume:f.volume,local:f.local,lights});
    else f.lights=lights;
  }
  visits(w,f);
  delete f.mark;
  w.places.push([f.title,...f.at(0,start),'watchhouse']);
  w.interiors.push(f);
  for(const {mesh,near,rows} of K.groups.values()){
    w.draws.push({mesh,near,first:first/12,count:rows.length/12,x:f.x,y:f.y+3.248,z:f.z,r:18.53,tenant:true});
    batches.push(rows);first+=rows.length;
  }
  return first;
}
