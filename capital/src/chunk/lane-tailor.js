// Lane 114 alterations. The real shop sends bulky work out (see
// taipei-reference.md). This wider unit handles repairs and touch-ups.
// Interior metres, +v looks out to the arcade. Keep the route x = ±1.03 free.
import {lay,MESH} from '../meshes.js';
import {wood,metal,linen,brass,ink,steel,bronze,paper,porcelain,
  walnut,honey,mist,shade} from './room-kit.js';

const {sin,cos,PI,hypot}=Math;
const navy=[.026,.051,.113], pine=[.028,.127,.116], coral=[.603,.12,.066],
  ecru=[.664,.504,.296], ochre=[.854,.459,.069], sky=[.221,.418,.608],
  plum=[.285,.047,.096], lilac=[.349,.255,.446], jade=[.112,.327,.283],
  tan=[.226,.146,.103], chalk=[.864,.865,.792], white=[.92,.937,1];
const suiting=[navy,ink,tan,pine,plum,navy,steel,navy];
const fabrics=[mist,ecru,coral,sky,pine,plum,tan,ochre,navy,lilac,jade,chalk];

// Shared profiles leave air under the sleeves, between the lapels and
// below the press handle. A hanging jacket uses one instance on the rail.
function patterns(){
  if(MESH.inBlazer)return;
  const F=[];
  const quad=(a,b,c,d=c)=>{
    const u=b.map((v,i)=>v-a[i]),v=d.map((v,i)=>v-a[i]);
    const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const l=hypot(...n);
    if(l>1e-8)F.push({P:[a,b,c,d],N:Array(4).fill(n.map(x=>x/l))});
  };
  const finish=name=>{lay(name,F); F.length=0;};
  // Section rows give height, half-width, half-depth and the moving
  // centre of each ring. A soft oblong keeps the hem and cuff corners.
  function shape(n,sections,exponent=1){
    const curve=k=>Math.sign(k)*Math.abs(k)**exponent;
    const ring=([y,w,d,x=0,z=0],i)=>[x+w*curve(sin(2*PI*i/n)),y,z+d*curve(cos(2*PI*i/n))];
    for(let i=0;i<n;i++){
      let p=sections[0];
      quad([p[3]||0,p[0],p[4]||0],ring(p,i+1),ring(p,i));
      for(const q of sections.slice(1)){
        quad(ring(p,i),ring(p,i+1),ring(q,i+1),ring(q,i)); p=q;
      }
      quad([p[3]||0,p[0],p[4]||0],ring(p,i),ring(p,i+1));
    }
  }
  shape(16,[[0,.339,.411],[.18,.317,.402],[.393,.292,.371],[.68,.324,.493],
    [.824,.369,.45],[.872,.349,.399],[.94,.147,.302],[1,.125,.254]],.79);
  for(const side of [-1,1]){
    shape(8,[[.065,.074,.196,side*.425,.156],[.41,.084,.202,side*.404,-.043],
      [.784,.093,.316,side*.375],[.861,.071,.197,side*.346],[.883,.051,.148,side*.303]]);
  }
  finish('inBlazer');
  for(const q of [-1,1]){
    const p=[0,.403,.413],a=[q*.223,.766,.457],b=[q*.155,.809,.476],
      c=[q*.213,.839,.401],d=[q*.123,.97,.262];
    const dart=(x,y,z)=>q>0?quad(x,y,z):quad(x,z,y);
    dart(p,a,b); dart(b,c,d); dart(p,b,d);
  }
  finish('inRevers');
  quad([0,.544,.489],[.112,.767,.497],[-.112,.767,.497]);
  quad([-.112,.767,.497],[.112,.767,.497],[.125,.971,.311],[-.125,.971,.311]);
  finish('inShirt');
  // Folded bolts and the narrow guide board share a rounded profile.
  shape(12,[[0,.449,.424],[.167,.487,.469],[.712,.495,.498],[1,.451,.485]],.39);
  finish('inFold');
  shape(12,[[0,.5,.5],[.14,.48,.48],[.898,.372,.372],[.922,.148,.148],[1,.148,.148]]);
  finish('inThreadCone');
  shape(16,[[0,.5,.5],[.99,.5,.5],[1,.461,.461]]);
  finish('inClothRoll');
  // A pointed sole and a wide heel. The cords attach at the heel.
  const plan=[[.47,.43],[.5,-.421],[.163,-.5],[-.223,-.375],[-.49,0],[-.223,.375],[.163,.5]];
  for(let i=0;i<plan.length;i++){
    const [a,b]=plan[i],[c,d]=plan[(i+1)%plan.length];
    const p=[a,0,b],q=[c,0,d],r=[c*.864+.065,1,d*.804],s=[a*.864+.065,1,b*.804];
    quad(p,q,r,s);quad([0,0,0],q,p);quad([0,1,0],s,r);
  }
  finish('inIron');
  const fold=(i,j)=>{
    const t=i/48;
    return [t-.5+.012*sin(t*PI*8)*(1-j),j+(1-j)*.006*sin(PI*t*14),.412*cos(t*PI*14)+.079*sin(t*PI*5+j*2)];
  };
  for(let i=0;i<48;i++)for(const j of [0,.5]){
    const a=fold(i,j),b=fold(i+1,j),c=fold(i+1,j+.5),d=fold(i,j+.5);
    quad(a,b,c,d);quad(d,c,b,a);
  }
  finish('inFittingCurtain');
  // The cloth bends around the worktop before falling into slack folds.
  const path=[[1,-.5],[1,.276],[.984,.351],[.925,.391],[.391,.405],[0,.458]];
  const at=(i,j)=>{
    const [y,z]=path[j],u=i/18;
    return [u-.5,y+.014*(1-y)*cos(4*PI*u),z+.037*(1-y)*sin(5*PI*u+j*.176)];
  };
  for(let i=0;i<18;i++)for(let j=0;j<path.length-1;j++){
    const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1);
    quad(d,c,b,a);quad(a,b,c,d);
  }
  finish('inPressCloth');
}

// The colour of the lapels, buttons and shirt is independent of the cloth.
function display(K,x,z,a,c,tie,h,skirt){
  const {b,emit,cyl}=K;
  const at=(u,v)=>[x+u*cos(a)+v*sin(a),z+v*cos(a)-u*sin(a)];
  function detail(u,y,v,w,l,d,col,mat=linen){
    const [px,pz]=at(u,v); b(px,y,pz,w,l,d,col,mat,a);
  }
  const floor=.204, y=h-.752;
  cyl(x,floor,z,.363,.039,ink);
  cyl(x,floor+.038,z,.032,y-floor-.02,bronze,brass);
  if(skirt)emit('inFittingCurtain',x,y-.33,z,.352,.447,.14,shade(c,.87),linen,a);
  else for(const q of [-1,1])detail(q*.082,y-.603,0,.148,.698,.131,shade(c,.77));
  for(const [mesh,col] of [['inBlazer',c],['inRevers',shade(c,1.75)],['inShirt',chalk]]){
    emit(mesh,x,y,z,.603,.752,.285,col,linen,a);
  }
  cyl(x,h-.01,z,.118,.068,ecru,linen);
  cyl(x,h+.058,z,.099,.018,walnut,wood);
  cyl(x,h+.075,z,.044,.035,bronze,brass);
  for(let j=0;j<3;j++)detail(0,y+.25-j*.063,.12,.017,.017,.015,bronze,brass);
  for(const q of [-1,1])detail(.109*q,y+.154,.097,.103,.018,.018,shade(c,1.36));
  detail(.106,y+.466,.125,.069,.022,.012,tie);
  for(let j=0;j<4;j++)detail(0,h-.126-.061*j,.123+j*.009,.043+j*.004,.063,.018,tie);
}

function shopfront(f,K){
  const {b,emit,lit,cyl}=K;
  for(const [x,w] of [[-3.451,4.014]]){
    b(x,.007,2.836,w-.083,.131,.649,walnut);
    b(x,.135,2.836,w,.069,.767,honey);
    b(x,2.859,2.812,w,.061,.049,ink,metal);
    for(const q of [-1,1])b(x+q*(w/2-.261),2.911,2.812,.023,.729,.023,steel,metal);
  }
  for(const [x,a,c,t,h,g] of [[-5.213,.32,navy,coral,1.816,false],
    [-4.059,.041,paper,pine,1.684,true],[-1.79,-.373,tan,ochre,1.758,false]]){
    display(K,x,2.813,a,c,t,h,g);
    cyl(x,2.732,2.81,.145,.169,ink);
    lit(x,2.719,2.81,.122,.019,.121,[1,.801,.568],2.97);
  }
  // Swatch cards in the window make the gap between displays deliberate.
  for(let j=0;j<4;j++){
    const x=-3.164+j*.157;
    b(x,.204,2.77,.136,.82,.099,walnut);
    for(let i=0;i<5;i++)b(x,.288+i*.139,2.834,.131,.131,.044,fabrics[(i+j*3)%12],linen);
  }
  K.counter(-2.942,.742,2.871,.677,.947,pine,ecru);
  // Ticket tray, open alteration register and measuring tape with a drop.
  b(-2.079,.948,.759,.414,.039,.289,plum,linen);
  for(const x of [-2.179,-1.977]){
    b(x,.985,.76,.196,.009,.278,chalk,linen);
    for(let j=0;j<4;j++)b(x,.994,.723+j*.026,.135,.002,.005,steel,metal);
  }
  b(-2.578,.948,.741,.247,.077,.21,walnut);
  for(let j=0;j<4;j++)b(-2.58,.974+j*.018,.741,.212,.068,.153,j%2?paper:chalk,linen,.149*j);
  b(-2.934,.948,.869,.027,.006,.525,ochre,linen);
  b(-2.934,.466,1.134,.027,.487,.008,ochre,linen);
  for(let i=0;i<10;i++)b(-2.939,.492+i*.048,1.14,i%2?.011:.017,.003,.005,ink,metal);
  for(let j=0;j<3;j++)emit('inFold',-3.739+.014*j,.947+j*.068,.728,.565,.071,.464,
    [tan,navy,ecru][j],linen,j*.067);
  // Service bell and pencil cup are on the cashier's side.
  cyl(-1.732,.948,.883,.119,.026,bronze,brass);
  emit('dome',-1.732,.971,.883,.104,.051,.104,bronze,brass);
  cyl(-1.732,1.02,.883,.025,.02,ink);
  K.mug(-3.267,.951,.59,jade);
  for(let i=0;i<3;i++)cyl(-3.29+.019*i,1.006,.593,.013,.131-.024*i,i?ochre:coral,wood);
  f.mark('measure and ticket',-2.081,.994,.998);
}

function sewing(f,K){
  const {b,emit,cyl,lit}=K,x=-3.345,v=-1.768;
  const piece=(u,y,z,w,h,d,c,m=metal)=>b(x+u,y,v+z,w,h,d,c,m);
  const wheel=(u,y,z,d,w,c)=>emit('disc',x+u,y-d/2,v+z,d,d,w,c,metal,PI/2);
  // Pedal, flywheel and motor share the right end of the drive table.
  for(const q of [-1,1]){
    piece(q*.686,.012,0,.081,.039,.679,ink);
    piece(q*.686,.049,0,.054,.707,.393,mist);
    piece(q*.686,.631,0,.088,.108,.633,steel);
  }
  piece(0,.146,-.16,1.374,.081,.065,steel);
  piece(-.188,.062,.091,.304,.034,.228,ink);
  for(let j=0;j<5;j++)piece(-.188,.096,.028+.032*j,.267,.007,.012,steel);
  piece(.071,.132,-.025,.027,.441,.023,steel);
  piece(.24,.561,-.022,.324,.173,.226,steel);
  piece(0,.739,0,1.736,.061,.736,ecru,wood);
  piece(0,.762,.369,1.723,.018,.016,honey,wood);
  piece(-.021,.801,.074,.635,.031,.242,ink);
  piece(.178,.827,.069,.149,.287,.168,porcelain);
  piece(-.061,1.019,.068,.584,.119,.167,porcelain);
  piece(-.282,.903,.068,.121,.176,.152,porcelain);
  piece(-.296,.838,.078,.015,.066,.017,steel);
  piece(-.282,.839,.086,.039,.009,.042,ink);
  piece(-.295,.832,.083,.004,.064,.005,ink);
  piece(-.082,1.049,.155,.216,.037,.009,pine);
  piece(-.108,1.061,.162,.128,.012,.006,chalk);
  piece(.196,.893,.157,.088,.089,.014,steel);
  wheel(.259,1.047,.069,.163,.083,steel);
  wheel(.305,1.047,.069,.146,.015,porcelain);
  wheel(.318,1.047,.069,.063,.026,ink);
  emit('disc',x+.199,.919,v+.174,.046,.046,.027,ink,metal);
  // Upright thread stand. A small cone sits on each support tray.
  piece(.488,.804,-.206,.023,.74,.023,steel);
  for(const h of [.921,1.439])piece(.488,h,-.206,.375,.012,.024,steel);
  for(const i of [-1,1]){
    const u=x+.488+i*.112;
    cyl(u,.928,v-.206,.136,.017,ink);
    emit('inThreadCone',u,.947,v-.206,.095,.178,.095,i<0?coral:chalk,linen);
    cyl(u,1.122,v-.206,.005,.323,i>0?paper:coral,linen);
  }
  // Cloth travels under the needle and falls over the edge of the table.
  emit('inPressCloth',x-.445,.416,v+.181,.447,.421,.533,sky,linen);
  piece(-.587,.8,-.194,.043,.564,.04,ink);
  piece(-.48,1.328,-.194,.297,.041,.083,ink);
  lit(x-.441,1.307,v-.194,.226,.023,.066,white,2.2);
  for(let i=0;i<4;i++)emit('inThreadCone',x+.631,.801,v+.014+i*.076,.065,.098,.065,fabrics[i+4],linen);
  // A wheeled low chair drawn back far enough to see the working face.
  const px=x-.311,pz=v+.878;
  cyl(px,.047,pz,.074,.405,steel);
  for(let j=0;j<3;j++)b(px,.061,pz,.521,.046,.042,ink,metal,j*PI/3);
  emit('inStool',px,.426,pz,.449,.098,.449,plum,linen);
  b(px,.283,pz+.222,.051,.509,.051,ink,metal);
  emit('inSeat',px,.673,pz+.238,.389,.207,.076,plum,linen);
  f.mark('lockstitch needle',x-.298,v+.104,.838);
}

function fitting(f,K){
  const {b,emit,lit}=K;
  // A mirror at the closed back, hooks along the return and a partly
  // drawn pleated curtain. The gap at the right is the way in.
  b(2.296,0,-3.91,2.088,2.474,.092,pine);
  b(1.291,0,-2.983,.087,2.474,1.918,pine);
  b(2.302,2.404,-2.03,2.083,.071,.089,walnut);
  b(2.67,.135,-3.812,.917,2.146,.11,honey);
  b(2.67,.19,-3.752,.823,2.029,.014,[.383,.46,.465],metal);
  lit(2.67,2.24,-3.743,.831,.04,.087,[1,.891,.732],2.06);
  b(1.918,1.735,-3.82,.107,.057,.093,bronze,brass);
  for(let i=0;i<3;i++){
    b(1.432,1.777,-2.616-.327*i,.202,.041,.036,bronze,brass);
  }
  K.stool(1.76,-3.418,.463,.416);
  b(2.369,.006,-2.939,1.695,.019,1.549,tan,linen);
  emit('inFittingCurtain',1.789,.085,-2.029,.971,2.337,.212,plum,linen);
  for(let i=0;i<7;i++)b(1.375+.137*i,2.341,-2.027,.026,.098,.134,bronze,brass);
  // Waiting bench across the shop, with the sample book left open.
  b(2.931,.036,.471,.655,.331,2.267,walnut);
  for(const v of [-.257,.479,1.215]){
    emit('inSeat',2.912,.324,v,.631,.156,.724,plum,linen);
    emit('inSeat',3.227,.447,v,.146,.427,.724,shade(plum,.751),linen);
  }
  for(const q of [-1,1])b(2.936,.48,1.242+q*.116,.277,.024,.231,paper,linen);
  for(let i=0;i<5;i++)b(2.934,.505,1.071+i*.085,.223,.011,.065,suiting[i],linen);
  // A second shoulder-width mirror allows a fitting without tying up the booth.
  b(3.295,.287,-1.312,.071,1.901,.944,honey);
  b(3.251,.354,-1.313,.032,1.764,.858,mist,metal);
  emit('inFold',2.663,.008,-1.262,.869,.092,.801,tan,wood,-.128);
  emit('inFold',2.663,.098,-1.262,.821,.017,.764,ecru,linen,-.128);
  for(const q of [-1,1]){
    b(3.167,1.842,-1.312+q*.449,.196,.035,.033,bronze,brass);
    b(3.073,1.838,-1.312+q*.449,.023,.082,.036,bronze,brass);
    b(3.108,1.849,-.859+q*.029,.029,.026,.067,ochre,linen);
    const h=q<0?.999:.564;
    b(3.108,1.853-h,-.859+q*.047,.018,h,.031,ochre,linen);
    b(3.108,1.847-h,-.859+q*.047,.021,.028,.041,bronze,brass);
  }
  lit(3.214,2.154,-1.313,.051,.04,.768,[1,.83,.67],2.112);
  for(let i=0;i<3;i++){
    const v=.106+i*.532;
    b(3.294,1.327,v,.086,.881,.439,walnut);
    b(3.251,1.37,v,.027,.79,.382,paper,linen);
    for(let j=0;j<3;j++)b(3.223,1.464+.213*j,v,.036,.169,.266,fabrics[i*3+j],linen);
  }
  f.mark('fitting mirror',2.674,-3.327,.029);
}

function pressed(f,K){
  const {b,emit,lit,cyl}=K;
  // A compact ironing station, sleeve buck and suspended
  // steam feed. The broad cutting tables are at the off-site workroom.
  const x=-3.426,z=-4.497;
  b(x,.008,z,1.176,.074,.509,ink,metal);
  b(x,.073,z,.644,.727,.435,jade,metal);
  b(x,.769,z,1.432,.092,.413,steel,metal);
  emit('inFold',x,.854,z,1.634,.122,.578,ecru,linen);
  emit('inPressCloth',x-.286,.446,z+.074,.639,.535,.621,navy,linen);
  cyl(x-.666,.948,z-.206,.031,.268,steel);
  emit('inFold',x-.528,1.212,z-.193,.548,.085,.136,sky,linen);
  const u=x+.363;
  emit('inIron',u,.976,z,.293,.022,.134,steel,metal);
  emit('inIron',u,.998,z,.286,.067,.127,porcelain,metal);
  b(u+.031,1.114,z,.192,.038,.036,ink,metal);
  for(const q of [-1,1])b(u+.032+.084*q,1.051,z,.032,.074,.037,ink,metal);
  cyl(u+.024,1.061,z,.062,.026,coral);
  b(x+.737,.193,z-.124,.029,1.992,.028,steel,metal);
  b(x+.525,.184,z-.124,.462,.05,.052,steel,metal);
  b(x+.623,2.137,z-.124,.244,.038,.04,steel,metal);
  cyl(x+.512,1.019,z-.122,.012,1.121,ink);
  b(x+.493,1.014,z-.077,.027,.023,.157,ink,metal,-.221);
  b(x+.771,1.366,z-.122,.134,.212,.079,porcelain,metal);
  lit(x+.771,1.471,z-.081,.083,.025,.009,coral,1.86);
  b(x+.771,.876,z-.122,.165,.028,.151,steel,metal);
  f.mark('sleeve press',x-.492,z-.19,1.297);

  // Labeled folded uniforms on the lower shelf, rolls above, and
  // small parcels in the dispatch pigeonholes at the far right.
  K.counter(-3.523,-6.138,4.212,.641,.887,walnut,honey);
  b(-3.54,.895,-6.501,4.246,1.757,.081,tan);
  for(let i=0;i<=4;i++)b(-5.594+1.026*i,.882,-6.248,.055,1.771,.531,honey);
  for(const y of [1.353,2.633])b(-3.54,y,-6.234,4.165,.049,.567,honey);
  for(let j=0;j<4;j++){
    const px=-5.074+j*1.024;
    for(let i=0;i<4;i++){
      if(j===1&&i>=2)continue;
      emit('inFold',px,.894+i*.095,-6.172,.668,.097,.416,suiting[(i+j)%8],linen,.002+i*.026);
      if(i===1)b(px,.991,-5.959,.119,.064,.013,chalk,linen);
    }
    if(j===1){
      // The narrow shelf pitch separates boxed samples from rolled bolts.
      for(const h of [1.782,2.227])b(px,h,-6.249,.989,.049,.525,honey);
      for(let k=0;k<3;k++){
        const h=[1.402,1.832,2.276][k];
        b(px-.165,h,-6.206,.495,.247,.357,k?tan:ecru,linen);
        b(px-.162,h+.055,-6.021,.136,.053,.012,paper,linen);
        for(let l=0;l<3;l++)b(px+.244,h+.068*l,-6.166,.316,.066,.324,suiting[k+l],linen,l*.109);
      }
      continue;
    }
    const bolts=j===0?[chalk,sky,mist,pine,navy]:j===2?[ecru,ochre,coral,plum,tan]:[jade,pine,steel,navy,ink];
    for(let k=0;k<5;k++){
      const u=px-.372+k*.185,h=.871+.371*K.roll();
      emit('inClothRoll',u,1.403,-6.145,.169,h,.169,bolts[k],linen);
      if((j+k)%3===1)b(u,1.514,-6.056,.145,.081,.021,paper,linen);
    }
  }
  b(2.261,.06,-6.394,1.99,2.522,.087,walnut);
  for(const x of [1.293,2.273,3.253])b(x,.043,-6.167,.06,2.561,.644,honey);
  for(let i=0;i<5;i++){
    const y=.083+i*.603;
    b(2.271,y,-6.151,2.041,.074,.623,honey);
    if(i===4)break;
    for(const q of [-1,1]){
      const u=2.27+q*.486;
      if(i===2&&q===-1)continue;
      const h=.251+.191*K.roll();
      b(u,y+.076,-6.157,.744,h,.477,i%2?tan:ecru,linen);
      b(u,y+.085,-5.914,.058,h-.007,.012,shade(honey,1.43),linen);
      b(u+.183,y+.178,-5.906,.179,.093,.018,chalk,linen);
      b(u+.183,y+.215,-5.895,.124,.021,.005,ink,linen);
    }
  }
  f.mark('outgoing alterations',1.786,-5.91,1.363);
}

function wardrobe(K){
  const {b,emit}=K;
  // Hung side-on by the shoulder, above drawers and tagged bolts.
  const x=-5.492;
  for(const [v,n,c] of [[.435,13,pine],[-3.516,11,walnut]]){
    const span=n*.238+.247;
    b(x,.008,v,.555,.082,span,ink,metal);
    b(x,.087,v,.602,.544,span,c);
    for(const h of [.612,2.437])b(x,h,v,.664,.072,span,honey);
    for(const q of [-1,1])b(x,.603,v+q*(span/2-.032),.601,1.889,.062,c);
    b(x,2.126,v,.033,.033,span,bronze,brass);
    for(let i=0;i<n;i++){
      const pv=v-span/2+.226+i*.168+(i>=6?.097:0),h=.802+K.roll()*.177;
      const cloth=v<0?suiting[i%8]:[navy,sky,mist,chalk,ecru,sky,pine,jade,steel,navy,plum,tan,tan][i];
      emit('inBlazer',x,2.054-h,pv,.534,h,.109,cloth,linen,.229+K.roll()*.073);
      b(x,2.032,pv,.016,.121,.018,bronze,brass);
      if(i%3===0)b(x+.234,1.516,pv-.062,.025,.102,.074,chalk,linen);
    }
    const pv=v+span/2-.412;
    for(const [mesh,c] of [['inBlazer',v<0?tan:navy],['inRevers',v<0?honey:steel],['inShirt',chalk]])
      emit(mesh,x,1.287,pv,.546,.766,.217,c,linen,PI/2-.127);
    b(x,2.034,pv,.021,.119,.021,bronze,brass);
    for(let i=0;i<5;i++){
      const pv=v+span*((i+.5)/5-.5);
      b(x+.301,.161,pv,.036,.407,span/5-.029,shade(c,1.42));
      b(x+.342,.444,pv,.053,.022,.172,bronze,brass);
    }
  }
}

function orders(f,K){
  // The only shelf near the end of the aisle is flat against the wall.
  // There is no invented through-door to a neighbouring property.
  const {b,lit,emit}=K;
  b(-.083,.146,-6.491,2.143,2.416,.095,walnut);
  b(-.083,1.149,-6.429,2.01,1.309,.041,pine,linen);
  for(let j=0;j<2;j++){
    const y=2.311-j*.517;
    b(-.079,y,-6.367,1.903,.044,.082,bronze,brass);
    for(let i=0;i<8;i++){
      if((i===5&&j===0)||(i===3&&j===1))continue;
      const x=-.873+i*.225,h=.212+K.roll()*.174;
      b(x,y-h,-6.379,.163,h+.018,.023,[paper,chalk,sky,ecru][(i+j*3)%4],linen);
      b(x,y-.114,-6.361,.103,.019,.017,ink,linen);
      b(x,y-.063,-6.332,.053,.095,.048,j?coral:ochre,metal);
    }
  }
  b(-.081,2.471,-6.339,2.18,.105,.347,honey);
  lit(-.084,2.437,-6.221,1.858,.034,.089,[1,.821,.641],2.46);
  b(-.084,.951,-6.328,2.179,.073,.418,honey);
  for(const q of [-1,1]){
    b(-.084+q*.79,.559,-6.397,.063,.406,.173,bronze,brass);
    b(-.084+q*.79,.877,-6.283,.063,.074,.331,bronze,brass);
    emit('inFold',-.087+q*.489,1.026,-6.324,.664,.107,.339,q<0?navy:plum,linen);
    b(-.087+q*.489,1.132,-6.324,.111,.006,.342,ecru,linen);
    b(-.087+q*.489,1.06,-6.15,.111,.078,.012,ecru,linen);
  }
  f.mark('ticketed returns',-.563,-6.156,1.138);
}

// Practical luminaire surfaces only. The lane shell owns the four lights.
function lightBanks(K){
  const {b,lit}=K;
  for(const x of [-3.419,2.133])for(const v of [.691,-1.683,-4.713]){
    for(const q of [-1,1])b(x+.516*q,3.216,v,.018,.426,.021,ink,metal);
    b(x,3.192,v,1.38,.081,.246,mist,metal);
    for(const q of [-1,1])lit(x,3.158,v+.058*q,1.281,.041,.051,white,2.3);
  }
}

export function tailor(f,S,K){
  patterns();
  shopfront(f,K);
  sewing(f,K);
  fitting(f,K);
  pressed(f,K);
  wardrobe(K);
  orders(f,K);
  lightBanks(K);
  f.special={...f.special,
    stitching:[-2.29,-.466,1.398,38,16,54],
    pressing:[-1.995,-3.013,1.388,42,13,56]};
}
