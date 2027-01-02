// Shared wet room. Shower fittings stay on the west wall so the turning
// space remains continuous across the 46 mm roll-over tray.
const {PI,sin,cos}=Math;
export function daybook(K){
 const {b,cyl,emit,shot,src,finish,lamp}=K;
 const {plaster,metal,glow,linen,wood,brass,tile,china}=K.mats;
 const {peach,gilt,tea,pale,sand,steel,ivory,sun,amber,cedar,ink,azure,night,sea,madder,indigo}=K.palette;
 const salt=[.687,.698,.629],bone=[.775,.749,.645],copper=[.498,.232,.086],smoke=[.035,.062,.071],chalk=[.601,.604,.528],pool=[.063,.251,.233];
 const limestone=tile|128;
 b('bath floor',4.10,6.51,6.98,9.95,0,.009,[.401,.448,.389],limestone);
 b('bath ceiling',4.10,6.51,6.98,9.95,3.407,3.5,ivory,plaster);
 finish(src('bath north'),plaster,chalk);
 finish(src('bath return',0),plaster,chalk);
 finish(src('bath return',1),plaster,chalk);
 for(const [Y,T,c] of [[.009,.169,night],[.169,1.363,pool],[1.363,1.397,copper],[1.397,3.407,salt]]){
  const m=Y===1.363?brass:Y===1.397?plaster:tile;
  b('sea wall',4.1,4.132,6.98,9.95,Y,T,c,m);
  b('south return',4.132,6.51,9.914,9.95,Y,T,c,m);
  b('north return',4.132,6.51,6.98,7.005,Y,T,c,m);
 }
 // Hand-set mosaic band in the shower. Continuous backing, recessed
 // mortar seams with alternating glazed tiles on the exposed face.
 for(let i=0;i<12;i++){
  const z=7.021+i*.231;
  b('glazed frieze',4.132,4.14,z,z+.221,1.419,1.617,i%3?sea:azure,tile);
  emit('decal','disc',4.142,z+.11,1.508,.073,.004,.073,i%3?sand:ivory,china,PI/2);
 }
 b('bath tray',4.34,5.37,7.12,8.08,.009,.055,[.643,.638,.547],limestone,src('shower tray'));
 b('shower slot',4.431,4.496,7.222,7.982,.055,.059,ink,metal);
 for(let j=0;j<15;j++){
  const z=7.232+j*.049;
  b('perforated drain',4.434,4.492,z,z+.026,.059,.062,steel,metal);
 }
 for(const Y of [1.057,1.925])b('pipe clamp',4.132,4.221,7.525,7.58,Y,Y+.046,steel,metal);
 for(const z of [7.405,7.697]){
  b('mixer stem',4.132,4.239,z-.027,z+.027,.944,.998,steel,metal);
  emit('valve','disc',4.289,z,.932,.077,.034,.077,z<7.55?madder:indigo,metal,PI/2);
 }
 b('mixer',4.239,4.272,7.349,7.757,.944,.998,steel,metal);
 cyl('shower riser',4.237,7.552,.998,.032,1.206,copper,brass);
 b('gooseneck',4.221,4.737,7.535,7.569,2.204,2.232,copper,brass);
 cyl('shower stem',4.709,7.552,2.131,.032,.073,gilt,brass);
 cyl('rain head',4.709,7.552,2.105,.296,.026,steel,metal);
 cyl('spray disc',4.709,7.552,2.098,.275,.007,smoke,metal);
 for(let j=0;j<12;j++)cyl('nozzle',4.709+.103*cos(j*PI/6),7.552+.103*sin(j*PI/6),2.092,.016,.006,steel,metal);
 b('shower shelf',4.208,4.709,7.005,7.144,1.151,1.196,night,metal);
 function pump(x,z,y,h,c){
  cyl('bottle',x,z,y,.078,h-.061,c,china);
  cyl('stopper',x,z,y+h-.061,.042,.025,ink,metal);
  cyl('soap stem',x,z,y+h-.036,.019,.024,steel,metal);
  b('pump',x-.016,x+.061,z-.013,z+.013,y+h-.012,y+h,ink,metal);
 }
 pump(4.323,7.074,1.196,.26,indigo);pump(4.461,7.074,1.196,.207,sand);
 // The old placeholder occupied the corner beside the door. Replan all
 // three services on the south wall to clear the jamb and allow a seated
 // user to face the open wet-room floor. 763 mm clear between casework.
 b('cistern',5.125,5.548,9.756,9.914,.009,.883,salt,china,src('toilet'));
 b('cistern cap',5.116,5.557,9.736,9.914,.883,.911,bone,china);
 cyl('flush',5.331,9.82,.911,.065,.006,steel,metal);
 b('bowl anchor',5.316,5.356,9.745,9.756,.212,.238,salt,china);
 emit('toilet bowl','inStool',5.336,9.506,.009,.352,.478,.365,bone,china);
 emit('seat rim','inStool',5.336,9.488,.374,.361,.467,.024,smoke,china);
 emit('lid','inStool',5.336,9.488,.398,.365,.469,.038,bone,china);
 // A short strip of enamel pegs opposite holds the printmaker's work apron.
 b('apron rail',5.763,6.424,7.005,7.071,1.743,1.812,peach,wood);
 for(let j=1;j<3;j++){
  const x=5.65+j*.268;
  b('peg',x-.015,x+.015,7.071,7.182,1.757,1.783,gilt,brass);
  if(j===1)continue;
  const col=j===2?indigo:madder;
  b('apron loop',x-.026,x+.026,7.092,7.112,1.553,1.757,sand,linen);
  b('apron bib',x-.083,x+.083,7.092,7.112,1.265,1.553,col,linen);
  b('apron skirt',x-.151,x+.151,7.092,7.112,.796,1.265,col,linen);
  b('twine',x-.151,x+.151,7.112,7.119,1.223,1.248,sand,linen);
  b('tool pocket',x-.119,x+.092,7.112,7.119,.971,1.087,j===2?azure:peach,linen);
 }
 // The towel is in two layers over a real bar. The short tail shows its
 // dyed hem. A second, narrow rail holds the printed washcloth.
 for(const z of [8.228,8.919])b('towel stand',4.132,4.216,z-.013,z+.013,1.167,1.192,gilt,brass);
 b('rail',4.216,4.243,8.207,8.941,1.167,1.192,gilt,brass);
 for(const [a,t,c] of [[8.294,8.609,ivory],[8.675,8.862,madder]]){
  b('towel tail',4.199,4.216,a,t,.823,1.192,c,linen);
  b('towel face',4.243,4.266,a,t,.54,1.192,c,linen);
  b('towel fold',4.199,4.266,a,t,1.192,1.21,c,linen);
  for(const y of [.567,.614])b('dyed border',4.266,4.27,a,t,y,y+.017,indigo,linen);
 }
 // Laundry front faces north. Keep the 0.75 m service footprint.
 b('washer housing',4.198,4.948,9.14,9.80,.009,.857,bone,metal,src('washer'));
 b('laundry worktop',4.179,4.967,9.122,9.852,.857,.91,peach,wood);
 b('washer control',4.209,4.937,9.115,9.14,.697,.83,steel,metal);
 b('soap drawer',4.249,4.448,9.104,9.115,.734,.793,chalk,metal);
 b('wash timer',4.745,4.899,9.109,9.115,.726,.814,ink,metal);
 for(let j=0;j<4;j++)b('dial mark',4.764+j*.023,4.776+j*.023,9.105,9.109,.757,.774,ivory,linen);
 for(const [j,[D,T,c,m]] of [[.506,.027,steel,metal],[.469,.009,ink,metal],[.375,.012,[.127,.236,.241],china],[.327,.005,smoke,china]].entries()){
  const z=[9.14,9.113,9.104,9.092][j];
  emit('washer hatch','disc',4.569,z-T/2,.379-D/2,D,T,D,c,m,PI);
 }
 emit('dial','disc',4.589,9.097,.715,.099,.036,.099,salt,metal,PI);
 for(let j=0;j<3;j++){
  const y=.91+.076*j;
  emit('folded aprons','inPillow',4.535,9.481,y,.417,.333,.076,[indigo,sand,sea][j],linen);
 }
 b('linen ledge',4.148,5.025,9.586,9.914,1.729,1.766,peach,wood);
 for(let j=0;j<3;j++){
  const x=4.252+j*.24,H=[.239,.283,.21][j];
  emit('jar','inJar',x,9.742,1.766,.18,.18,H,[azure,bone,madder][j],china);
  cyl('jar lid',x,9.742,1.766+H,.09,.021,walnutColor(),wood);
 }
 function walnutColor(){return [.169,.073,.034]}
 // Wall-hung vanity, cast bowl, escutcheon, projecting tap and a softly
 // tinted mirror. The light is fixed to a brass return above the glass.
 b('oak wash base',5.749,6.36,9.258,9.914,.17,.733,cedar,wood,src('basin'));
 b('stone counter',5.73,6.379,9.236,9.914,.733,.78,salt,limestone);
 for(const y of [.184,.458]){
  b('drawer slab',5.759,6.351,9.229,9.258,y,y+.263,peach,wood);
  b('brass pull',5.964,6.141,9.21,9.229,y+.192,y+.212,gilt,brass);
 }
 emit('glazed basin','inDish',6.052,9.491,.78,.508,.401,.14,[.921,.933,.819],china);
 cyl('waste',6.052,9.491,.8178,.061,.007,steel,metal);
 cyl('tap',6.048,9.804,.78,.038,.339,steel);
 b('tap neck',6.033,6.063,9.588,9.819,1.119,1.154,steel,metal);
 cyl('aerator',6.048,9.61,1.101,.028,.018,ink);
 pump(6.303,9.727,.78,.192,sea);
 b('brass bezel',5.73,6.378,9.858,9.914,1.251,2.221,gilt,brass);
 b('mirror',5.753,6.355,9.848,9.858,1.28,2.192,[.282,.434,.487],metal|128);
 b('light shelf',5.68,6.401,9.676,9.914,2.262,2.309,night,metal);
 b('wash lamp',5.71,6.371,9.695,9.779,2.221,2.262,sun,glow,src('ceiling strip',4),1.577);
 lamp('wash',5.968,9.63,2.192,3.64,[.964,.891,.789],4.21,.923,[-.119,-1,-.37],.384);
 lamp('wash switch',5.968,9.63,2.192,3.64,sun,4.527,.935,[-.119,-1,-.37],.384,4);
 lamp('ceramic return',5.416,8.637,1.526,3.872,sun,3.742,1.938,[0,1,0],.079);
 // Inside pull on the sliding leaf.
 finish(src('bath',4),wood,night,.615);
 for(const v of [8.692,9.202])for(const y of [.243,1.429])
  b('recessed panel',6.437,6.453,v,v+.46,y,y+.779,cedar,wood);
 b('bath pull',6.429,6.453,8.603,8.647,.94,1.193,gilt,brass);
 shot('Shower',5.788,7.91,1.563,4.535,8.497,1.432,85);
 shot('Bath',5.265,7.912,1.409,5.201,9.519,1.098,78);
 shot('Valve',5.141,8.272,1.415,5.726,7.087,.983,81);
}
