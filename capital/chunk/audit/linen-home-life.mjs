// One household. A printmaker has spent the morning proofing a landscape
// in dyed cloth. A second copy is pressed open by the window. Tea and fruit
// from the family table remain on the tray while a pot cools on the hob.
const {PI,sin,cos,hypot}=Math;
function relief({MESH,lay}){
 if(MESH.lnValley)return;
 // Closed, low-relief silhouettes. Plane faces use shared edge coordinates.
 for(const [id,height] of [['lnValley',[.67,.55,.69,.818,1,.92,.735,.542,.512,.589,.553,.38,.284,.232]],
                          ['lnHeadland',[.125,.134,.172,.239,.375,.448,.497,.578,.75,.703,.847,.874,.935,1]]]){
  const F=[];
  const face=(P)=>{
   const [a,b,,c]=P,l=b.map((v,i)=>v-a[i]),r=c.map((v,i)=>v-a[i]);
   const n=[l[1]*r[2]-l[2]*r[1],l[2]*r[0]-l[0]*r[2],l[0]*r[1]-l[1]*r[0]];
   F.push({P,N:Array(4).fill(n.map(v=>v/hypot(...n)))});
  };
  for(let i=1;i<height.length;i++){
   const X=(i-1)/(height.length-1)-.5,x=i/(height.length-1)-.5;
   const h=height[i-1],H=height[i];
   const a=[X,0,.5],b=[x,0,.5],c=[x,H,.5],d=[X,h,.5];
   const [A,B,C,D]=[a,b,c,d].map(([x,y])=>[x,y,-.5]);
   face([a,b,c,d]);face([D,C,B,A]);face([d,c,C,D]);face([A,B,b,a]);
   if(i===1)face([A,a,d,D]);
   if(i===height.length-1)face([b,B,C,c]);
  }
  lay(id,F);
 }
}
export function daybook(K){
 relief(K);
 const {b,emit,cyl,shot,lamp,E}=K;
 const {metal,brass,wood,china,glow,tile,linen,jacket,plaster}=K.mats;
 const {peach,gilt,tea,pale,sand,steel,ivory,sun,amber,cedar,ink,azure,night,sea,madder,indigo,putty}=K.palette;
 const bone=[.836,.767,.639],citron=[.724,.297,.047],paper=[.718,.672,.589],clay=[.454,.153,.069];
 const leaf=[.056,.231,.091],mint=[.32,.566,.267],aqua=[.223,.468,.426];
 const dark=[.096,.042,.022];
 const lay=(mesh,x,z,y,w,d,H,c,m=china,angle=0,seed=.487)=>emit(mesh,mesh,x,z,y,w,d,H,c,m,angle,seed);
 function vase(x,z,y,D,H,c){
  lay('inJar',x,z,y,D,D,H,c);
  cyl('jar lid',x,z,y+H,D*.372,.014,peach,wood);
 }
 function plant(x,z,y,H,size=1){
  const d=.289*size,w=.237*size;
  lay('inPot',x,z,y,d,d,w,clay);
  cyl('soil',x,z,y+w*.836,d*.795,.014,dark,linen);
  const root=y+w*.836+.014;
  for(let row=0;row<3;row++){
   const h=(H-w)*[.637,.92,.491][row];
   const ax=x+size*[-.037,.022,.039][row],az=z+size*[.032,-.037,.03][row];
   cyl('rubber tree',ax,az,root,.013*size,h,leaf,wood);
   for(let j=0;j<8;j++){
    const a=.533*row+2.4*j,r=(.236+.023*cos(j*5.24))*size*(1-.040*j);
    const v=Math.min(h-.012,h*(.261+.105*j));
    lay('inFrond',ax+r*.5*sin(a),az+r*.5*cos(a),root+v,r*.529,r,r*.702,[leaf,mint,tea,leaf][(row+j)%4],linen,a);
   }
  }
 }
 function cup(x,z,y,c){
  lay('inCup',x,z,y,.091,.091,.087,c);
  cyl('tea',x,z,y+.066,.076,.0023,dark,wood);
  b('cup handle',x+.039,x+.065,z-.012,z+.012,y+.03,y+.061,c,china);
 }
 // Textile with an indigo foreground, a raw selvage and a vermilion sun.
 b('picture cleat',7.289,9.385,3.92,3.966,1.372,2.589,cedar);
 b('raw cloth',7.318,9.356,3.966,3.981,1.402,2.559,bone,linen);
 for(const y of [1.344,2.589])b('picture rail',7.261,9.413,3.92,3.992,y,y+.028,peach);
 for(const u of [7.261,9.385])b('picture frame',u,u+.028,3.92,3.992,1.372,2.589,peach);
 lay('disc',8.726,3.9825,2.047,.378,.003,.378,madder,linen);
 lay('lnValley',8.337,3.985,1.591,1.859,.008,.629,sea,linen);
 lay('lnHeadland',8.337,3.992,1.591,1.859,.006,.525,indigo,linen);
 b('horizon',7.408,9.266,3.981,3.992,1.581,1.591,gilt,brass);
 for(const [i,x] of [7.435,7.508,7.581].entries())b('stamp',x,x+.051,3.981,3.984,1.47,1.525,[madder,sea,indigo][i],linen);
 b('picture arm',7.999,8.67,3.92,4.148,2.806,2.841,cedar);
 b('gallery shade',7.749,8.92,4.062,4.14,2.763,2.806,gilt,brass);
 b('gallery light',7.783,8.879,4.071,4.129,2.757,2.763,sun,glow,undefined,1.616);
 // Floor rug woven on the same palette. Bound edges and alternated ends.
 const x0=6.972,x1=8.566,z0=5.209,z1=7.465;
 b('woven rug',x0,x1,z0,z1,.009,.016,[.266,.361,.353],linen);
 for(let i=0;i<2;i++){
  const z=i?z1-.116:z0+.057;
  b('rug selvedge',x0,x1,z,z+.027,.016,.018,indigo,linen);
  b('rug braid',x0,x1,z+.033,z+.05,.016,.018,bone,linen);
  for(let j=0;j<11;j++){
   const u=x0+.059+.142*j,v=i?z-.067:z+.067;
   emit('woven marking','box',u,v+.024,.016,.052,.052,.002,j%2?bone:indigo,linen,PI/4);
  }
 }
 // Drinks table, an unfinished read, a folded indigo blanket and a tree.
 cyl('tray pedestal',9.727,5.252,.009,.236,.382,dark,wood);
 cyl('tray top',9.692,5.252,.391,.454,.032,peach,wood);
 vase(9.755,5.237,.423,.127,.168,sea);
 b('essay',9.511,9.639,5.129,5.327,.423,.448,madder,jacket);
 plant(9.881,4.464,.009,1.872,1.224);
 b('folded cloth',8.023,8.503,4.793,5.029,.48,.518,indigo,linen);
 for(const x of [8.092,8.317])b('cloth binding',x,x+.027,4.796,5.026,.518,.521,sand,linen);
 // A stack of sample prints and two clipped colour studies near the chair.
 b('sample pinboard',10.174,E,9.166,9.84,1.157,2.114,cedar,wood);
 b('pinboard cork',10.151,10.174,9.197,9.809,1.192,2.081,sand,linen);
 for(const [i,z] of [9.245,9.515].entries()){
  b('first proofs',10.144,10.151,z,z+.236,1.61,1.954,i?indigo:sea,jacket);
  emit('pin','disc',10.139,z+.119,1.914,.027,.01,.027,amber,metal,-PI/2);
 }
 for(const [i,z] of [9.248,9.377,9.506,9.635].entries())
  b('pinned fabric',10.141,10.151,z,z+.103,1.294,1.501,[indigo,madder,tea,peach][i],linen);
 // Nothing taller than a sheet crosses either B21 lower eye ray.
 b('cutting mat',9.456,9.933,7.074,8.051,.727,.731,night,linen);
 for(const z of [7.178,7.586]){
  b('paper',9.491,9.899,z,z+.402,.731,.737,bone,linen);
  for(let j=0;j<3;j++)b('registration',9.52,9.591,z+.028+j*.091,z+.105+j*.091,.737,.739,[sea,madder,indigo][j],linen);
 }
 b('proof',9.668,9.841,7.649,7.917,.737,.739,madder,jacket);
 b('rule',9.622,9.641,7.318,7.883,.737,.741,peach,wood);
 cyl('desk lamp base',9.621,6.866,.727,.206,.023,ink,metal);
 cyl('lamp stem',9.621,6.866,.75,.024,.693,gilt,brass);
 b('lamp arm',9.609,9.633,6.599,6.883,1.443,1.467,gilt,brass);
 lay('inShade',9.621,6.612,1.251,.287,.287,.192,night,metal);
 cyl('light lip',9.621,6.612,1.237,.282,.014,gilt,brass);
 emit('work light','cyl',9.621,6.612,1.226,.215,.215,.011,sun,glow,0,1.87);
 lamp('proof light',9.621,6.612,1.151,1.387,sun,1.271,.283,[-.2,-1,.276],-.076);
 b('design annual',9.456,9.816,8.152,8.52,.727,.754,indigo,jacket);
 b('sample folio',9.495,9.766,8.206,8.52,.754,.77,madder,jacket);
 cup(9.847,8.495,.727,sea);
 // Tea at two places and a bowl of satsumas. The window bench seats two
 // more people. A few pieces of peel have been left on the side plate.
 const X=9.19;
 b('woven runner',8.892,9.497,10.555,11.517,.759,.766,[.664,.508,.344],linen);
 for(const x of [8.931,9.452])b('woven edge',x,x+.014,10.555,11.517,.766,.768,madder,linen);
 for(const z of [10.351,11.635]){
  lay('inDish',9.111,z,.759,.266,.266,.022,ivory);
  cup(9.111,z,.765,z<11?indigo:tea);
  b('brushed spoon',9.303,9.327,z-.082,z+.082,.759,.767,gilt,brass);
 }
 cyl('tea pot',9.222,11.229,.766,.196,.143,indigo,china);
 cyl('pot lip',9.222,11.229,.909,.209,.018,sea,china);
 cyl('pot button',9.222,11.229,.927,.049,.028,cedar,wood);
 b('tea spout',9.195,9.238,11.066,11.132,.862,.899,indigo,china);
 b('tea handle',9.203,9.239,11.326,11.391,.817,.897,cedar,wood);
 lay('inDish',X,10.836,.766,.377,.377,.081,sea);
 for(const [x,z,d] of [[9.098,10.836,.105],[9.179,10.9,.096],[9.25,10.802,.116],[9.155,10.753,.086]])
  lay('inFruit',x,z,.788,d,d,.909*d,citron,linen);
 for(let i=0;i<3;i++)emit('rind','inBlade',9.38,11.348+i*.045,.766,.031,.063,.023,citron,linen,PI/2);
 // Brass hanging rail, two ladles and a striped oven cloth.
 for(const z of [10.912,11.354])b('utensil standoff',6.673,6.739,z-.009,z+.009,1.495,1.523,ink,metal);
 b('utensil rail',6.739,6.757,10.873,11.401,1.497,1.518,gilt,brass);
 for(const z of [10.932,11.018]){
  b('ladle stem',6.757,6.769,z-.009,z+.009,1.276,1.526,cedar,wood);
  emit('ladle bowl','disc',6.763,z,1.198,.062,.023,.078,cedar,wood,PI/2);
 }
 b('dish cloth',6.757,6.766,11.12,11.314,1.273,1.518,sea,linen);
 for(let j=0;j<3;j++)b('dish tape',6.766,6.769,11.12,11.314,1.292+.021*j,1.3+.021*j,ivory,linen);
 // Removed from heat. A lidded pot, dipping bowls and the tea towel.
 cyl('stock pot',6.96,11.653,.935,.271,.174,madder,china);
 for(const [z,Z] of [[11.457,11.518],[11.788,11.849]])
  b('enameled handle',6.921,7.001,z,Z,1.029,1.062,madder,china);
 cyl('pot lid',6.96,11.653,1.109,.281,.022,madder,china);
 cyl('pot knob',6.96,11.653,1.131,.071,.037,ink);
 b('chopping block',6.83,7.211,10.819,11.339,.92,.946,peach);
 b('chopsticks',6.886,6.907,10.916,11.176,.946,.962,cedar);
 for(const z of [10.918,11.146])lay('inDish',7.074,z,.946,.187,.187,.068,z<11?sea:bone);
 vase(6.746,11.214,.920,.118,.189,night);
 vase(6.75,10.97,.92,.108,.159,bone);
 b('tea towel',6.988,7.28,10.727,10.797,.92,.926,indigo,linen);
 b('hanging end',7.28,7.287,10.727,10.797,.605,.926,indigo,linen);
 // The charging bay is adjacent to shoe storage, with a clear boot tray.
 b('drop tray',6.761,7.13,14.526,14.747,1.012,1.043,night);
 b('keys',6.844,7.004,14.584,14.63,1.043,1.063,gilt,brass);
 vase(7.464,14.639,1.012,.197,.291,indigo);
 shot('Work',8.184,8.815,1.456,9.628,7.729,.934,63);
}
