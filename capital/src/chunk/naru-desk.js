// Numbered coastal ticket counters at Incheon, Yeosu, and the service
// window beside the river at Yeouido. Estimate dimensions in metres.
// https://jap-itour.incheon.go.kr/cmn/board/BBSMSTR_000000000080/5410bbsDetail.do
// https://www.yeosu.go.kr/tour/travel/info_each_area?idx=790&mode=view
// https://creatrip.com/zh-cn/blog/12662
// Seven-stop Hangang diagram used as a reference for legibility only.
// Our five landings and route belong to the fictional district.
// https://www.wikitree.co.kr/articles/1081943
// https://mediahub.seoul.go.kr/archives/2017299
import {MESH,lay} from '../meshes.js';
import {quad,skin,tube} from './under-base.js';
import {bar,letters} from './channel-letters.js';
import {brass,wood,metal,china,stone,linen,steel,paper,ink,bronze,honey,shade} from './room-kit.js';

const {PI,sin,cos}=Math;
const white=[.862,.868,.818],ivory=[.712,.686,.59],ice=[.569,.746,.793],
  navy=[.018,.065,.144],ocean=[.017,.166,.396],orange=[.844,.183,.029],
  jade=[.013,.382,.354],sea=[.074,.533,.694],graphite=[.042,.058,.066],
  onyx=[.011,.017,.021],alum=[.439,.489,.488],cedar=[.41,.209,.083];

const stops=[[-2.43,.251],[-1.38,-.081],[0,-.238],[1.343,.141],[2.423,-.092]];
function forms(){
  if(MESH.inNaruLedge)return;
  let F=[];
  const finish=name=>{lay('inNaru'+name,F);F=[];};
  function strokes(x,y,k,paths,w=.098){
    let n=0;
    for(const p of paths)for(let i=2;i<p.length;i+=2){
      const u=p[i-2],v=p[i-1],a=p[i],b=p[i+1];
      const d=.45*w/Math.hypot(a-u,b-v),dx=(a-u)*d,dy=(b-v)*d;
      bar(F,x+(u-dx)*k,y+(v-dy)*k,x+(a+dx)*k,y+(b+dy)*k,w*k,-.002,.006+.0008*(n++%3));
    }
  }
  const ring=(x,y,w,h)=>Array.from({length:17},(_,i)=>[x+w*cos(i*PI/8),y+h*sin(i*PI/8)]).flat();
  // Original linear Hangul strokes, y measured up from the baseline.
  const ae=[[.62,.9,.62,.09],[.903,.965,.903,.043],[.62,.543,.903,.543]];
  const syllables={
    매:[[.078,.838,.078,.211,.41,.211,.41,.838,.078,.838],...ae],
    표:[[.147,.896,.853,.896],[.147,.47,.853,.47],[.299,.896,.299,.47],
      [.701,.896,.701,.47],[.349,.47,.349,.118],[.651,.47,.651,.118],[.073,.118,.927,.118]],
    안:[ring(.304,.679,.217,.2),[.726,.955,.726,.311],[.726,.662,.94,.662],[.245,.323,.245,.081,.782,.081]],
    내:[[.073,.869,.073,.207,.427,.207],...ae],
    나:[[.119,.87,.119,.192,.565,.192],[.76,.948,.76,.052],[.76,.546,.946,.546]],
    루:[[.176,.918,.824,.918,.824,.704,.176,.704,.176,.497,.824,.497],[.063,.313,.937,.313],[.5,.313,.5,.043]],
    서:[[.362,.872,.332,.567,.246,.386,.069,.193],[.332,.567,.586,.202],[.779,.951,.779,.045],[.511,.633,.779,.633]],
    호:[[.361,.942,.639,.942],[.143,.785,.857,.785],ring(.5,.505,.247,.143),[.5,.362,.5,.103],[.067,.103,.933,.103]],
    남:[[.115,.908,.115,.526,.54,.526],[.725,.951,.725,.447],[.725,.736,.931,.736],[.223,.322,.739,.322,.739,.073,.223,.073,.223,.322]],
    문:[[.196,.919,.196,.647,.804,.647,.804,.919,.196,.919],[.067,.47,.933,.47],[.511,.47,.511,.251],[.222,.31,.222,.08,.8,.08]],
    동:[[.818,.924,.187,.924,.187,.657,.818,.657],[.5,.657,.5,.479],[.064,.479,.936,.479],ring(.5,.2,.258,.139)],
    새:[[.264,.865,.239,.564,.161,.361,.047,.216],[.239,.564,.464,.219],...ae],
    섬:[[.361,.921,.337,.734,.249,.598,.094,.49],[.337,.734,.565,.501],[.785,.951,.785,.434],[.54,.752,.785,.752],
      [.223,.322,.739,.322,.739,.073,.223,.073,.223,.322]]
  };
  function text(s,x,y,k){
    for(const ch of s){
      strokes(x,y,k,syllables[ch]);
      x+=1.173*k;
    }
  }
  text('매표',-.185,-.156,.303);
  strokes(-.831,-.165,.346,[[.035,.693,.349,.963,.349,.025],[.084,.025,.599,.025]],.124);
  finish('Tickets');
  text('안내',-.185,-.156,.303);
  strokes(-.837,-.165,.346,[[.063,.7,.081,.847,.193,.96,.491,.96,.602,.858,.602,.651,.026,.025,.631,.025]],.124);
  finish('Info');
  ['서호','남문','나루','동문','새섬'].forEach((s,i)=>{
    const [x,y]=stops[i];
    text(s,x-.175,y+((i===1||i===3)?.201:-.363),.16);
  });
  finish('Labels');
  const route=[[-2.43,.251],[-1.926,.251],[-1.38,-.081],[-1.12,-.238],
    [.627,-.238],[1.064,.141],[1.641,.141],[2.085,-.092],[2.423,-.092]];
  function path(pts,w){
    for(let i=1;i<pts.length;i++){
      const [x,y]=pts[i-1],[u,v]=pts[i],k=.18*w/Math.hypot(u-x,v-y);
      bar(F,x-(u-x)*k,y-(v-y)*k,u+(u-x)*k,v+(v-y)*k,w,-.003,.006+.001*(i%2));
    }
  }
  path([[-2.905,.586],...route,[2.917,.308]],.222);finish('River');
  path(route,.055);finish('Service');
  // A single raised prow and double wake for the line's staff uniform,
  // booth signage and two ticket dispensers.
  strokes(0,0,1,[[.162,.294,.061,.563,.501,.713,.939,.563,.838,.294],
    [.501,.713,.501,.327],[.235,.633,.235,.855,.765,.855,.765,.633],[.417,.855,.417,.979,.583,.979,.583,.855],
    [.036,.112,.192,.199,.346,.109,.5,.199,.654,.109,.808,.199,.964,.112]],.071);
  finish('Boat');
  letters('TICKETS');letters('INFORMATION');letters('NARU');

  // Rounded solid-surface profiles. Eased edges remain visible even when
  // viewed along the length of the two counters at seated eye height.
  function profile(name,w,d,r){
    const levels=[[0,.896],[.14,1],[.83,1],[1,.94]];
    const rings=levels.map(([h,k])=>{
      const points=[];
      for(let i=0;i<4;i++)for(let j=0;j<7;j++){
        const a=(i+j/6)*PI*.5;
        points.push([((i<2?1:-1)*(w/2-r)+k*r*sin(a))/w,h,((i%3===0?1:-1)*(d/2-r)+k*r*cos(a))/d]);
      }
      return points;
    });
    skin(F,rings,levels.map(([h])=>[0,h,0]));
    for(const j of [0,3]){
      const p=rings[j],c=[0,levels[j][0],0];
      p.forEach((v,i)=>quad(F,[v,p[(i+1)%p.length],c,c],[0,j?1:-1,0]));
    }
    finish(name);
  }
  profile('Ledge',3.63,1.252,.203);
  profile('Soft',.226,.268,.052);

  // Horizontal curled ticket emerges from the thermal printer.
  const ticket=[[0,0],[.015,.022],[.038,.038],[.063,.039],[.081,.026],[.105,-.012],[.12,-.019]];
  for(let i=1;i<ticket.length;i++){
    const [z,y]=ticket[i-1],[v,h]=ticket[i];
    const p=[[-.039,y,z],[.039,y,z],[.039,h,v],[-.039,h,v]];
    for(const d of [-1,1])quad(F,p,[0,(v-z)*d,(y-h)*d]);
  }
  finish('Ticket');
  tube(F,[[0,0,0],[0,.101,0],[.009,.148,.012],[.029,.167,.038],[.053,.175,.091]],.0055,8);
  finish('Mic');
  // Hollow roll with two exposed paper annuli and a cardboard core.
  for(let i=0;i<18;i++){
    const at=(j,r,h)=>[r*sin(j*PI/9),h,r*cos(j*PI/9)];
    for(const s of [-1,1]){
      const r=s<0?.013:.041,h=s<0?0:.088;
      quad(F,[at(i,r,0),at(i+1,r,0),at(i+1,r,.088),at(i,r,.088)],
        [s*sin((i+.5)*PI/9),0,s*cos((i+.5)*PI/9)]);
      quad(F,[at(i,.013,h),at(i+1,.013,h),at(i+1,.041,h),at(i,.041,h)],[0,s,0]);
    }
  }
  finish('Roll');
}

export function naruDesk(K,f){
  forms();
  const {b,emit}=K;
  const prop=(id,x,y,z,c,m=metal,s=1,near=62)=>emit('inNaru'+id,x,y,z,s,s,s,c,m,0,undefined,near);
  const soft=(x,y,z,w,h,d,c,m=china)=>emit('inNaruSoft',x,y,z,w,h,d,c,m);
  const disk=(x,y,z,r,d,c,m=metal)=>emit('disc',x,y-r,z,2*r,2*r,d,c,m);
  const X=-.296;

  // Route map supported by the rear cabinetry. No attachment to the
  // glazed returns, with the back fully closed for service access.
  b(X,0,-4.168,6.637,.119,.728,graphite,metal);
  b(X,.094,-4.172,6.764,.788,.812,cedar);
  b(X,.871,-4.164,6.826,.062,.882,white,stone);
  for(let i=0;i<8;i++){
    const x=X+.836*(i-3.5);
    b(x,.123,-3.754,.826,.722,.049,shade(honey,.91+.146*K.roll()));
    b(x+(i%2?-.321:.321),.697,-3.716,.022,.108,.041,alum,metal);
  }
  for(const d of [-1,1])b(X+2.461*d,.933,-4.366,.093,2.126,.086,graphite,metal);
  const V=-4.316,H=2.177;
  b(X,1.192,V+.047,6.244,1.968,.173,navy,metal);
  b(X,1.258,V+.137,6.129,1.834,.037,white,china);
  b(X,1.335,V+.155,5.921,.012,.009,steel,metal);
  b(X,2.738,V+.155,5.921,.012,.009,steel,metal);
  prop('River',X,H,V+.157,ice,china,1,148);
  prop('Service',X,H,V+.163,ocean,china,1,148);
  prop('Labels',X,H,V+.168,navy,metal,1,148);
  for(let i=0;i<5;i++){
    const [u,h]=stops[i],x=X+u;
    disk(x,H+h,V+.167,.094,.021,i===2?orange:navy,china);
    disk(x,H+h,V+.181,.051,.012,white,china);
    if(i===2)disk(x,H+h,V+.191,.028,.012,orange,china);
  }
  prop('Boat',X-2.87,2.76,V+.161,ocean,metal,.238,148);
  emit('valeNARU',X-2.131,2.795,V+.162,.731,.171,.01,navy,metal,0,undefined,148);
  for(let i=0;i<3;i++){
    const col=[ocean,orange,jade][i];
    b(X+1.766+i*.381,2.813,V+.157,.323,.087,.018,col,metal);
  }
  function printer(x,t,z,live){
    soft(x,t,z,.237,.123,.265,graphite,metal);
    soft(x,t+.119,z-.012,.24,.074,.221,ivory);
    b(x,t+.146,z+.094,.173,.026,.023,steel,metal);
    b(x,t+.157,z+.109,.119,.011,.013,onyx,metal);
    b(x-.06,t+.084,z+.134,.074,.018,.008,live?jade:orange,china);
    if(live)prop('Ticket',x,t+.16,z+.111,white,linen);
    else{
      prop('Roll',x-.212,t,z-.039,white,linen);
      prop('Roll',x-.219,t,z+.065,paper,linen);
    }
  }
  function card(x,y,z,c){
    b(x,y,z,.086,.002,.054,c,china);
    b(x,y+.001,z-.013,.085,.002,.008,white,linen);
    b(x-.024,y+.001,z+.008,.017,.002,.012,bronze,brass);
    b(x+.025,y+.001,z+.014,.023,.002,.002,ice,linen);
  }
  function monitor(x,t,z,c){
    soft(x,t,z,.263,.018,.153,graphite,metal);
    b(x,t+.015,z-.018,.069,.293,.043,steel,metal);
    b(x,t+.169,z,.506,.315,.042,graphite,metal);
    b(x,t+.185,z-.021,.478,.286,.009,navy,china);
    b(x,t+.194,z-.027,.116,.261,.007,ocean,china);
    // Staff view includes the landing list and a row of fare classes.
    for(let i=0;i<6;i++){
      const h=t+.217+i*.037;
      b(x-.154,h,z-.028,.081+.008*(i%3),.01,.008,i===4?orange:ice,metal);
      b(x-.008,h,z-.035,.081,.012,.011,c);
      b(x+.137,h,z-.028,.118,.012,.008,white,metal);
    }
    b(x,t+.237,z+.027,.265,.173,.034,steel,metal);
    for(let i=0;i<7;i++)b(x-.091+i*.031,t+.263,z+.044,.009,.087,.006,ink,metal);
    b(x,t+.024,z-.157,.381,.019,.093,ink,metal);
    for(let i=0;i<4;i++)b(x,t+.042,z-.187+i*.021,.344,.006,.014,i===3?steel:graphite,metal);
    soft(x+.266,t,z-.163,.066,.036,.091,steel,metal);
  }
  function reader(x,t,z,c){
    soft(x,t,z,.184,.025,.236,graphite,metal);
    soft(x,t+.021,z,.151,.067,.187,c,china);
    b(x,t+.081,z-.027,.116,.012,.097,onyx,china);
    b(x,t+.091,z-.029,.099,.006,.081,navy,china);
    b(x,t+.096,z-.043,.078,.004,.011,ice,metal);
    b(x,t+.096,z-.019,.057,.004,.01,white,metal);
    b(x,t+.085,z+.058,.077,.007,.009,jade,china);
    b(x,t+.048,z+.095,.09,.016,.007,onyx,metal);
  }
  function header(x,c,low){
    for(const d of [-1,1]){
      b(x+d*.978,3.047,-1.574,.047,.836,.051,steel,metal);
      b(x+d*.978,3.815,-1.574,.159,.075,.145,alum,metal);
    }
    b(x,2.393,-1.574,2.848,.679,.166,graphite,metal);
    b(x,2.415,-1.49,2.791,.635,.032,navy,metal);
    b(x-.718,2.423,-1.473,.628,.614,.017,c,metal);
    b(x-1.219,2.424,-1.473,.179,.612,.019,white,metal);
    prop(low?'Tickets':'Info',x,2.744,-1.457,white,china,1,148);
    emit(low?'valeTICKETS':'valeINFORMATION',x+.913,2.697,-1.466,.752,.099,.012,ice,china,0,undefined,148);
    b(x+.911,2.621,-1.462,.754,.019,.011,c,metal);
  }

  for(const d of [-1,1]){
    const x=X+1.838*d,low=d<0,t=low?.767:.974,c=low?ocean:jade;
    header(x,c,low);
    // The low bay keeps an unobstructed knee recess through the front.
    for(const k of [-1,1]){
      const u=x+k*1.141;
      b(u,0,-1.596,1.047,.129,.962,graphite,metal);
      b(u,.089,-1.597,1.136,t-.151,1.07,cedar);
      b(u,.119,-2.134,1.093,t-.242,.048,shade(cedar,.84));
      b(u,.119,-1.051,1.084,t-.242,.035,navy,metal);
      for(let j=0;j<19;j++)b(u+(j-9)*.056,.126,-1.027,.037,t-.259,.038,shade(honey,.94+.176*K.roll()));
      for(let j=0;j<3;j++){
        const h=.137+j*(t-.237)/3;
        b(u,h,-2.162,1.037,(t-.27)/3,.04,honey);
        b(u,h+(t-.285)/6,-2.194,.223,.026,.044,alum,metal);
      }
    }
    if(!low){
      b(x,.045,-1.273,1.215,t-.1,.246,navy,metal);
      prop('Boat',x-.256,.225,-1.144,ice,metal,.512,148);
    }
    emit('inNaruLedge',x,t-.077,-1.608,3.628,.077,1.245,ivory,stone);
    // A lowered gasket surrounds the steel receipt tray. The front
    // and rear slots are open below a raised privacy bridge.
    b(x,t,-1.634,.624,.014,.752,steel,metal);
    b(x,t+.013,-1.635,.567,.007,.721,graphite,metal);
    for(const k of [-1,1]){
      b(x+k*.29,t+.009,-1.624,.041,.164,.219,alum,metal);
      b(x+k*.291,t+.01,-1.304,.031,.021,.335,alum,metal);
    }
    b(x,t+.156,-1.627,.663,.054,.24,navy,metal);
    b(x,t+.164,-1.506,.322,.026,.015,c,china);
    b(x-.068,t+.019,-1.398,.107,.004,.148,white,linen);
    b(x-.068,t+.022,-1.447,.077,.002,.019,c,linen);
    for(let j=0;j<3;j++)b(x-.077,t+.022,-1.419+j*.023,.059,.002,.007,ink,metal);
    card(x+.089,t+.02,-1.373,c);
    reader(x+.51,t,-1.283,c);
    printer(x-.512,t,-1.503,low);
    monitor(x-.89,t,-1.947,c);
    // Passenger departure indicator facing out across the hall.
    const u=x+1.069;
    soft(u,t,-1.792,.314,.032,.197,graphite,metal);
    b(u,t+.031,-1.8,.081,.287,.054,steel,metal);
    b(u,t+.172,-1.762,.645,.39,.052,ink,metal);
    b(u,t+.199,-1.736,.6,.346,.012,navy,china);
    prop('Boat',u-.256,t+.289,-1.721,ice,china,.174);
    for(let i=0;i<3;i++){
      const h=t+.423-i*.065;
      b(u+.087,h,-1.726,.171+.026*(i%2),.022,.013,i?ice:white,metal);
      b(u+.228,h,-1.726,.036,.022,.013,i===1?orange:c,metal);
    }
    b(u,t+.225,-1.724,.481,.013,.011,c,metal);
    soft(x-.779,t,-1.218,.144,.043,.126,graphite,metal);
    prop('Mic',x-.779,t+.034,-1.219,ink);
    b(x-.721,t+.194,-1.115,.032,.039,.06,graphite,metal);
    b(x-.722,t+.206,-1.083,.024,.011,.007,c,china);
    // Fare packs and two spare cards beside the contactless reader.
    b(u,t,-1.262,.321,.032,.168,steel,metal);
    for(let j=0;j<3;j++){
      b(u+(j-1)*.103,t+.032,-1.263,.089,.044,.116,[jade,c,orange][j],china);
      card(u+(j-1)*.103,t+.076,-1.241,[jade,c,orange][j]);
    }
    f.mark(low?'low ticket window':'passenger information',x,-1.288,t+.108);
  }
  // Rear counter with paper stock, a jammed printer and its open
  // hinged cover, electronics checks and bulk card cassettes.
  for(let i=0;i<2;i++){
    const x=X-2.313+.532*i;
    b(x,.933,-3.967,.487,.057,.354,graphite,metal);
    for(let j=0;j<8;j++)prop('Roll',x-.154+j%4*.102,.99,-4.026+Math.floor(j/4)*.123,j%3?white:paper,linen);
  }
  const u=X-.61;
  soft(u,.933,-3.985,.437,.169,.344,steel,metal);
  b(u,1.092,-3.981,.366,.019,.249,ink,metal);
  b(u,1.089,-4.124,.393,.247,.043,ivory,china);
  b(u,1.122,-4.101,.327,.154,.021,graphite,metal);
  for(const d of [-1,1])b(u+.151*d,1.106,-3.953,.021,.098,.178,alum,metal);
  emit('disc',u,1.123,-3.966,.112,.112,.296,white,linen,PI/2);
  b(u,1.116,-3.876,.28,.029,.046,graphite,metal);
  b(u,.994,-3.817,.24,.026,.014,orange,china);
  b(u+.501,.933,-3.94,.394,.017,.263,navy,metal);
  for(let j=0;j<4;j++){
    const x=u+.371+j*.079;
    b(x,.953,-3.962,.013,.013,.146,alum,metal);
    b(x,.95,-3.868,.037,.032,.092,j===0?orange:steel,metal);
  }
  for(let j=0;j<5;j++){
    const x=X+1.012+j*.345;
    b(x,.933,-3.968,.327,.231,.354,j%2?ocean:navy,metal);
    b(x,1.16,-3.968,.331,.024,.357,alum,metal);
    b(x,1.027,-3.785,.149,.068,.017,white,linen);
    b(x,1.052,-3.775,.079,.018,.011,j%2?jade:orange,metal);
  }
  f.mark('ticket printer service',u,-3.902,1.136);
  f.mark('river route diagram',X,V+.17,H);
}
