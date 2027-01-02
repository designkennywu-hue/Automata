// A covered parcel bank on the triangular pad beyond Camellia. Keep the
// route from the laundry to the tea house clear. All lengths in metres.
// Door sizes follow Chunghwa Post's 340 mm-wide, 470 mm-deep cells.
// Shelter, return trolley and work surfaces are our own layout.
import {ensureLaneWheel} from './tea-neighbour.js';
import {kit,wood,metal,brass,stone,china,linen,ink,steel,shade,bronze,
  paper,green,porcelain,honey,blue,rust,mist} from './room-kit.js';
import {frame} from './room-sites.js';
const jade=[.035,.169,.152],brick=[.376,.063,.022],sage=[.242,.357,.29],
 biscuit=[.695,.564,.388],ochre=[.818,.312,.044];

function bank({b,cyl,lit,plant}){
  // Folded roof with a gutter and drip edge, supported by twin channels.
  for(const x of [-1.67,1.67]){
    b(x,0,.04,.124,2.812,.154,jade,metal);
    b(x,.03,.04,.198,.179,.221,steel,metal);
    b(x,2.512,.592,.108,.164,1.923,jade,metal);
    b(x,2.467,.32,.129,.084,.596,steel,metal);
  }
  b(0,2.677,.524,3.767,.146,2.244,brick,metal);
  b(0,2.632,1.6,3.797,.114,.103,ochre,metal);
  b(0,2.821,-.549,3.781,.087,.119,jade,metal);
  for(let n=0;n<13;n++)b((n-6)*.294,2.818,.55,.035,.044,2.134,shade(brick,1.27),metal);
  cyl(-1.672,.054,-.46,.092,2.69,jade,metal);
  for(const y of [.292,1.612,2.586])b(-1.672,y,-.245,.125,.041,.549,steel,metal);
  // Two banks of compartments flank one
  // ticket terminal. Nothing projects into the loading aisle.
  b(0,.006,.039,3.095,.129,.63,steel,stone);
  b(0,.135,.021,3.057,2.011,.555,ink,metal);
  b(0,2.14,.039,3.197,.284,.711,jade,metal);
  b(0,2.391,.411,3.102,.056,.047,ochre,metal);
  lit(0,2.638,.846,2.383,.042,.107,[1,.821,.542],2.279);
  for(const side of [-1,1]){
    const u=side*1.52;
    b(u,.13,.018,.085,2.195,.684,jade,metal);
    b(u,2.252,.47,.53,.052,.152,biscuit,metal);
    for(let k=0;k<3;k++){
      const x=side*(.496+.373*k);
      let h=.168;
      const sizes=k===1?[.24,.24,.24,.24,.24,.20,.20,.20]:[.24,.24,.20,.20,.20,.20,.20,.20,.20];
      const colour=side<0?biscuit:sage;
      for(const [j,t] of sizes.entries()){
        b(x,h,.314,.353,t,.061,shade(colour,1+.048*((j+3*k)%4)),metal);
        b(x+.127*side,h+t*.59,.354,.042,.015,.023,ink,metal);
        if((k+j)%3===0)b(x-.092*side,h+t*.64,.349,.088,.035,.009,paper,china);
        h+=t+.011;
      }
    }
  }
  b(0,.153,.322,.592,1.97,.139,jade,metal);
  b(0,1.044,.415,.467,.632,.073,ink,metal);
  lit(0,1.146,.459,.377,.469,.021,[.048,.288,.276],1.346);
  for(let n=0;n<3;n++)b(-.05,1.529-.063*n,.475,.183-.033*n,.023,.015,paper,china);
  b(0,1.231,.475,.294,.075,.011,ochre,china);
  b(0,.844,.451,.262,.095,.126,steel,metal);
  b(0,.87,.521,.206,.019,.027,ink,metal);
  b(0,.68,.527,.592,.057,.32,honey,wood);
  for(let j=-1;j<=1;j++){
    b(.052*j,2.196,.406,.031,.146-j*.031,.056,paper,metal);
    b(.124*j,1.766,.412,.07,.097,.052,bronze,brass);
  }
  // Planter at the exposed end and a package bench beside the trolley parking.
  b(-2.162,.016,.441,.741,.498,1.575,brick,stone|192);
  b(-2.162,.514,.441,.695,.021,1.486,ink,stone);
  plant(-2.16,.353,-.005,1.224,rust);
  plant(-2.154,.361,.855,.93,sage);
  for(const x of [2.122,2.871]){
    b(x,.011,1.088,.064,.436,.38,jade,metal);
    b(x,.008,1.088,.134,.046,.454,steel,metal);
  }
  for(let j=-1;j<=1;j++)b(2.494,.448,1.088+j*.133,1.032,.066,.119,honey,wood);
}

function cart({b,cyl,emit}){
  ensureLaneWheel();
  // Small swivel wheels and a returned bale of linen on a steel platform.
  for(const side of [-1,1])for(const end of [-1,1]){
    const x=side*.213,z=end*.313;
    b(x,.074,z,.113,.099,.065,steel,metal);
    emit('inLaneWheel',x,.003,z,.095,.146,.143,ink,metal);
  }
  b(0,.163,0,.579,.109,.925,blue,metal);
  b(0,.242,0,.603,.027,.944,steel,metal);
  for(const x of [-.211,.211]){
    cyl(x,.258,-.419,.049,.776,steel,metal);
    b(x,.258,-.408,.074,.125,.108,blue,metal);
  }
  b(0,1.014,-.419,.469,.048,.049,blue,metal);
  b(0,.27,.021,.535,.348,.688,biscuit,linen);
  for(const x of [-.163,.164])b(x,.27,.021,.046,.357,.697,jade,linen);
  b(-.016,.353,.372,.19,.119,.01,porcelain,china);
  for(let i=0;i<5;i++)b(-.064+i*.018,.39,.381,.006+i*.001,.057,.009,ink,china);
  for(let i=0;i<3;i++){
    b(.011,.621+i*.081,.043,.467,.078,.539,i===1?mist:paper,linen);
    b(.012,.642+i*.081,.316,.448,.031,.014,blue,linen);
  }
}

// This is a closed receiving bay on the short return of an existing block.
// Frame it from its actual survey so the sill and reveals meet both walls.
function bay({b,lit,plant,cyl}){
  b(0,.005,.033,9.981,10.312,.111,[.442,.31,.224],stone|192);
  b(0,.022,.113,9.973,.691,.125,steel,stone);
  const x=-1.631;
  b(x,.034,.18,3.583,3.267,.211,ink,metal);
  for(let i=0;i<23;i++)
    b(x,.068+i*.135,.302,3.362,.128,.067,shade(sage,.861+.119*(i%3)),metal);
  for(const q of [-1,1]){
    const u=x+q*1.746;
    b(u,.019,.33,.152,3.28,.538,jade,metal);
    for(let j=0;j<4;j++)b(u,.09+.198*j,.609,.15,.109,.024,ochre,metal);
    b(u,2.95,.996,.065,.084,1.769,steel,metal);
  }
  b(x,3.043,1.041,4.183,.137,1.936,brick,metal);
  b(x,2.876,1.965,4.174,.203,.092,brick,metal);
  lit(x,3.019,1.086,1.123,.035,.155,[1,.791,.506],1.819);
  for(let i=0;i<11;i++)b(x+(i-5)*.371,2.869,2.021,.188,.124,.027,paper,linen);
  b(x,1.458,.347,1.148,.319,.052,ink,metal);
  for(let i=0;i<4;i++)b(x-.362+i*.216,1.522,.38,.105,.175,.023,biscuit,metal);
  // Paint the ends of a loading space. Slot drain follows the line of the
  // shutter. The cross-lane through route has no raised curb.
  for(const q of [-1,1]){
    const u=x+q*1.727;
    b(u,.008,2.133,.072,.011,2.247,biscuit,stone);
    b(u-q*.336,.008,3.223,.603,.011,.067,biscuit,stone);
    b(u,.008,4.522,.072,.011,.733,biscuit,stone);
  }
  b(x,.007,.866,3.183,.019,.217,ink,metal);
  for(let i=0;i<35;i++)b(x-1.532+i*.09,.022,.866,.046,.012,.208,steel,metal);
  // Service window, returns ledge and shallow overflow garden.
  b(2.524,1.185,.168,3.243,1.517,.169,jade,metal);
  for(let j=0;j<4;j++)b(1.363+j*.781,1.249,.264,.716,1.357,.067,j%2?blue:steel,china);
  b(2.544,1.027,.417,3.45,.142,.73,honey,wood);
  b(2.496,2.768,.648,3.63,.123,1.202,jade,metal);
  for(const u of [1.274,3.796])b(u,.226,.417,.103,.843,.325,jade,metal);
  cyl(4.686,.04,.185,.129,10.311,steel,metal);
  for(let i=0;i<6;i++)b(4.686,.835+i*1.689,.172,.238,.06,.237,ink,metal);
  for(const u of [-2.18,2.161]){
    for(let j=0;j<2;j++){
      const h=j*3.402+4.146;
      b(u,h,.198,3.84,2.184,.119,jade,metal);
      for(let i=-2;i<=2;i++)b(u+i*.741,h+.091,.256,.661,1.97,.084,(j+i)%3?blue:mist,china);
      b(u,h-.13,.447,3.947,.129,.815,sage,stone);
      b(u,h+2.243,.506,4.008,.114,.812,brick,metal);
      b(u,h+.888,.804,3.82,.048,.054,bronze,metal);
      for(let i=-8;i<=8;i++)b(u+i*.231,h,.805,.029,.894,.037,jade,metal);
      if((u<0)===!!j){
        b(u,h+1.748,.681,3.789,.031,.035,steel,metal);
        for(const q of [-1,1])b(u+q*1.873,h+1.725,.46,.035,.071,.466,steel,metal);
        for(let i=0;i<5;i++)
          b(u-1.369+i*.614,h+.68+.168*(i%3),.68,.531,1.093-.168*(i%3),.071,[sage,brick,paper,ochre,mist][i],linen);
      }else{
        b(u+.285,h+.05,.541,1.492,.287,.368,brick,stone);
        for(const q of [-1,1])plant(u+.286+q*.397,h+.21,.54,.652,sage);
      }
    }
  }
  plant(4.213,0,.853,1.502,brick);plant(.942,0,1.222,1.185,green);
}

// The rear passage crosses a shallow channel before meeting the loading
// apron. Keep each change in level below 18 mm. Split the wearing course at
// each wheel track so the wear is in the surface, never a coplanar decal.
function apron({b,cyl,plant}){
  const granite=[.246,.235,.198],slate=[.119,.15,.153],paver=[.356,.244,.173];
  const slab=(l,r,a,bk,h,c,m=stone)=>b((l+r)/2,-.011,(a+bk)/2,r-l,h+.011,bk-a,c,m);
  // Covered counter and the return bench have their own terracotta apron.
  slab(-5.897,-.114,-21.343,-19.151,.011,paver,stone|192);
  slab(-5.907,-.104,-19.151,-18.932,.013,slate);
  for(const x of [-5.985,-.026])slab(x-.086,x+.086,-21.338,-19.144,.012,slate);
  // Worn bands in the two-metre crossing, fading out on the vehicle side.
  const edges=[-2.52,-1.558,-1.38,-1.125,-.956,-.263];
  for(let i=0;i<5;i++){
    const wear=i===1||i===3;
    slab(edges[i],edges[i+1],-18.932,-16.572,.01,shade(granite,wear?.779:1));
    slab(edges[i],edges[i+1],-16.078,-14.311,.009,shade(granite,wear?.892:.989));
  }
  for(let i=0;i<7;i++){
    const x=-7.6+i*1.679;
    slab(x,x+1.675,-16.572,-16.443,.012,granite);
    slab(x,x+1.675,-16.199,-16.083,.012,granite);
    slab(x,x+1.675,-16.443,-16.199,.003,i===1||i===5?ink:slate,metal);
    if(i===1||i===5){
      for(let k=0;k<21;k++)slab(x+.015+k*.079,x+.052+k*.079,-16.44,-16.202,.014,steel,metal);
    }else{
      slab(x,x+1.675,-16.441,-16.338,.013,steel,metal);
      slab(x,x+1.675,-16.303,-16.201,.013,steel,metal);
    }
  }
  // Small pots flanking the bath vent and post at the covered side door.
  plant(-1.728,.002,-10.871,.735,rust);
  plant(-1.224,.002,-10.92,.496,sage);
  plant(1.743,.001,-10.817,.442,biscuit);
  cyl(-1.806,.002,-11.389,.484,.085,slate,stone);
  plant(-1.806,.087,-11.389,.7,biscuit);
}

export function pilotCourt(w,f,batches,start){
  // Only use the surveyed paved corner. It is outside the traffic lane.
  const D=w.data;
  let wall;
  for(const d of w.draws){
    if(d.tenant||d.mover||d.mesh.startsWith('land'))continue;
    for(let i=d.first*12;i<12*(d.first+d.count);i+=12){
      if(Math.abs(D[i]-f.x)>39||Math.abs(D[i+2]-f.z)>38)continue;
      const [x,z]=f.local(D[i],D[i+2]),W=D[i+4],H=D[i+5],B=D[i+6],y=D[i+1]-f.y;
      if(d.mesh==='box'&&Math.abs(x-15.889)<.03&&Math.abs(z+21.99)<.03&&
        Math.abs(W-20.88)<.01&&Math.abs(H-38.54)<.01&&Math.abs(B-10.26)<.01){
        const a=D[i+3],p=frame(D[i],D[i+1],D[i+2],a),[X,Z]=p.at(-W/2,0);
        wall=frame(X,p.y,Z,a-Math.PI/2);
      }
      if(y+H<.036||y>3.04)continue;
      const a=D[i+3]-f.a,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));
      if(Math.abs(x+3.27)<3.38+(W*c+B*s)*.5&&Math.abs(z+21.21)<2.674+(B*c+W*s)*.5)return start;
    }
  }
  if(!wall)return start;
  const ground=(u,v,a=0)=>{
    const [x,z]=f.at(u,v);
    return frame(x,f.y-.012,z,f.a+a);
  };
  const groups=new Map();
  for(const [site,model] of [[ground(-3.271,-21.924),bank],[ground(-1.25,-21.876,.176),cart],[wall,bay],[ground(0,0),apron]]){
    const K=kit(site,106,{frontEdge:-5,H:0});
    model(K);
    for(const [key,g] of K.groups) {
      if(groups.has(key))groups.get(key).rows.push(...g.rows);
      else groups.set(key,g);
    }
  }
  const [x,z]=f.at(0,-22);
  for(const {mesh,near,rows} of groups.values()){
    w.draws.push({mesh,near,first:start/12,count:rows.length/12,x,y:f.y+5,z,r:13.73,tenant:true});
    batches.push(rows);start+=rows.length;
  }
  f.property.parcelCounter=f.at(-3.271,-21.312);
  f.courtStop=[-3.271,-19.118];
  return start;
}

