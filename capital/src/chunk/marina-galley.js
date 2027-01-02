// Greek island fish taverna. Whole catch, oregano and oil on the harbour
// https://gefstikoseafood.com/   https://tavernakostas.com/
// Shape, scoring and colour of grilled tsipoura on an oval plate
// https://cdn.creators.com/264/204790/tad052817adAW.jpg
// Paired coal beds and lifting grates, independent ash drawers
// https://zhaocaimall.com/images/upload/Image/PIRA-BBQ-M120-2.jpg
// 1.80 x .70 m refrigerated table and 1.40 x .70 m two-bowl pot sink
// https://inoxdobros.gr/shop/psygeia-pagkoi/psygeia-pagkoi-syntirisi-i-katapsyxi/anoxeidoto-psygeio-pagkos-syntirisi-3-portes-gn/
// https://www.kitchenpro.gr/en/double-sink-unit-140-cm-2-bowls
import {lay,MESH} from '../meshes.js';
import {quad,tube} from './under-base.js';
import {metal,brass,wood,china,tile,linen,ink,bronze,steel,stone,walnut,mist,shade,paper} from './room-kit.js';

const {PI,sin,cos}=Math,τ=2*PI;
const coal=[.012,.016,.02],iron=[.044,.054,.065],inox=[.416,.458,.454],edge=[.641,.67,.65],
  bay=[.025,.155,.179],cobalt=[.03,.125,.296],milk=[.883,.857,.735],chilli=[.527,.045,.017],
  olive=[.129,.241,.047],oil=[.068,.086,.014],lemon=[.963,.627,.051],copper=[.56,.211,.075];

function meshwork(){
  if(MESH.qgBream)return;
  // An asymmetrical head, forked tail and marks wrapping the flanks.
  const flesh=[],skin=[],sear=[],eye=[];
  const profile=[[-.34,.136],[-.246,.239],[-.149,.391],[0,.498],
    [.146,.479],[.28,.411],[.376,.284],[.45,.144],[.496,.033]];
  const flank=(j,a,lift=0)=>{
    const [x,w]=profile[j];
    return [x,.5+cos(a)*(w+lift),.029*cos(6*x)+(w+lift)*sin(a)];
  };
  for(let j=1;j<profile.length;j++)for(let k=0;k<12;k++){
    const a=k*τ/12,t=a+τ/12;
    quad(k>=8&&k<=10?skin:flesh,[flank(j-1,a),flank(j-1,t),flank(j,t),flank(j,a)],[0,cos(a+.2618),sin(a+.2618)]);
  }
  for(const s of [-1,1]){
    const j=s<0?0:profile.length-1;
    for(let k=0;k<12;k++){
      const a=k*τ/12,t=a+τ/12,r=.001-profile[j][1];
      quad(flesh,[flank(j,a),flank(j,t),flank(j,t,r),flank(j,a,r)],[s,0,0]);
    }
    const fin=[[-.324,.474,.106*s],[-.498,.446,.397*s],[-.397,.457,0],[-.324,.494,0]];
    quad(skin,fin,[0,1,0]);quad(skin,fin,[0,-1,0]);
  }
  for(let i=0;i<8;i++)for(let k=-2;k<=1;k++){
    const j=2+(i>>1),t=.06+(i%2)*.481+.034*sin(i*123);
    const p=(q,u)=>{
      const a=flank(j,q*τ/12,.019),b=flank(j+1,q*τ/12,.019);
      return a.map((v,n)=>v+(b[n]-v)*(u+.072*q));
    };
    quad(sear,[p(k,t),p(k,t+.165),p(k+1,t+.137),p(k+1,t)],[0,1,0]);
  }
  for(let i=0;i<10;i++){
    const p=(j,r)=>[.364+.026*cos(τ*j/10)*r,.824-.043*cos(τ*j/10)*r,-.086+.067*sin(τ*j/10)*r];
    quad(eye,[p(i,.015),p(i,1),p(i+1,1),p(i+1,.015)],[0,1,0]);
  }
  lay('qgBream',flesh);lay('qgBack',skin);lay('qgSear',sear);lay('qgEye',eye);

  const hood=[],pip=[],rind=[],spray=[],rail=[],mat=[];
  // The flue rises toward the wall. Its intake stays open underneath.
  const ring=(u,w,d,y)=>[[-w+u,y,-d],[w+u,y,-d],[w+u,y,d],[-w+u,y,d]];
  const low=ring(0,.5,.5,0),high=ring(.155,.227,.267,1);
  for(let j=0;j<4;j++){
    const k=(j+1)%4;
    quad(hood,[low[j],low[k],high[k],high[j]],[0,1,0]);
  }
  lay('qgHood',hood);
  // Lemon half, flat flesh facing up, with sixteen visible segments.
  const at=(r,y,t)=>[cos(t)*r,y,sin(t)*r];
  for(let j=0;j<16;j++){
    const a=j*τ/16,b=a+τ/16;
    quad(pip,[at(.041,1,a),at(.411,1,a+.034),at(.411,1,b-.034),at(.041,1,b)],[0,1,0]);
    quad(rind,[at(.002,.938,a),at(.496,.938,a),at(.496,.938,b),at(.002,.938,b)],[0,1,0]);
    for(const [r,y,R,Y] of [[.496,.938,.416,.348],[.416,.348,.162,.006]])
      quad(rind,[at(r,y,a),at(r,y,b),at(R,Y,b),at(R,Y,a)],[cos(a),-1,sin(a)]);
  }
  lay('qgPip',pip);lay('qgPeel',rind);
  // A commercial spring-neck pre-rinse arm and the short swivel mixer.
  const bow=y=>Array.from({length:19},(_,j)=>[0,y+.117*sin(PI*j/18),.123*(1-cos(PI*j/18))]);
  tube(spray,[[0,0,0],...bow(.562),[0,.387,.246]],.012,8);
  for(let k=0;k<14;k++){
    const h=.193+k*.025;
    tube(spray,Array.from({length:11},(_,j)=>[.022*sin(τ*j/10),h+.025*j/10,.022*cos(τ*j/10)]),.004,4);
  }
  lay('qgSpray',spray);
  tube(rail,[[0,0,0],...bow(.239),[0,.189,.246]],.014,8);
  lay('qgTap',rail);
  // Re-usable dishwasher comb with six rounded dividers.
  for(let i=0;i<6;i++){
    const x=(i-2.5)*.069;
    tube(mat,[[x,0,-.123],[x,.112,-.112],[x,.131,-.084],[x,.131,.084],[x,.112,.112],[x,0,.123]],.006,6);
  }
  lay('qgRack',mat);
  // A shallow turned profile for plates on edge and pans on the rail.
  const pan=[],lip=[[-.5,.002],[-.5,.338],[.41,.5],[.5,.482],[-.297,.323],[-.297,.002]];
  for(let i=0;i<16;i++){
    const p=(a,[x,r])=>[x,.5+r*sin(a),r*cos(a)],a=τ*i/16,t=a+τ/16;
    for(let j=1;j<lip.length;j++){
      const l=lip[j-1],r=lip[j],d=r[0]-l[0];
      quad(pan,[p(a,l),p(t,l),p(t,r),p(a,r)],[l[1]-r[1],d*sin(a),d*cos(a)]);
    }
  }
  lay('qgEdge',pan);
}

function bream({obj},x,y,z,l,a,raw=false){
  const colour=raw?[.467,.565,.556]:[.746,.355,.109];
  for(const [name,col] of [['qgBream',colour],['qgBack',raw?bay:walnut],['qgEye',coal],['qgSear',[.091,.034,.014]]]){
    if(raw&&name==='qgSear')continue;
    obj(name,x,y,z,l,.202*l,.423*l,col,china,a);
  }
}
function half({obj},x,y,z,s){
  obj('qgPeel',x,y,z,s,.511*s,s,lemon,china);
  obj('qgPip',x,y,z,s,.511*s,s,[.982,.803,.287],china);
}
function dish({obj},x,y,z,d,l=d){
  obj('inDish~',x,y,z,d,.033,l,milk,china);
}
function serve(K,x,y,z,s){
  dish(K,x,y,z,.336,.477);
  bream(K,x-.024*s,y+.012,z,.342,s*1.413);
  half(K,x+.085*s,y+.012,z+.073,.068);
  half(K,x+.079*s,y+.012,z-.083,.064);
  for(let i=0;i<9;i++){
    const a=2.399*i;
    K.obj('inBlade',x+s*.073+.044*sin(i),y+.012,z+.044*cos(a),.024,.024,.066,
      shade(olive,.721+.398*cos(i*2.47)),linen,a);
  }
}
function bottle({b,cyl},x,y,z,i){
  const c=[oil,copper,mist][i];
  cyl(x,y,z,.071,.186,c,china);
  cyl(x,y+.039,z,.074,.083,i===0?paper:bay,linen);
  b(x-.038,y+.061,z,.005,.022,.039,i===0?olive:paper,linen);
  cyl(x,y+.186,z,.054,.022,c,china);
  cyl(x,y+.208,z,.026,.061,c,china);
  cyl(x,y+.258,z,.031,.022,bronze,brass);
  cyl(x,y+.28,z,.008,.039,steel);
}
function legs({b},u,v,w,d,y){
  for(const s of [-1,1])for(const t of [-1,1]){
    const x=u+s*(w*.5-.058),z=v+t*(d*.5-.058);
    b(x,0,z,.043,.071,.044,iron);
    b(x,.052,z,.05,y-.052,.051,inox);
  }
}

function grill(K,f){
  const {b,obj,lit}=K,v=-1.08;
  b(7.486,.329,v,.106,1.958,2.248,steel);
  for(let j=0;j<7;j++)b(7.429,.342,v+.314*(j-3),.017,1.933,.308,
    shade(inox,.81+.074*sin(5*j)));
  legs(K,6.957,v,.911,1.514,.259);
  b(6.957,.186,v,.888,.546,1.506,iron);
  b(6.966,.726,v,.946,.139,1.563,coal);
  for(const t of [-1,1]){
    const z=v+t*.378;
    b(6.485,.216,z,.065,.468,.693,steel);
    for(let j=0;j<5;j++)b(6.448,.392+j*.042,z,.012,.019,.489,coal);
    b(6.442,.242,z,.057,.094,.628,ink);
    b(6.406,.267,z,.027,.036,.216,bronze,brass);
    for(const s of [-1,1])b(6.399,.244,z+.241*s,.051,.066,.028,inox);
    b(6.425,.641,z,.102,.051,.432,inox);
    for(const s of [-1,1]){
      b(6.605,.853,z+.221*s,.246,.034,.022,steel);
      b(6.367,.857,z+.221*s,.253,.039,.043,walnut,wood);
    }
    // Coals are distributed beneath the two grate heights. Glints
    // remain in the gaps between ridges of charred wood.
    lit(6.986,.865,z,.734,.011,.641,[1,.085,.009],1.433);
    for(let j=0;j<9;j++)for(let k=0;k<7;k++){
      const a=j*8+k,p=sin(a*99);
      b(6.652+j*.081,.872,z+(k-3)*.09+.016*p,.066+.014*sin(a*5),
        .012+.024*(1+p),.073,a%5?shade(ink,1+.827*p):[.334,.064,.021],stone,p*1.213);
    }
    const h=t===1?.978:1.066;
    for(const q of [-1,1]){
      b(6.968,.746,z+q*.361,.883,h-.741,.033,steel);
      b(6.968,h,z+q*.346,.82,.023,.037,iron);
    }
    for(const x of [6.593,7.335])b(x,.856,z,.037,h-.83,.704,iron);
    b(6.563,h-.047,z,.108,.061,.718,inox);
    for(let i=0;i<20;i++)b(6.964,h+.005,z+(i-9.5)*.034,.7048,.021,.016,i%4?steel:iron);
    for(let j=0;j<2;j++){
      const u=6.947+(j-.5)*.074;
      bream(K,u,h+.026,z+(j-.5)*.273,.407-.046*j,(j+t===0?PI:0)+.18*t);
    }
    b(7.398,.813,z,.057,.707,.071,iron);
    for(let j=0;j<6;j++)b(7.366,1.112+j*.053,z,.095,.018,.041,inox);
  }
  b(7.269,1.458,v,.317,.032,1.455,steel);
  for(let j=0;j<11;j++)b(7.135+j*.027,1.488,v,.013,.012,1.4,iron);
  // Removable rail for a split-blade fish slice, a small ladle and tongs.
  b(7.338,1.991,v,.025,.029,1.407,bronze,brass);
  for(const q of [-1,1])b(7.386,1.969,v+.66*q,.124,.071,.037,steel);
  for(const [i,d] of [.147,.101,.118,.065].entries()){
    const z=v+(i-1.5)*.254,y=1.668+.036*sin(i*8);
    b(7.314,1.949,z,.019,.082,.023,inox);
    b(7.34,2.017,z,.072,.017,.023,inox);
    b(7.309,1.822,z,.032,.133,.041,i===2?walnut:iron);
    if(i===1){
      b(7.315,y+.066,z,.021,1.835-y-.066,.025,edge);
      obj('qgEdge',7.317,y,z,.056,d,d,inox);
    }else{
      const n=i===3?2:5;
      b(7.313,y+.121,z,.013,1.835-y-.121,.023,inox);
      b(7.313,y+.109,z,.011,.024,d,edge);
      for(let j=0;j<n;j++)b(7.313,y,z+d*((j+.5)/n-.5),.011,.116,.61*d/n,edge);
      if(i!==3)b(7.313,y,z,.014,.016,d,inox);
    }
  }
  f.mark('charcoal grates',6.906,v,.982);

  // Recessed baffle bank behind the capture lip. Seam bands on the
  // flue also locate the connection with the ceiling.
  obj('qgHood',6.886,2.307,v,1.226,.359,2.126,inox,metal,0,124);
  b(7.076,2.666,v,.553,.414,1.127,steel);
  for(const h of [2.669,3.018])b(7.076,h,v,.589,.051,1.165,mist);
  b(6.882,2.244,v,1.242,.064,2.129,iron);
  for(const q of [-1,1]){
    b(6.887,2.084,v+q*1.032,1.257,.228,.068,inox);
    b(6.885+q*.584,2.086,v,.077,.229,2.12,inox);
  }
  for(let j=0;j<30;j++){
    b(7.012,2.156,v+(j-14.5)*.065,.739,.091,.041,steel);
    b(7.011,2.143,v+(j-14.5)*.065,.742,.015,.024,mist);
  }
  b(6.268,2.103,v,.046,.069,2.096,steel);
  b(6.236,2.185,v-.778,.024,.084,.369,iron);
  for(const [j,c] of [chilli,paper,paper,bay].entries())b(6.219,2.203,v-.869+j*.066,.012,.041,.031,c);
  for(const s of [-1,1]){
    b(6.489,2.131,v+s*.427,.159,.113,.702,steel);
    lit(6.489,2.116,v+s*.427,.107,.021,.647,[1,.752,.42],2.173);
  }
  f.mark('grease filters',6.671,v,2.145);
}

function prep(K,f){
  const {b,cyl,obj,lit}=K;
  const x=7.136,v=1.263;
  legs(K,x,v,.676,1.747,.184);
  b(x,.13,v,.653,.681,1.766,steel);
  b(x,.814,v,.701,.056,1.801,edge);
  b(7.462,.866,v,.047,.178,1.794,inox);
  for(let i=0;i<3;i++){
    const z=v-.642+.481*i;
    b(6.795,.169,z,.068,.623,.465,inox);
    b(6.759,.683,z,.019,.079,.446,ink);
    b(6.732,.739,z,.067,.032,.423,mist);
    b(6.747,.31,z,.027,.15,.072,i===0?bay:i===1?cobalt:chilli);
    for(let j=0;j<3;j++)b(6.729,.337+j*.036,z,.009,.011,.042,milk,linen);
  }
  b(6.79,.166,2.004,.042,.638,.254,iron);
  for(let j=0;j<11;j++)b(6.753,.203+.037*j,2.004,.052,.019,.228,steel);
  b(6.752,.652,2.004,.034,.112,.226,ink);
  for(const j of [0,1,2])lit(6.728,.672+j*.029,1.974,.013,.009,.042,[.114,.964,.424],1.48);

  // Fresh-catch pan, ice flakes, blue board and a narrow filleting knife.
  const pan=1.787;
  b(7.138,.87,pan,.547,.055,.612,steel);
  b(7.138,.923,pan,.521,.019,.581,[.679,.805,.851],china);
  for(const q of [-1,1]){
    b(7.138+.271*q,.872,pan,.018,.119,.625,inox);
    b(7.138,.872,pan+.297*q,.558,.119,.016,inox);
  }
  for(let j=0;j<39;j++)b(7.14+.217*sin(j*19),.931,pan+.234*cos(j*8.24),
    .034,.021+.015*sin(j*8),.061,j%2?milk:mist,china,j);
  for(let j=0;j<3;j++)bream(K,7.124,.956,pan+.168*(j-1),.383-.031*j,.117+(j%2?PI:0),true);
  b(7.064,.87,.963,.459,.042,.662,cobalt,linen);
  bream(K,7.057,.912,.93,.394,1.412,true);
  b(6.907,.914,1.018,.04,.009,.232,mist,metal,.149);
  b(6.938,.914,1.198,.038,.025,.131,ink,linen,.149);
  for(const z of [1.147,1.21,1.244])cyl(6.941,.939,z,.009,.003,bronze,brass);
  half(K,7.191,.871,.494,.089);
  f.mark('chilled catch',7.144,1.782,.967);
  f.mark('filleting board',7.067,.929,.917);

  // Two shallow rails keep the sharps off the worktop.
  b(7.502,.873,v,.072,1.426,1.941,mist,tile);
  for(const h of [1.414,1.568])b(7.439,h,v-.271,.066,.043,.979,iron);
  for(let j=0;j<5;j++){
    const z=.664+j*.167;
    b(7.394,1.294,z,.022,.302-j*.018,.046+.011*j,edge);
    b(7.387,1.579-j*.018,z,.036,.135,.039,j%2?walnut:bay,wood);
    for(let n=0;n<3;n++)b(7.363,1.608-j*.018+n*.035,z,.013,.011,.012,bronze,brass);
  }
  for(const z of [.594,1.337,1.973])b(7.413,1.742,z,.087,.396,.04,steel);
  b(7.281,1.846,v,.379,.043,1.738,steel);
  lit(7.164,1.821,v,.062,.024,1.614,[.785,.895,1],1.81);
  for(let i=0;i<5;i++){
    const z=.571+.187*i;
    b(7.236,1.889,z,.228,.134,.168,[paper,bay,walnut,iron,cobalt][i],linen);
    b(7.236,2.019,z,.243,.018,.178,inox);
    b(7.113,1.937,z,.018,.052,.105,milk,linen);
    for(let k=0;k<3;k++)b(7.1,1.944+.015*k,z,.011,.006,.031+.023*k,steel);
  }
  for(let j=0;j<4;j++)bottle(K,7.257,1.889,1.593+j*.113,j%3);
}
function landing(K,f){
  const {b,obj,cyl}=K,x=7.023,z=-2.68;
  // Clean side of the range. The lower runners store gastronorm trays.
  legs(K,x,z,.879,1.466,.825);
  b(x,.822,z,.905,.059,1.524,edge);
  b(7.462,.879,z,.021,.141,1.539,inox);
  b(x,.139,z,.837,.035,1.422,steel);
  for(let j=-1;j<=1;j++){
    const v=z+.453*j;
    for(let i=0;i<3;i++){
      const h=.236+.183*i;
      for(const q of [-1,1]){
        if(i===0)b(x,.163,v+q*.215,.745,.664,.013,steel);
        b(x,h+.069,v+q*.196,.741,.024,.045,inox);
      }
      if(i===2&&j===0)continue;
      b(x,h,v,.672,.102,.361,steel);
      b(x,h+.091,v,.69,.015,.394,inox);
      b(x-.343,h+.031,v,.017,.034,.161,(j+i)%2?iron:bay,linen);
    }
  }
  b(7.397,1.843,z-.064,.041,.033,1.319,bronze,brass);
  for(const q of [-1,1])b(7.453,1.823,z-.064+q*.632,.17,.067,.053,steel);
  for(const [i,d] of [.211,.317,.269,.183].entries()){
    const v=-3.188+.299*i,h=1.638-d*.5;
    b(7.383,1.753,v,.023,.144,.025,iron);
    b(7.409,1.872,v,.068,.017,.026,inox);
    b(7.366,h+.091,v,.021,1.697-h,.044,iron);
    obj('qgEdge',7.376,h-d*.5,v,.064,d,d,i===1?iron:copper,brass);
    obj('disc',7.339,h-d*.317,v,d*.634,d*.634,.012,i===2?steel:bronze,metal,PI*.5);
    for(const q of [-1,1])b(7.351,h+d*.504+.012+q*.019,v,.03,.01,.014,inox);
  }
  for(const [j,c] of [olive,walnut,iron,chilli,bronze].entries()){
    const v=-3.005+j*.126;
    cyl(7.284,.881,v,.103,.138,c,china);
    cyl(7.284,1.012,v,.105,.028,steel);
    b(7.231,.937,v,.014,.046,.063,paper,linen);
  }
  for(let j=0;j<2;j++)bottle(K,7.217-.123*j,.881,-3.237,j);
  // A lemon and oil dressing, a nest of blue bowls and two clean platters.
  obj('inDish~',6.81,.881,-2.708,.259,.083,.259,bay,china);
  cyl(6.81,.925,-2.708,.194,.005,[.573,.328,.041],china);
  for(let j=0;j<14;j++)b(6.81+.067*sin(j*2.386),.93,-2.708+.064*cos(j),.009,.003,.012,olive,linen,j);
  half(K,6.842,.881,-2.914,.089);
  half(K,6.96,.881,-2.965,.081);
  for(let j=0;j<4;j++)obj('inDish~',6.818,.881+.022*j,-3.182,.273,.057,.273,j%2?cobalt:milk,china);
  for(let j=0;j<2;j++)dish(K,6.863,.881+.017*j,-2.254,.38,.487);
  f.mark('dressing bench',6.818,-2.708,.938);
}


function sink(K,f){
  const {b,cyl,obj}=K,z=-3.153,x=3.304;
  legs(K,x,z,1.379,.677,.826);
  b(x,.149,z,1.344,.032,.587,steel);
  b(x,.822,z+.29,1.405,.047,.116,inox);
  b(x,.822,z-.306,1.405,.047,.088,inox);
  b(x,.867,z-.318,1.401,.127,.037,steel);
  for(const u of [x-.612,x,x+.612])b(u,.822,z-.015,.173,.047,.496,inox);
  for(const q of [-1,1]){
    const p=x+.306*q;
    b(p,.538,z-.015,.466,.031,.526,steel);
    for(const t of [-1,1]){
      b(p+.228*t,.559,z-.015,.018,.279,.53,inox);
      b(p,.562,z-.015+.256*t,.459,.272,.019,inox);
    }
    cyl(p,.568,z-.085,.089,.007,iron);
    cyl(p,.574,z-.085,.059,.007,steel);
    cyl(p,.412,z-.085,.056,.129,iron);
    b(p,.411,z-.212,.056,.048,.253,mist);
    for(let k=0;k<5;k++)b(p+.031*(k-2),.58,z-.085,.004,.005,.046,coal);
  }
  const a=-.768,px=3.294+.246*sin(a),pz=-3.464+.246*cos(a);
  obj('qgSpray',3.294,.917,-3.464,1,1,1,inox,metal,a,64);
  cyl(3.294,.869,-3.464,.056,.169,inox);
  for(const q of [-1,1]){
    b(3.294+.075*q,.968,-3.464,.145,.026,.033,steel);
    cyl(3.294+.133*q,.972,-3.464,.044,.062,q===1?chilli:cobalt,linen);
  }
  cyl(px,1.284,pz,.036,.126,ink);
  cyl(px,1.265,pz,.051,.047,mist);
  b(px+.023,1.291,pz,.019,.098,.022,bay);
  obj('qgTap',3.72,.871,-3.432,.75,.74,.791,edge);
  cyl(3.72,.866,-3.432,.037,.098,steel);
  b(3.781,.919,-3.427,.126,.02,.039,chilli);
  b(3.611,.59,-3.115,.344,.102,.329,bay,linen);
  obj('qgRack',3.611,.691,-3.115,.853,1.183,1.146,edge);
  for(let j=0;j<4;j++)obj('qgEdge',3.531+j*.059,.698,-3.117,.029,.248,.248,j%2?paper:milk,china);
  for(let j=0;j<3;j++){
    const x=2.908+.4*j;
    b(x,.181,-2.981,.331,.163,.221,j%2?bay:iron,linen);
    b(x,.32,-2.982,.349,.033,.237,steel);
    b(x,.231,-2.865,.171,.055,.011,paper,linen);
  }
  for(let j=0;j<3;j++){
    const u=2.763+.144*j;
    cyl(u,.87,-3.457,.083,.185,j===1?bay:mist,linen);
    cyl(u,1.054,-3.457,.029,.053,iron);
    b(u,1.092,-3.424,.023,.02,.083,ink);
  }
  f.mark('wash bowls',2.987,z,.739);
  f.mark('dish sorting',3.616,z,.801);
}

function handwash(K,f){
  const {b,cyl,obj}=K,x=7.207,z=2.853;
  b(7.493,.507,z,.09,1.672,1.011,bay,tile);
  b(x,.636,z,.513,.036,.489,steel);
  for(const s of [-1,1]){
    b(x+s*.239,.67,z,.035,.213,.481,inox);
    b(x,.672,z+s*.228,.456,.211,.033,inox);
    b(x,.872,z+s*.291,.55,.039,.139,mist);
    b(x+s*.228,.873,z,.093,.038,.451,mist);
  }
  cyl(x,.671,z,.071,.011,ink);
  cyl(x,.375,z,.049,.261,steel);
  b(7.318,.375,z,.22,.049,.049,steel);
  obj('qgTap',7.425,.91,z,.917,.927,.922,edge,-PI/2);
  b(7.374,.935,z+.044,.101,.021,.022,cobalt);
  for(const [v,h,t,c] of [[z+.224,1.418,.331,milk],[z-.226,1.36,.212,inox]]){
    b(7.357,h,v,.193,t,t,c,linen);
    b(7.25,h+.037,v,.022,.046,.11,iron);
    b(7.329,h-.05,v,.027,.062,t*.43,paper,linen);
  }
  b(7.124,.012,2.519,.349,.457,.253,steel);
  b(7.122,.471,2.52,.364,.043,.269,bay,linen);
  b(6.915,.036,2.52,.119,.029,.101,iron);
  f.mark('hand basin',x,z,.904);
}

function pass(K,f){
  const {b,cyl,obj,lit}=K;
  const x=2.739,z=-1.696;
  legs(K,x,z,.504,1.949,1.009);
  b(x,.989,z,.547,.054,1.996,inox);
  b(3.012,.994,z,.021,.043,1.998,bronze,brass);
  b(x,.953,z,.476,.039,1.959,iron);
  b(x,.192,z,.485,.033,1.906,steel);
  b(x,.571,z,.481,.027,1.873,steel);
  for(const q of [-1,1])for(let j=0;j<3;j++){
    const v=z+j*.507-.494,y=q===1?.598:.225;
    b(x,y,v,.398,.189,.443,j%2?bay:mist,linen);
    b(x,y+.186,v,.409,.021,.454,inox);
    b(x+.206,y+.067,v,.014,.072,.141,paper,linen);
    for(let k=0;k<3;k++)b(x+.214,y+.076+.018*k,v,.008,.008,.081-.009*k,steel);
  }
  for(const q of [-1,1])b(x,1.041,z+.943*q,.035,1.191,.037,bronze,brass);
  b(x,2.178,z,.103,.07,1.93,iron);
  for(const j of [-1,0,1]){
    const v=z+j*.573;
    cyl(x,1.913,v,.019,.268,iron);
    cyl(x,1.889,v,.067,.087,walnut,wood);
    obj('inShade~',x,1.744,v,.294,.165,.294,copper,brass);
    lit(x,1.739,v,.156,.023,.156,[1,.647,.292],2.633);
  }
  // Order rail with tagged duplicates just below the heat-lamp support.
  b(x+.068,2.132,z,.049,.062,1.93,inox);
  for(let j=-2;j<3;j++){
    const v=z+j*.313,y=1.986-.019*cos(j);
    b(x+.091,y,v,.009,2.149-y,.112,j===1?[.721,.451,.252]:paper,linen);
    b(x+.098,2.13,v,.013,.025,.028,iron);
    for(let t=0;t<4;t++)b(x+.098,y+.029+t*.018,v,.003,.007,.056+.024*sin(j*t+4),ink);
  }
  for(const q of [-1,1])serve(K,x,1.043,z+.289*q,q);
  for(let j=0;j<3;j++)dish(K,x,1.043+j*.017,z-.723,.251);
  for(let j=0;j<3;j++)bottle(K,x-.087,1.043,z+.592+.103*j,j);
  half(K,x+.083,1.043,z+.706,.066);
  f.mark('seafood pass',x,z-.289,1.111);
  f.mark('order rail',x+.098,z,2.111);
}

function cart(K,f){
  const {b,obj}=K;
  const x=3.259,z=3.041;
  for(const s of [-1,1])for(const t of [-1,1]){
    const u=x+.451*s,v=z+.221*t;
    obj('disc',u,.003,v,.103,.103,.041,iron);
    b(u,.073,v,.071,.052,.051,steel);
    b(u,.123,v,.05,.756,.051,inox);
  }
  for(const y of [.129,.449,.865]){
    b(x,y,z,1.031,.026,.57,inox);
    for(const t of [-1,1]){
      b(x+.499*t,y+.025,z,.033,.068,.568,steel);
      b(x,y+.024,z+.271*t,1.009,.039,.024,steel);
    }
  }
  for(let k=0;k<2;k++){
    const u=x+(k-.5)*.437;
    b(u,.89,z,.417,.074,.431,k===1?bay:cobalt,linen);
    obj('qgRack',u,.96,z,1,1.3,1.145,mist);
    for(let i=-2;i<=(k?0:2);i++)
      obj('qgEdge',u+i*.069,.965,z,.026,.248,.248,milk,china);
  }
  for(let j=0;j<3;j++)for(let i=0;i<4;i++)
    dish(K,x+.307*(j-1),.474+.022*i,z,.287);
  b(x,.155,z,.892,.189,.41,bay,linen);
  b(x,.331,z,.913,.024,.436,steel);
  for(const t of [-1,1])b(x+.239*t,.221,z-.208,.251,.041,.009,coal);
  f.mark('return trolley',x,z,.962);
}

export function quayGalley(K,f){
  meshwork();
  const b=(x,y,z,w,h,d,c,m=metal,a=0)=>K.b(x,y,z,w,h,d,c,m,a,undefined,Math.max(w,h,d)<.39?25:92);
  const obj=(name,x,y,z,w,h,d,c,m=metal,a=0,r=32)=>K.emit(name,x,y,z,w,h,d,c,m,a,undefined,r);
  const cyl=(x,y,z,d,h,c,m=metal)=>obj('cyl~',x,y,z,d,h,d,c,m);
  const lit=(x,y,z,w,h,d,c,p)=>K.emit('box',x,y,z,w,h,d,c,7,0,p,65);
  const k={b,cyl,lit,obj};
  landing(k,f);
  grill(k,f);
  prep(k,f);
  sink(k,f);
  handwash(k,f);
  pass(k,f);
  cart(k,f);
}

