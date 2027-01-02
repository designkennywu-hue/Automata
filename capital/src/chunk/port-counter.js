// The dial, lever and pivot follow the silhouette of an old Berkel scale.
// https://www.uwkringding.be/item/weegschaal-berkel/HG-2023-98351
import {lay,MESH} from '../meshes.js';
import {quad,tube} from './under-base.js';
import {bar} from './channel-letters.js';
import {wood,brass,linen,stone,metal,china,shade,ink,bronze,steel,porcelain,honey,paper,walnut} from './room-kit.js';
const {PI,cos,sin}=Math;
const pine=[.054,.136,.096],berry=[.57,.037,.021],zinc=[.413,.419,.369],cream=[.736,.611,.352];
function makeScale(){
  if(MESH.kpPan)return;
  const pan=[],rim=[],casework=[],face=[],tick=[],needle=[];
  const p=(t,r,y)=>[sin(t*PI/14)*r,y,cos(t*PI/14)*r];
  for(let i=0;i<28;i++){
    const A=(r,h)=>p(i,r,h),B=(r,h)=>p(i+1,r,h);
    quad(pan,[A(.002,.026),A(.088,.026),B(.088,.026),B(.002,.026)],[0,1,0]);
    for(const s of [-1,1])quad(pan,[A(.088,.026),A(.149,.076),B(.149,.076),B(.088,.026)],[0,s,0]);
    quad(pan,[A(.148,.076),A(.154,.076),B(.154,.076),B(.148,.076)],[0,1,0]);
  }
  // The dial opens out above the hub. The enamel casing has a rolled brass
  // edge and the pointer sits clear of the printed graduation in depth.
  const dial=(i,r,z)=>[sin((i-25)*.021)*r,cos((i-25)*.021)*r,z];
  for(let i=0;i<50;i++){
    const strip=(F,r,R,v,V)=>quad(F,[dial(i,r,v),dial(i+1,r,v),dial(i+1,R,V),dial(i,R,V)],[0,0,1]);
    strip(casework,.024,.293,.042,.042);strip(casework,.293,.302,.042,.033);
    strip(rim,.112,.267,.044,.044);strip(face,.12,.261,.046,.046);
    quad(casework,[dial(i,.302,.033),dial(i+1,.302,.033),dial(i+1,.302,-.054),dial(i,.302,-.054)],[0,1,0]);
    quad(casework,[dial(i,.024,-.054),dial(i+1,.024,-.054),dial(i+1,.302,-.054),dial(i,.302,-.054)],[0,0,-1]);
    if(i>2&&i<48){
      const a=dial(i,i%5?.24:.191,.047),b=dial(i,.255,.047);
      bar(tick,a[0],a[1],b[0],b[1],i%5?.0016:.003,.048,.001);
    }
  }
  for(const i of [0,50]){
    const s=i===0?-1:1;
    quad(casework,[dial(i,.024,-.054),dial(i,.024,.042),dial(i,.297,.042),dial(i,.297,-.054)],[s,0,0]);
    bar(casework,.048*s,.094,.131*s,.243,.014,.044,.007);
  }
  bar(needle,0,.012,-.053,.224,.005,.054,.005);
  tube(rim,Array.from({length:29},(_,i)=>p(i,.068,0).map((a,j)=>j===1?p(i,.068,0)[2]:j===2?.051:a)),.005,6);
  for(const [name,F] of Object.entries({Pan:pan,Trim:rim,Case:casework,Dial:face,Tick:tick,Needle:needle}))lay('kp'+name,F);
}
function weigh(K,x,y,z){
  makeScale();
  const {b,cyl,emit}=K;
  for(const s of [-1,1])for(const t of [-1,1])cyl(x+s*.191,y,z+t*.083,.039,.023,ink);
  b(x,y+.023,z,.516,.066,.255,berry,metal);
  b(x,y+.089,z,.49,.022,.233,shade(berry,.78),metal);
  cyl(x-.12,y+.104,z,.153,.171,berry);cyl(x-.12,y+.267,z,.095,.036,bronze,brass);
  b(x-.12,y+.28,z+.048,.03,.031,.061,bronze,brass);
  cyl(x+.115,y+.104,z,.081,.058,steel);cyl(x+.115,y+.162,z,.058,.033,bronze,brass);
  for(const [mesh,c,m] of [['Trim',bronze,brass],['Case',berry,metal],['Dial',porcelain,china],['Tick',ink,metal],['Needle',berry,metal]])
    emit('kp'+mesh,x-.12,y+.273,z,1,1,1,c,m,0,.376,37);
  emit('kpPan',x+.115,y+.168,z,1,1,1,zinc,metal,0,.875,37);
  for(let i=0;i<5;i++){
    const a=PI*i*.4;
    emit('inFruit',x+.115+.073*cos(a),y+.203,z+.073*sin(a),.08,.079,.076,shade([.762,.092,.02],.744+.084*i),china,a);
  }
  emit('inFruit',x+.124,y+.245,z,.088,.084,.086,[.674,.177,.023],china);
}
function salesDesk(K,f){
  const {roll}=K;
  // Align the counter end with the wall shelving. This leaves the full
  // turn past the parked insulated door and back to the packing bench.
  const shift=-.263;
  const b=(x,...args)=>K.b(x+shift,...args);
  // Keep a one-metre staff aisle at the return. A brass kick rail runs
  // along the front of the counter, out of the machine's turning circle.
  b(-1.666,.006,-.987,2.186,.14,.63,ink,wood);
  b(-1.666,.134,-.987,2.231,.774,.687,pine,wood);
  b(-1.666,.908,-.987,2.316,.059,.764,[.639,.546,.383],stone);
  for(let i=0;i<36;i++){
    b(-2.74+i*.0615,.165,-.629,.046,.726,.032,shade(pine,.763+.672*roll()),wood);
  }
  b(-1.664,.857,-.6,2.234,.026,.023,bronze,brass);
  b(-1.664,.156,-.59,2.226,.043,.037,bronze,brass);
  weigh(K,-1.929+shift,.967,-.963);
  f.mark('weigh pan',-1.814+shift,-.963,1.161);
  b(-.96,.967,-.927,.471,.093,.412,ink,metal);
  b(-.96,1.06,-.927,.433,.041,.374,steel,metal);
  b(-.926,1.1,-.936,.059,.112,.059,zinc,metal);
  b(-.926,1.206,-.926,.338,.151,.058,pine,metal);
  b(-.926,1.224,-.894,.29,.116,.012,ink,metal);
  // Display segments are printed. Adjacent bloom quads would overlap.
  for(let i=0;i<5;i++){
    const x=-1.021+i*.046,c=[.351,.799,.541];
    for(const k of (i===1?[0,2]:[0,1,2]))b(x,1.246+k*.034,-.885,.027,.004,.004,c,metal);
    if(i!==2)b(x-.011,1.253,-.884,.005,.057,.006,c,metal);
    b(x+.012,1.254,-.884,.005,.056,.006,c,metal);
  }
  b(-1.326,.967,-.982,.191,.173,.247,pine,metal);
  b(-1.326,1.14,-.978,.146,.016,.035,ink,metal);
  b(-1.326,1.154,-.978,.106,.13,.009,porcelain,linen);
  for(let j=0;j<7;j++)b(-1.336,1.171+.014*j,-.971,j%2?.052:.076,.004,.004,ink,metal);
  f.mark('order ticket',-1.326+shift,-.963,1.233);
  for(let i=0;i<7;i++)b(-2.512,.967+.018*i,-.942,.31,.017,.464,shade(paper,.668+roll()*.232),linen,(roll()-.5)*.266);
}
export function counter(K,f){
  salesDesk(K,f);
  const {b,cyl,roll,pick}=K;
  // Rear wrapping bench, ceramic crocks, tape spools and small drawers.
  b(-1.785,.007,-3.953,3.408,.883,.63,pine,wood);
  for(let j=0;j<6;j++)for(let k=0;k<2;k++){
    const x=-3.192+j*.563,y=.085+k*.398;
    b(x,y,-3.622,.547,.373,.026,shade(honey,.626+.207*roll()),wood);
    b(x,y+.242,-3.596,.124,.024,.039,bronze,brass);
  }
  b(-1.785,.89,-3.951,3.49,.067,.719,cream,wood);
  for(let j=0;j<3;j++){
    const x=-3.213+j*.193;
    cyl(x,.957,-3.984,.156,.217,shade(honey,.926+.168*j),linen);
    cyl(x,1.174,-3.984,.061,.007,walnut,wood);
  }
  for(const i of [0,2]){
    const x=-2.328+i*.603,v=-3.921+(i%2)*.061;
    if(i===0){
      b(x,.957,v,.545,.019,.429,honey,linen);
      for(const t of [-1,1]){
        b(x+t*.267,.973,v,.014,.2,.42,shade(cream,.776),linen);
        b(x,.973,v+t*.209,.523,t===1?.116:.198,.013,shade(cream,.684),linen);
        b(x+t*.312,1.166,v,.103,.01,.408,cream,linen);
        K.bottle(x+t*.067,.976,v-.105,pine,.96);
        cyl(x+t*.067,1.014,v-.105,.094,.125,cream,linen);
        cyl(x+t*.067,1.282,v-.105,.041,.034,bronze,brass);
      }
      for(let j=0;j<9;j++)K.emit('inKiposBulb',x+(j%3-1)*.107,1.01+Math.floor(j/6)*.085,v+.061+.088*(j%2),.104,.108,.094,
        shade([.927,.234,.023],.767+.26*roll()),china,j,.731,52);
      continue;
    }
    b(x,.957,v,.548,.241,.417,shade(cream,.593+.091*i),linen);
    b(x,1.198,v,.561,.026,.431,shade(cream,.673+.093*i),linen);
    b(x,1.225,v,.065,.008,.414,leafTape,linen);
    b(x,1.036,v+.214,.211,.127,.006,paper,linen);
    for(let j=0;j<9;j++)b(x-.082+j*.019,1.057,v+.22,.004+.006*roll(),.055,.004,ink,metal);
  }
  for(let i=0;i<4;i++)b(-1.772,.957+.004*i,-3.877,.201,.003,.314,shade(paper,.887+.051*i),linen,.027*i);
  for(let j=0;j<8;j++)b(-1.775,.974,-3.968+.028*j,j%3?.149:.09,.002,.006,ink,metal,.07);
  b(-1.598,.957,-3.857,.014,.015,.176,berry,wood,-.15);
  for(let h=0;h<2;h++)cyl(-1.766,.959+h*.03,-4.148,.104,.029,bronze,linen);
  K.plant(-.392,.957,-3.975,.622,pine);
  f.mark('packed orders',-1.725,-3.921,1.224);
  // Side shelves continue the bottled goods past the taller fresh stand.
  for(const x of [-3.563,-3.214])for(const z of [-3.398,-1.766,-.189])b(x,.006,z,.056,2.413,.058,pine,wood);
  for(let k=0;k<5;k++){
    const y=.28+k*.428;
    b(-3.378,y,-1.791,.406,.043,3.351,shade(honey,.824),wood);
    b(-3.169,y-.017,-1.791,.027,.067,3.355,pine,wood);
    for(let j=0;j<18;j++){
      if((j*13+k*17)%23<3)continue;
      const z=-3.279+j*.172+(roll()-.5)*.03;
      if(k===2&&j>3&&j<10){
        for(const h of [0,1]){
          cyl(-3.296,y+.044+.157*h,z,.149,.143,[.243,.337,.081],metal);
          cyl(-3.296,y+.187+.157*h,z,.152,.013,bronze,brass);
          b(-3.219,y+.074+.157*h,z,.008,.074,.082,cream,linen);
        }
        continue;
      }
      const c=pick([pine,walnut,[.276,.124,.034],[.193,.077,.036]]);
      const x=-3.323-roll()*.042,h=(k%2?.28:.193)+.035*roll();
      cyl(x,y+.043,z,.132,h,c,china);
      cyl(x,y+.093,z,.138,h*.462,k===1||k===2?paper:cream,linen);
      cyl(x,y+.043+h,z,.125,.025,bronze,brass);
      if(j%4===1)b(-3.143,y-.026,z,.009,.065,.131,cream,linen);
    }
  }
  f.mark('preserves rack',-3.209,-2.678,1.259);
}
const leafTape=[.082,.216,.121];
