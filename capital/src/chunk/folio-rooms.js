import {lay,MESH} from '../meshes.js';
import {quad,skin,tube} from './under-base.js';
import {metal,wood,linen,brass,china,tile,plaster,stone,ink,paper,steel,bronze,walnut,
  honey,porcelain,mist,shade} from './room-kit.js';

// A compact keeper's apartment in the Square. Model dimensions fit this
// shell. The kitchen, telescoping doors and cupboard pulls draw on the
// 40 m² San Marco renovation photographed by Carlo Bellini Architetti.
// https://carlobelliniarchitetti.it/wp-content/uploads/2023/06/Casa_Venezia_01.jpg
// https://carlobelliniarchitetti.it/wp-content/uploads/2023/06/Casa_Venezia_02.jpg
// Venice's Arsenale Canal View 1 and Fra i Volti, for beds and basin.
// https://wonderfulitaly.eu/en/case/apartment/arsenale-canal-view-1-493538
// https://www.fraivolti.it/
const {PI,sin,cos,abs,max,hypot}=Math;
const loden=[.134,.233,.172],jade=[.063,.18,.146],reed=[.335,.392,.29],
  terra=[.522,.095,.046],claret=[.268,.042,.026],cream=[.801,.756,.621],
  ochre=[.733,.379,.096],oak=[.354,.193,.089],frost=[.713,.742,.685],
  pewter=[.303,.328,.301],iron=[.048,.042,.038],water=[.105,.163,.155],
  butter=[.908,.76,.454];

function prototypes(){
  if(MESH.folioBasin)return;
  function turn(name,profile,n=28){
    const F=[];
    for(let i=1;i<profile.length;i++){
      const [a,y]=profile[i-1],[b,Y]=profile[i],r=b-a,d=Y-y,l=hypot(r,d);
      const p=(u,R,h)=>[R*sin(u),h,R*cos(u)],N=u=>[d*sin(u)/l,-r/l,d*cos(u)/l];
      for(let j=0;j<n;j++){
        const u=j*PI*2/n,v=(j+1)*PI*2/n;
        F.push({P:[p(u,a,y),p(v,a,y),p(v,b,Y),p(u,b,Y)],N:[N(u),N(v),N(v),N(u)]});
      }
    }
    lay(name,F);
  }
  turn('folioBasin',[[.004,0],[.329,0],[.421,.111],[.478,.473],[.5,.945],
    [.493,1],[.466,.998],[.455,.919],[.399,.444],[.348,.269],[.263,.153],[.004,.118]]);
  turn('folioSink',[[.005,0],[.318,0],[.38,.078],[.422,.25],[.435,.942],
    [.5,.952],[.5,.984],[.481,1],[.418,1],[.395,.233],[.356,.105],[.281,.064],[.005,.056]]);
  turn('folioLoo',[[.012,0],[.365,0],[.397,.182],[.39,.533],[.482,.712],[.5,.966],
    [.484,1],[.413,1],[.337,.789],[.175,.662],[.085,.652],[.085,.566],[.001,.566]]);
  turn('folioRing',[[.477,0],[.499,.27],[.491,.79],[.461,1],[.378,1],
    [.36,.79],[.363,.26],[.386,0],[.477,0]]);
  turn('folioCaffettiera',[[.004,0],[.486,0],[.499,.034],[.354,.42],
    [.336,.443],[.348,.491],[.456,.893],[.489,.93],[.49,.95],[.154,1],[.003,1]],8);

  // Extrude a square annulus. Local +z is the face. Rotate to +y for
  // a worktop. Its lip conceals the sink's flange, leaving the bowl open.
  for(const counter of [false,true]){
    const F=[],n=32,r=counter?.403:.317;
    for(let j=0;j<n;j++){
      const point=(k,edge,t)=>{
        const u=PI*2*k/n,x=cos(u),y=sin(u),l=edge?.5/max(abs(x),abs(y)):r;
        return counter?[l*x,t+.5,-l*y]:[l*x,l*y+.5,t];
      };
      const p=point(j,1,.5),q=point(j+1,1,.5),a=point(j,0,.5),b=point(j+1,0,.5),
        c=point(j,0,-.5),d=point(j+1,0,-.5),angle=PI*2*(j+.5)/n;
      quad(F,[p,q,b,a],counter?[0,1,0]:[0,0,1]);
      quad(F,[a,b,d,c],counter?[-cos(angle),0,sin(angle)]:[-cos(angle),-sin(angle),0]);
    }
    lay(counter?'folioCut':'folioPull',F);
  }
  const neck=[];
  tube(neck,[[0,.012,-.368],[0,.63,-.368],[0,.792,-.326],[0,.911,-.21],
    [0,.96,-.044],[0,.942,.118],[0,.862,.255],[0,.693,.368],[0,.604,.368]],.044,10);
  lay('folioSpout',neck);
  const grip=[];
  tube(grip,[[-.228,.919,0],[.113,.95,0],[.332,.871,0],[.378,.733,0],[.27,.169,0],[.136,.086,0]],.081,7);
  lay('folioGrip',grip);

  // Reversible yardage with a narrow turned hem. Stowed at the end of a
  // shower rail or hung from the ladder warmer. Actual folds cast shadows.
  const veil=[],trim=[];
  function cloth(F,i,j,dx,dy,v){
    const point=(x,h)=>[x-.5,h,.378*sin(x*21+.17*h)+.081*cos(x*33+.46*h)+v];
    const P=[point(i,j),point(i+dx,j),point(i+dx,j+dy),point(i,j+dy)];
    quad(F,P,[0,0,1]);quad(F,P,[0,0,-1]);
  }
  for(let i=0;i<32;i++){
    for(let j=0;j<4;j++)cloth(veil,i/32,j/4,1/32,.25,0);
    for(const h of [.021,.05])cloth(trim,i/32,h,1/32,.014,.044);
  }
  lay('folioVeil',veil);lay('folioTrim',trim);

  // The linen slopes over both long edges. Pleats, stitch channels and a
  // loose foot break up the silhouette at bed height. The runner shares the
  // profile of the duvet so its warp lines continue around both corners.
  const across=[[-.5,.039],[-.499,.586],[-.491,.828],[-.475,.93]];
  for(let i=0;i<=26;i++)across.push([-.45+i*.9/26,.987]);
  across.push([.474,.927],[.492,.841],[.498,.619],[.5,.022]);
  const F=[],H=[],B=[],R=[];
  function sheet(j,i,o=0){
    const [x,h]=across[i],v=j/24,z=v-.5,
      edge=Math.sin(x*12+z*4),ruffle=.031*cos(x*39+z*13)+.021*sin(x*29-z*7),
      foot=v<.91?0:Math.pow((v-.91)/.09,2);
    return [x*(1+.02*(1-h)*sin(z*29)+.011*o),h+ruffle*(1-.39*v)+.012*edge-.32*foot+.036*o,
      z+.011*sin(x*9+v)*v+.008*cos(x*14+z*3)];
  }
  const rows=(from,to,shift)=>Array.from({length:to-from+1},(_,j)=>across.map((_,i)=>sheet(j+from,i,shift)));
  const drape=(M,G)=>skin(M,G,G.map(r=>[0,.27,r[4][2]]),false);
  drape(F,rows(0,24,0));drape(R,rows(15,21,1));
  for(const j of [15,15.58,20.42,21])tube(B,across.map((_,i)=>sheet(j,i,1.09)),.006,5);
  // The sheet continues over the foot of the mattress. Its last loop
  // turns under, so the hem has thickness even from a low viewpoint.
  const skirt=Array.from({length:6},(_,j)=>across.map((_,i)=>{
    const [x,h,z]=sheet(24,i);
    const t=j/5;
    return [x+.006*t*sin(x*17),h*(1-t)+t*(.129+.032*sin(x*24)),
      z+.012*sin(t*2)+.003*t*sin(x*46)];
  }));
  for(let j=0;j<5;j++)for(let i=1;i<across.length-2;i++)
    quad(F,[skirt[j][i],skirt[j][i+1],skirt[j+1][i+1],skirt[j+1][i]],[0,0,1]);
  tube(H,skirt[5],.007,6);
  lay('folioDuvet',F);lay('folioBraid',B);lay('folioRunner',R);lay('folioSeam',H);
}
function tools(K){
  const o=(name,x,y,z,w,h,d,c,m=wood,turn=0,range)=>K.emit(name,x,y,z,w,h,d,c,m,turn,.47,
      range??(max(w,h,d)>1.8?130:max(w,h,d)>.45?76:42)),
    b=(...a)=>o('box',...a),
    disc=(x,y,z,r,d,c,m=metal,a=0)=>o('disc',x,y-r*.5,z,r,r,d,c,m,a),
    cyl=(x,y,z,r,h,c,m=metal)=>o('cyl',x,y,z,r,h,r,c,m),
    soft=(x,y,z,w,h,d,c,a=0)=>o('inPillow',x,y,z,w,h,d,c,linen,a),
    round=(x,y,z,w,h,d,c,m=wood,a=0)=>o('inSeat',x,y,z,w,h,d,c,m,a);
  function faucet(x,y,z,k){
    const c=k>.9?mist:bronze,m=k>.9?metal:brass;
    cyl(x,y,z,.051*k,.039*k,c,m);
    o('folioSpout',x,y+.025*k,z+.083*k,.284*k,.313*k,.225*k,c,m);
    cyl(x,y+.197*k,z+.166*k,.034*k,.028*k,steel);
    cyl(x+.044*k,y+.058*k,z,.03*k,.093*k,c,m);
    b(x+.026*k,y+.047*k,z,.066*k,.023*k,.024*k,c,m);
  }
  function veil(x,y,z,w,h,d,c,hem,a=0){
    o('folioVeil',x,y,z,w,h,d,c,linen,a);
    o('folioTrim',x,y,z,w,h,d,hem,linen,a);
  }
  return {o,b,disc,cyl,soft,round,faucet,veil};
}
export function folioRooms(f,K){
  prototypes();
  const T=tools(K);
  bedroom(f,T);washroom(f,T);galley(f,T);
  Object.assign(f.special??={},{
    keeperbed:[2.488,-1.011,1.291,-59,12,84],
    keeperbath:[-3.431,-.55,1.403,3,14,87],
    keepergalley:[.067,-.526,1.556,38,18,78]
  });
}
function galley(f,{o,b,disc,cyl,round,faucet}){
  // White quartz wraps round the return. Counter cut-out and four edges
  // meet at the polished lip. The cupboard behind the basin ends below it.
  const sx=-1.202,sz=-2.636,back=-2.988;
  b(-1.176,0,-2.703,1.73,.095,.528,iron);
  b(-1.786,0,-1.382,.527,.094,2.059,iron);
  b(-1.783,.091,-2.685,.536,.697,.548,iron,wood);
  b(-1.798,.091,-1.372,.544,.764,2.109,iron);
  b(-1.177,.092,-2.69,1.719,.553,.551,iron);
  b(-1.766,.858,-1.317,.609,.041,2.057,cream,stone);
  b(-1.753,.858,-2.668,.634,.041,.644,cream,stone);
  b(-.614,.858,-2.668,.708,.041,.644,cream,stone);
  b(sx,.858,-2.93,.468,.041,.12,cream,stone);
  b(sx,.858,-2.374,.468,.041,.056,cream,stone);
  o('folioCut',sx,.858,sz,.468,.041,.468,cream,stone);
  o('folioSink',sx,.718,sz,.445,.187,.445,steel,metal);
  cyl(sx,.727,sz,.079,.013,mist);cyl(sx,.738,sz,.06,.005,ink);
  faucet(sx-.009,.9,-2.901,1);
  cyl(sx-.202,.899,-2.854,.069,.013,mist);
  cyl(sx-.202,.912,-2.854,.023,.032,steel);
  b(-1.17,.899,-2.969,1.795,.046,.022,steel,metal);
  b(-2.056,.899,-1.622,.018,.045,2.638,steel,metal);
  // A flush drawer with a circular finger recess. The four leaves and
  // their perforated infill meet at the edges without a false black decal.
  function leaf(x,y,z,w,h,side,down,rot=0){
    const W=.105,u=(w/2-.068)*side,v=down?h-.069:.069;
    const emit=(name,X,Y,width,height,t=0,c=reed,m=wood,depth=.028)=>
      o(name,x+X*cos(rot)+t*sin(rot),y+Y,z+t*cos(rot)-X*sin(rot),width,height,depth,c,m,rot);
    const l=u-W/2,r=u+W/2;
    emit('box',(l-w/2)/2,0,l+w/2,h);
    emit('box',(r+w/2)/2,0,w/2-r,h);
    emit('box',u,0,W,v-W/2);emit('box',u,v+W/2,W,h-v-W/2);
    emit('folioPull',u,v-W/2,W,W);
    emit('box',u,v-.057,.112,.114,-.023,ink,metal,.013);
  }
  // Back and return. The cabinet fronts on either side of the corner
  // stop at a hardwood filler, keeping both pulls reachable.
  leaf(-1.21,.099,-2.384,.493,.744,1,true);
  b(-1.484,.092,-2.406,.045,.76,.078,reed);
  for(let i=0;i<3;i++){
    const z=-2.001+i*.664;
    if(i===0||i===2)leaf(-1.493,.099,z,.646,.748,i?1:-1,true,PI/2);
    else for(let j=0;j<3;j++)leaf(-1.493,.099+j*.251,z,.646,.24,1,true,PI/2);
  }
  b(-1.772,.088,-.321,.586,.768,.032,reed);
  // Compact built-in oven and three-burner brushed metal hob.
  const hx=-.629;
  b(hx,.097,-2.669,.647,.751,.546,steel,metal);
  b(hx,.14,-2.378,.619,.552,.053,iron,china);
  b(hx,.211,-2.346,.537,.381,.016,[.066,.049,.041],china);
  for(let i=0;i<3;i++)b(hx,.27+i*.066,-2.337,.49,.008,.005,shade(steel,.47),metal);
  b(hx,.693,-2.376,.648,.146,.072,mist,metal);
  for(const j of [-1,1]){
    b(hx+j*.23,.62,-2.318,.029,.038,.103,steel,metal);
    disc(hx+j*.214,.77,-2.331,.066,.053,steel);
    disc(hx+j*.214,.77,-2.297,.052,.02,porcelain);
  }
  b(hx,.61,-2.266,.542,.053,.042,mist,metal);
  b(hx,.74,-2.335,.194,.061,.018,ink,china);
  for(let i=0;i<4;i++)b(hx-.051+.034*i,.761,-2.323,.018,.018,.009,ochre,china);
  round(hx,.899,-2.666,.611,.021,.512,mist,metal);
  for(const [x,z,r] of [[-.787,-2.782,.193],[-.787,-2.525,.145],[-.503,-2.733,.209]]){
    cyl(x,.923,z,r,.012,steel);
    cyl(x,.929,z,r*.53,.026,ink);
    o('inHoop',x,.94,z,r*.715,.013,r*.715,iron,metal);
    for(let i=0;i<4;i++){
      const a=i*PI/2;
      b(x+.43*r*sin(a),.93,z+.43*r*cos(a),.016,.043,r*.369,iron,metal,a);
    }
  }
  for(let j=0;j<3;j++)cyl(-.578+j*.079,.921,-2.484,.044,.033,steel);
  // Eight-sided stovetop moka with screw collar and tapered upper pot.
  o('folioCaffettiera',-.786,.973,-2.781,.123,.181,.123,mist,metal,.21);
  cyl(-.786,1.051,-2.781,.092,.008,ink);
  cyl(-.786,1.15,-2.781,.034,.025,walnut,wood);
  o('folioGrip',-.716,1.027,-2.781,.079,.115,.143,ink,china);
  b(-.842,1.121,-2.781,.038,.016,.03,steel,metal);
  // Integral extractor with grease screen, rotary controls and two
  // different-depth cabinet carcasses. Open shelves face the prep board.
  b(-1.51,1.598,-2.826,1.08,.984,.312,reed);
  b(-.624,1.796,-2.824,.656,.778,.323,ink);
  b(-.625,1.584,-2.743,.665,.184,.47,steel,metal);
  b(-.625,1.669,-2.504,.65,.09,.032,mist,metal);
  b(-.625,1.563,-2.733,.538,.028,.298,ink,metal);
  for(let j=0;j<9;j++)b(-.625,1.558,-2.846+j*.029,.487,.011,.009,mist,metal);
  for(let j=0;j<2;j++)disc(-.405-j*.072,1.713,-2.479,.035,.023,steel);
  for(let j=0;j<2;j++)leaf(-.789+.323*j,1.785,-2.648,.316,.778,j?-1:1,false);
  leaf(-1.191,1.596,-2.648,.446,.966,-1,false);
  leaf(-1.547,1.596,-2.648,.247,.966,1,false);
  b(-1.166,2.574,-2.799,1.769,.04,.372,reed);
  b(-1.29,1.569,-2.699,.669,.026,.124,cream,china);
  // Ceramic worktop outlets, screw covers and switches.
  b(-.806,1.177,-2.984,.179,.116,.026,frost,china);
  for(let i=-1;i<=1;i++){
    b(-.806+.049*i,1.19,-2.968,.041,.086,.011,cream,china);
    if(i)for(let j=-1;j<=1;j++)disc(-.806+.049*i,1.233+j*.02,-2.961,.007,.006,iron);
  }
  for(let k=0;k<2;k++){
    const y=1.542+k*.491;
    b(-1.89,y,-1.705,.342,.037,1.856,cream);
    for(let i=0;i<5;i++){
      const h=.167+((i+2*k)%3)*.047,Z=-2.451+i*.197,c=[porcelain,oak,claret,reed,steel][(i+k)%5];
      o('inJar',-1.879,y+.037,Z,.151,h,.151,c,china);
      cyl(-1.879,y+h+.026,Z,.093,.024,bronze,brass);
      o('inHoop',-1.879,y+.036+h*.649,Z,.143,.011,.143,bronze,brass);
    }
    const base=y+.037;
    for(let j=0;j<3+k;j++)o('inDish',-1.883,base+j*.032,-1.231,.247,.064,.247,paper,china);
    o('inCup',-1.893,base,-.942,.108,.114,.108,k?jade:terra,china);
  }
  // Breakfast left out on the return. End grain board, a scored loaf,
  // two citrus fruits and a cup sitting on its saucer.
  cyl(-1.755,.902,-1.084,.447,.033,oak,wood);
  o('inBread',-1.802,.935,-1.107,.232,.119,.169,honey,linen,.19);
  for(let j=0;j<2;j++)o('inFruit',-1.696,.935,-.964-.168*j,.094,.089,.094,j?ochre:terra,china);
  o('inDish',-1.752,.898,-.613,.193,.028,.193,cream,china);
  o('inCup',-1.752,.907,-.613,.092,.087,.092,claret,china);
  cyl(-1.752,.983,-.613,.081,.005,iron,china);
  b(-1.702,.937,-.613,.037,.031,.012,claret,china);
  // A brass rail with a linen and a smaller check towel above the
  // prep board. Brackets leave the worktop itself clear.
  b(-1.932,1.372,-1.852,.021,.021,.671,bronze,brass);
  for(const z of [-2.145,-1.562])b(-2.002,1.366,z,.129,.023,.026,bronze,brass);
  for(let j=0;j<2;j++){
    const Z=-2.01+.299*j,h=j?.319:.354;
    o('folioVeil',-1.891,1.392-h,Z,.236,h,.067,j?loden:terra,linen,PI/2);
    o('folioTrim',-1.891,1.392-h,Z,.236,h,.067,cream,linen,PI/2);
    b(-1.914,1.373,Z,.069,.018,.233,j?loden:terra,linen);
  }
  f.mark('round sink',sx,sz,.893);
  f.mark('hob',hx,-2.665,.935);
}
function washroom(f,{o,b,disc,cyl,soft,round,faucet,veil}){
  const marble=[.62,.591,.529],glaze=[.173,.278,.251];
  // Sliding pocket door with an exposed pull edge. Ventilation by fan to
  // the wet riser. Only the outer walls are supplied by the apartment.
  b(-2.14,0,-1.633,.13,3.331,2.73,cream,plaster);
  b(-4.53,0,-.331,.936,3.33,.121,cream,plaster);
  b(-2.576,0,-.331,.738,3.33,.121,cream,plaster);
  b(-3.503,2.319,-.331,1.12,1.013,.121,cream,plaster);
  for(const x of [-4.055,-2.951])b(x,0,-.327,.083,2.312,.147,oak);
  b(-3.503,2.261,-.332,1.166,.098,.15,oak);
  b(-3.958,.026,-.331,.122,2.238,.054,loden);
  b(-3.931,.928,-.302,.023,.194,.009,bronze,brass);
  b(-3.604,0,-1.692,2.766,.008,2.595,marble,tile);
  b(-3.604,.008,-2.967,2.747,1.417,.046,glaze,tile);
  b(-3.604,1.425,-2.954,2.747,.035,.061,bronze,brass);
  b(-4.968,.008,-1.676,.054,1.417,2.562,glaze,tile);
  b(-4.959,1.425,-1.676,.067,.036,2.561,bronze,brass);
  b(-2.224,.008,-1.676,.039,1.417,2.562,glaze,tile);
  // Raised walk-in tray with ribbed inset, removable grating and partly
  // gathered shower curtain, leaving the mixer and the opening visible.
  b(-4.423,.009,-2.421,1.025,.066,1.019,cream,stone);
  b(-4.423,.075,-2.424,.98,.009,.973,porcelain,china);
  b(-4.421,.077,-1.914,1.032,.047,.049,marble,stone);
  b(-3.918,.074,-2.416,.046,.051,1.027,marble,stone);
  b(-4.417,.084,-2.807,.554,.007,.094,steel,metal);
  for(let j=0;j<11;j++)b(-4.652+j*.047,.091,-2.807,.013,.003,.081,iron,metal);
  b(-4.425,1.459,-2.971,1.002,.879,.054,glaze,tile);
  b(-4.971,1.461,-2.424,.054,.877,1.028,glaze,tile);
  cyl(-4.387,1.104,-2.814,.036,1.095,bronze,brass);
  for(const y of [1.143,2.008])b(-4.387,y,-2.876,.041,.042,.15,bronze,brass);
  b(-4.387,2.175,-2.631,.038,.038,.411,bronze,brass);
  cyl(-4.387,2.086,-2.445,.043,.11,bronze,brass);
  cyl(-4.387,2.052,-2.445,.258,.038,bronze,brass);
  cyl(-4.387,2.048,-2.445,.231,.008,steel);
  b(-4.384,1.061,-2.814,.36,.079,.081,mist,metal);
  for(const x of [-4.532,-4.242]){
    disc(x,1.099,-2.858,.095,.174,bronze,brass);
    disc(x,1.099,-2.758,.063,.047,porcelain,china);
  }
  b(-4.812,1.207,-2.286,.231,.029,.451,oak);
  for(let j=0;j<2;j++){
    const z=-2.419+.176*j;
    cyl(-4.837,1.236,z,.079,.164,j?cream:loden,china);
    cyl(-4.837,1.396,z,.047,.027,bronze,brass);
    cyl(-4.837,1.269,z,.081,.062,j?loden:cream,linen);
  }
  b(-4.442,2.292,-1.914,1.089,.033,.039,bronze,brass);
  b(-3.919,2.292,-2.442,.039,.034,1.08,bronze,brass);
  for(let j=0;j<7;j++)b(-4.854+j*.073,2.203,-1.914,.018,.103,.024,bronze,brass);
  veil(-4.629,.159,-1.914,.521,2.078,.164,cream,terra);
  veil(-3.922,.153,-2.437,.997,2.145,.068,shade(paper,.947),loden,PI/2);
  // Oak wash-stand, glazed vessel basin, deck tap and oval silvered mirror.
  b(-3.049,.234,-2.673,1.338,.486,.502,walnut);
  b(-3.049,.722,-2.67,1.382,.052,.55,marble,stone);
  for(let j=0;j<2;j++){
    b(-3.049,.247+.231*j,-2.41,1.311,.213,.036,oak);
    b(-3.049,.401+.231*j,-2.384,.258,.023,.029,bronze,brass);
  }
  o('folioBasin',-3.114,.774,-2.608,.539,.149,.377,frost,china);
  cyl(-3.114,.79,-2.607,.043,.008,mist);
  faucet(-3.119,.774,-2.851,.84);
  o('disc',-3.106,1.124,-2.914,.834,1.107,.051,bronze,brass);
  o('disc',-3.106,1.159,-2.878,.771,1.037,.024,water,china);
  o('disc',-3.106,1.181,-2.861,.725,.993,.018,[.257,.335,.331],metal);
  for(const x of [-3.649,-2.53]){
    disc(x,1.785,-2.933,.117,.123,bronze,brass);
    cyl(x,1.668,-2.833,.081,.234,butter,china);
    for(const y of [1.65,1.902])cyl(x,y,-2.833,.095,.024,bronze,brass);
  }
  b(-3.086,2.634,-2.969,.499,.243,.069,steel,metal);
  for(let j=0;j<7;j++)b(-3.086,2.661+.029*j,-2.932,.463,.017,.036,cream,metal);
  o('inCup',-2.511,.773,-2.732,.106,.126,.106,loden,china);
  for(let j=0;j<2;j++){
    cyl(-2.532+.044*j,.84,-2.732,.013,.156,j?terra:bronze,china);
    b(-2.532+.044*j,.991,-2.73,.017,.037,.024,cream,china);
  }
  o('inDish',-2.609,.774,-2.501,.176,.026,.126,reed,china);
  round(-2.61,.792,-2.502,.119,.038,.065,cream,china,.13);
  cyl(-3.584,.774,-2.679,.091,.158,jade,china);
  cyl(-3.584,.924,-2.679,.041,.052,bronze,brass);
  b(-3.553,.969,-2.679,.094,.013,.015,bronze,brass);
  // WC, exposed twin flush, wall mounted tissue roll and hand spray.
  const tz=-1.141;
  round(-4.848,.161,tz,.175,.721,.426,frost,china);
  o('folioLoo',-4.532,.008,tz,.604,.395,.389,frost,china);
  o('folioRing',-4.51,.404,tz,.538,.038,.383,cream,china);
  o('inSeat',-4.715,.42,tz,.043,.502,.369,porcelain,china);
  cyl(-4.516,.249,tz,.182,.022,water,china);
  for(const j of [-1,1])cyl(-4.847,.879,tz+j*.038,j>0?.072:.053,.013,mist);
  b(-4.856,.598,-.63,.173,.029,.031,bronze,brass);
  o('disc',-4.749,.541,-.63,.127,.127,.154,paper,linen,PI/2);
  disc(-4.667,.604,-.63,.036,.013,ink,wood,PI/2);
  // Towel warmer with a hanging bath sheet, supply valves and return.
  for(const z of [-1.79,-.968]){
    cyl(-2.328,.214,z,.034,1.683,bronze,brass);
    for(const y of [.422,1.747])b(-2.298,y,z,.132,.026,.028,bronze,brass);
  }
  for(let j=0;j<13;j++)b(-2.337,.397+.119*j,-1.379,.023,.025,.822,mist,metal);
  veil(-2.394,.549,-1.294,.443,.947,.084,terra,paper,-PI/2);
  b(-2.364,1.467,-1.294,.072,.029,.442,terra,linen);
  b(-3.394,.008,-1.817,.791,.012,.493,shade(loden,.75),linen);
  for(const z of [-1.631,-2.003])b(-3.394,.019,z,.783,.003,.029,cream,linen);
  f.mark('vanity',-3.114,-2.608,.923);
  f.mark('shower tray',-4.41,-2.285,.086);
}
function bedroom(f,{o,b,cyl,disc,soft,round,veil}){
  // Pocket screen and transom, folded away into a shallow return by the
  // linen cupboard. The reveal stays inside its own side of the passage.
  b(2.062,0,-2.569,.119,3.35,.852,cream,plaster);
  b(2.062,0,-.468,.119,3.35,.696,cream,plaster);
  b(2.062,2.416,-1.479,.12,.934,1.329,loden,plaster);
  b(3.562,0,-.181,2.874,3.35,.122,cream,plaster);
  for(const z of [-2.12,-.813]){
    b(2.073,0,z,.149,2.426,.087,oak);
    b(2.028,.003,z+.045*(z> -1?-1:1),.042,2.357,.035,paper);
  }
  b(2.077,2.343,-1.467,.161,.082,1.384,oak);
  b(2.079,2.321,-1.467,.069,.023,1.245,steel,metal);
  for(let i=0;i<3;i++){
    const z=-2.356+i*.076;
    b(2.134+i*.032,.019,z,.031,2.301,.371,reed);
    b(2.134+i*.032,.027,z+.187,.028,2.286,.016,loden);
  }
  b(2.219,.919,-2.076,.037,.278,.057,bronze,brass);
  // Flush oak linen press. Partitioning the return gives a clear view
  // from the aisle, across the lower bed and out to the canal.
  b(2.387,0,-2.604,.493,2.731,.739,walnut);
  for(let i=0;i<2;i++){
    const z=-2.786+i*.364;
    b(2.638,.077,z,.032,2.067,.354,oak);
    b(2.638,2.157,z,.032,.536,.354,shade(oak,1.07));
    b(2.669,.931,z+(i===0?.117:-.117),.041,.279,.019,bronze,brass);
    disc(2.657,2.222,z+(i===0?.117:-.117),.039,.052,bronze,brass,PI/2);
  }
  b(2.391,2.733,-2.603,.542,.047,.776,oak);
  // Pierced headboard and a small double berth. The drawer bottom and
  // inset plinth remain visible beneath a rumpled ivory cover.
  const x=3.722,z=-1.826;
  b(x,.039,-2.943,2.239,1.041,.111,oak);
  b(x,1.081,-2.917,2.254,.058,.144,walnut);
  b(x,.654,-2.867,1.495,.389,.048,walnut);
  for(let j=0;j<2;j++)round(x-.361+j*.723,.671,-2.834,.703,.351,.054,shade(loden,1.24),linen);
  b(x,0,z,1.18,.155,1.764,walnut);
  b(x,.123,z,1.397,.233,2.001,oak);
  for(let i=0;i<2;i++){
    const Z=-2.307+i*.961;
    b(x-.707,.14,Z,.031,.183,.936,walnut);
    b(x-.732,.244,Z,.029,.026,.181,bronze,brass);
  }
  round(x,.351,z,1.393,.229,1.989,paper,linen);
  o('folioDuvet',x,.324,-1.608,1.51,.337,1.701,cream,linen);
  o('folioSeam',x,.324,-1.608,1.51,.337,1.701,oak,linen);
  o('folioRunner',x,.324,-1.608,1.51,.337,1.701,terra,linen);
  o('folioBraid',x,.324,-1.608,1.51,.337,1.701,ochre,linen);
  soft(x-.329,.566,-2.561,.642,.211,.491,porcelain,.073);
  soft(x+.325,.537,-2.559,.655,.226,.496,cream,-.052);
  soft(x+.264,.662,-2.446,.507,.221,.314,shade(loden,1.44),-.219);
  soft(x-.222,.662,-2.298,.429,.236,.243,ochre,.274);
  // Fabric runner beside the berth. Keep the threshold and mark the
  // stripes individually so the floor still reads at a low drone angle.
  b(2.623,.001,-1.251,.572,.009,1.721,shade(jade,.92),linen);
  for(const s of [-1,1])for(const t of [.59,.622,.672,.793])
    b(2.623,.009,-1.251+s*t,.571,.004,t>.67?.03:.014,t>.67?terra:cream,linen);
  // Pair of swung brass wall lamps. Short pull cords terminate above
  // the table and headboard. No extra local light allocation.
  for(const s of [-1,1]){
    const u=x+.872*s;
    disc(u,1.487,-2.958,.157,.089,bronze,brass);
    b(u,1.469,-2.798,.031,.03,.269,bronze,brass);
    cyl(u,1.395,-2.667,.031,.096,bronze,brass);
    o('inShade',u,1.247,-2.667,.205,.181,.205,ochre,linen);
    cyl(u,1.251,-2.667,.181,.015,butter,china);
    cyl(u+.072*s,1.128,-2.668,.006,.143,bronze,brass);
    cyl(u+.072*s,1.111,-2.668,.021,.025,oak,wood);
  }
  b(4.66,.049,-2.551,.404,.405,.461,walnut);
  b(4.66,.451,-2.551,.432,.041,.484,oak);
  for(let j=0;j<2;j++){
    b(4.661,.068+j*.184,-2.314,.381,.169,.027,oak);
    disc(4.661,.149+j*.18,-2.295,.029,.032,bronze,brass);
  }
  for(let j=0;j<3;j++){
    b(4.636,.494+j*.044,-2.475,.226,.042,.264,j===0?terra:j===1?reed:paper,linen,.052*j);
    b(4.63,.503+j*.044,-2.343,.193,.024,.009,paper,linen);
  }
  o('inJar',4.752,.491,-2.688,.114,.181,.114,loden,china);
  // Tucked ivory gauze at both ends keeps the middle light open. The
  // curtain rod returns into the side wall above the masonry window head.
  b(4.771,2.832,-1.612,.035,.034,2.466,bronze,brass);
  for(const Z of [-2.79,-.441])b(4.887,2.81,Z,.227,.066,.034,bronze,brass);
  for(const Z of [-2.59,-.561]){
    for(let j=0;j<5;j++)b(4.769,2.736,Z-.152+.076*j,.016,.104,.018,bronze,brass);
    veil(4.771,.972,Z,.37,1.801,.135,porcelain,shade(ochre,.79),-PI/2);
    b(4.692,1.666,Z,.015,.078,.393,loden,linen);
  }
  // A framed, stepped horizon above the bed. Cut paper islands and bell
  // tower stand out in the muted greens and terracotta of the room.
  b(x,1.611,-2.961,1.204,.757,.063,walnut);
  b(x,1.649,-2.926,1.125,.684,.014,paper,linen);
  b(x,1.701,-2.915,1.026,.563,.011,shade(reed,1.27),linen);
  b(x,1.704,-2.906,1.019,.166,.009,water,linen);
  disc(x+.264,2.075,-2.902,.219,.01,ochre,linen);
  for(const [u,w,h,c] of [[-.42,.147,.081,claret],[-.247,.164,.093,terra],[-.195,.047,.264,terra],
    [-.079,.107,.04,walnut],[.113,.248,.066,cream],[.303,.137,.055,oak]]){
    b(x+u,u===-.195?1.856:1.849,u===-.195?-2.894:-2.9,w,h,.009,c,linen);
  }
  for(let i=0;i<5;i++)b(x+.035+.101*sin(i*7),1.729+.023*i,-2.896,.103+.165*(i%2),.007,.007,bronze,linen);
  f.mark('bed',x,-1.767,.68);
}
