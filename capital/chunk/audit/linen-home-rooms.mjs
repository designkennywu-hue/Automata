// Full-size fixtures in the approved long room. Park all loose furniture
// on the window side of the 1.50 m route. Dimensions are in metres.
const {PI,sin,cos,hypot}=Math;
function folds({MESH,lay}){
 if(MESH.lnLinen)return;
 const F=[];
 const p=(u,v)=>{
  const b=.5-u;
  return [(.34+.035*(1-v))*cos(PI*10*u+.164*sin(PI*v))+.052*sin(PI*6*u),v,b*(1-.162*v)];
 };
 for(let i=0;i<50;i++)for(let j=0;j<4;j++){
  const P=[p(i/50,j/4),p((i+1)/50,j/4),p((i+1)/50,(j+1)/4),p(i/50,(j+1)/4)];
  const dir=[P[0][2]-P[1][2],0,P[1][0]-P[0][0]],N=dir.map(v=>v/hypot(...dir));
  F.push({P,N:Array(4).fill(N)},{P:P.slice().reverse(),N:Array(4).fill(N.map(t=>-t))});
 }
 lay('lnLinen',F);
}
export function rooms(K){
 folds(K);
 const {E,U,h,f,b,cyl,emit,lamp,shot,src,finish,patch}=K;
 const {metal,brass,wood,cast,plaster,glow,tile,parquet,china,linen}=K.mats;
 const {peach,gilt,tea,pale,sand,steel,ivory,sun,amber,cedar,ink,azure,night,sea,madder,indigo,putty}=K.palette;
 const matte=plaster,top=.009,ceiling=3.407,cream=[.783,.705,.567];
 const wax=[.285,.136,.067],oiled=[.319,.168,.084];
 const box=(label,j,k,...args)=>b(label,...args,src(j,k));
 // Boards over the long arm of the old shell. A change to pale tile
 // marks the boot and charging area. The witness lines keep their old pose.
 b('oak herringbone',6.65,E,3.92,12.48,0,top,[.393,.222,.119],parquet);
 b('lobby porcelain',4.10,6.45,12.398,14.38,0,.009,[.441,.395,.314],tile|128);
 b('porcelain at entry',6.65,9.88,12.48,13.075,0,.009,pale,tile|128);
 b('porcelain at bench',9.88,E,12.48,12.68,0,.009,pale,tile|128);
 b('porcelain at bay',6.65,7.32,13.075,14.125,0,.009,pale,tile|128);
 b('porcelain at bay',9.72,9.88,13.075,14.125,0,.009,pale,tile|128);
 b('porcelain return',6.65,9.88,14.125,14.47,0,.009,pale,tile|128);
 b('porcelain return',7.72,9.88,14.47,14.80,0,.009,pale,tile|128);
 b('tile corner',9.88,E,14.68,14.80,0,.009,pale,tile|128);
 b('concealed ceiling',6.65,E,3.92,14.80,ceiling,3.5,ivory,plaster);
 for(const z of [5.584,8.877,12.613]){
  b('soffit batten',6.65,E,z-.052,z+.052,3.329,ceiling,cedar,wood);
  b('soffit inlay',6.72,E-.184,z-.012,z+.012,3.322,3.329,gilt,brass);
 }
 finish(src('second return'),plaster,[.137,.244,.245]);
 // Cook run. A real opening in a honed worktop and a clear pipe chase.
 b('sink toe kick',6.689,7.154,9.991,12.159,top,.117,night,metal);
 box('wet carcass','cook',0,6.65,7.189,9.95,10.86,.117,.714,cedar,wood);
 b('dry carcass',6.65,7.189,10.86,12.20,.117,.872,cedar,wood);
 const marble=china|128;
 const l=6.811,L=7.161,n=10.067,N=10.713;
 box('honed counter','counter',0,6.65,7.28,N,12.2,.872,.920,[.711,.689,.602],marble);
 b('side of sink',6.65,7.28,9.95,n,.872,.920,[.711,.689,.602],marble);
 for(const [x,X] of [[6.65,l],[L,7.28]])b('sink surround',x,X,n,N,.872,.920,[.711,.689,.602],marble);
 b('basin base',l,L,n,N,.714,.725,steel,metal);
 for(const x of [l,L-.009])b('basin return',x,x+.009,n,N,.725,.920,steel,metal);
 for(const z of [n,N-.009])b('basin return',l+.009,L-.009,z,z+.009,.725,.920,steel,metal);
 cyl('drain',6.89,10.39,.725,.094,.005,ink);
 cyl('drain cap',6.89,10.39,.730,.063,.004,steel);
 cyl('mixer flange',6.722,10.396,.920,.067,.018,gilt,brass);
 cyl('tap riser',6.722,10.396,.938,.027,.319,gilt,brass);
 b('tap bridge',6.707,6.997,10.38,10.412,1.257,1.287,gilt,brass);
 cyl('tap spout',6.983,10.396,1.179,.026,.078,gilt,brass);
 b('tap lever',6.7355,6.832,10.388,10.404,.984,1.004,steel,metal);
 const face=(v,V,y,Y,color,drawer=false)=>{
  b('fitted door',7.189,7.222,v,V,y,Y,color,wood);
  const C=(v+V)/2;
  if(drawer){
   for(const z of [C-.085,C+.085])b('drawer post',7.222,7.241,z-.009,z+.009,Y-.077,Y-.057,gilt,brass);
   b('drawer pull',7.241,7.253,C-.101,C+.101,Y-.08,Y-.054,gilt,brass);
  }else{
   const z=v<10.40?V-.06:v+.06;
   b('cabinet pull',7.222,7.251,z-.014,z+.014,Y-.184,Y-.051,gilt,brass);
  }
 };
 face(9.955,10.397,.121,.867,azure);face(10.403,10.856,.121,.867,azure);
 for(const [y,Y] of [[.121,.389],[.395,.622],[.628,.867]])face(10.864,11.433,y,Y,azure,true);
 // Oven and charcoal glass on the two-zone induction hob.
 b('oven body',7.189,7.214,11.439,12.195,.121,.867,ink,metal);
 b('oven enamel',7.214,7.225,11.453,12.182,.139,.718,steel,metal);
 b('oven glass',7.225,7.233,11.509,12.126,.207,.594,[.034,.053,.063],china);
 for(const z of [11.526,12.111]){
  b('oven post',7.225,7.259,z-.011,z+.011,.644,.668,ink,metal);
  emit('oven dial','disc',7.232,z,.744,.082,.036,.082,steel,metal,PI/2);
 }
 b('oven handle',7.259,7.278,11.492,12.143,.64,.672,ink,metal);
 b('induction surface',6.767,7.246,11.47,12.147,.920,.933,ink,china);
 for(const v of [11.653,11.964])emit('induction ring','inHoop',6.96,v,.933,.268,.268,.002,steel,metal);
 for(let i=0;i<5;i++)b('induction controls',7.197,7.21,11.695+i*.049,11.715+i*.049,.933,.934,ivory,linen);
 b('tile splash',6.65,6.673,9.95,12.20,.920,1.713,[.621,.694,.604],tile);
 box('upper cupboard','upper cupboards',0,6.65,6.969,9.95,11.43,1.713,2.636,cedar,wood);
 for(let i=0;i<3;i++){
  const x=9.955+.492*i;
  b('upper door',6.969,6.996,x,x+.484,1.725,2.632,i===1?sea:azure,wood);
  b('top lip',6.996,7.008,x+.033,x+.451,1.745,1.763,gilt,brass);
 }
 b('hood stack',6.65,6.933,11.619,12.015,1.931,ceiling,steel,metal);
 b('hood',6.65,7.226,11.43,12.2,1.761,1.931,steel,metal);
 b('carbon filter',6.8,7.084,11.489,12.139,1.742,1.761,ink,metal);
 for(let j=0;j<8;j++)b('vent',6.845,7.05,11.553+j*.066,11.579+j*.066,1.732,1.742,steel,metal);
 b('hood lamp',7.119,7.167,11.498,12.117,1.748,1.761,sun,glow,undefined,1.91);
 b('under cabinet light',6.902,6.962,9.981,11.401,1.703,1.713,sun,glow,undefined,2.05);
 lamp('counter wash',7.011,10.794,1.581,1.81,sun,2.717,.375,[.006,-1,0],-.07);
 // Dining table and window bench, kept out of the kitchen aisle.
 const tableY=.759,A=8.816,B=9.563;
 box('dining top','dining',4,A,B,10.14,11.84,.711,tableY,[.492,.268,.126],wood);
 let leg=0;
 for(const u of [A+.065,B-.127])for(const v of [10.234,11.681])
  box('dining legs','dining',leg++,u,u+.062,v,v+.064,top,.711,cedar,wood);
 for(const u of [A+.073,B-.119])b('dining apron',u,u+.046,10.298,11.681,.628,.711,cedar,wood);
 for(const v of [10.237,11.687])b('dining apron',A+.127,B-.127,v,v+.052,.628,.711,cedar,wood);
 b('banquette plinth',9.672,10.122,10.204,11.793,top,.341,cedar,wood);
 for(const v of [10.61,11.392])emit('bench pad','inSeat',9.892,v,.341,.521,.771,.122,tea,linen);
 const chair=(label,u,v,angle)=>{
  const [L,R]=[sin(angle),cos(angle)];
  const put=(key,x,z,y,W,T,H,c,m=wood,mesh='box',slot)=>{
   emit(key,mesh,u+R*x+L*z,v-L*x+R*z,y,W,T,H,c,m,angle,.481,slot);
  };
  for(const s of [-.182,.182]){
   put('front leg',s,-.17,top,.037,.037,.394,wax);
   put('back post',s,.174,top,.037,.037,.879,wax);
  }
  put('seat rail',0,-.028,.403,.426,.359,.038,cedar,wood,'box',label);
  put('upholstered seat',0,-.026,.441,.408,.352,.061,tea,linen,'inSeat');
  for(let j=0;j<3;j++)put('curved back',0,.174,.729+j*.053,.327,.038,.044,peach);
 };
 chair(src('dining chair'),9.18,9.834,PI);
 chair(src('dining chair',1),9.18,12.132,.064);
 // Worktable, storage slides and an ash frame chair pushed aside.
 box('writing surface','desk',4,9.389,9.979,6.39,8.68,.685,.727,peach,wood);
 let feet=0;
 for(const u of [9.439,9.871])for(const v of [6.486,8.53])
  box('desk legs','desk',feet++,u,u+.057,v,v+.057,top,.685,wax,wood);
 b('desk apron',9.928,9.958,6.486,8.587,.555,.685,wax,wood);
 for(const v of [6.557,8.074]){
  b('drawer',9.425,9.898,v,v+.439,.515,.685,cedar,wood);
  b('drawer pull',9.407,9.425,v+.131,v+.307,.613,.629,gilt,brass);
 }
 chair(src('desk chair'),8.992,6.611,-PI/2);
 box('chair stretcher','desk back',0,8.8365,9.1435,6.5885,6.6335,.353,.403,cedar,wood);
 // Three loose seat and back pads on a continuous timber plinth.
 box('sofa plinth','sofa seat',0,7.063,9.477,4.337,5.104,.139,.289,cedar,wood);
 for(const u of [7.158,8.27,9.375])for(const v of [4.413,5.019])cyl('sofa foot',u,v,top,.081,.13,wax,wood);
 box('sofa back','sofa back',0,7.106,9.434,4.337,4.401,.289,.937,oiled,wood);
 for(const [j,u] of [7.231,9.192].entries()){
  const x=j?9.395:7.145;
  box('arm rail','arm',j,x-.057,x+.057,4.403,5.095,.289,.613,cedar,wood);
  emit('padded arm','inSeat',x,4.75,.613,.198,.79,.104,madder,linen);
 }
 for(const u of [7.584,8.27,8.956]){
  emit('bolster','inPillow',u,4.537,.289,.679,.265,.706,[.487,.108,.047],linen);
  emit('sofa cushion','inSeat',u,4.903,.289,.677,.453,.193,madder,linen);
 }
 // Curtain pairs are parked outside the clear rectangle at the desk.
 for(const [left,right] of [[6.143,8.958],[10.038,12.839]]){
  b('drape track',10.067,10.139,left-.109,right+.113,3.244,3.303,peach,wood);
  for(const z of [left,right]){
   b('drape bracket',10.048,E,z-.045,z+.045,3.303,3.329,cedar,wood);
   emit('pleated linen','lnLinen',10.104,z,z>12?.49:.147,.171,.303,z>12?2.754:3.097,[.698,.536,.307],linen);
  }
 }
 // Main light points serve separate tasks. The room already has five
 // night rows. Retain those slots rather than accumulating generic strips.
 function pendant(x,z,H,D,j){
  const top=H+D*.575;
  cyl('ceiling rose',x,z,ceiling-.057,.139,.057,ink);
  cyl('cloth cable',x,z,top,.017,ceiling-.057-top,ink);
  emit('spun shade','inShade',x,z,H,D,D,D*.575,j?night:peach,j?metal:brass);
  cyl('rolled rim',x,z,H-.016,.996*D,.016,gilt,brass);
  emit('pendant lens','cyl',x,z,H-.041,.796*D,.796*D,.025,sun,glow,0,2.41);
 }
 pendant(9.184,10.727,2.168,.581,1);
 pendant(9.184,11.43,2.313,.403,0);
 b('ceiling wash rail',7.23,7.29,9.714,12.319,3.331,ceiling,night,metal);
 for(const v of [10.1,11.937]){
  cyl('downlight rim',7.26,v,3.248,.153,.083,ink);
  cyl('downlight',7.26,v,3.241,.123,.007,sun,glow);
 }
 box('ceiling brightness','ceiling strip',7,7.247,7.273,10.254,11.804,3.323,3.331,sun,glow);
 lamp('dining pools',9.184,10.96,2.027,3.311,sun,9,.776,[0,-1,0],.172,7);
 lamp('eating light',9.175,11.025,2.021,3.218,sun,3.23,.718,[0,-1,0],.122);
 lamp('cooker',7.341,11.083,3.118,4.028,sun,11.65,.544,[-.264,-1,0],-.281);
 // Recessed track and a concealed grazing lamp define the long wall.
 b('living track',7.133,9.761,5.055,5.16,3.337,ceiling,night,metal);
 box('display wash','ceiling strip',5,7.214,9.685,5.073,5.142,3.324,3.337,sun,glow);
 b('office stem',8.434,8.527,6.025,8.564,3.338,ceiling,peach,wood);
 box('office wash','ceiling strip',6,8.449,8.517,6.117,8.477,3.326,3.338,sun,glow);
 lamp('inside daylight',8.617,7.341,3.211,5.295,[.964,.909,.794],10.38,.95,[.1,-1,0],-.355);
 lamp('picture',8.345,5.069,3.172,4.814,sun,11.666,.865,[0,-1,-.467],-.20,5);
 lamp('studio',8.478,7.732,3.212,4.824,sun,12.636,.799,[.383,-1,0],-.14,6);
 lamp('colour',8.36,5.116,3.193,4.528,sun,7.98,.8,[0,-1,-.67],-.23);
 // Rubber mat, separate contact strips and a protected wall inlet.
 // Original shell gains 6.37 mm in the static vertex path. A 12 mm
 // pad and 14 mm perimeter clear it in both graphics and collision.
 for(const [i,row] of f.records.entries())if(row[0]==='parking')patch(f.start+i,5,[.014]);
 b('rubber charging pad',7.344,9.696,13.099,14.101,0,.012,night,metal);
 for(let j=0;j<2;j++){
  const z=13.36+j*.393;
  b('inductive rib',7.503,9.52,z,z+.091,.012,.014,gilt,brass);
 }
 b('dock wall',7.88,9.766,14.739,14.80,.009,2.277,azure,plaster);
 b('dock skirting',7.88,9.766,14.708,14.739,.009,.117,ink,metal);
 b('dock battery',8.872,9.451,14.662,14.739,.268,.799,ivory,metal);
 for(let j=0;j<6;j++)b('charge slot',8.902+j*.043,8.917+j*.043,14.653,14.662,.486,.766,ink,metal);
 for(const x of [9.208,9.346])emit('power socket','disc',x,14.648,.445,.102,.028,.102,ink,metal,PI);
 b('power conduit',9.059,9.111,14.659,14.708,.009,.268,ink,metal);
 b('pad feed',9.059,9.111,14.125,14.659,.009,.023,gilt,brass);
 b('charge indicator',8.901,9.421,14.653,14.662,.339,.359,[.446,1,.713],glow,undefined,1.717);
 b('dock brass strip',7.88,9.766,14.71,14.739,2.277,2.308,gilt,brass);
 K.stencil('painted bay','8A',8.738,1.157,14.739,.557);
 b('dock lamp',8.173,9.239,13.554,13.682,3.327,ceiling,night,metal);
 box('dock diffuser','ceiling strip',8,8.192,9.213,13.574,13.661,3.311,3.327,sun,glow);
 lamp('charge light',8.469,13.556,3.121,4.43,sun,12.696,.85,[0,-1,.24],-.18,8);
 // Previous blocks at the edge are now storage and a changing seat.
 box('boot rack','shoes',0,6.65,7.72,14.47,14.80,.009,1.012,cedar,wood);
 for(let i=0;i<2;i++)b('boot doors',6.671+i*.52,7.184+i*.52,14.446,14.47,.092,.979,tea,wood);
 box('bench base','bench',0,9.88,E,12.68,14.68,0,.351,cedar,wood);
 emit('bench seat','inSeat',10.069,13.68,.351,.282,1.972,.11,sea,linen);
 shot('Dock',8.062,12.199,1.755,8.73,14.16,.637,79);
 shot('Cook',8.116,11.552,1.544,6.836,11.085,1.191,87);
 shot('Sofa',7.732,7.409,1.57,8.349,4.031,1.352,65);
}
