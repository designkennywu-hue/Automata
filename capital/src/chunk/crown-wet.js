// London references. Painted Shaker, fluted fireclay, visible crockery and timber
// https://www.devolkitchens.com/kitchens/shaker-kitchen/rachel-khoos-kitchen
// Vertical glazed tiles, brass fittings and a timber vanity, Kentish Town
// https://www.houzz.co.uk/photos/kentish-town-residential-transitional-bathroom-london-phvw-vp~198115369
// Wanstead, a compact basin, concealed cistern and a shower in a single row
// https://www.churchill-estates.co.uk/property/33904924/e11/wanstead/colvin-gardens/end-of-terrace-house/4-bedrooms
// The metric layout is original, sized to the Crown's existing service wall.
import {MESH,lay} from '../meshes.js';
import {quad,tube} from './under-base.js';
import {shade,ink,steel,wood,metal,brass,china,glow,stone,linen,paper,honey,walnut,rust,porcelain} from './room-kit.js';

const {PI,cos,sin,pow,sign}=Math;
const sage=[.221,.352,.265],deep=[.065,.168,.153],chalk=[.83,.815,.716],
  chalkBlue=[.507,.641,.685],gold=[.617,.365,.129],amber=[.634,.192,.035],
  iron=[.015,.018,.021],slate=[.077,.109,.132],rose=[.614,.261,.192];

function profiles(){
  if(MESH.inCrownBowl)return;
  let faces=[];
  const save=name=>{lay('inCrown'+name,faces);faces=[];};
  // Profiles travel along the outside, roll over the lip and turn down
  // inside. A real hollow preserves both the rim highlight and drain.
  function spin(name,profile,power=1){
    const shape=t=>sign(t)*pow(Math.abs(t),power);
    const ring=(j,[r,y])=>[r*shape(cos(j*PI/16)),y,r*shape(sin(j*PI/16))];
    for(let i=1;i<profile.length;i++){
      const a=profile[i-1],b=profile[i],h=b[1]-a[1];
      for(let j=0;j<32;j++){
        const t=(j+.5)*PI/16;
        quad(faces,[ring(j,a),ring(j,b),ring(j+1,b),ring(j+1,a)],[h*cos(t),a[0]-b[0],h*sin(t)]);
      }
    }
    save(name);
  }
  spin('Bowl',[[.008,0],[.28,0],[.33,.042],[.434,.47],[.49,.812],[.5,.966],
    [.486,1],[.458,.97],[.441,.805],[.39,.529],[.246,.19],[.04,.114]]);
  spin('Sink',[[.434,0],[.478,.024],[.492,.09],[.5,.945],[.489,.998],
    [.455,1],[.442,.955],[.429,.339],[.406,.207],[.36,.16],[.032,.135]],.29);
  spin('Pan',[[.18,0],[.24,.088],[.307,.37],[.417,.513],[.473,.656],[.491,.826],
    [.5,.951],[.482,1],[.022,1]],.806);
  spin('Seat',[[.033,0],[.46,0],[.486,.126],[.5,.539],[.48,.831],[.422,.974],[.005,1]],.797);
  spin('Bell',[[.008,0],[.407,0],[.472,.063],[.5,.243],[.497,.41],
    [.447,.624],[.302,.928],[.24,1],[.015,1]]);
  spin('Knob',[[.007,0],[.36,0],[.39,.06],[.219,.17],[.172,.419],
    [.261,.544],[.463,.633],[.5,.769],[.384,.929],[.02,1]]);
  spin('Ring',[[.474,0],[.5,0],[.5,1],[.474,1],[.474,0]]);
  // One mesh per fitting, including elbows on the hot and cold branches.
  const pipe=(path,r)=>tube(faces,path,r,10);
  const arc=(r,y,z=0)=>Array.from({length:17},(_,i)=>[r*cos(PI*i/16),y+r*sin(PI*i/16),z]);
  pipe([[0,0,0],[0,.192,0],...arc(.093,.213).map(([x,y])=>[0,y,.093-x]),[0,.17,.186]],.011);
  for(const q of [-1,1]){
    pipe([[0,.058,0],[.094*q,.058,0],[.094*q,.081,0]],.013);
    pipe([[.094*q,.012,0],[.094*q,.115,0]],.011);
    pipe([[.064*q,.113,0],[.124*q,.113,0]],.007);
    pipe([[.094*q,.113,-.03],[.094*q,.113,.03]],.006);
  }
  save('Bridge');
  pipe(arc(.086,0),.012);
  save('Handle');
  pipe([[0,.014,0],[.081,.05,0],[.12,.085,0],[.129,.116,0]],t=>.029-.014*t);
  save('Beak');
  // Framed mirror and discs face +Z. Use the same orientation on oven knobs.
  for(const name of ['Knob','Seat']){
    const disc=name==='Seat';
    const profile=disc?[[.01,0],[.5,0],[.5,1],[.001,1]]:
      [[.01,0],[.39,0],[.36,.115],[.203,.189],[.17,.418],[.404,.6],[.5,.71],[.482,.849],[.329,.978],[.005,1]];
    for(let i=1;i<profile.length;i++)for(let j=0;j<32;j++){
      const q=(k,[r,d])=>[r*cos(k*PI/16),r*sin(k*PI/16),d];
      const a=profile[i-1],b=profile[i],t=(j+.5)*PI/16;
      quad(faces,[q(j,a),q(j+1,a),q(j+1,b),q(j,b)],
        [(b[1]-a[1])*cos(t),(b[1]-a[1])*sin(t),a[0]-b[0]]);
    }
    save(disc?'Disc':'Pull');
  }
  // Courses of bevelled ceramic on a grout bed. Neighbouring instances
  // provide small differences in glaze without an object per tile.
  for(const wall of [false,true]){
    const nx=wall?4:6,ny=wall?5:3;
    for(let j=0;j<ny;j++)for(let i=0;i<nx+(wall?0:j%2);i++){
      const left=(i-(wall?0:(j%2)*.5))/nx-.5;
      const l=Math.max(-.5,left)+.0018,r=Math.min(.5,left+1/nx)-.0018;
      const b=j/ny+.002,t=(j+1)/ny-.002;
      const rect=(h,z)=>[[l+h,b+h,z],[r-h,b+h,z],[r-h,t-h,z],[l+h,t-h,z]];
      const edge=rect(0,0),face=rect(.004,.456+sin(i+5*j)*.035);
      quad(faces,face,[0,0,1]);
      for(let n=0;n<4;n++){
        const k=(n+1)%4;
        quad(faces,[edge[n],edge[k],face[k],face[n]],[0,0,1]);
      }
    }
    save(wall?'Faience':'Metro');
  }
  // Folds in a pulled shower curtain. Make the hem visible from the stall too.
  for(let j=0;j<56;j++){
    const p=(n,y)=>[(1-.42*y)*.39*cos(n*PI/4)+.041*sin(4*y),y,n/56-.5];
    const P=[p(j,0),p(j+1,0),p(j+1,1),p(j,1)];
    for(const q of [-1,1])quad(faces,P.map(([x,y,z])=>[x+q*.014,y,z]),[q,0,0]);
  }
  save('Linen');
}

export function wetRooms(K,f){
  profiles();
  const {b,cyl,emit,lit}=K;
  const item=(name,x,y,z,w,h,d,c,m=china)=>emit('inCrown'+name,x,y,z,w,h,d,c,m);
  const pull=(x,y,z)=>item('Pull',x,y,z,.034,.034,.032,gold,brass);
  const disc=(x,y,z,r,d,c,m=metal)=>item('Disc',x,y,z,r,r,d,c,m);
  const bowl=(x,y,z,r,h,c)=>item('Bowl',x,y,z,r,h,r,c);
  const tap=(x,y,z,s)=>{
    item('Bridge',x,y,z,s,s,s,gold,brass);
    for(const q of [-1,1]){
      cyl(x+q*.094*s,y,z,.036*s,.029*s,gold,brass);
      cyl(x+q*.094*s,y+.118*s,z,.019*s,.005*s,q<0?rust:chalkBlue,china);
    }
    cyl(x,y,z,.055*s,.024*s,gold,brass);
    cyl(x,y+.167*s,z+.186*s,.027*s,.019*s,gold,brass);
  };
  function jar(x,y,z,d,h,c){
    cyl(x,y,z,d,h,c,china);
    cyl(x,y+h*.27,z,d+.0025,h*.42,paper,linen);
    cyl(x,y+h,z,d+.005,.017,honey,wood);
  }
  function door(x,y,z,w,h,c=sage){
    b(x,y,z,w,h,.024,c,wood);
    const a=Math.min(.053,h*.26);
    for(const q of [-1,1]){
      b(x+q*(w-.051)/2,y+.002,z+.016,.047,h-.004,.011,shade(c,1.06));
      b(x,y+h*.5+q*(h-a-.004)/2-a/2,z+.0159,w-.098,a,.011,shade(c,1.09));
    }
  }
  // 600 fridge, 430 drawers, 600 oven, 400 prep, 600 sink, 450 dishwasher.
  b(-4.06,.004,-5.735,3.048,.12,.423,deep);
  b(-5.3,.118,-5.695,.598,2.142,.554,sage);
  b(-4.285,.118,-5.678,1.428,.738,.543,shade(sage,.67));
  b(-3.27,.118,-5.68,.596,.511,.543,shade(sage,.67));
  b(-2.745,.118,-5.678,.441,.738,.543,shade(sage,.86));
  for(const [y,h,v] of [[.122,.743,.743],[.87,1.38,1.269]]){
    door(-5.3,y,-5.404,.587,h);pull(-5.064,v,-5.384);
  }
  b(-5.3,2.258,-5.683,.600,.045,.58,sage);
  for(const [x,w] of [[-4.785,.43],[-3.77,.4]])for(const [y,h] of [[.122,.275],[.402,.274],[.681,.169]]){
    door(x,y,-5.393,w-.008,h);pull(x,y+h*.55,-5.373);
  }
  for(const q of [-1,1]){
    door(-3.27+q*.15,.122,-5.393,.294,.501);
    pull(-3.27+q*.063,.526,-5.373);
  }
  door(-2.745,.122,-5.393,.44,.728);
  pull(-2.745,.782,-5.373);
  // Stone-inflected pale oak counter with a through opening at the sink.
  for(const [x,w,d] of [[-4.285,1.43,.612],[-2.745,.45,.612],[-3.27,.6,.141]]){
    b(x,.856,-5.97+d/2,w,.049,d,honey);
  }
  b(-4.751,.905,-5.958,2*.249,.632,.021,[.493,.495,.409],stone);
  b(-3.476,.905,-5.959,2.05,.634,.023,[.495,.497,.412],stone);
  for(let j=0;j<2;j++)for(let i=0;i<2;i++)
    item('Metro',-4.38+1.24*i,.905+j*.316,-5.947,1.24,.316,.012,shade(chalk,.938+.028*i-.019*j));
  for(const [x,w] of [[-4.785,.426],[-3.745,.437],[-2.742,.44]]){
    b(x,1.497,-5.815,w,.763,.305,sage);
    door(x,1.503,-5.65,w-.007,.752);
    pull(x+(x< -4?.136:-.131),1.58,-5.63);
    lit(x,1.491,-5.732,w-.04,.008,.021,[1,.776,.521],1.96);
  }
  // A pair of narrow dish shelves over the bridge mixer.
  for(const y of [1.524,1.9]){
    b(-3.243,y,-5.829,.557,.029,.262,honey);
    for(const q of [-1,1])b(-3.243+q*.21,y-.06,-5.89,.023,.063,.122,gold,brass);
    for(let i=0;i<4;i++)bowl(-3.363,y+.029+.021*i,-5.821,.183,.074,i%2?chalk:chalkBlue);
    jar(-3.154,y+.029,-5.865,.109,.164,y>1.8?amber:deep);
    K.mug(-3.052,y+.029,-5.771,y>1.8?rust:chalk);
  }
  // Scalloped apron, waste fitting, soap and half-full cup.
  item('Sink',-3.27,.631,-5.597,.598,.269,.463,chalk);
  for(let i=-8;i<=8;i++)cyl(-3.27+.029*i,.649,-5.371,.019,.222,porcelain,china);
  cyl(-3.27,.66,-5.597,.068,.011,steel);
  cyl(-3.27,.671,-5.597,.04,.003,ink);
  tap(-3.27,.905,-5.881,1);
  K.mug(-2.738,.905,-5.551,chalkBlue);
  jar(-2.684,.905,-5.855,.083,.131,deep);
  b(-2.695,1.052,-5.855,.063,.014,.023,ink,metal);
  // Oven has a porcelain fascia, second glazing reveal and turned dials.
  const ox=-4.27;
  b(ox,.121,-5.394,.594,.73,.031,iron,metal);
  b(ox,.136,-5.375,.57,.109,.013,steel,metal);
  b(ox,.25,-5.373,.569,.484,.017,slate,china);
  b(ox,.306,-5.361,.48,.326,.01,iron,metal);
  for(const q of [-1,1]){
    b(ox,.453+q*.081,-5.355,.438,.007,.005,steel,metal);
    b(ox+q*.212,.673,-5.364,.018,.021,.041,steel,metal);
    disc(ox+q*.201,.789,-5.38,.064,.024,steel);
    disc(ox+q*.201,.789,-5.357,.052,.011,iron);
    b(ox+q*.201,.793,-5.345,.003,.016,.003,chalk,china);
  }
  b(ox,.668,-5.353,.485,.024,.022,gold,brass);
  for(let i=0;i<4;i++)lit(ox+.017*(i-1.5),.783,-5.374,.008,.016,.011,[.92,.36,.056],1.46);
  b(ox,.905,-5.663,.586,.011,.52,iron,china);
  for(const q of [-1,1])for(const r of [-1,1]){
    const d=q===r?.203:.171;
    item('Ring',ox+q*.137,.916,-5.661+r*.119,d,.0017,d,steel,metal);
  }
  b(ox,1.646,-5.733,.593,.071,.442,deep,metal);
  b(ox,1.717,-5.862,.245,.82,.203,deep,metal);
  b(ox,2.537,-5.86,.268,.048,.221,deep,metal);
  b(ox,1.656,-5.509,.594,.016,.009,gold,brass);
  for(let i=-4;i<=4;i++)b(ox,1.639,-5.746+.029*i,.448,.011,.011,iron,metal);
  for(const q of [-1,1])lit(ox+q*.221,1.637,-5.555,.062,.011,.035,[1,.76,.52],2.1);
  K.point(-3.983,1.531,-5.472,1.85,[1,.801,.589],.482);
  const kx=-4.407,kz=-5.547;
  item('Bell',kx,.918,kz,.184,.139,.184,rust);
  item('Beak',kx,.925,kz,1,1,1,rust);
  item('Handle',kx,1.018,kz,1,1,1,iron,metal);
  cyl(kx,1.055,kz,.098,.009,steel);
  item('Knob',kx,1.064,kz,.038,.026,.038,iron,metal);
  for(const [x,y] of [[-4.891,.312],[-4.732,.23]]){
    b(x,.905,-5.902,.148,y,.026,x<-4.8?walnut:honey);
    b(x,.901+y,-5.902,.052,.074,.025,honey);
    disc(x,.949+y,-5.892,.017,.005,ink);
  }
  bowl(-4.778,.905,-5.631,.254,.091,deep);
  for(const [x,z,c] of [[-.045,0,rust],[.034,-.043,amber],[.022,.042,sage]])
    item('Bell',-4.778+x,.948,-5.631+z,.083,.076,.083,c);
  K.bottle(-3.872,.905,-5.858,deep,.843);
  jar(-3.728,.905,-5.861,.103,.155,chalk);
  b(-3.752,.905,-5.577,.285,.022,.24,walnut);
  for(let i=0;i<3;i++)b(-3.752,.927+i*.01,-5.577,.229,.01,.179,shade(chalk,1-.14*i),linen,.049*i);
  for(const [role,x,y] of [['fridge freezer',-5.3,1.23],['induction hob',ox,.916],
    ['kitchen sink',-3.27,.9],['dishwasher',-2.745,.754]])f.mark(role,x,-5.47,y);

  // The back-wall chase conceals the cistern. The wet end is full height.
  const glaze=[.109,.275,.239];
  for(let i=0;i<3;i++){
    const x=-1.98+.79*i,depth=i<2?.146:.024;
    b(x,.004,-9.113+depth/2,.79,i<2?1.104:2.208,depth,[.39,.409,.36],stone);
    for(let j=0;j<(i<2?1:2);j++)item('Faience',x,.005+j*1.104,-9.1115+depth,
      .79,1.104,.014,shade(glaze,1+.048*(i-j)));
  }
  b(-1.586,1.108,-9.025,1.575,.038,.184,chalk,stone);
  for(let i=0;i<2;i++){
    const z=-8.627+i*.91;
    b(-.016,.004,z,.024,2.217,.91,[.39,.409,.36],stone);
    for(let j=0;j<2;j++)emit('inCrownFaience',-.0295,.005+j*1.104,z,.91,1.104,.015,
      shade(glaze,1-.036*(i+j)),china,-PI/2);
  }
  const vx=-1.956;
  b(vx,.219,-8.738,.736,.501,.441,walnut);
  for(const h of [.228,.467]){
    b(vx,h,-8.502,.714,.231,.034,honey);
    b(vx,h+.146,-8.462,.172,.019,.052,gold,brass);
  }
  b(vx,.719,-8.721,.764,.043,.489,chalk,stone);
  item('Bowl',vx,.762,-8.663,.429,.143,.34,chalk);
  cyl(vx,.777,-8.663,.056,.011,gold,brass);
  tap(vx,.762,-8.902,.756);
  jar(vx-.302,.762,-8.717,.079,.122,deep);
  cyl(vx-.302,.896,-8.717,.018,.039,gold,brass);
  b(vx-.286,.933,-8.717,.048,.011,.012,gold,brass);
  emit('inCup',vx+.29,.762,-8.759,.078,.096,.078,chalkBlue,china);
  for(const q of [-1,1]){
    b(vx+.29+q*.011,.819,-8.759,.012,.141,.012,q<0?rose:chalk,china);
    b(vx+.29+q*.011,.95,-8.757,.014,.025,.02,deep,china);
  }
  disc(vx,1.596,-9.107,.686,.044,gold,brass);
  disc(vx,1.596,-9.064,.658,.007,[.321,.432,.459],china);
  for(const q of [-1,1]){
    b(vx+q*.338,1.478,-9.071,.041,.219,.088,gold,brass);
    emit('cyl',vx+q*.338,1.464,-9.023,.045,.254,.045,[1,.777,.51],glow,0,1.62);
  }
  // Porcelain pan on the concealed frame. The seat floats on spacers.
  const wc=-1.18;
  b(wc,.158,-8.863,.296,.226,.209,porcelain,china);
  item('Pan',wc,.091,-8.708,.372,.317,.492,porcelain);
  item('Seat',wc,.405,-8.686,.379,.033,.466,ink);
  item('Seat',wc,.434,-8.686,.383,.023,.474,chalk);
  b(wc,.802,-8.955,.246,.148,.018,gold,brass);
  for(const q of [-1,1])disc(wc+q*.05,.877,-8.947,q<0?.084:.055,.009,deep);
  for(let j=0;j<2;j++)cyl(-1.451,1.146+.094*j,-9.027,.114,.094,chalk,linen);
  cyl(-1.451,1.334,-9.027,.045,.002,walnut);
  // Low-profile shower tray. The curtain parks at the rear leaving a
  // full-width side entry from the dry turning area beside the doorway.
  b(-.416,.003,-8.19,.761,.043,1.768,chalk,china);
  for(const q of [-1,1]){
    b(-.416+q*.365,.046,-8.19,.031,.012,1.765,porcelain,china);
    b(-.416,.046,-8.19+q*.868,.69,.012,.03,porcelain,china);
  }
  b(-.421,.046,-8.952,.513,.006,.057,steel,metal);
  for(let i=0;i<9;i++)b(-.421+i*.049-.196,.052,-8.952,.036,.003,.013,ink,metal);
  b(-.812,2.128,-8.19,.024,.02,1.868,gold,brass);
  item('Linen',-.812,.063,-8.863,.131,2.02,.41,chalk,linen);
  for(let j=0;j<7;j++){
    b(-.812,2.08,-9.038+.058*j,.018,.055,.013,gold,brass);
  }
  const shower=-.397;
  cyl(shower,.991,-8.983,.026,1.07,gold,brass);
  b(shower,2.015,-8.842,.027,.026,.298,gold,brass);
  cyl(shower,1.948,-8.705,.028,.086,gold,brass);
  cyl(shower,1.925,-8.705,.217,.029,gold,brass);
  cyl(shower,1.921,-8.705,.197,.008,steel);
  b(shower,.926,-9.024,.292,.08,.139,steel,metal);
  for(const q of [-1,1])disc(shower+q*.093,.965,-8.964,.065,.032,gold,brass);
  b(-.134,1.175,-7.685,.204,.026,.538,honey);
  for(let i=0;i<3;i++){
    const z=-7.836+i*.143,h=.14+.028*i;
    cyl(-.123,1.201,z,.082,h,[rose,deep,chalk][i],china);
    cyl(-.123,1.201+h,z,.039,.039,gold,brass);
    cyl(-.123,1.251,z,.084,.055,paper,linen);
  }
  f.mark('washbasin',vx,-8.663,.905);
  f.mark('toilet',wc,-8.686,.455);
  f.mark('shower',shower,-8.705,.046);
}
