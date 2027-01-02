// Linen Court. The unattended wash aisle and the staffed pressing shop
// meet behind the residents' stair. Both accept work directly from the lane.
import {lay,MESH} from '../meshes.js';
import {stone,metal,linen,china,ink,steel,paper,porcelain,mist,blue,rust,honey} from './room-kit.js';

const enamel=[.028,.187,.198], celadon=[.287,.514,.437], marine=[.021,.057,.088],
  silver=[.446,.494,.525], cold=[.68,.865,1], gold=[1,.527,.097], mosaic=stone|192;

// A spun lip, gasket recess and a shallow convex door window. All the
// laundry drums share these two small profiles, including the stacked dryers.
function parts(){
  if(MESH.inDrumLip)return;
  const quad=(dst,a,b,c,d)=>{
    const [x,y,z]=b.map((v,i)=>v-a[i]),[u,v,w]=d.map((s,i)=>s-a[i]);
    const n=[y*w-z*v,z*u-x*w,x*v-y*u],L=Math.hypot(...n);
    dst.push({P:[a,b,c,d],N:Array(4).fill(n.map(k=>k/L))});
  };
  function drum(name,profile){
    const F=[];
    const edge=(i,[r,z])=>[r*Math.cos(i*Math.PI/11),.5+r*Math.sin(i*Math.PI/11),z];
    for(let i=0;i<22;i++)for(let j=1;j<profile.length;j++){
      const A=profile[j-1],B=profile[j],a=edge(i,A);
      if(A[0]>B[0])quad(F,a,edge(i+1,A),edge(i+1,B),edge(i,B));
      else {
        const c=edge(i+1,B);
        quad(F,a,edge(i,B),c,A[0]?edge(i+1,A):c);
      }
    }
    lay(name,F);
  }
  drum('inDrumLip',[[.5,-.5],[.478,.192],[.44,.49],[.379,.46],[.354,-.31]]);
  drum('inDrumGlass',[[0,.211],[.31,.126],[.367,-.311]]);
  const coat=[];
  const hem=[[-.47,.031],[-.291,0],[0,.024],[.298,.017],[.47,.057]];
  const shoulder=[[-.488,.872],[-.278,.936],[0,.999],[.278,.936],[.488,.872]];
  const row=(p,q)=>p.map(([x,y],i)=>[x,y,q*[.25,.492,.29,.494,.24][i]]);
  const rear=row(hem,-1),face=row(hem,1),top=row(shoulder,1),back=row(shoulder,-1);
  for(let i=0;i<4;i++){
    quad(coat,face[i],face[i+1],top[i+1],top[i]);
    quad(coat,rear[i+1],rear[i],back[i],back[i+1]);
    quad(coat,top[i],top[i+1],back[i+1],back[i]);
    quad(coat,rear[i],rear[i+1],face[i+1],face[i]);
  }
  quad(coat,rear[0],face[0],top[0],back[0]);
  quad(coat,face[4],rear[4],back[4],top[4]);
  lay('inSuitBag',coat);
}

function frontage(f,K){
  const {b,lit,plaque}=K;
  for(const q of [-1,1]){
    const x=3.44*q;
    b(x,2.512,3.428,3.229,.808,.267,enamel,metal);
    plaque(x,2.563,3.574,2.838,q===1?17:19,porcelain);
    for(const y of [2.507,3.275])b(x,y,3.558,3.22,.041,.083,silver,metal);
    lit(x,2.451,3.403,2.975,.057,.115,cold,1.7);
    for(const u of [1.888,4.994])b(u*q,0,3.484,.128,2.515,.213,enamel,mosaic);
    for(const z of [1.444,-2.244,-6.017,-9.425]){
      b(x,3.195,z,.211,.129,1.649,steel,metal);
      lit(x,3.171,z,.182,.036,1.593,q===1?cold:porcelain,2.02);
    }
  }
  // Two fixed side lights leave an open 1.98 m doorway between the returns.
  for(const s of [-1,1]){
    const x=3.45+s*1.246;
    b(x,0,3.468,.473,.644,.232,celadon,mosaic);
    b(x,.633,3.466,.477,.052,.262,steel,metal);
    b(3.45+s*1.021,0,3.479,.062,2.531,.167,silver,metal);
    for(const y of [1.04,1.114,2.077])b(x,y,3.546,.439,.046,.032,y>2?steel:enamel,metal);
  }
  // Receipt printer, return hatch, parcel scale and a street-facing ledge.
  b(-3.449,0,3.152,3.035,.941,.747,enamel,mosaic);
  b(-3.449,.94,3.188,3.037,.062,.838,honey);
  b(-3.456,.13,3.536,2.811,.668,.027,celadon,mosaic);
  for(const u of [-4.574,-2.33]){
    b(u,1.005,3.47,.048,1.512,.123,steel,metal);
    b(u,1.005,3.466,.072,.098,.171,silver,metal);
  }
  b(-3.455,2.146,3.48,3.005,.051,.109,silver,metal);
  b(f.collection,1.005,3.192,.765,.056,.543,silver,metal);
  b(-2.564,1.005,3.285,.352,.286,.339,ink,metal);
  lit(-2.564,1.151,3.461,.276,.086,.013,celadon,1.523);
  b(-2.564,1.271,3.292,.117,.097,.015,paper,linen);
  b(-4.083,.238,3.567,.684,.451,.039,ink,metal);
  b(-4.083,.277,3.591,.622,.251,.021,silver,metal);
  b(-4.083,.507,3.609,.574,.051,.028,steel,metal);
  f.mark('garment collection',f.collection,3.493,1.061);
  f.mark('after-hours return',-4.083,3.573,.512);
}

function machines(f,K){
  const {b,emit,lit}=K;
  // The shallow front washers face across the aisle. Deeper commercial
  // dryers share their controls and occupy the service wall at the rear.
  function machine(x,y,z,dryer,active){
    const c=dryer?gold:celadon,D=dryer ? .635 : .533,turn=dryer?0:-Math.PI/2;
    const depth=dryer ? .905 : .531,w=dryer ? .995 : .766,h=dryer?1.125:1.051;
    const at=(u,v)=>dryer?[x+u,z+v]:[x-v,z+u];
    const panel=(u,a,t,W,H,T,C,L=false)=>{
      const [X,Z]=at(u,t);
      if(L)lit(X,y+a,Z,dryer?W:T,H,dryer?T:W,C,1.737);
      else b(X,y+a,Z,W,H,T,C,metal,turn);
    };
    panel(0,0,-depth/2,w,h,depth,dryer?steel:silver);
    panel(0,h-.206,.007,w-.026,.193,.025,marine);
    panel(-.211,h-.156,.023,.202,.072,.015,active?c:steel,active);
    panel(.182,h-.162,.031,.074,.102,.049,silver);
    panel(.182,h-.145,.058,.011,.072,.007,ink);
    panel(.022,h-.139,.028,.041,.041,.016,c,true);
    const a=y+(dryer ? .465 : .448),[X,Z]=at(0,.041);
    emit('inDrumGlass',X,a-D/2,Z,D,D,.096,active?blue:ink,china,turn);
    emit('inDrumLip',X,a-D/2,Z,D,D,.096,dryer?silver:steel,metal,turn);
    panel(.448*D,a-y-.066,.078,.057,.132,.052,ink);
    panel(0,.039,.004,w*.714,.031,.014,steel);
    f.mark(dryer?'dryer':'washer',x,z,a);
  }
  b(4.802,0,-.564,.501,.163,5.499,ink,metal);
  for(let i=0;i<7;i++)machine(4.518,.153,1.791-.786*i,false,i===1||i===4);
  b(4.763,1.211,-.566,.574,.041,5.531,porcelain,stone);
  b(5.001,1.253,-.566,.102,.954,5.537,celadon,mosaic);
  for(const h of [1.357,1.449,2.224])b(4.911,h,-.564,.051,.049,5.487,steel,metal);
  for(let i=0;i<7;i++){
    const z=1.799-i*.786;
    b(4.91,1.257,z,.067,.191,.058,silver,metal);
    b(4.868,1.397,z,.068,.04,.12,i%2?blue:rust,metal);
  }
  b(3.098,0,-10.717,3.143,.135,.81,ink,metal);
  for(let i=0;i<3;i++){
    const x=2.071+1.027*i;
    for(let j=0;j<2;j++)machine(x,.124+1.138*j,-10.242,true,i+j===1);
    b(x,2.383,-10.803,.312,.923,.311,silver,metal);
    for(let j=0;j<2;j++)b(x,2.542+j*.517,-10.8,.347,.051,.351,steel,metal);
  }
  b(3.097,2.397,-10.352,3.051,.264,.266,enamel,metal);
}

function linenCare(f,K){
  const {b,lit,emit}=K;
  function rail(x,z,n){
    const span=(n-1)*.173+.296;
    b(x,2.138,z,.046,.046,span,silver,metal);
    for(const q of [-1,1])b(x,2.152,z+q*(span/2-.033),.028,1.164,.033,steel,metal);
    for(let i=0;i<n;i++){
      const v=z+(i-(n-1)/2)*.173,h=.866+(i*5%7)*.063;
      b(x,2.028,v,.032,.142,.021,steel,metal);
      emit('inSuitBag',x,2.031-h,v,.607,h,.145,[blue,porcelain,mist,rust,ink,paper][i%6],linen,1.454);
      b(x+.304,1.764,v,.019,.121,.092,i%3?paper:celadon,linen);
    }
  }
  rail(-4.503,.324,17);
  rail(-4.503,-3.473,12);
  rail(-2.344,-.66,10);
  b(-2.199,0,-2.852,.601,.882,2.11,enamel,mosaic);
  b(-2.198,.878,-2.852,.623,.056,2.12,honey);
  const stack=(x,y,z,n)=>{
    for(let i=0;i<n;i++)b(x+.018*Math.sin(i*5),y+.074*i,z,.491,.073,.374,i%3?porcelain:celadon,linen,.051*Math.sin(i));
  };
  for(let i=0;i<4;i++)stack(-2.224,.935,-2.143-.449*i,[2,4,3,5][i]);
  // Padded buck, hand iron, steam riser and a separate hot press.
  for(const q of [-1,1])b(-3.574+.646*q,0,-8.076,.074,.902,.596,steel,metal);
  b(-3.57,.881,-8.076,1.995,.115,.695,celadon,linen);
  b(-3.031,.997,-8.114,.354,.075,.186,steel,metal);
  b(-3.053,1.068,-8.117,.307,.053,.133,porcelain,china);
  for(const q of [-1,1])b(-3.05+q*.091,1.118,-8.117,.026,.066,.047,ink,metal);
  b(-3.049,1.181,-8.117,.223,.034,.063,ink,metal);
  b(-3.178,1.076,-8.115,.019,1.334,.019,ink,metal);
  b(-3.668,2.401,-8.115,1.043,.036,.049,steel,metal);
  b(-4.166,1.003,-8.116,.047,1.403,.047,silver,metal);
  stack(-3.802,.996,-8.019,1);
  b(-3.566,0,-10.601,1.942,.826,.987,enamel,metal);
  b(-3.566,.821,-10.536,2.065,.125,1.139,porcelain,linen);
  for(const q of [-1,1])b(-3.562+.779*q,.942,-10.993,.119,.529,.191,silver,metal);
  b(-3.566,1.439,-10.531,2.055,.209,1.126,steel,metal);
  b(-3.57,1.488,-9.918,1.211,.071,.151,ink,metal);
  b(-3.57,1.643,-10.662,1.692,1.607,.417,silver,metal);
  for(let i=0;i<6;i++)b(-3.571,1.841+i*.073,-10.448,1.217,.03,.025,ink,metal);
  f.mark('steam iron',-3.03,-8.1,1.16);
  f.mark('linen press',-3.512,-9.998,.946);
  // Payment and detergent dispenser visible from the public door.
  b(2.148,0,2.332,.551,1.998,1.443,enamel,metal);
  b(2.424,.552,2.324,.028,1.301,1.274,marine,metal);
  lit(2.444,1.477,2.601,.019,.261,.562,cold,1.301);
  b(2.448,.64,2.327,.05,.211,1.055,steel,metal);
  for(let j=0;j<4;j++)for(let i=0;i<2;i++)
    b(2.444,.975+.164*i,1.939+j*.251,.024,.134,.189,[rust,celadon,paper,honey][(i+j)%4],linen);
  for(const j of [0,1])b(2.449,1.473,1.877+.163*j,.05,.197,.057,silver,metal);
  f.mark('wash credit',2.449,2.601,1.63);
  b(2.123,0,-.694,.494,.901,3.921,enamel,mosaic);
  b(2.161,.895,-.697,.574,.068,4.017,honey);
  for(let i=0;i<3;i++)stack(2.167,.963,-2.194+i*.484,4-i);
  f.mark('folding ledge',2.195,.441,.966);
  // Sorting bench at the stair heel leaves the transverse route free.
  b(0,0,-4.338,3.219,.886,.822,steel,metal);
  b(0,.881,-4.362,3.319,.073,.928,porcelain,stone);
  for(let i=0;i<3;i++)stack(-1.207+i*.551,.955,-4.379,3+(i%2)*2);
  f.mark('linen sorting',.774,-4.523,.953);
  f.mark('rear dispatch',0,-10.942,0);
}

function supplies(f,K){
  const {b,emit,lit}=K;
  // Bulk detergent, softener and oxygen brightener. Each header tank has
  // a sight strip, a dose lever, a nozzle and a cup below on the drip tray.
  b(1.902,1.042,.09,.058,1.171,1.788,silver,metal);
  b(2.103,1.018,.09,.452,.045,1.806,steel,metal);
  b(2.1,2.173,.09,.441,.079,1.817,enamel,metal);
  for(let i=0;i<3;i++){
    const z=.627-i*.532,c=[celadon,[.651,.326,.093],blue][i];
    b(2.107,1.51,z,.346,.539,.419,porcelain,china);
    b(2.101,2.049,z,.324,.057,.425,c,metal);
    b(2.282,1.529,z-.123,.023,.489,.045,steel,metal);
    b(2.3,1.537,z-.123,.016,[.324,.151,.443][i],.044,c,china);
    b(2.141,1.366,z,.213,.144,.166,c,metal);
    b(2.159,1.296,z,.047,.071,.044,silver,metal);
    b(2.288,1.43,z,.098,.041,.155,ink,metal);
    b(2.158,1.065,z,.13,.127,.14,mist,china);
    b(2.158,1.178,z,.137,.024,.156,c,china);
    for(let j=0;j<=i;j++)b(2.291,1.735,z+.084+(j-i*.5)*.069,.024,.136,.046,c,metal);
  }
  f.mark('detergent dose',2.181,.09,1.388);
  // Small mesh wash bags on pegs over the folding run.
  b(1.93,1.971,-1.735,.119,.146,1.582,honey);
  for(let i=0;i<4;i++){
    const z=-1.192-i*.36;
    b(2.04,1.994,z,.129,.038,.038,silver,metal);
    if(i===2)continue;
    b(2.06,1.865,z,.021,.148,.025,ink,linen);
    emit('inSuitBag',2.056,1.422,z,.273,.456,.128,[paper,blue,ink,celadon][i],linen,Math.PI/2);
    b(2.067,1.431,z,.129,.026,.245,rust,linen);
  }
  // Job tickets under magnetic clips face the courier lane at the back.
  b(0,1.211,-3.951,2.649,1.074,.116,enamel,metal);
  for(let j=0;j<2;j++){
    const y=1.283+j*.459;
    b(0,y+.335,-4.021,2.572,.053,.027,silver,metal);
    for(let i=0;i<9;i++){
      if((i+3*j)%5===1)continue;
      const x=-1.086+i*.271;
      b(x,y+.051,-4.017,.211,.319,.014,paper,linen);
      b(x,y+.22,-4.029,.181,.056,.013,[rust,ink,blue][(i+j)%3],linen);
      b(x,y+.087,-4.028,.133,.043,.014,steel,linen);
    }
  }
  b(0,2.317,-4.073,2.862,.068,.362,steel,metal);
  lit(0,2.295,-4.173,2.777,.036,.097,porcelain,1.53);
  // Steam generator controls clear of the hot platen. Supply leaves the
  // cabinet at the top and feeds the iron along the overhead swivel.
  b(-4.872,1.271,-7.626,.367,.954,1.176,enamel,metal);
  b(-4.676,1.549,-7.627,.049,.57,1.077,silver,metal);
  b(-4.781,2.209,-8.113,.055,.217,.047,steel,metal);
  b(-4.479,2.395,-8.112,.653,.05,.05,silver,metal);
  for(const z of [-7.892,-7.343]){
    emit('inDrumGlass',-4.625,1.682,z,.433,.433,.08,paper,china,Math.PI/2);
    emit('inDrumLip',-4.625,1.682,z,.433,.433,.08,ink,metal,Math.PI/2);
    b(-4.596,1.874,z,.012,.031,.058,ink,metal);
    if(z< -7.6)b(-4.596,1.896,z,.012,.122,.018,rust,metal);
    else b(-4.596,1.896,z+.059,.012,.018,.122,rust,metal);
    lit(-4.676,1.375,z,.044,.076,.098,z< -7.6?gold:celadon,1.49);
    b(-4.935,.785,z,.049,.49,.051,silver,metal);
  }
  b(-4.936,.761,-7.715,.045,.062,.821,steel,metal);
  b(-4.548,.762,-8.103,.806,.054,.054,steel,metal);
  b(-4.168,.772,-8.115,.055,.134,.051,silver,metal);
  f.mark('press control',-4.611,-7.594,1.718);
}

export function laundry(f,K){
  parts();
  frontage(f,K);
  machines(f,K);
  linenCare(f,K);
  supplies(f,K);
  f.special={...f.special,steam:[-1.87,-6.103,1.516,31,9,73],claim:f.collection<-3.8?[-4.45,6.415,1.59,-9,1,65]:[-3.67,6.415,1.59,-4,1,65]};
}
