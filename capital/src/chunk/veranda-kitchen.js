// Restelo retrofit, under-cabinet lighting, sink rail and tiled kitchen.
// https://azulcer.com/project/moradia_restelo
// Lisbon dining table, timber chairs, pendants and handmade relief tiles.
// https://thelisboans.com/pages/galeria
// Blue floral backsplash beside an oak worktop in Arroios.
// https://www.homify.pt/foto/4037001/arroios-2-assoalhadas-remodelado-proximo-do-largo-do-intendente
// Original brash cobalt glaze and a colourful breakfast inspired by Ken's
// apartment references. Dimensions in metres are design estimates.
import {lay,MESH} from '../meshes.js';
import {quad,tube,skin} from './under-base.js';
import {wood,stone,linen,metal,brass,china,glow,ink,bronze,paper,walnut,shade} from './room-kit.js';
const {sin,cos,PI}=Math,A=PI/2,tau=PI*2,left=1.54,
  white=[.868,.817,.699],milk=[.782,.756,.671],blue=[.023,.102,.306],
  navy=[.017,.053,.119],tide=[.039,.196,.278],sage=[.197,.361,.317],
  oak=[.469,.253,.102],ash=[.617,.407,.195],honey=[.804,.419,.047],
  red=[.679,.077,.023],peach=[.816,.363,.181],moss=[.089,.214,.042],
  silver=[.453,.512,.503],chrome=[.255,.289,.303],coal=[.021,.025,.029];
// Encode each profile once, retaining the installation pivot in metres.
const fixtures=new Map();
function part(id,F){
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(q=>-q);
  for(const {P} of F)for(const p of P)for(let i=0;i<3;i++){
    lo[i]=Math.min(lo[i],p[i]);hi[i]=Math.max(hi[i],p[i]);
  }
  const d=hi.map((x,i)=>Math.max(.0001,x-lo[i])),o=lo.map((x,i)=>i===1?x:x+d[i]*.5);
  for(const f of F){
    const cache=new Map();
    f.P=f.P.map(p=>{
      if(!cache.has(p))cache.set(p,p.map((x,i)=>(x-o[i])/d[i]));
      return cache.get(p);
    });
    f.N=f.N.map(n=>{
      const v=n.map((x,i)=>x*d[i]),l=Math.hypot(...v)||1;
      return v.map(x=>x/l);
    });
  }
  lay('inRestelo'+id,F);fixtures.set(id,{d,o});
}
function put(K,id,x,y,v,c,m=metal,a=0,s=1,range=62){
  const {o,d}=fixtures.get(id);
  K.emit('inRestelo'+id,x+s*(o[0]*cos(a)+o[2]*sin(a)),y+s*o[1],
    v+s*(o[2]*cos(a)-o[0]*sin(a)),...d.map(q=>q*s),c,m,a,m===glow?1.58:.681,range);
}
function forms(){
  if(MESH.inResteloDining)return;
  // Broad, curved back rail on four raked stiles. Slender spindle backs
  // echo the caned chairs in the Lisboans reference.
  const F=[],B=[];
  for(const u of [-1,1])for(const v of [-1,1]){
    const p=[[u*.202,0,v*.197],[u*.165,.418,v*.161]];
    if(v>0)p.push([u*.186,.781,.207],[u*.19,.842,.204]);
    tube(F,p,t=>.017+.004*sin(t*PI),8);
  }
  for(let i=-2;i<=2;i++)tube(F,[[.061*i,.439,.17],[.071*i,.735,.233-.007*i*i]],.009,5);
  for(let i=0;i<8;i++){
    const p=(t,y,d)=>[t*.207,y+.012*(1-t*t),.192+.043*(1-t*t)+d];
    const a=i/4-1,b=a+.25;
    for(const d of [-.018,.018])quad(F,[p(a,.709,d),p(b,.709,d),p(b,.851,d),p(a,.851,d)],[0,0,d]);
    for(const y of [.709,.851])quad(F,[p(a,y,-.018),p(b,y,-.018),p(b,y,.018),p(a,y,.018)],[0,y-.76,0]);
    if(!i||i===7){
      const t=i?1:-1;
      quad(F,[p(t,.709,-.018),p(t,.709,.018),p(t,.851,.018),p(t,.851,-.018)],[t,0,0]);
    }
  }
  part('Dining',F);
  tube(B,[[0,0,0],[0,.225,0],[0,.279,.014],[0,.318,.049],[0,.331,.096],
    [0,.319,.148],[0,.276,.19],[0,.211,.19]],.015,12);
  tube(B,[[0,.079,0],[.075,.083,0],[.091,.139,-.019]],.011,8);
  part('Tap',B);
  // Reversible enamelled breakfast shade with a turned rim.
  const shadeMesh=[],G=[],C=[];
  for(const [y,r] of [[.018,.29],[0,.285],[.013,.265],[.051,.244],[.083,.163],[.143,.131],
    [.171,.093],[.176,.04],[.217,.033],[.217,.009]]){
    C.push([0,y,0]);G.push(Array.from({length:30},(_,i)=>[r*cos(i*tau/30),y,r*sin(i*tau/30)]));
  }
  skin(shadeMesh,G,C);
  part('Shade',shadeMesh);
  const rim=[],basket=[],towel=[];
  const ring=(r,y,n)=>Array.from({length:n+1},(_,i)=>[cos(tau*i/n)*r,y,sin(tau*i/n)*r]);
  tube(rim,ring(.093,0,26),.003,5,true);
  part('Loop',rim);
  for(let j=0;j<16;j++){
    const a=tau*j/16;
    tube(basket,[[0,0,0],[cos(a)*.093,0,sin(a)*.093],[cos(a)*.163,.099,sin(a)*.163]],.0025,4);
  }
  tube(basket,ring(.163,.099,32),.005,6,true);part('Basket',basket);
  for(let j=0;j<18;j++){
    const p=(i,y,z)=>[(i-9)*.015,y+.005*sin(i*1.3),z+.014*sin(1.45*i)];
    const L=[[.141,0],[.29,.001],[.306,.022],[.299,.05],[.278,.057],[.03,.055],[0,.062]];
    for(let i=1;i<L.length;i++)quad(towel,[p(j,...L[i-1]),p(j+1,...L[i-1]),p(j+1,...L[i]),p(j,...L[i])],
      [0,i===3?1:0,i<3?-1:1]);
  }
  part('Towel',towel);
  // One low-relief cobalt floral motif per tile. Glaze sits above the
  // biscuit and thin mortar channels are visible on all four edges.
  const glaze=[];
  for(let j=0;j<4;j++){
    const a=j*A,p=(r,b=0)=>[cos(a)*r-sin(a)*b,sin(a)*r+cos(a)*b,0];
    for(const Q of [[p(.068),p(.255,.103),p(.417),p(.255,-.103)],
       [p(.137,.139),p(.218,.31),p(.395,.395),p(.31,.218)],
       [p(.487,.203),p(.32,.483),p(.487,.483),p(.48,.455)]]){
      quad(glaze,Q,[0,0,1]);
    }
  }
  quad(glaze,[[-.07,0,0],[0,.07,0],[.07,0,0],[0,-.07,0]],[0,0,1]);
  lay('inResteloPetals',glaze);
  // Perforated wire drainer and shallow ceramic plates standing in the ribs.
  const ribs=[];
  for(let i=0;i<7;i++){
    const x=i*.045-.135;
    tube(ribs,[[x,.006,-.159],[x,.098,-.128],[x,.114,-.104],[x,.114,.097],
      [x,.096,.133],[x,.006,.156]],.0038,5);
  }
  for(const k of [-1,1])tube(ribs,[[-.168,.006,.156*k],[.168,.006,.156*k]],.005,6);
  part('Ribs',ribs);
  const plate=[],rows=[],centres=[];
  for(const [x,r] of [[-.017,.002],[-.017,.069],[-.012,.099],[.013,.124],[.02,.124],[.018,.115],[-.006,.088],[-.006,.001]]){
    centres.push([x,0,0]);rows.push(Array.from({length:18},(_,i)=>[x,cos(i*tau/18)*r,sin(i*tau/18)*r]));
  }
  skin(plate,rows,centres);part('Plate',plate);
}
function splash(K,w,h,y,loc){
  const cols=Math.round(w/.154),rows=Math.round(h/.154),dx=w/cols,dy=h/rows;
  loc(0,y,.004,w,h,.008,[.538,.478,.397],stone);
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const x=(i+.5)*dx-w/2,Y=y+dy*j;
    loc(x,Y,.012,dx-.003,dy-.003,.009,shade(white,.885+.142*K.roll()),china);
    loc(x,Y+.5*dy,.018,dx-.003,dy-.003,.001,shade(blue,.76+.38*K.roll()),china,'inResteloPetals');
  }
}
function sink(K,f,R,X,Z){
  const {b,cyl,emit}=K,W=R-left-.018,M=(left+R)*.5;
  b(M,0,Z+.25,W-.035,.116,.461,walnut,wood);
  b(M,.115,Z+.277,W,.527,.518,navy,wood);
  for(const k of [-1,1]){
    const w=k===-1?X-left-.328:R-X-.328;
    const x=X+k*(.32+w/2);
    b(x,.642,Z+.282,w,.217,.55,navy,wood);
    b(x,.859,Z+.323,w,.051,.646,milk,stone);
  }
  for(let j=0;j<6;j++){
    const x=M+(j-2.5)*W/6;
    b(x,.121,Z+.558,W/6-.009,.732,.046,tide,wood);
    b(x,.789,Z+.589,.144,.014,.025,bronze,brass);
  }
  b(X,.858,Z+.065,.64,.052,.129,milk,stone);
  b(X,.858,Z+.595,.64,.052,.102,milk,stone);
  // Counter is cut all the way through. The lower basin catches the cup
  // beside the plug and retains the recess beneath the window.
  b(X,.717,Z+.336,.637,.024,.416,silver,metal);
  for(const k of [-1,1]){
    b(X+k*.31,.741,Z+.336,.02,.174,.414,chrome,metal);
    b(X,.741,Z+.336+k*.201,.599,.174,.016,silver,metal);
  }
  cyl(X,.741,Z+.34,.086,.007,chrome,metal);
  cyl(X,.748,Z+.34,.061,.004,ink,metal);
  b(X,.912,Z+.084,.075,.021,.07,silver,metal);
  put(K,'Tap',X,.919,Z+.084,silver);
  cyl(X,1.104,Z+.274,.037,.031,chrome,metal);
  K.mug(X-.135,.741,Z+.416,blue);
  K.mug(X+.143,.741,Z+.246,white);
  b(X+.154,.913,Z+.586,.142,.034,.071,honey,linen);
  b(X+.154,.947,Z+.586,.143,.008,.072,moss,linen);
  const x=X-.587;
  b(x,.91,Z+.385,.436,.025,.399,fogGrey,metal);
  put(K,'Ribs',x,.935,Z+.385,silver);
  for(let j=0;j<5;j++)put(K,'Plate',x+(j-2.5)*.045,1.064,Z+.385,j===2?blue:white,china);
  cyl(X+.402,.91,Z+.166,.083,.179,sage,china);
  cyl(X+.402,1.089,Z+.166,.042,.043,silver,metal);
  b(X+.376,1.132,Z+.166,.087,.013,.02,silver,metal);
  splash(K,W,.19,.915,(u,y,d,w,h,l,c,m,t='box')=>emit(t,M+u,y,Z+d,w,h,l,c,m));
  f.mark('washing-up',X,Z+.336,.91);
  f.mark('plate-drainer',x,Z+.385,1.06);
}
const fogGrey=[.327,.406,.422];
function range(K,f,Z){
  // Wall coordinates in metres along the partition and out into the room.
  const {emit,cyl,b}=K;
  const side=(u,y,d,w,h,l,c,m=wood,t='box')=>emit(t,left+d,y,Z+u,w,h,l,c,m,A);
  const end=-4.613-Z,start=.659,W=end-start,U=(end+start)*.5;
  const F=-4.158-Z,O=2.572;
  side(U,0,.265,W-.014,.116,.471,walnut);
  side(U,.116,.278,W,.755,.543,walnut);
  side(U,.871,.339,W+.008,.039,.661,milk,stone);
  splash(K,W,.684,.914,(x,...args)=>side(U+x,...args));
  function panel(u,w,n=1){
    for(let j=0;j<n;j++){
      const y=.126+j*.735/n,h=.735/n-.011;
      side(u,y,.576,w-.013,h,.052,shade(oak,.854+.124*K.roll()));
      side(u,y+h-.061,.62,Math.min(w*.476,.196),.018,.044,bronze,brass);
    }
  }
  const wash=1.038;
  panel((start+.728)*.5,.728-start);
  side(wash,.12,.583,.605,.735,.065,chrome,metal);
  side(wash,.713,.617,.593,.129,.016,silver,metal);
  side(wash,.757,.628,.26,.054,.024,ink,metal);
  side(wash,.742,.645,.228,.021,.041,chrome,metal);
  side(wash+.214,.765,.635,.039,.013,.005,sage,glow);
  panel((1.346+O-.341)*.5,O-.341-1.346,3);
  // Built-in oven and a four ring induction hob under the brushed hood.
  side(O,.124,.581,.657,.732,.061,ink,metal);
  side(O,.175,.617,.568,.43,.018,coal,china);
  side(O,.661,.619,.654,.186,.023,silver,metal);
  side(O,.713,.635,.186,.062,.017,blackGlass,china);
  for(let i=-2;i<=2;i++)side(O+i*.026,.737,.646,.014,.019,.003,mintGlow,glow);
  for(const k of [-1,1])side(O+.219*k,.717,.638,.074,.066,.045,ink,metal);
  side(O,.606,.668,.562,.036,.044,silver,metal);
  put(K,'Towel',left+.638,.337,Z+O-.094,peach,linen,A);
  side(O,.91,.334,.681,.021,.507,blackGlass,china);
  for(const k of [-1,1])for(const j of [-1,1])
    put(K,'Loop',left+.335+.115*k,.934,Z+O+.162*j,fogGrey,metal,0,j>0?1.02:.875);
  const px=left+.226,pz=Z+O+.162;
  cyl(px,.937,pz,.202,.156,red,china);
  cyl(px,1.093,pz,.213,.017,silver,metal);
  cyl(px,1.11,pz,.198,.012,red,china);
  cyl(px,1.122,pz,.055,.039,ink,metal);
  for(const k of [-1,1])b(px,1.036,pz+.123*k,.072,.029,.071,ink,metal);
  side(O,1.647,.267,.755,.111,.507,silver,metal);
  side(O,1.623,.326,.572,.024,.296,chrome,metal);
  side(O,1.758,.154,.341,.945,.281,silver,metal);
  side(O,2.703,.146,.358,.257,.251,chrome,metal);
  for(const k of [-1,1])side(O+.318*k,1.633,.431,.084,.013,.046,white,glow);
  const N=Math.ceil((end-O-.336)/.55),step=(end-O-.336)/N;
  for(let i=0;i<N;i++)panel(O+.336+(i+.5)*step,step,i?1:3);
  for(const [a,b] of [[start,O-.389],[O+.389,end]]){
    const n=Math.ceil((b-a)/.532),w=(b-a)/n,u=(a+b)*.5;
    side(u,1.604,.145,b-a,.846,.284,walnut);
    for(let j=0;j<n;j++){
      const t=a+(j+.5)*w;
      side(t,1.612,.304,w-.011,.831,.043,oak);
      side(t,1.646,.331,w-.075,.764,.018,ash);
      side(t+.037-w/2,1.698,.353,.019,.193,.028,bronze,brass);
    }
    side(u,1.587,.247,b-a-.08,.017,.033,white,glow);
  }
  // Butcher board, cooking oil, backsplash sockets and countertop kettle.
  side(1.771,.91,.402,.391,.036,.295,ash);
  side(1.738,.946,.426,.219,.009,.038,silver,metal);
  side(1.888,.947,.426,.109,.016,.044,walnut);
  for(let i=0;i<3;i++)K.bottle(left+.126,.91,Z+1.491+i*.126,[moss,blue,red][i],.764+i*.093);
  const kettle=Z+end-.308;
  cyl(left+.319,.91,kettle,.214,.026,ink,metal);
  cyl(left+.319,.936,kettle,.17,.226,sage,china);
  cyl(left+.319,1.162,kettle,.152,.019,chrome,metal);
  b(left+.319,1.019,kettle+.119,.047,.106,.053,ink,metal);
  for(const y of [1.005,1.125])b(left+.319,y,kettle+.099,.045,.022,.092,ink,metal);
  b(left+.293,1.121,kettle-.089,.057,.039,.068,silver,metal);
  for(const u of [1.046,end-.527]){
    side(u,1.204,.025,.155,.097,.014,paper,china);
    for(const k of [-1,1])side(u+.035*k,1.233,.036,.022,.031,.011,ink,metal);
  }
  // Fridge with separate freezer, recessed grip seam, photos and magnets.
  side(F,0,.286,.748,.101,.535,ink,metal);
  side(F,.101,.288,.787,1.987,.543,chrome,metal);
  side(F,.123,.597,.776,.593,.084,silver,metal);
  side(F,.736,.597,.776,1.341,.084,silver,metal);
  for(const [y,h] of [[.298,.347],[.881,.573]]){
    side(F+.305,y,.698,.029,h,.028,chrome,metal);
    for(const Y of [y+.004,y+h-.031])side(F+.305,Y,.66,.023,.026,.062,ink,metal);
  }
  for(let i=0;i<3;i++){
    const u=F-.238+i*.179,y=[1.374,1.63,1.31][i];
    side(u,y,.642,.145,.188,.005,white,linen);
    side(u,y+.041,.647,.13,.136,.007,[tide,honey,sage][i],linen);
    side(u,y+.045,.654,.129,.059,.005,[peach,navy,red][i],linen);
    side(u+.029,y+.093,.655,.042,.051,.003,white,linen);
    side(u-.02,y+.177,.651,.039,.039,.018,[red,blue,peach][i],metal);
  }
  side(F,2.09,.268,.796,.44,.511,oak);
  side(F,2.109,.542,.768,.403,.047,ash);
  f.mark('dishwasher',left+.631,Z+wash,.588);
  f.mark('induction-hob',left+.333,Z+O,.931);
  f.mark('fridge',left+.639,Z+F,1.23);
}
const blackGlass=[.014,.022,.026],mintGlow=[.124,.625,.41];
function pantry(K,R,Z,D){
  const {b,cyl,emit}=K;
  const start=Z+.811,end=-.524*D-.524,w=end-start,mid=(start+end)/2;
  function side(u,y,d,dx,h,dz,c,m=wood){
    b(R-d,y,u,dx,h,dz,c,m,-A);
  }
  side(mid,0,.144,w-.017,.121,.251,walnut);
  side(mid,.121,.149,w,.742,.28,oak);
  side(mid,.863,.187,w+.026,.044,.363,ash);
  const n=Math.ceil(w/.467),step=w/n;
  for(let i=0;i<n;i++){
    const z=start+step*(i+.5);
    side(z,.13,.308,step-.016,.718,.037,sage);
    side(z,.763,.344,.101,.022,.048,bronze,brass);
  }
  for(const v of [start+.024,end-.024])side(v,.907,.151,.048,1.556,.278,oak);
  for(const y of [1.319,1.846,2.399])side(mid,y,.155,w-.096,.039,.294,oak);
  // A run of meal staples, recipe books, tea canisters and spare crockery.
  for(let i=0;i<5;i++){
    const z=start+.194+.168*i,h=[.266,.182,.267,.241,.168][i];
    cyl(R-.164,.907,z,.127,h,[honey,oak,shade(red,.632),ash,moss][i],china);
    cyl(R-.164,.907+h,z,.132,.031,bronze,brass);
    side(z,.972,.229,.087,.059,.011,white,linen);
  }
  for(let i=0;i<7;i++){
    const z=start+.148+.133*i;
    K.bottle(R-.159,1.358,z,[navy,sage,walnut,moss][i%4],.876+.241*K.roll());
    const h=.252+.07*K.roll();
    side(end-.115-i*.06,.907,.153,.054,h,.19,[blue,red,white,ash][i%4],linen);
    side(end-.115-i*.06,.931,.249,.046,.013,.007,paper,linen);
    side(end-.115-i*.06,.831+h,.25,.043,.024,.006,paper,linen);
  }
  for(let j=0;j<3;j++){
    const z=start+.225+j*.311;
    for(let i=0;i<=j;i++)emit('inDish',R-.166,1.885+i*.034,z,.222,.091,.222,i%2===0?white:blue,china);
  }
  for(let i=0;i<4;i++){
    K.mug(R-.166,1.358,end-.165-i*.195,[white,red,blue,honey][i]);
  }
  side(mid,1.885,.146,.548,.317,.25,ash);
  side(mid,2.202,.148,.558,.033,.269,walnut);
  side(mid,2.027,.277,.176,.069,.012,paper,linen);
  K.plant(R-.219,.907,mid+.141,.211,tide);
  // Ledge below high side glazing leaves the whole opening clear.
  side(-.524*D,1.352,.098,1.058,.043,.182,oak);
  for(const j of [-1,1])side(-.524*D+j*.389,1.276,.065,.047,.076,.112,bronze,brass);
}
function breakfast(K,f,T,L,R){
  const {b,cyl,emit}=K,z=-1.83;
  // A trestle below each end leaves a recess for four armless chairs.
  for(const k of [-1,1]){
    const v=z+k*.704;
    b(T,0,v,.719,.063,.106,walnut);
    b(T,.063,v,.172,.606,.074,oak);
    b(T,.669,v,.721,.049,.122,walnut);
    for(const j of [-1,1]){
      const x=T+k*.56,t=z+j*.418,a=k*A-.037*j;
      put(K,'Dining',x,.0021,t,oak,wood,a,1,106);
      emit('inSeat',x,.401,t,.445,.042,.396,walnut,wood,a);
      emit('inSeat',x,.443,t,.437,.045,.389,j*k>0?peach:tide,linen,a);
    }
  }
  b(T,.246,z,.079,.084,1.35,walnut);
  b(T,.718,z,.858,.044,1.656,ash);
  b(T,.762,z,.295,.005,1.639,shade(paper,.82),linen);
  for(const k of [-1,1])b(T+.122*k,.767,z,.014,.002,1.633,red,linen);
  for(const k of [-1,1]){
    const x=T+k*.252,v=z+.379*k;
    b(x,.763,v,.33,.005,.421,shade(sage,.687),linen);
    cyl(x,.768,v,.241,.015,white,china);
    put(K,'Loop',x,.785,v,blue,china,0,1.142);
    // A pair of browned custard tarts, coffee and small spoons.
    for(const d of [-1,1]){
      cyl(x,.783,v+d*.047,.083,.018,oak,linen);
      cyl(x,.801,v+d*.047,.069,.005,honey,china);
      cyl(x-.013,.806,v+d*.047,.015,.002,walnut,linen);
    }
    b(x+.137*k,.768,v,.012,.007,.157,silver,metal);
    cyl(x+.137*k,.769,v+.091,.022,.007,silver,metal);
    K.mug(x,.762,v+.275*k,k>0?blue:peach);
  }
  const X=T+.04;
  put(K,'Basket',X,.771,z,bronze,brass);
  cyl(X,.766,z,.197,.011,oak,wood);
  for(let i=0;i<6;i++){
    const t=i*tau/6;
    emit('inFruit',X+.093*cos(t),.787,z+.092*sin(t),.093,.092,.093,[honey,red,moss][i%3],china);
  }
  emit('inFruit',X,.818,z,.097,.102,.097,red,china);
  K.bottle(T-.018,.767,z-.602,moss,.831);
  // Low window seat with a book, folded blanket and lemon-scented herb pot.
  const w=Math.min(2.18,R-left-.258),X0=L*.284+.091;
  b(X0,0,-.433,w-.074,.104,.336,walnut);
  b(X0,.103,-.447,w,.292,.405,oak);
  emit('inSeat',X0,.395,-.451,w,.072,.422,tide,linen);
  emit('inPillow',X0+.603,.467,-.472,.463,.095,.29,peach,linen,.076);
  b(X0-.236,.467,-.461,.219,.038,.274,navy,linen,.173);
  b(X0-.236,.505,-.461,.202,.025,.252,paper,linen,.173);
  b(X0-.236,.53,-.461,.219,.006,.274,blue,linen,.173);
  K.plant(X0-.842,.467,-.454,.35,honey);
  cyl(T,2.169,z,.014,.762,ink,metal);
  cyl(T,2.921,z,.129,.049,bronze,brass);
  put(K,'Shade',T,2.002,z,tide,metal);
  cyl(T,1.986,z,.537,.019,bronze,brass);
  emit('cyl',T,1.972,z,.494,.014,.494,[.965,.772,.435],glow,0,1.732,148);
  f.mark('breakfast-table',T,z,.762);
}
export function kitchen(K,f,L,D){
  const X=L*.302,Z=-D+.2,R=L/2-.2,T=R-1.078;
  forms();sink(K,f,R,X,Z);range(K,f,Z);pantry(K,R,Z,D);breakfast(K,f,T,L,R);
  // A suspended tube over the working aisle, independent from the window
  // pendant. The apartment supplies the shared task lighting.
  const v=Z+2.45;
  for(const k of [-1,1])K.cyl(X,2.674,v+.598*k,.012,.296,bronze,brass);
  K.b(X,2.607,v,.113,.069,1.462,chrome,metal);
  K.lit(X,2.584,v,.097,.023,1.448,[.973,.878,.748],1.608);
}
