// Linen, dyed at home. Three joined panels share every vertex at a
// colour transition. The tuck and loft are in the mesh, including the
// drop on each side, so the hem survives a grazing view at floor level.
const {min,max,sin,cos,hypot,PI,abs}=Math;
function quilts({MESH,lay}){
 if(MESH.lnLoft)return;
 const parts=[[],[],[]],m=32,n=34;
 const stations=[[-.5,.056],[-.497,.321],[-.478,.632],[-.459,.82]];
 const cross=[...stations,...Array.from({length:m+1},(_,i)=>[(i/m-.5)*.87,.882]),...stations.slice().reverse().map(([x,y])=>[-x,y])];
 const Q=cross.map(([x,y],i)=>Array.from({length:n+1},(_,j)=>{
  const t=j/n,a=i-4,b=a/m,q=Math.max(0,abs(x)-.433)*14;
  const crease=sin(42*x+4*t)+cos(13*x-19*t)+.47*sin(51*t-10*x);
  const loft=.017*crease+.011*sin(87*x+7*t)+.007*cos(71*t+4*x);
  const fold=Math.max(0,1-abs(j-2)/2),end=j===n||j===0;
  const dart=abs((max(0,min(m,a))%8)-4)-2;
  return [x+.0021*crease*q,y+loft+.075*fold-(end?.105:0)-(j===4||j===28?.021:0),
   t-.5+.0055*sin(24*x+t)+.015*dart*max(0,min(1,(j-13)/5,(28-j)/4))];
 }));
 const diff=(a,b)=>a.map((x,i)=>x-b[i]);
 function normal(a,b){
  const [x,y,z]=a,[u,v,w]=b,k=[y*w-z*v,z*u-x*w,x*v-y*u],d=hypot(...k);
  return k.map(r=>r/d);
 }
 const N=Q.map((row,i)=>row.map((q,j)=>normal(diff(row[min(n,j+1)],row[max(0,j-1)]),
   diff(Q[min(Q.length-1,i+1)][j],Q[max(0,i-1)][j]))));
 function close(P){parts[0].push({P,N:Array(4).fill(normal(diff(P[1],P[0]),diff(P[3],P[0])))})}
 // At the centre the underside rests on the sheet. The folded drops
 // hang outside the timber rail. Each exposed edge has a sewn return.
 function bottom(i,j){
  const [x,y,z]=Q[i][j],k=min(i,Q.length-1-i);
  return [x*(k===0?.972:k===1?.973:1),k===0?y:k===1?.313:.548,z];
 }
 for(let i=0;i+1<Q.length;i++)for(let j=0;j<n;j++){
  const corners=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]];
  const pattern=j<=3?1:j===17||j===24||j===29?2:j>18&&j<23?1:0;
  parts[pattern].push({P:corners.map(([i,j])=>Q[i][j]),N:corners.map(([i,j])=>N[i][j])});
  if(j===0)close([Q[i][j],Q[i+1][j],bottom(i+1,j),bottom(i,j)]);
  if(j===n-1)close([Q[i+1][n],Q[i][n],bottom(i,n),bottom(i+1,n)]);
  if(i===0)close([Q[i][j+1],Q[i][j],bottom(i,j),bottom(i,j+1)]);
  if(i===Q.length-2)close([Q[i+1][j],Q[i+1][j+1],bottom(i+1,j+1),bottom(i+1,j)]);
  close(corners.reverse().map(([a,b])=>bottom(a,b)));
 }
 ['lnLoft','lnFold','lnPiping'].forEach((k,j)=>lay(k,parts[j]));
}
export function rooms(K){
 quilts(K);
 const {b,emit,cyl,shot,src,E,lamp,finish}=K;
 const {metal,brass,wood,linen,jacket,china,glow,plaster,parquet}=K.mats;
 const {peach,gilt,tea,pale,sand,steel,ivory,sun,amber,cedar,ink,azure,night,sea,madder,indigo,putty}=K.palette;
 const sky=[.304,.471,.536],bone=[.77,.69,.552],saffron=[.791,.353,.061],walnut=[.168,.076,.031],flax=[.657,.576,.418];
 const lampPaper=[1,.79,.567];
 const rooms=[
  ['main',.2,5.33,.2,3.8,.53,.53,1.65,2.08,sea,indigo,sand],
  ['second',5.45,E,.2,3.8,8.41,.53,1.14,2.02,[.643,.209,.11],saffron,ivory],
  ['guest',.2,3.9,3.92,6.84,.55,4.28,1.1,2,indigo,sky,[.799,.266,.096]]
 ];
 for(const [index,[id,L,R,D,F,x,z,W,T,cloth,fold,stitch]] of rooms.entries()){
  const x0=x+W/2,X=x+W,Z=z+T;
  b(id+' ceiling',L,R,D,F,3.407,3.5,ivory,plaster);
  b(id+' floor',L,R,D,F,0,.009,index===2?[.478,.289,.142]:[.393,.222,.119],parquet);
  for(const u of [x+.049,X-.127])for(const v of [z+.077,Z-.156])b('bed foot',u,u+.078,v,v+.079,.009,.183,walnut,wood);
  b('bed frame',x-.012,X+.012,z,Z,.183,.276,cedar,wood,src(id+' bed'));
  b('bed bead',x-.012,X+.012,Z,Z+.012,.225,.252,peach,wood);
  b('cotton sheet',x+.019,X-.019,z+.005,Z-.006,.276,.502,bone,linen,src(id+' bed',1));
  const double=!index;
  for(const u of double?[x0-.383,x0+.383]:[x0]){
   emit('sleeping pillow','inPillow',u,z+.269,.502,double?.725:.784,.434,.169,ivory,linen,u>x0?-.042:.054);
  }
  for(const [i,key] of ['lnLoft','lnFold','lnPiping'].entries()){
   const h=.404;
   emit('hand dyed '+id,key,x0,(z+.529+Z-.014)/2,.502-.548*h,W*1.137,T-.543,h,[cloth,fold,stitch][i],linen);
  }
  const back=index===0?[.042,.153,.14]:index===1?[.403,.119,.061]:[.069,.113,.168];
  b('headboard',x-.041,X+.041,z-.103,z,.009,1.068,walnut,wood,src('ceiling strip',index));
  b('headboard rail',x-.049,X+.049,z-.106,z+.019,1.068,1.109,peach,wood);
  for(let j=0;j<(double?3:2);j++){
   const d=W/(double?3:2);
   emit('woven back','inSeat',x+(j+.5)*d,z+.012,.687,d-.012,.024,.346,back,linen);
  }
  const c=index===0?2.671:index===1?7.876:1.991;
  const Z0=z+(index===2?.316:.789);
  b('bedside',c-.199,c+.199,Z0-.207,Z0+.207,.009,.453,index===1?night:cedar,wood);
  b('night ledge',c-.211,c+.211,Z0-.213,Z0+.213,.453,.482,peach,wood);
  for(const y of [.031,.244]){
   b('drawer',c-.187,c+.187,Z0+.207,Z0+.224,y,y+.194,walnut,wood);
   b('drawer pull',c-.048,c+.048,Z0+.224,Z0+.239,y+.122,y+.134,gilt,brass);
  }
  const ling=index===0?'bedside paper lantern':index===1?'low reading dome':'suspended guest lantern';
  let y=1.14;
  if(index===2){
   cyl('guest rose',c,Z0,3.366,.172,.041,ink);
   cyl('plaited flex',c,Z0,2.425,.014,.941,ink);
   cyl('lamp top ferrule',c,Z0,2.378,.096,.047,gilt,brass);
   emit(ling,'inLantern',c,Z0,2.074,.379,.379,.304,peach,wood);
   emit('reed diffuser','cyl',c,Z0,2.048,.358,.358,.026,lampPaper,glow,0,1.695);
   y=2.007;
  }else{
   cyl('light base',c,Z0,.482,.201,.024,walnut,wood);
   cyl('brass stem',c,Z0,.506,.021,.373,gilt,brass);
   if(!index){
    cyl('paper lantern foot',c,Z0,.879,.295,.019,night,metal);
    emit(ling,'cyl',c,Z0,.898,.276,.276,.335,lampPaper,glow,0,1.414);
    cyl('paper lantern lid',c,Z0,1.233,.283,.017,walnut,wood);
    for(const dx of [-.141,.141])b('shade rib',c+dx-.005,c+dx+.005,Z0-.011,Z0+.011,.898,1.233,gilt,brass);
    y=.923;
   }else{
    emit('milk glass','cyl',c,Z0,.879,.327,.327,.009,lampPaper,glow,0,1.92);
    emit(ling,'inShade',c,Z0,.888,.367,.367,.155,indigo,metal);
    cyl('knurl',c,Z0,1.043,.039,.037,gilt,brass);y=.845;
   }
  }
  // The same fitting supplies a weak daytime pool and switches up at dusk.
  const aim=index===1?[.48,-1,0]:[0,-1,0];
  const radius=index===2?2.915:3.66;
  lamp(id+' reading',c,Z0,y,radius,sun,index===2?1.81:.847,.353,aim,index===1?.446:.026);
  lamp(id+' reading high',c,Z0,y,radius,sun,index===2?4.211:2.837,.374,aim,index===1?.446:.026,index);
  // Backscatter from the beds and windows. The upward lobe starts
  // below the table, well away from the overhead plaster.
  lamp(id+' return',c,Z0,.819,index===2?3.92:4.904,lampPaper,index===2?4.417:6.03,1.476,[0,1,0],.018);
  lamp(id+' sky',index===2?.573:index===1?7.221:3.111,index===2?5.729:.669,2.39,4.211,[.717,.796,.867],index===2?3.441:5.482,2.15,[0,-1,0],.006);
 }
 // Door rails and a relief collection separate the bedrooms. Keep the
 // bearing and all four sliding returns exactly as installed.
 finish(src('main return'),plaster,[.482,.567,.501]);
 finish(src('second return'),plaster,[.304,.449,.466]);
 finish(src('bedroom party wall'),plaster,[.632,.503,.313]);
 finish(src('third return',0),plaster,sea);finish(src('third return',1),plaster,sea);
 for(const [key,L,R,z,flip] of [['main',2.53,3.9,3.743,1],['second',6.75,8.02,3.743,-1]]){
  finish(src(key,4),wood,walnut,.22);
  b('top track',L,R,z,z+.057,2.36,2.412,gilt,brass);
  const l=flip>0?R-.112:L+.055;
  b('sliding pull',l,l+.033,z-.018,z,.914,1.19,gilt,brass);
  for(let j=0;j<4;j++){
   const m=L+.11+j*.294;
   b('fluted panel',m,m+.249,z-.012,z,.156,2.181,j%2?cedar:peach,wood);
  }
 }
 // North and west window pelmets. The drapery hangs inside the sill,
 // stopping just above the fitted seat cushions.
 for(const c of [3.238,7.176]){
  b('reed blind rail',c-1.189,c+1.189,.20,.38,2.76,2.876,walnut,wood);
  for(let i=0;i<6;i++)b('raised reed blind',c-1.084,c+1.084,.257,.301,2.76-(i+1)*.034,2.76-i*.034,i%2?sand:peach,wood);
  for(const sign of [-1,1])emit('window fold','lnLinen',c+sign*.98,.313,.548,.143,.24,2.212,flax,linen,PI/2);
 }
 b('east shade',E-.164,E,1.332,3.732,2.75,2.846,walnut,wood);
 for(const z of [1.523,3.506])emit('sun screen','lnLinen',E-.097,z,.53,.134,.256,2.22,sky,linen);
 b('guest shade',.20,.368,4.317,6.586,2.764,2.843,peach,wood);
 for(const z of [4.49,6.42])emit('guest panel','lnLinen',.304,z,.532,.119,.27,2.232,bone,linen);
 for(const [i,[L,R]] of [[2.82,4.47],[5.61,6.93]].entries()){
  b('chest plinth',L+.033,R-.033,.518,1.013,.009,.087,walnut,wood);
  b('window chest',L,R,.50,1.017,.087,.453,i?sea:cedar,wood,src('low chest',i));
  b('polished top',L-.009,R+.009,.492,1.032,.453,.489,peach,wood);
  const dx=(R-L)/3;
  for(let j=0;j<3;j++)for(let k=0;k<2;k++){
   const x=L+j*dx,h=.092+k*.179;
   b('flat file',x+.009,x+dx-.009,1.017,1.045,h,h+.17,i?azure:walnut,wood);
   b('index frame',x+dx/2-.057,x+dx/2+.057,1.045,1.063,h+.063,h+.108,gilt,brass);
   b('index card',x+dx/2-.043,x+dx/2+.043,1.063,1.067,h+.072,h+.099,sand,linen);
  }
 }
 // Wardrobe storage with a drawer for rolled prints. The guest cabinet
 // faces the window-side guest bed across a short aisle.
 for(const [i,[x,X,d,D,y]] of [[.27,1.902,3.193,3.8,2.497],[8.26,9.87,3.196,3.80,2.36],[2.26,3.64,4.08,4.557,2.14]].entries()){
  const back=i!==2,t=back?d:D,c=(X-x)/3;
  b('wardrobe foot',x+.028,X-.028,d+.034,D-.034,.009,.093,walnut,wood);
  b('wardrobe carcass',x,X,d,D,.093,y,back?walnut:night,wood,back?undefined:src('guest wardrobe'));
  b('wardrobe overhang',x-.009,X+.009,d-.01,back?D:D+.01,y,y+.042,peach,wood);
  for(let j=0;j<3;j++){
   const l=x+j*c+.009,r=x+(j+1)*c-.009;
   // Main and second room wardrobes face north towards the beds.
   const lo=back?t-.022:t,hi=lo+.022;
   b('wardrobe stile',l,r,lo,hi,.514,y-.013,i===1?azure:i===2?peach:cedar,wood);
   const handle=j%2?l+.036:r-.058;
   b('inset bronze catch',handle,handle+.022,back?lo-.024:hi,back?lo:hi+.024,1.013,1.315,gilt,brass);
   b('wardrobe drawer',l,r,lo,hi,.119,.493,i===1?night:cedar,wood);
   b('drawer bar',l+.088,r-.088,back?lo-.017:hi,back?lo:hi+.017,.339,.361,gilt,brass);
  }
 }
 // A narrow, low-cut mat stays below 16 mm including the threshold.
 for(const [l,r,d,D,col] of [[2.62,4.727,1.721,3.354,[.325,.199,.106]],[7.125,8.096,1.758,3.15,azure],[1.919,3.131,5.181,6.608,[.675,.436,.175]]]){
  b('woven mat',l,r,d,D,.009,.013,col,linen);
  for(const z of [d+.079,D-.103])b('woven border',l+.03,r-.03,z,z+.024,.013,.015,sand,linen);
  for(const x of [l+.062,r-.092])for(let j=0;j<7;j++){
   const z=d+.139+j*(D-d-.315)/6;
   b('border running stitch',x,x+.03,z,z+.03,.013,.015,sand,linen);
  }
 }
 // Each of the three prints has its own plate, edition and proportions.
 // Relief faces point into the room. A sun and a fan of fine ink lines
 // sit over a pair of screened hill shapes on the first plate.
 function mount(x,z,y,W,H,c){
  b('print support',x-W/2,x+W/2,z,z+.034,y,y+H,walnut,wood);
  b('mount board',x-W/2+.023,x+W/2-.023,z+.034,z+.042,y+.023,y+H-.023,ivory,linen);
  b('colour field',x-W/2+.091,x+W/2-.091,z+.042,z+.048,y+.082,y+H-.082,c,linen);
 }
 mount(1.193,.2,1.493,1.402,.997,indigo);
 emit('paper moon','disc',1.019,.2495,2.013,.26,.003,.26,sand,linen);
 for(let i=0;i<5;i++)b('streak',1.31,1.692-.024*i,.248,.251,2.042+.04*i,2.05+.04*i,pale,linen);
 emit('harbour plate','lnHeadland',1.193,.252,1.577,1.218,.008,.422,sea,linen);
 emit('pine shore','lnValley',1.193,.258,1.577,1.218,.004,.323,[.037,.067,.093],linen);
 for(let j=0;j<3;j++){
  const x=8.605+.518*j,Y=1.557+[.12,0,.047][j];
  mount(x,.2,Y,.464,.893,[indigo,sea,madder][j]);
  emit('thrush plate','disc',x,.2495,Y+.489,.189,.003,.189,[saffron,bone,indigo][j],linen);
  for(let m=0;m<4;m++)b('proof line',x-.081,x+.081-.024*m,.248,.251,Y+.19+m*.04,Y+.207+m*.04,bone,linen);
 }
 mount(1.189,3.92,1.36,1.061,1.172,madder);
 emit('tangerine','disc',1.18,3.97,1.731,.607,.004,.607,ivory,linen);
 emit('core','disc',1.18,3.974,1.822,.425,.004,.425,saffron,linen);
 for(const x of [1.009,1.339])b('guest stamp',x,x+.044,3.968,3.972,1.502,1.549,night,linen);
 // Edition stacks and the two preparatory woodblocks on the low chests.
 for(const [x,u,n] of [[3.68,.778,4],[6.621,.821,3],[1.99,4.596,2]]){
  let y=x<2.1?.482:.489;
  for(let j=0;j<n;j++){
   const a=j%2?.062:-.036;
   for(const [t,H,c] of [[0,.007,[night,madder,saffron][j%3]],[.007,.036,pale],[.043,.006,indigo]])
    emit('proof stack','box',x,u,y+t,.298,.234,H,c,linen,a);
   y+=.049;
  }
  b('printing block',x-.101,x+.101,u-.08,u+.08,y,y+.022,cedar,wood);
  for(let k=0;k<5;k++)b('carved grain',x-.09,x+.056+k*.009,u-.064+k*.025,u-.054+k*.025,y+.022,y+.026,ink,wood);
 }
 for(const [i,x] of [3.025,5.846].entries()){
  const h=i?.303:.219;
  emit('bud vase','inJar',x,.748,.489,.168,.168,h,i?sea:azure,china);
  cyl('twig',x,.748,.489+h*.14,.009,.533,walnut,wood);
  for(let j=0;j<6;j++){
   const a=2.41*j;
   emit('twig blade','inBlade',x+.089*sin(a),.748+.089*cos(a),.664+.053*j,.093,.178,.084,[sea,tea,madder][j%3],linen,a);
  }
 }
 // A narrow sample rail over the bed. The clipped lengths are the
 // warp trials for the three colourways used in these bedrooms.
 for(const [j,[x,z]] of [[.2,1.491],[1.245,6.84]].entries()){
  const part=(key,l,r,d,D,y,Y,c,m)=>j?b(key,x+l,x+r,z-D,z-d,y,Y,c,m):b(key,x+d,x+D,z+l,z+r,y,Y,c,m);
  part('swatch rail',-.733,.733,0,.084,2.246,2.284,cedar,wood);
  for(let i=0;i<4;i++){
   const l=-.644+i*.332,r=l+.284,Y=[1.364,1.227,1.496,1.314][(i+j)%4];
   part('sample linen',l,r,.038,.061,Y,2.246,[indigo,madder,sea,sand][(i+j)%4],linen);
   part('spring clip',l+.108,l+.176,.061,.084,2.19,2.246,gilt,brass);
   for(let k=0;k<4;k++)part('dyed pattern',l,r,.061,.064,Y+.064+k*.052,Y+.083+k*.052,k%2?sand:night,linen);
  }
 }
 shot('Main',4.391,2.974,1.446,1.701,1.135,1.153,61);
 shot('Second',6.473,2.903,1.433,8.677,1.217,1.217,64);
 shot('Guest',3.059,5.693,1.451,1.231,5.333,1.151,72);
}
