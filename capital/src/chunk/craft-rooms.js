// Three workshops use the surveyed vaults and service pass. Coordinates in
// this file are local metres. The tables and task marks mirror as one unit.
import {lay,MESH} from '../meshes.js';
import {craftFront} from './craft-fronts.js';
import {wood,metal,linen,brass,tile,stone,china,ink,bronze,paper,porcelain,
  rust,blue,green,steel,walnut,honey,mist,lamp,shade} from './room-kit.js';
const {sin,cos,PI,hypot}=Math;
const clay=[.461,.182,.074],slip=[.666,.458,.297],biscuit=[.79,.612,.426],
  glaze=[.067,.318,.367],leaf=[.183,.327,.082],plum=[.216,.019,.036],
  brassLight=[.812,.428,.097],coal=[.014,.015,.019];

function profiles(){
  if(MESH.inCellarTun)return;
  // Turn the stave stock around the horizontal axis. Bands follow the
  // barrel's swelling centre rather than cutting a cylinder through it.
  function lathe(name,lines,n,flat=false,upright=false){
    const faces=[];
    for(const line of lines)for(let j=1;j<line.length;j++){
      const [p,r]=line[j-1],[P,R]=line[j],dr=R-r,dz=P-p,l=hypot(dr,dz);
      const at=(t,v,w)=>upright?[w*cos(t),v,-w*sin(t)]:[w*cos(t),.5+w*sin(t),v];
      const N=t=>upright?[dz*cos(t)/l,-dr/l,-dz*sin(t)/l]:[dz*cos(t)/l,dz*sin(t)/l,-dr/l];
      for(let k=0;k<n;k++){
        const a=2*PI*k/n,b=2*PI*(k+1)/n;
        faces.push({P:[at(a,p,r),at(b,p,r),at(b,P,R),at(a,P,R)],
          N:flat?Array(4).fill(N((a+b)/2)):[N(a),N(b),N(b),N(a)]});
      }
    }
    lay(name,faces);
  }
  lathe('inCellarTun',[[[-.5,.421],[-.334,.462],[0,.491],[.334,.462],[.5,.421],
    [.5,.377],[.46,.377],[.46,.002]]],24,true);
  lathe('inCellarHoops',[-.426,-.247,.247,.426].map(z=>{
    const rim=t=>Math.abs(t)<.334?.491-.029*Math.abs(t)/.334:.462-.041*(Math.abs(t)-.334)/.166;
    return [[z-.022,rim(z-.022)],[z+.022,rim(z+.022)]];
  }),24);
  lathe('inRackWine',[[[-.5,.483],[.184,.483],[.283,.214],[.484,.214],[.5,.002]]],10);
  lathe('inBottleGlass',[[[0,.468],[.643,.478],[.734,.207],[.932,.192],[.934,.244],[1,.244],[1,.002]]],12,false,true);
  lathe('inGoblet',[[[0,.367],[.047,.352],[.068,.034],[.434,.038],[.571,.427],[.69,.482],[1,.385],
    [1,.352],[.707,.441],[.581,.367],[.518,.002]]],14,false,true);
  lathe('inSoupBowl',[[[0,.232],[.162,.265],[.417,.412],[1,.499],[1,.452],[.426,.358],[.174,.002]]],16,false,true);
  lathe('inBisque',[[[0,.289],[.218,.459],[.414,.496],[.735,.249],[1,.241],[1,.199],[.513,.097],[.428,.002]]],12,false,true);
  // Segmental firebrick arch with a real opening and a full-depth soffit.
  const F=[];
  function face(a,b,c,d){
    const u=b.map((x,i)=>x-a[i]),v=d.map((x,i)=>x-a[i]);
    const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const s=hypot(...n);
    F.push({P:[a,b,c,d],N:Array(4).fill(n.map(x=>x/s))});
  }
  const section=(i,r,d)=>[r*cos(i*PI/22),2*r*sin(i*PI/22),d];
  for(let i=0;i<22;i++){
    const a=section(i,.5,.5),b=section(i+1,.5,.5),c=section(i+1,.344,.5),d=section(i,.344,.5);
    const e=section(i,.5,-.5),g=section(i+1,.5,-.5),h=section(i+1,.344,-.5),j=section(i,.344,-.5);
    face(a,b,c,d);face(g,e,j,h);face(b,a,e,g);face(d,c,h,j);
  }
  lay('inFirebox',F);
}

function studio(f,S,K){
  const F=S.flip, H=S.H,v=S.partition;
  const emit=(mesh,x,y,z,w,h,d,c,m=wood,a=0,seed,near)=>K.emit(mesh,F*x,y,z,w,h,d,c,m,a*F,seed,near);
  const b=(...a)=>emit('box',...a);
  const cyl=(x,y,z,d,h,c,m=metal)=>emit('cyl',x,y,z,d,h,d,c,m);
  const lit=(x,y,z,w,h,d,c=lamp,p=2.42)=>b(x,y,z,w,h,d,c,7,0,p,148);
  const jug=(x,y,z,d,h,c)=>emit('inBisque',x,y,z,d,h,d,c,china);
  const dish=(x,y,z,d,h,c)=>emit('inDish',x,y,z,d,h,d,c,china);
  const cap=(x,y,z,d,c)=>emit('disc',x,y,z,d,d,.021,c,metal);
  const bottle=(x,y,z,c,s)=>K.bottle(x*F,y,z,c,s);
  const hanging=(x,y,z,form)=>K.pendant(x*F,y,z,H,form);
  const mark=(name,x,z,y)=>f.mark(name,F*x,z,y);
  const shot=(id,x,z,y,a,p,d)=>{f.special={...f.special,[id]:[x*F,z,y,a*F,p,d]};};
  function sink(x,z,w){
    // The worktop is built around the cut-out. The basin and the drain
    // are below the rim; the landing remains available for used dishes.
    b(x,.044,z,w,.622,.662,steel,metal);
    b(x,.665,z,w,.03,.682,mist,metal);
    for(const a of [-1,1]){
      b(x,.685,z+a*.318,w,.201,.052,steel,metal);
      b(x+a*(w*.5-.026),.686,z,.052,.197,.589,steel,metal);
    }
    cyl(x,.697,z,.091,.012,ink);
    cyl(x,.888,z-.314,.031,.321,steel);
    b(x,1.181,z-.198,.032,.038,.257,steel,metal);
    cyl(x,1.137,z-.081,.044,.059,steel);
    for(const q of [-1,1])cyl(x+q*.089,.886,z-.316,.041,.081,q>0?rust:blue);
  }
  return {b,emit,cyl,lit,jug,dish,cap,bottle,hanging,mark,shot,sink,v,H};
}

// Keep service points on the same rotated frame as the machinery.
function orient(D,x,z,a){
  const at=(u,v)=>[x+u*cos(a)+v*sin(a),z+v*cos(a)-u*sin(a)];
  const emit=(mesh,u,y,v,w,h,d,c,m,angle=0,...etc)=>{
    const [p,t]=at(u,v);
    D.emit(mesh,p,y,t,w,h,d,c,m,a+angle,...etc);
  };
  const b=(...args)=>emit('box',...args);
  const mark=(id,u,v,h)=>D.mark(id,...at(u,v),h);
  const lit=(u,y,v,w,h,d,c=lamp,p=2.411)=>b(u,y,v,w,h,d,c,7,0,p,148);
  const cap=(u,y,v,d,c)=>emit('disc',u,y,v,d,d,.021,c,metal);
  const place=fn=>(u,y,v,...args)=>{const [p,t]=at(u,v);fn(p,y,t,...args);};
  return {b,emit,mark,lit,cap,cyl:place(D.cyl),bottle:place(D.bottle),dish:place(D.dish),jug:place(D.jug)};
}
function kiln(D){
  const {b,emit,cyl,cap,dish,jug,lit,mark}=orient(D,-2.672,.734,.641);
  const x=0,z=0,H=D.H;
  // A sprung kiln door facing the street. Leave the inner firebrick
  // visible, with a supported shelf and a few pieces in the chamber.
  for(const i of [-1,1])for(const j of [-1,1])b(x+i*.625,.008,z+j*.465,.117,.406,.117,ink,metal);
  b(x,.343,z,1.629,.117,1.35,ink,metal);
  b(x,.458,z,1.49,.145,1.21,clay,stone);
  for(const q of [-1,1]){
    b(x+q*.629,.532,z,.232,.842,1.216,clay,stone);
    b(x+q*.512,.605,z,.024,.772,1.053,slip,tile);
    for(let j=0;j<5;j++)b(x+q*.629,.678+j*.146,z+.611,.212,.009,.017,walnut,stone);
    b(x+q*.758,.427,z+.274,.046,1.098,.117,ink,metal);
  }
  emit('inFirebox',x,1.373,z,1.489,.481,1.226,clay,stone);
  emit('inFirebox',x,1.369,z+.632,1.517,.51,.058,walnut,stone);
  b(x,.593,z-.554,1.041,.969,.106,shade(clay,.47),tile);
  b(x,1.548,z-.541,.814,.169,.111,shade(clay,.51),stone);
  for(let j=0;j<4;j++)lit(x,.711+.219*j,z-.489,.929,.019,.019,[.826,.144,.031],1.391);
  for(const q of [-1,1])cyl(x+q*.37,.607,z+.118,.066,.325,slip,stone);
  b(x,.921,z+.09,.908,.037,.642,slip,stone);
  for(let i=-1;i<=1;i++){
    jug(x+.284*i,.959,z+.16,.199,.258+(i+1)*.052,i?slip:glaze);
    dish(x+.218*i,.609,z+.213,.202,.107,clay);
  }
  b(x,1.763,z-.114,.797,.138,.729,steel,metal);
  cyl(x,1.886,z-.114,.378,H-1.886,ink);
  for(const h of [1.89,2.253,H-.311])cyl(x,h,z-.114,.449,.078,steel);
  b(x+.765,.755,z+.511,.323,.579,.316,ink,metal);
  cap(x+.764,1.135,z+.679,.147,paper);
  lit(x+.763,.962,z+.677,.247,.079,.027,[1,.265,.069]);
  for(let j=0;j<3;j++)cap(x+.681+j*.083,.813,z+.681,.048,j?steel:rust);
  b(x,.204,z+.552,.656,.092,.107,steel,metal);
  mark('kiln shelf',x,z+.213,.959);
}

function ceramics(f,S,K,D){
  const {b,emit,cyl,jug,dish,hanging,lit,mark,shot,sink,v}=D;
  kiln(D);
  // Work low and seated. A splash pan surrounds the bat, with a pedal,
  // clay trimmings, sponge and a separate wedging surface within reach.
  const a=2.28,t=1.358;
  cyl(a,.058,t,.456,.433,shade(green,.763));
  b(a,.038,t,.641,.108,.563,steel,metal);
  dish(a,.47,t,.761,.184,mist);
  cyl(a,.532,t,.327,.119,steel);
  cyl(a,.65,t,.423,.038,biscuit,stone);
  jug(a,.689,t,.249,.221,clay);
  for(let i=0;i<3;i++)emit('inHoop',a,.739+i*.026,t,.226+i*.01,.008,.226+i*.01,slip,china);
  b(a+.396,.02,t+.328,.147,.077,.253,ink,metal,-.137);
  b(a+.384,.096,t+.335,.126,.013,.228,steel,metal,-.137);
  K.stool(a*S.flip,t+.683,.472,.437);
  b(3.278,.062,1.201,.671,.743,1.956,walnut);
  b(3.27,.803,1.2,.765,.091,2.024,biscuit,stone);
  b(3.288,.894,1.746,.509,.031,.631,honey);
  for(let j=0;j<3;j++)emit('inBread',3.246,.926+j*.083,1.728,.367,.107,.215,clay,stone,j*.257);
  jug(3.338,.897,.487,.164,.166,green);
  for(let i=-2;i<=2;i++)cyl(3.339+.021*i,1.029,.483,.014,.194-.028*i,honey,wood);
  dish(3.235,.898,.974,.306,.169,slip);
  b(3.119,.902,1.293,.109,.046,.123,brassLight,linen,.267);
  hanging(2.574,2.068,1.264,0);
  b(2.51,.898,v+.134,2.28,1.359,.081,walnut);
  for(let j=0;j<3;j++){
    const h=.958+j*.422;
    b(2.511,h,v+.253,2.21,.057,.341,honey);
    for(let k=-2;k<=2;k++){
      const u=2.511+k*.424;
      if((k+j)%2===0)jug(u,h+.059,v+.23,.182+.023*j,.212+.041*j,j?green:glaze);
      else for(let i=0;i<3;i++)dish(u,h+.059+i*.043,v+.251,.246,.098,i?mist:slip);
    }
  }
  mark('throwing wheel',a,t,.692);
  mark('glazed orders',2.512,v+.233,1.441);
  // Wet work at the back. A fired colour sample hangs over its glaze tub.
  b(1.929,.022,-2.903,1.241,.796,.799,green);
  b(1.927,.815,-2.906,1.303,.075,.864,biscuit,stone);
  sink(3.138,-2.928,1.079);
  b(2.399,1.138,-3.347,2.409,1.158,.062,walnut);
  const palette=[rust,clay,brassLight,leaf,green,glaze,blue,plum];
  for(let j=0;j<3;j++)for(let k=0;k<8;k++){
    const u=1.441+k*.273,h=1.242+j*.319;
    const c=shade(palette[k],.611+.254*j);
    b(u,h,-3.298,.221,.271,.052,c,china);
    b(u,h,-3.265,.226,.047,.021,slip,stone);
  }
  for(let k=0;k<3;k++){
    const u=1.515+k*.388;
    dish(u,.891,-2.874,.312,.201,porcelain);
    cyl(u,1.048,-2.874,.271,.019,palette[k*3],china);
    cyl(u+.063,1.06,-2.806,.021,.279,honey,wood);
  }
  lit(2.367,2.352,-3.212,2.451,.038,.129);
  mark('glaze samples',2.411,-3.262,1.559);mark('slip sink',3.139,-2.93,.831);
  for(const u of [-3.577,-1.441])for(const q of [-1,1])b(u,.047,-2.884+.287*q,.059,2.177,.059,walnut);
  for(let j=0;j<4;j++){
    const h=.291+j*.483;
    b(-2.511,h,-2.882,2.264,.037,.667,honey);
    for(let i=-2;i<=2;i++){
      if((i+3*j)%5===0)continue;
      const u=-2.494+.403*i;
      cyl(u,h+.037,-2.847,.321,.027,biscuit,stone);
      if(j%2)jug(u,h+.064,-2.847,.232,.236+.034*i,j===1?slip:glaze);
      else dish(u,h+.064,-2.847,.294,.126,clay);
    }
  }
  mark('drying bats',-2.511,-2.847,1.321);
  if(!f.extra){
    const lower=S.biome==='oldtown'?.875:0;
    b(.056,.921-lower,-3.321,1.789,1.294,.104,walnut);
    b(.056,1.013-lower,-3.259,1.664,1.153,.031,biscuit,linen);
    for(let i=-2;i<=2;i++){
      const u=.045+.307*i;
      b(u,1.31-lower,-3.197,.061,.563-.069*i,.047,honey);
      emit('disc',u,1.793-lower-.067*i,-3.163,.133,.192,.037,i%2?steel:clay,china);
      b(u,1.461-lower,-3.157,.091,.068,.107,bronze,brass);
    }
  }
  S.plan.inside=[-.693,2.559,1.451,38,9,77];
  S.plan.rear=[.358,-1.914,1.354,68,7,71];
  shot('wheel',.957,2.301,1.411,-51,19,72);
  shot('glaze',.681,-1.868,1.534,-58,6,71);
}

function barrelBank(D,fill){
  const {b,cyl,emit,lit,mark,bottle,cap}=orient({...D,bottle:fill},3.312,-2.197,-PI/2);
  // A bonded cellar with inspection tags, wood cradles, barrel taps
  // and an open case waiting beside the hand corker.
  const rack=0,back=0;
  b(rack,.053,-.533,2.214,2.283,.053,shade(walnut,.46));
  for(let i=-5;i<=5;i++)b(i*.187,.071,-.492,.029,2.231,.04,walnut);
  for(const h of [.108,1.013])for(const q of [-1,1])
    b(rack,h,back+.335*q,2.237,.125,.145,walnut);
  for(const a of [-1,1])b(rack+1.074*a,.016,back,.121,1.767,.734,walnut);
  for(let i=0;i<3;i++){
    const u=rack+(i===2?0:i===0?-.525:.525),h=i===2?1.131:.221;
    emit('inCellarTun',u,h,back,.918,.918,1.047,i===0?honey:shade(honey,.782),wood);
    emit('inCellarHoops',u,h,back,.933,.933,1.047,ink,metal);
    for(const q of [-1,1])b(u+q*.229,h-.006,.33,.113,.106,.219,honey);
    cap(u,h+.134,back+.493,.099,bronze);
    cyl(u,h+.121,back+.542,.049,.121,bronze,brass);
    b(u,h+.203,back+.533,.109,.034,.043,rust,metal);
    for(let k=-2;k<=2;k++)b(u+k*.097,h+.279,back+.487,.006,.367,.008,walnut);
    b(u+.111,h+.482,back+.496,.211,.13,.012,biscuit,linen);
    for(const k of [-1,1])b(u+.101,h+.545+k*.021,back+.505,k<0?.138:.081,.012,.01,ink,linen);
    mark('barrel '+(i+1)+' inspection',u,back+.542,h+.222);
  }
  b(rack,2.286,back,2.149,.077,.448,walnut);
  lit(rack,2.271,back+.236,2.047,.043,.073);
  for(let i=-2;i<=2;i++)bottle(rack+i*.323,2.365,back,i+2);

}

function vintner(f,S,K,D){
  const {b,emit,cyl,hanging,lit,mark,shot,v}=D;
  function bottle(x,h,z,i){
    const d=i%3?.092:.107;
    emit('inBottleGlass',x,h,z,d,.342,d,[green,shade(green,.417),plum][i%3],china);
    b(x,h+.081,z+.043,d*.672,.119,.018,i%2?biscuit:paper,linen);
    cyl(x,h+.318,z,.045,.029,i%3?rust:bronze,brass);
  }
  function glass(x,h,z,filled){
    emit('inGoblet',x,h,z,.104,.207,.104,mist,china);
    if(filled)cyl(x,h+.137,z,.088,.019,filled===1?plum:brassLight,china);
  }
  // A standing tasting bar along the wall and a lower seated table.
  const x=-2.431;
  b(x,.038,1.289,.598,.952,2.957,walnut);
  b(x,.986,1.289,.803,.091,3.034,honey);
  for(let j=0;j<21;j++)b(x+.302,.117,-.098+j*.137,.048,.822,.061,j%2?honey:walnut);
  b(x+.428,.199,1.296,.049,.051,2.842,bronze,brass);
  for(const i of [-1,0,1]){
    const z=1.281+.891*i;
    b(x+.041,1.078,z,.279,.022,.599,walnut);
    for(let j=-1;j<=1;j++)glass(x+.077,1.102,z+j*.172,j+1);
    bottle(x-.211,1.081,z+.172,3+i);
    K.stool(-1.684*S.flip,z,.717,.407);
    hanging(x,2.084,z,0);
  }
  mark('tasting flight',x+.082,1.281,1.111);
  // Recessed bins hold bottles on their sides. Empty slots are visible
  // between partially filled cases instead of another repeating wall.
  b(-2.521,.828,v+.148,2.191,1.372,.148,walnut);
  for(let j=0;j<3;j++){
    const h=.89+j*.414;
    b(-2.524,h,v+.301,2.178,.039,.391,honey);
    for(let k=-4;k<=4;k++){
      if((k+5*j)%6===0)continue;
      const u=-2.518+.209*k;
      if(j===0)bottle(u,h+.041,v+.309,k+5);
      else if(k%3===0)for(let i=0;i<2;i++){
        emit('inRackWine',u,h+.043+i*.116,v+.36,.111,.111,.357,shade(green,.51),china);
        b(u,h+.09+i*.116,v+.543,.044,.026,.016,biscuit,linen);
      }else bottle(u,h+.041,v+.307,8+k+j);
    }
  }
  for(const k of [-1,1])b(-2.52+k*1.037,.842,v+.317,.047,1.342,.379,walnut);
  lit(-2.521,2.197,v+.472,2.126,.028,.044);
  b(-3.842,1.006,1.373,.312,.057,2.279,honey);
  for(let i=0;i<5;i++)bottle(-3.778,1.064,.478+i*.29,i);
  for(let i=0;i<3;i++)glass(-3.796,1.065,2.057+i*.137,0);
  K.bench(2.524*S.flip,.107,2.197,-1,plum);
  cyl(2.56,.009,1.127,.489,.05,ink);
  cyl(2.56,.059,1.127,.089,.641,bronze,brass);
  cyl(2.56,.7,1.127,1.036,.069,honey,wood);
  for(let i=-1;i<=1;i+=2){
    b(2.56+.257*i,.769,1.05,.261,.008,.31,paper,linen,i*.189);
    glass(2.56+.244*i,.779,1.131,i>0?1:2);
  }
  bottle(2.589,.771,1.412,2);
  K.stool(2.52*S.flip,1.962,.471,.441);
  K.print(2.536*S.flip,1.232,v+.124,1.989,1.038,green,0,1);
  hanging(2.56,1.984,1.127,1);

  barrelBank(D,bottle);
  b(-2.629,.04,-2.835,2.289,.797,.817,walnut);
  b(-2.623,.834,-2.835,2.384,.079,.907,honey);
  const press=-2.532;
  b(press,.916,-2.76,.417,.051,.356,green,metal);
  for(const q of [-1,1])cyl(press+.159*q,.965,-2.805,.033,.716,steel);
  b(press,1.626,-2.804,.404,.129,.146,green,metal);
  cyl(press,1.418,-2.796,.069,.237,steel);
  b(press,1.702,-2.491,.052,.041,.674,ink,metal);
  b(press,1.688,-2.163,.067,.062,.171,walnut);
  bottle(press,.968,-2.797,2);
  for(let i=0;i<4;i++)bottle(-3.47+i*.156,.914,-2.765,i);
  for(let i=0;i<5;i++)cyl(-1.93+i*.066,.916,-2.641,.041,.067,slip,wood);
  mark('hand corker',press,-2.737,1.426);
  function crate(u,y,z,filled){
    b(u,y,z,.782,.057,.471,honey);
    for(const q of [-1,1]){
      b(u+q*.374,y+.026,z,.048,.326,.466,walnut);
      for(const h of [.078,.251])b(u,y+h,z+.214*q,.769,.084,.042,honey);
    }
    if(filled)for(let i=0;i<4;i++)bottle(u-.232+i*.154,y+.059,z,i);
    b(u,y+.238,z+.244,.21,.122,.021,biscuit,linen);
  }
  crate(-2.229,.019,-1.732,true);
  crate(-3.2,.013,-1.683,false);crate(-3.2,.372,-1.683,true);
  mark('shipping crate',-2.228,-1.734,.367);
  if(!f.extra){
    b(0,.706,-3.338,1.863,1.652,.073,walnut);
    b(0,.749,-3.288,1.775,1.56,.044,shade(plum,.53),linen);
    K.plaque(0,1.844,-3.238,1.469,4,plum);
    for(let j=0;j<4;j++)for(let i=0;i<=j;i++){
      const u=(i-j*.5)*.151;
      emit('disc',u,.913+j*.126,-3.217,.137,.131,.045,bronze,brass);
    }
    b(0,1.418,-3.224,.038,.201,.033,bronze,brass);
    for(const q of [-1,1]){
      emit('disc',q*.154,1.479,-3.217,.241,.113,.034,leaf,china);
      for(let j=0;j<2;j++)b(q*.574,1.172+.089*j,-3.221,.264-.098*j,.021,.037,bronze,brass);
    }
    b(.007,.684,-3.322,1.883,.034,.126,bronze,brass);
    lit(.012,2.381,-3.248,1.739,.033,.138);
  }
  S.plan.inside=[.09,2.712,1.548,38,7,82];
  S.plan.rear=[.383,-1.988,1.341,74,9,66];
  shot('tasting',-.449,2.366,1.506,62,12,61);
  shot('barrels',.962,-1.819,1.103,-79,1,75);
}

function noodleBar(f,S,K,D){
  const {b,cyl,emit,cap,lit,mark,shot,sink,v,H,hanging}=D;
  const rose=[1,.061,.178],steam=[.851,.912,.929];
  const bowl=(x,y,z,c,d=.258,h=.136)=>emit('inSoupBowl',x,y,z,d,h,d,c,china);
  // Working side faces the seats. Patrons leave used bowls at the blue
  // return tray; prepaid parcels are queued at the existing service hatch.
  const x=-2.553;
  b(x,.079,1.283,.603,.882,3.264,walnut);
  b(x,.951,1.283,.859,.094,3.418,rust);
  for(let i=0;i<25;i++)b(x+.323,.094,-.237+i*.127,.044,.839,.069,i%2?walnut:honey);
  b(x+.387,.176,1.284,.041,.048,3.166,bronze,brass);
  for(let j=0;j<4;j++){
    const t=.019+j*.796;
    K.stool((x+.823)*S.flip,t,.68,.412);
    hanging(x,2.072,t,1);
    b(x+.058,1.048,t,.421,.023,.572,j===3?blue:ink,linen);
    bowl(x+.089,1.073,t,porcelain);
    if(j!==3){
      cyl(x+.089,1.171,t,.222,.013,shade(rust,.722),china);
      for(let i=0;i<2;i++)emit('inBread',x+.064+i*.049,1.183,t-.041,.07,.027,.041,biscuit,china,.38);
      b(x+.047,1.167,t+.067,.053,.063,.039,leaf,linen,-.231);
      b(x+.138,1.166,t+.051,.067,.084,.016,coal,linen,.268);
    }
    for(const q of [-1,1])b(x+.057+q*.019,1.077,t+.194,.014,.016,.247,honey,wood,.238);
    if(j<3){
      cyl(x-.228,1.047,t+.213,.097,.151,j?ink:plum,china);
      cyl(x-.228,1.194,t+.213,.081,.037,rust,metal);
    }
  }
  mark('used bowl tray',x+.067,2.407,1.077);
  b(-3.787,1.012,1.134,.326,.069,3.003,walnut);
  for(let j=0;j<5;j++){
    const u=.042+j*.282;
    b(-3.781,1.083,u,.198,.223,.171,j%2?plum:blue,metal);
    b(-3.675,1.157,u,.021,.082,.093,paper,linen);
    b(-3.783,1.302,u,.211,.034,.179,bronze,brass);
  }
  for(let j=0;j<4;j++)bowl(-3.769,1.086+.039*j,2.139,porcelain,.206,.099);
  lit(-3.876,2.274,1.133,.034,.058,2.831,rose,2.923);
  b(-2.461,1.232,v+.127,2.107,1.039,.089,ink,metal);
  K.plaque(-2.461,1.847,v+.198,1.336,29,rust);
  for(let j=0;j<4;j++){
    const h=1.329+j*.116;
    lit(-2.839,h,v+.187,.504+.085*sin(j),.036,.023,paper,1.785);
    lit(-1.863,h,v+.187,.173,.029,.024,rose,1.992);
  }
  // Side dining and payment pad avoid the direct path into the kitchen.
  K.bench(2.762*S.flip,2.663,1.877,1,plum);
  K.table(2.683*S.flip,1.707,.728,.953);
  b(2.082,.029,.121,1.243,.922,.734,walnut);
  b(2.082,.946,.121,1.306,.059,.797,steel,metal);
  K.screen(1.957*S.flip,1.009,.013,.653);
  for(const i of [-1,0,1]){
    const u=1.719+(i+1)*.329;
    const z=.059+v;
    if(i===-1||i===0){
      const x=1.548+.342*(i+1);
      b(x,1.066,z,.272,.341,.301,biscuit,linen);
      b(x,1.404,z,.293,.042,.069,clay);
      b(x,1.258,z+.156,.149,.098,.012,paper,linen);
      b(x,1.288,z+.164,.092,.013,.009,ink,linen);
    }
    b(u,1.971,v+.095,.142,.223,.014,paper,linen);
    b(u,2.154,v+.12,.084,.047,.021,bronze,brass);
  }
  b(2.579,2.183,v+.103,2.634,.057,.093,steel,metal);
  lit(2.578,2.239,v+.108,2.579,.023,.082,lamp,3.535);
  for(let j=0;j<4;j++)bowl(3.515,1.068+.044*j,v,porcelain);
  mark('takeaway order',1.553,v+.188,1.266);
  mark('pickup tickets',1.761,v+.117,2.012);

  // Wet line. The drainboard and dirty landing flank a recessed sink;
  // a washer below the right landing faces the service aisle.
  sink(-2.603,-2.907,1.017);
  for(const x of [-3.468,-1.556]){
    const w=x<-3?.658:1.062;
    b(x,.061,-2.921,w,.756,.635,steel,metal);
    b(x,.801,-2.921,w,.084,.741,mist,metal);
    for(let i=-2;i<=2;i++)b(x+i*w*.174,.886,-2.927,.018,.012,.626,steel,metal);
  }
  b(-1.564,.144,-2.581,.897,.587,.081,coal,metal);
  b(-1.565,.184,-2.519,.816,.372,.045,steel,metal);
  b(-1.576,.523,-2.488,.618,.03,.067,ink,metal);
  lit(-1.278,.622,-2.529,.146,.053,.018,[.087,.644,.899],1.991);
  for(let j=0;j<3;j++)bowl(-3.45,.899+j*.062,-2.925,blue);
  b(-1.483,.9,-2.896,.741,.052,.544,blue,metal);
  for(let j=-2;j<=2;j++){
    const x=-1.482+j*.135;
    b(x,.948,-2.946,.018,.224,.371,steel,metal);
    if(j<2)emit('disc',x+.081,.968,-2.93,.294,.294,.035,porcelain,china,PI/2);
  }
  b(-2.44,1.701,-3.192,2.739,.063,.318,steel,metal);
  lit(-2.44,1.669,-3.038,2.659,.039,.068,steam);
  for(let i=0;i<4;i++){
    const u=-3.344+.438*i;
    for(let k=0;k<=i%3;k++)bowl(u,1.764+.047*k,-3.184,i%2?blue:porcelain);
  }
  mark('dirty dishes',-3.447,-2.909,.984);mark('dishwasher',-1.541,-2.533,.514);
  mark('wash basin',-2.607,-2.917,.827);
  // Concentrate the heat under a single grease hood and flue. Lift-out
  // noodle baskets sit in the bath next to two independent stock burners.
  b(2.258,.062,-2.885,2.431,.807,.869,steel,metal);
  b(2.258,.866,-2.886,2.498,.068,.937,mist,metal);
  b(2.258,.953,-3.334,2.524,1.226,.071,biscuit,tile);
  for(let i=0;i<6;i++){
    const u=1.274+.397*i;
    cap(u,.623,-2.437,.089,coal);
    b(u,.669,-2.414,.017,.036,.021,i<2?blue:rust,metal);
  }
  for(let i=0;i<2;i++){
    const u=1.388+i*.651,d=i?.522:.471,h=i?.572:.379;
    cyl(u,.936,-2.876,d+.067,.066,ink);
    cyl(u,1.002,-2.876,d-.051,.026,[.075,.233,.553],7);
    cyl(u,1.023,-2.876,d,h,steel);
    cyl(u,1.021+h,-2.876,d+.024,.029,i?mist:walnut);
    for(const a of [-1,1])b(u+.223*a,.962+h,-2.876,.177,.037,.088,ink,metal);
    if(i)cyl(u,1.049+h,-2.876,.091,.058,ink);
    else{
      cyl(u+.111,1.438,-2.888,.022,.302,steel);
      bowl(u+.111,1.413,-2.881,mist,.131,.067);
    }
  }
  b(2.948,.938,-2.897,.887,.167,.662,steel,metal);
  b(2.948,1.103,-2.897,.823,.015,.583,coal,metal);
  for(const i of [-1,1])for(const j of [-1,1]){
    const u=2.948+i*.196,z=-2.897+.139*j;
    bowl(u,1.072,z,mist,.237,.167);
    cyl(u,1.183,z,.179,.041,shade(biscuit,.761),linen);
    cyl(u+.116,1.209,z,.029,.364,walnut);
    cyl(u+.116,1.524,z,.037,.061,ink);
  }
  b(2.252,2.053,-2.802,2.592,.326,1.168,steel,metal);
  b(2.252,2.377,-2.832,1.267,H-2.377,.813,ink,metal);
  for(let j=-5;j<=5;j++)b(2.255+j*.214,2.105,-2.209,.143,.199,.034,ink,metal);
  lit(2.236,2.012,-2.387,2.289,.042,.132,steam);
  mark('stock burner',1.414,-2.87,.967);
  mark('noodle strainer',2.761,-2.757,1.233);
  mark('grease filters',2.258,-2.213,2.168);
  if(!f.extra){
    b(0,1.323,-3.245,1.701,.061,.322,walnut);
    K.plaque(0,1.801,-3.351,1.597,9,rust);
    for(const a of [-1,1]){
      for(let i=0;i<3;i++)bowl(.56*a,1.386+.057*i,-3.224,i===1?blue:porcelain);
      cyl(.154*a,1.385,-3.248,.126,.16,rust,china);
      for(let j=-2;j<=2;j++)b(.153*a+j*.018,1.54,-3.243,.011,.096+.009*j,.012,honey);
    }
    lit(0,2.289,-3.242,1.834,.037,.091,rose,2.972);
  }
  S.plan.inside=[-.014,2.787,1.496,31,6,83];
  S.plan.rear=[-.127,-2.194,1.418,-121,5,83];
  shot('broth',.549,-1.868,1.53,-56,8,79);
  shot('washup',-.593,-1.729,1.489,59,13,73);
}

export function craftRoom(f,S,K){
  profiles();
  const D=studio(f,S,K);
  if(S.type==='pottery')ceramics(f,S,K,D);
  else if(S.type==='wine')vintner(f,S,K,D);
  else noodleBar(f,S,K,D);
  craftFront(f,S,K);
  D.lit(0,S.H-.21,3.051,2.479,.049,.139,S.type==='noodles'?[1,.068,.183]:lamp,2.22);
}
