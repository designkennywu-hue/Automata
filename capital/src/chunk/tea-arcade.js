// A short span over the street arcade carries a three-light bay. Wedge
// joints follow the springing line. The infill above each arch, the curved
// soffit and the turned edge of the stone are geometry at all viewing angles.
import {lay,MESH} from '../meshes.js';
import {wood,stone,metal,brass,china,linen,walnut,honey,bronze,ink,lamp,paper,shade} from './room-kit.js';
const {sin,cos,PI}=Math;
const clay=[.426,.136,.068], brick=stone|64, jade=[.031,.117,.097], buff=[.747,.625,.447],
  lead=[.121,.133,.129],ox=[.231,.044,.023], ivory=[.828,.727,.547], dark=[.084,.038,.022];

export function voussoirs(){
  if(MESH.inBrickArch)return;
  const quad=(F,a,b,c,d)=>{
    const [x,y,z]=b.map((v,i)=>v-a[i]),[X,Y,Z]=d.map((v,i)=>v-a[i]);
    const n=[y*Z-z*Y,z*X-x*Z,x*Y-y*X],L=Math.hypot(...n);
    F.push({P:[a,b,c,d],N:Array(4).fill(n.map(x=>x/L))});
  };
  // Sweep from the left impost to the right. Use the same mesh in the
  // short fanlights, the main arch and the scalloped cornice at the top.
  for(const [name,fill] of [['inBrickArch',true],['inArchBand',false]]){
    const F=[],N=27;
    const P=(j,z,edge)=>{
      const t=(j/N-.5)*PI;
      return [.5*sin(t),edge?(fill?1:.16+.84*cos(t)):.81*cos(t),z];
    };
    for(let j=0;j<N;j++){
      const u=fill?j:j+.03,v=fill?j+1:j+.97;
      const a=P(u,.5,0),b=P(v,.5,0),c=P(v,.5,1),d=P(u,.5,1);
      const A=P(u,-.5,0),B=P(v,-.5,0),C=P(v,-.5,1),D=P(u,-.5,1);
      quad(F,a,b,c,d);quad(F,B,A,D,C);
      quad(F,A,B,b,a);quad(F,c,C,D,d);
      if(j===0||!fill)quad(F,A,a,d,D);
      if(j===N-1||!fill)quad(F,b,B,C,c);
    }
    lay(name,F);
  }
}
export function teaArcade(f,K){
  voussoirs();
  const {b,cyl,emit,plaque,lit,plant,pendant}=K;
  const sill=(y,z,w,h,d,c)=>b(0,y,z,w,h,d,c,stone);
  // Set the bases outside the edge of the pedestrian clearway. The
  // bases and the outer cornice remain inside the original shop sign.
  for(const s of [-1,1]){
    const x=s*2.329;
    b(x,0,5.723,.461,2.45,.483,clay,brick);
    for(const [y,h,w,d,c] of [[0,.167,.579,.65,lead],[.167,.492,.526,.58,lead],
       [.659,.091,.551,.612,buff],[2.314,.124,.552,.644,buff],[2.44,.081,.594,.672,ivory]]){
      b(x,y,5.744,w,h,d,c,stone);
    }
    b(x,2.517,5.749,.462,1.079,.493,clay,brick);
    for(const h of [1.28,1.84])b(x,h,5.978,.289,.268,.042,shade(clay,.84),stone);
    b(x,.876,6.004,.159,1.238,.026,dark,brass);
    for(let i=0;i<5;i++)b(x,1.024+i*.196,6.022,.087,.083,.015,bronze,brass);
  }
  emit('inBrickArch',0,2.493,5.723,4.226,1.104,.408,clay,brick);
  emit('inArchBand',0,2.486,5.904,4.224,1.099,.125,buff,stone);
  b(0,3.28,5.974,.218,.363,.119,ivory,stone);
  b(0,3.53,6.021,.297,.073,.057,buff,stone);
  sill(3.685,5.849,5.223,.107,.493,buff);
  sill(3.792,5.885,5.281,.122,.518,lead);
  sill(3.914,5.831,5.193,.079,.398,ivory);
  for(let j=-8;j<=8;j++)b(j*.294,3.64,6.038,.091,.106,.086,dark,wood);
  // Eaves trough, paired wall collars and a rain leader terminating at a
  // foot grille. The drain lies under the pipe rather than in the threshold.
  const px=2.044;
  cyl(px,.084,6.128,.077,8.445,lead);
  for(const y of [.574,1.814,3.414,5.193,6.881,8.231]){
    cyl(px,y,6.128,.101,.049,ink);
    b(px,y,5.974,.057,.037,.286,lead,metal);
  }
  cyl(px,8.427,6.129,.163,.187,lead);
  b(px,.003,6.199,.322,.013,.35,ink,metal);
  for(let i=-3;i<=3;i++)b(px+.042*i,.016,6.199,.023,.014,.337,lead,metal);
  // Oak frames, opening lights, bronze latches and flower boxes.
  for(const x of [-1.543,0,1.543]){
    b(x,4.794,5.866,1.391,.119,.446,buff,stone);
    b(x,4.888,5.879,1.416,.049,.462,ivory,stone);
    emit('inBrickArch',x,7.154,5.786,1.255,.406,.24,clay,brick);
    emit('inArchBand',x,7.145,5.911,1.271,.407,.114,buff,stone);
    for(const s of [-1,1]){
      b(x+s*.56,4.921,5.699,.081,2.326,.106,dark);
      b(x+s*.218,5.009,5.709,.032,2.217,.081,jade);
    }
    for(const y of [4.949,5.472,6.085,6.702,7.133])
      b(x,y,5.716,1.119,.051,.094,dark);
    // Central fanlight. The tips are trimmed to the actual segment.
    for(let i=-2;i<=2;i++){
      const h=.298*Math.sqrt(1-(i*.333)**2);
      b(x+i*.207,7.178,5.717,.028,h,.076,jade);
    }
    b(x,5.146,5.739,.043,1.562,.113,dark);
    b(x,6.122,5.667,.113,.021,.078,bronze,brass);
    const planter=x<0;
    if(planter){
      b(x,4.825,6.132,1.171,.223,.341,jade,metal);
      b(x,5.018,6.137,1.194,.061,.359,lead,metal);
      for(const s of [-1,1]){
        b(x+s*.449,4.593,6.022,.067,.267,.363,ink,metal);
        plant(x+s*.297,4.946,6.146,s===1?.398:.334,ox);
      }
    }else{
      for(let i=-4;i<=4;i++)b(x+i*.141,4.914,6.019,.024,.629,.025,ink,metal);
      b(x,5.53,6.021,1.336,.042,.053,jade,metal);
      b(x,5.078,6.018,1.319,.029,.031,ink,metal);
    }
    b(x,4.128,5.926,1.232,.501,.045,shade(clay,.805),brick);
    for(const q of [-1,1]){
      b(x+q*.53,4.161,5.958,.031,.443,.073,ivory,stone);
      b(x,4.37+q*.21,5.956,1.089,.033,.071,ivory,stone);
    }
    emit('disc',x,4.232,5.953,.277,.277,.064,jade,china);
    emit('disc',x,4.281,5.996,.179,.179,.067,ivory,china);
  }
  for(const x of [-2.327,-.77,.77,2.327]){
    b(x,4.071,5.938,.197,3.671,.19,teaBrick(x),brick);
    for(const [y,h,w] of [[4,.131,.29],[4.694,.167,.279],[7.045,.125,.316],[7.587,.145,.316]])
      b(x,y,5.963,w,h,.254,buff,stone);
  }
  sill(7.731,5.879,5.214,.125,.466,buff);
  sill(7.853,5.906,5.255,.106,.488,lead);
  b(0,7.94,5.927,4.878,.583,.138,teaBrick(0),brick);
  b(0,7.973,6.018,2.263,.514,.102,jade,metal);
  plaque(0,8.005,6.091,1.819,7,ivory);
  for(const q of [-1,1]){
    for(let j=0;j<4;j++)b(q*(1.38+j*.263),8.073,6.021,.127,.207,.078,buff,stone);
    b(q*2.349,8.462,5.832,.333,.637,.388,clay,brick);
    b(q*2.349,9.064,5.85,.417,.104,.483,buff,stone);
    emit('inFruit',q*2.349,9.152,5.876,.244,.243,.244,ivory,stone);
  }
  sill(8.479,5.819,5.281,.139,.599,buff);
  sill(8.608,5.814,5.316,.118,.641,lead);
  // The retired fascia now hangs inside the covered walk. Stock can be
  // seen through a folding display window above a diamond tile dado.
  const z=3.598;
  b(.194,2.667,z,3.994,.731,.193,dark);
  b(.194,2.721,z+.105,3.89,.633,.049,jade,wood);
  plaque(.194,2.772,z+.156,2.024,7,ivory);
  for(const s of [-1,1]){
    b(.194+s*1.653,2.901,z+.152,.413,.184,.065,bronze,brass);
    for(let j=0;j<3;j++)b(.194+s*(1.325+j*.078),2.855,z+.15,.036,.272,.063,bronze,brass);
  }
  pendant(-1.709,2.205,4.468,3.783,1);
  pendant(1.707,2.205,4.468,3.783,1);
  b(1.308,.68,3.57,1.739,1.631,.088,walnut);
  b(1.308,.813,3.64,1.566,1.389,.096,ink);
  b(1.308,.752,3.829,1.787,.089,.519,honey);
  for(const q of [-1,1])b(1.302+q*.776,.811,3.819,.049,1.429,.348,jade,metal);
  b(1.298,1.435,3.847,1.557,.029,.353,buff,stone);
  for(let i=0;i<2;i++)for(let j=0;j<5;j++){
    const x=.713+j*.287,y=.847+i*.617;
    cyl(x,y,3.896,.186,.349,[ox,jade,ivory][(j+i)%3],china);
    cyl(x,y+.345,3.895,.19,.037,bronze,brass);
    b(x,y+.091,3.989,.064,.177,.018,paper,linen);
  }
  lit(1.318,2.161,3.856,1.496,.037,.281,lamp,1.983);
  for(const s of [-1,1]){
    const x=1.308+s*.786;
    b(x,.822,4.046,.043,1.409,.048,lead,metal);
  }
  b(1.318,2.216,3.841,1.748,.078,.488,walnut);
  plant(-1.989,0,3.944,.714,ox);
  for(let i=0;i<7;i++)b(-2.259+i*.083,.42,3.566,.041,2.133,.06,honey);
  // Two bronze rollers at the head and foot of the retracted shutters.
  b(-.667,2.51,3.571,1.946,.046,.142,bronze,brass);
  b(-.667,.007,3.537,1.937,.018,.131,lead,metal);
}
function teaBrick(x){return Math.abs(x)>1?[.319,.083,.035]:[.394,.113,.045];}
