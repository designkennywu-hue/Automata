import {MESH,lay} from '../meshes.js';
import {quad,box,tube} from './under-base.js';
import {bar,letters} from './channel-letters.js';
import {wood,linen,metal,brass,china,ink,steel,mist,porcelain,paper,
  rust,honey,walnut,bronze,shade} from './room-kit.js';

// English workshop references. Singular Cycles' Nest for the oiled slab,
// Bicyclenation for mobile drawers, Insight Cycles for the hanging tool rail.
// https://singularcycles.com/pages/singular-workshop-the-nest
// https://www.bicyclenation.co.uk/  https://insightcycles.com/
// Uprights and opposed callipers follow a TS-2.3 in the Park Tool catalogue.
// https://www.parktool.com/assets/img/site/2023_Catalog-EN.pdf#page=24
// Bench and fixtures are original shop-fit estimates, in metres.
const {PI,sin,cos,hypot}=Math;
const black=[.013,.016,.017],tan=[.433,.231,.094],alloy=[.51,.566,.574],
  bottle=[.024,.154,.159],pumpkin=[.907,.285,.025],cobalt=[.02,.152,.398],
  jade=[.113,.242,.183],merlot=[.334,.05,.03],umber=[.246,.111,.047],
  cream=[.826,.719,.478],teal=[.027,.081,.095];

// Revolve a section about the horizontal axle. Spokes, tread and rim band
// are separate finishes on shared, centred prototypes. All local dimensions
// in these meshes are metres before division by the wheel diameter.
function spin(F,path,n=48,cx=0,cy=0,start=0,arc=2*PI){
  for(let j=1;j<path.length;j++){
    const [r,z]=path[j-1],[R,Z]=path[j],l=hypot(R-r,Z-z);
    const p=(u,v,t)=>[cx+v*cos(u),cy+v*sin(u),t],
      normal=u=>[(Z-z)*cos(u)/l,(Z-z)*sin(u)/l,(r-R)/l];
    for(let k=0;k<n;k++){
      const a=start+k*arc/n,b=start+(k+1)*arc/n;
      F.push({P:[p(a,r,z),p(b,r,z),p(b,R,Z),p(a,R,Z)],
        N:[normal(a),normal(b),normal(b),normal(a)]});
    }
  }
}
function wheelMeshes(){
  const rim=[],tyre=[],side=[],wire=[],inserts=[],rotor=[];
  spin(rim,[[.192,-.008],[.203,-.014],[.208,-.014],[.208,.014],
    [.203,.014],[.192,.008],[.192,-.008]]);
  spin(tyre,[[.229,-.0255],[.241,-.023],[.251,-.015],[.255,-.006],[.255,.006],
    [.251,.015],[.241,.023],[.229,.0255]]);
  spin(side,[[.208,-.014],[.216,-.023],[.229,-.0255],[.229,.0255],
    [.216,.023],[.208,.014],[.208,-.014]]);
  // 20-inch cargo front. A 406 mm bead plus 52 mm tyre gives 510 mm OD.
  // Each flange has 18 holes. Alternate leading and trailing spokes offset
  // by three holes on their own flange, with half-pitch left/right stagger.
  for(let j=0;j<36;j++){
    const a=(j+.5)*2*PI/36,b=a+(j%4<2?1:-1)*PI/3,s=j%2?1:-1;
    const A=[.027*cos(b),.027*sin(b),s*(j%4<2?.034:.038)],
      B=[.194*cos(a),.194*sin(a),s*.0023],C=A.map((v,k)=>v*.078+B[k]*.922);
    tube(wire,[A,B],.00122,4);
    tube(inserts,[C,B],.00215,5);
    for(const h of [-1,1]){
      const u=a+.035*h;
      spin(wire,[[.204,h*.0142],[.207,h*.0142]],1,0,0,u,.018);
    }
  }
  for(const q of [-1,1]){
    spin(rim,[[.022,q*.032-.003],[.032,q*.032-.002],[.032,q*.032+.003],
      [.022,q*.032+.004],[.022,q*.032-.003]],24);
  }
  // Slotted disc, rotor spider and six mounting bosses on the near flange.
  spin(rotor,[[.082,.041],[.082,.043],[.076,.043],[.076,.041],[.082,.041]],40);
  spin(rotor,[[.07,.041],[.07,.043],[.066,.043],[.066,.041],[.07,.041]],40);
  spin(rotor,[[.028,.041],[.028,.043],[.014,.043],[.014,.041],[.028,.041]],24);
  for(let j=0;j<24;j++){
    const a=2*PI*j/24;
    bar(rotor,.069*cos(a),.069*sin(a),.077*cos(a+.057),.077*sin(a+.057),.006,.0413,.00136);
    if(j%4)continue;
    bar(rotor,.023*cos(a),.023*sin(a),.068*cos(a+.36),.068*sin(a+.36),.011,.0411,.00176);
    spin(inserts,[[.003,.042],[.003,.046],[.0001,.046]],6,.022*cos(a),.022*sin(a));
  }
  tube(inserts,[[0,.193,0],[0,.157,0]],.0036,7);
  for(const [name,F] of Object.entries({Rim:rim,Tyre:tyre,Wall:side,Wire:wire,Insert:inserts,Rotor:rotor})){
    for(const f of F)f.P=f.P.map(([x,y,z])=>[x/.51,.5+y/.51,z/.51]);
    lay('true'+name,F);
  }
}
function standMeshes(){
  const F=[],Q=[],spring=[];
  for(const s of [-1,1]){
    // The cut-down uprights finish in open axle saddles. A curved blade
    // wraps each side of the tyre and closes on the corresponding brake track.
    const z=.061*s;
    bar(F,-.039,.063,0,.405,.032,z-.005,.01);
    for(const x of [-.013,.013])box(F,x-.005,.396,z-.006,x+.005,.441,z+.006);
    tube(Q,[[.183,.125,s*.011],[.172,.147,s*.031],[.159,.173,s*.043],
      [.14,.207,s*.046],[.132,.253,s*.033],[.132,.264,s*.023]],.0061,7);
    tube(Q,[[.132,.264,s*.024],[.132,.264,s*.0146]],.0053,6);
  }
  tube(spring,Array.from({length:78},(_,i)=>[-.036+.017*cos(i*.87),.079+.017*sin(i*.87),-.041+.082*i/77]),.0019,5);
  lay('truePost',F);lay('trueBlade',Q);lay('trueSpring',spring);
}
// The room kit uses full furniture meshes for grips and 48-sided discs.
// These are 7–55 mm radii, so keep only a narrow bevel and 16 radial
// segments. The truing wheel itself retains all 48 samples per profile.
function hardware(){
  const boss=[],washer=[];
  spin(boss,[[.5,-.5],[.5,.5]],16,0,.5);
  for(const s of [-1,1]){
    const n=[0,0,s],p=j=>[.5*cos(j*PI/8),.5+.5*sin(s*j*PI/8),s*.5];
    for(let i=0;i<16;i++){
      const b=p(i+1);
      boss.push({P:[p(i),b,b,[0,.5,s*.5]],N:[n,n,n,n]});
    }
  }
  spin(washer,[[.44,-.5],[.5,-.5],[.5,.5],[.44,.5],[.44,-.5]],16,0,.5);
  const vertical=F=>F.map(({P,N})=>{
    const points=P.map(([x,y,z])=>[x,z+.5,.5-y]);
    if(P[1]===P[2])points[2]=points[1];
    return {P:points,N:N.map(([x,y,z])=>[x,z,-y])};
  });
  lay('trueBoss',boss);
  lay('trueBottle',vertical(boss));
  lay('trueWasher',vertical(washer));
  // Solid chamfered grips and stand feet. Four layers make small specular
  // edges without spending the upholstery mesh on a hex-driver handle.
  const F=[],outline=[[-.431,-.5],[.431,-.5],[.5,-.369],[.5,.369],
    [.431,.5],[-.431,.5],[-.5,.369],[-.5,-.369]];
  const rows=[0,.161,.839,1].map((y,j)=>outline.map(([x,z])=>j===0||j===3?[x*.958,y,z*.889]:[x,y,z]));
  for(let j=0;j<8;j++){
    const k=(j+1)%8,[x,z]=outline[j],[X,Z]=outline[k];
    for(let i=0;i<3;i++)quad(F,[rows[i][j],rows[i][k],rows[i+1][k],rows[i+1][j]],[x+X,i-1,z+Z]);
  }
  for(const side of [0,3]){
    const P=rows[side],n=[0,side===0?-1:1,0];
    for(let k=0;k<3;k++)quad(F,[P[k],P[k+1],P[6-k],P[7-k]],n);
  }
  lay('trueHandle',F);
}
function benchTools(){
  if(MESH.trueRim)return;
  wheelMeshes();standMeshes();hardware();
  // Recessed perforations: one instanced, low triangle grid instead of
  // thousands of individual fittings. The pattern is confined to the wall.
  const holes=[];
  for(let k=0;k<20;k++)for(let j=0;j<20;j++){
    const x=(j-9.5)*.05,y=(k+.5)*.05;
    quad(holes,[[x-.004,y-.004,0],[x+.004,y-.004,0],[x+.004,y+.004,0],[x-.004,y+.004,0]],[0,0,1]);
  }
  lay('trueGrid',holes);
  // Combination spanner. Keep the opening in both the box and open ends.
  const key=[];
  spin(key,[[.083,-.016],[.085,.012],[.079,.02],[.051,.02],[.046,.008],
    [.046,-.016],[.083,-.016]],12,0,.913);
  bar(key,0,.15,0,.855,.074,-.013,.027);
  spin(key,[[.107,-.014],[.109,.014],[.103,.02],[.059,.02],[.056,.011],
    [.056,-.014],[.107,-.014]],10,0,.103,-.83,PI+1.66);
  for(const s of [-1,1])bar(key,s*.081,.069,s*.08,.008,.043,-.016,.035);
  lay('trueKey',key);
  const jaws=[],grips=[];
  for(const s of [-1,1]){
    bar(jaws,.06*s,.632,.226*s,.957,.073,-.018,.036);
    bar(jaws,-.144*s,.5,.077*s,.69,.089,-.027,.055);
    tube(grips,[[-.124*s,.537,0],[-.181*s,.406,0],[-.207*s,.207,0],[-.291*s,.067,0]],.048,7);
  }
  lay('trueJaw',jaws);lay('trueGrips',grips);
  const loop=[];
  spin(loop,[[.49,-.034],[.5,0],[.487,.034],[.461,.024],[.46,-.027],[.49,-.034]],24,0,.5);
  lay('trueCable',loop);
  const lamp=[];
  // The U-bend is rolled about a fixed axis, including the two vertical
  // legs. Holding its binormal avoids a kink as the tube passes vertical.
  const neck=[[-.185,0],...Array.from({length:17},(_,i)=>[-.185*cos(PI*i/16),.405+.185*sin(PI*i/16)]),[.185,.358]];
  const point=(i,j)=>{
    const a=PI*Math.max(0,Math.min(16,i-1))/16,t=PI*j/4;
    return [neck[i][0]-.012*cos(t)*cos(a),neck[i][1]+.012*cos(t)*sin(a),.012*sin(t)];
  };
  for(let i=1;i<neck.length;i++)for(let j=0;j<8;j++){
    const p=point(i,j);
    quad(lamp,[p,point(i,j+1),point(i-1,j+1),point(i-1,j)],[p[0]-neck[i][0],p[1]-neck[i][1],p[2]]);
  }
  lay('trueNeck',lamp);
}
function kit(K,x0=0,y0=0,z0=0,a=0){
  const c=cos(a),s=sin(a);
  const o=(shape,x,y,z,w,h,d,C,m=metal,turn=0,range=47)=>K.emit(shape,x0+x*c+z*s,y0+y,z0+z*c-x*s,
    w,h,d,C,m,a+turn,.37,range);
  const b=(...v)=>o('box',...v),round=(...v)=>o('trueHandle',...v),
    disk=(x,y,z,r,d,C,m=metal,turn=0)=>o('trueBoss',x,y-r*.5,z,r,r,d,C,m,turn),
    cyl=(x,y,z,r,h,C,m=metal)=>o('trueBottle',x,y,z,r,h,r,C,m);
  return {o,b,cyl,disk,round};
}
const surface=.964;
function truingStand(f,K){
  const x=-2.412,z=-7.526,a=-.45,y=.418;
  const {b,o,cyl,disk,round}=kit(K,x,surface+.007,z,a);
  round(.035,0,0,.343,.023,.286,black,china);
  for(const s of [-1,1]){
    const t=s*.104;
    round(.056,.019,t,.291,.028,.089,ink,china);
    cyl(.188,.009,t,.106,.023,black,china);
    o('trueWasher',.188,.023,t,.095,.018,.095,steel);
    b(-.034,.038,t*.592,.083,.09,.029,cobalt);
    disk(-.035,.078,.088*s,.048,.034,alloy);
    disk(-.035,.078,.114*s,.035,.028,ink);
    disk(-.035,.078,.129*s,.026,.008,steel);
    disk(-.018,.293,.071*s,.019,.009,alloy);
  }
  disk(-.036,.079,0,.022,.174,alloy);
  o('trueSpring',0,0,0,1,1,1,steel);
  o('truePost',0,0,0,1,1,1,ink);
  b(.072,.084,0,.262,.045,.047,cobalt);
  b(.192,.099,0,.058,.052,.075,cobalt);
  disk(.184,.124,0,.027,.094,alloy);
  o('trueBlade',0,0,0,1,1,1,steel);
  disk(.237,.126,0,.018,.055,alloy,metal,PI/2);
  disk(.265,.126,0,.044,.029,black,china,PI/2);
  for(const [mesh,C,m] of [['Tyre',black,china],['Wall',tan,linen],['Rim',alloy,metal],
    ['Wire',steel,metal],['Insert',bronze,brass],['Rotor',mist,metal]]){
    o('true'+mesh,0,y-.255,0,.51,.51,.51,C,m);
  }
  disk(0,y,0,.046,.08,alloy);
  disk(0,y,0,.017,.158,black);
  for(const s of [-1,1]){
    disk(0,y,.056*s,.037,.014,mist);
    disk(0,y,.078*s,.024,.021,bronze,brass);
  }
  f.mark('Cargo front wheel',x,z,surface+y+.007);
  f.mark('Rim callipers',x+.132*cos(a),z-.132*sin(a),surface+.271);
}
export function cycleBench(f,K){
  benchTools();
  const T=kit(K);workbench(f,T);vice(f,K);toolWall(T);
  truingStand(f,K);stock(f,T);worktop(T);
  Object.assign(f.special??={},{wheeltrue:[-2.259,-5.61,1.486,11,5,61]});
}

function workbench(f,T){
  const {b,o,cyl,disk,round}=T;
  const x=-3.311;
  // Laminated beech top over a welded angle frame, with a replaceable
  // hardwood nose. Space below remains open for the mechanic's knees.
  for(let j=0;j<6;j++)b(x,.884,-8.277+j*.188,3.978,.08,.1868,shade(honey,[.91,.841,1,.876,.93,.849][j]),wood,0,102);
  b(x,.881,-7.218,3.981,.081,.049,umber,wood,0,102);
  b(x,.873,-7.806,3.971,.015,1.123,walnut,wood,0,102);
  b(x,.964,-8.362,3.981,.072,.036,umber,wood);
  for(const s of [-1,1]){
    const u=x+s*1.909;
    for(const z of [-8.294,-7.339]){
      b(u,.024,z,.072,.845,.071,teal);
      b(u,0,z,.089,.034,.088,black,china);
    }
    b(u,.816,-7.796,.093,.068,1.117,bottle);
    b(u,.192,-7.817,.064,.063,1.014,bottle);
  }
  for(const z of [-8.307,-7.306])b(x,.805,z,3.829,.076,.065,bottle);
  b(x,.165,-8.307,3.801,.096,.063,bottle);
  for(const q of [-1,1])for(let j=0;j<2;j++)disk(x+q*(1.821+j*.062),.834,-7.265,.023,.02,alloy);
  // Vintage parts chest. Rubber wheels, hand pulls and hand labelled
  // drawers of progressively increasing depth under the small parts tray.
  const X=-4.659;
  for(const s of [-1,1])for(const t of [-1,1]){
    disk(X+s*.351,.055,-7.679+t*.266,.11,.045,black,china);
    disk(X+s*.351,.055,-7.676+t*.266,.049,.052,mist);
    b(X+s*.351,.077,-7.679+t*.266,.033,.072,.038,steel);
  }
  b(X,.129,-7.687,.89,.631,.688,merlot,metal,0,104);
  b(X,.76,-7.683,.922,.029,.711,ink);
  b(X,.143,-7.338,.819,.597,.043,black);
  let h=.162;
  for(const d of [.186,.118,.093,.082,.068]){
    b(X,h,-7.303,.804,d-.009,.034,rust);
    b(X,h+d-.034,-7.277,.77,.022,.028,mist);
    b(X-.289,h+.011,-7.282,.143,.026,.016,paper,linen);
    h+=d;
  }
  b(X+.477,.633,-7.623,.053,.029,.532,steel);
  const u=-2.023;
  b(u,.033,-7.809,1.025,.73,.84,bottle,metal,0,102);
  b(u,.06,-7.382,.971,.681,.036,teal);
  for(const s of [-1,1]){
    b(u+s*.239,.08,-7.356,.466,.644,.032,jade);
    b(u+s*.063,.349,-7.325,.021,.213,.042,mist);
    for(let j=0;j<4;j++)b(u+s*.239,.56+j*.027,-7.338,.266,.009,.007,teal);
  }
  // Socket rails and drain pan. Protect the slab under the wheel with a
  // jeweller's rubber mat with moulded ribs along the front edge.
  b(-2.329,.963,-7.561,.947,.008,.662,teal,china);
  for(let j=0;j<4;j++)b(-2.328,.971,-7.247-j*.019,.919,.004,.008,steel,china);
  b(-3.014,.965,-7.311,.414,.018,.147,steel);
  for(let j=0;j<8;j++){
    const r=.038-j*.0015,x=-3.193+j*.05;
    cyl(x,.983,-7.311,r,.056-j*.003,mist);
    cyl(x,1.037-j*.003,-7.311,r*.607,.004,ink);
  }
  f.mark('Repair bench',-3.318,-7.226,surface);
}
function vice(f,K){
  const x=-3.914,z=-7.365;
  const {b,o,cyl,disk,round}=kit(K,x,surface,z,-.14);
  cyl(0,0,0,.222,.036,ink);
  cyl(0,.034,0,.195,.031,steel);
  for(const s of [-1,1])cyl(.086*s,.023,0,.028,.028,alloy);
  round(0,.059,.026,.145,.132,.177,merlot);
  b(0,.122,-.084,.122,.064,.197,rust);
  b(0,.179,-.149,.151,.023,.105,mist);
  b(0,.103,.128,.104,.057,.217,steel);
  // Sliding jaw, bolted replaceable jaws, split rotating tommy bar.
  for(const s of [-1,1]){
    const v=.11+s*.051;
    round(0,.124,v+s*.016,.159,.118,.084,rust);
    b(0,.223,v,.181,.043,.066,steel);
    b(0,.24,v-s*.029,.172,.028,.018,alloy);
    for(const t of [-1,1])disk(.055*t,.241,v+s*.034,.014,.009,black);
  }
  disk(0,.135,.211,.075,.153,ink);
  disk(0,.135,.269,.059,.048,alloy);
  cyl(0,.019,.271,.014,.238,mist);
  for(const h of [.008,.251])cyl(0,h,.271,.025,.019,steel);
  f.mark('Bench vice',x,z+.108,surface+.255);
}
function toolWall(T){
  const {b,o,cyl,disk,round}=T;
  // Peg holes share a 50 mm pitch. The wall cleats run directly into the
  // rear lining instead of letting the backboard hover off the plaster.
  b(-3.362,1.119,-8.421,3.083,1.062,.112,walnut,wood,0,102);
  for(let j=0;j<3;j++){
    const u=-4.362+j;
    b(u,1.151,-8.355,.996,1,.033,shade([.218,.241,.229],.783+.049*j));
    o('trueGrid',u,1.151,-8.336,1,1,.01,black);
  }
  const pin=(x,y)=>{disk(x,y,-8.289,.014,.115,mist);disk(x,y,-8.227,.02,.013,steel);};
  // Spanners hang from their open box ends. The keyed line down the face
  // of each handle is stamped rather than an extra loose silhouette.
  for(let j=0;j<9;j++){
    const x=-4.737+j*.109,h=.389-.023*j;
    pin(x,2.076);
    o('trueKey',x,2.076-.913*h,-8.272,h,h,h,alloy);
    b(x,2.076-.631*h,-8.271+.014*h+.002,.012,h*.381,.007,shade(steel,.79));
  }
  for(let j=0;j<5;j++){
    const x=-3.701+j*.171,h=.291+.028*sin(j*2.7);
    pin(x,2.026);
    o('trueJaw',x,2.026-h*.682,-8.261,h,h,h,mist);
    o('trueGrips',x,2.026-h*.682,-8.261,h,h,h,[cobalt,rust,bottle,pumpkin,cobalt][j],china);
    disk(x,2.026-h*.078,-8.253,.028,.011,steel);
  }
  // T-handled hex drivers held in a slotted tray.
  b(-4.126,1.493,-8.272,1.243,.046,.161,umber,wood);
  for(let j=0;j<10;j++){
    const x=-4.679+j*.12,h=.279-.011*j;
    cyl(x,1.54-h,-8.239,.015,h+.063,mist);
    round(x,1.566,-8.239,.103,.037,.033,j<6?cobalt:ink,china);
    round(x-.021,1.539,-8.239,.026,.052,.029,j<6?cobalt:ink,china);
  }
  for(let j=0;j<3;j++){
    const x=-3.341+.121*j;
    b(x,1.259,-8.267,.024,.312,.024,honey,wood);
    round(x,1.232,-8.267,.045,.147,.041,[merlot,ink,jade][j],china);
    b(x,1.548,-8.269,.106,.059,.046,j?steel:cream,metal);
    b(x,1.398,-8.29,.066,.031,.115,steel);
  }
  // Coils of brake outer and a work ticket, pinned by the current job.
  for(let j=0;j<2;j++){
    const x=-2.789+j*.344,d=.289-.019*j;
    pin(x,2.026);
    for(let i=0;i<3;i++)o('trueCable',x,2.039-d,-8.296+.029*i,d,d,.186,
      j?shade(rust,1-.138*i):ink,china);
    b(x+.007,1.741+j*.018,-8.271,.053,.058,.104,j?paper:cobalt,linen);
  }
  b(-2.114,1.697,-8.292,.267,.382,.046,honey,wood);
  b(-2.114,1.71,-8.262,.244,.331,.018,paper,linen);
  b(-2.114,2.009,-8.248,.119,.058,.019,steel);
  for(let j=0;j<8;j++)b(-2.131,1.751+j*.029,-8.252,.154+.03*cos(j*2),.006,.006,j>5?merlot:steel,linen);
  b(-2.798,1.299,-8.259,.293,.293,.04,paper,linen);
  o('trueCable',-2.798,1.335,-8.232,.219,.219,.078,steel);
  o('trueKey',-2.798,1.376,-8.219,.137,.137,.177,merlot);
}

function stock(f,T){
  const {o,b,disk,cyl,round}=T;
  // Narrow parts pigeonholes stop short of the step to the uphill store.
  const x=-.948,z=-8.012;
  for(const side of [-1,1])for(const end of [-1,1]){
    b(x+side*.32,0,z+end*.341,.04,2.309,.041,teal,metal,0,97);
    b(x+side*.32,.005,z+end*.341,.069,.033,.073,steel);
  }
  for(const y of [.099,.521,.943,1.365,1.787,2.215]){
    b(x,y,z,.651,.039,.695,umber,wood);
    b(x,y-.014,z+.341,.653,.041,.029,bottle);
  }
  for(let j=0;j<2;j++){
    const y=.138+j*.422;
    b(x,y,z,.557,.31,.594,j?walnut:honey,linen);
    for(const i of [-1,1])b(x+i*.151,y+.002,z+.295,.039,.311,.015,paper,linen);
    b(x-.08,y+.158,z+.307,.263,.105,.013,cream,linen);
    for(let k=0;k<5;k++)b(x-.183+k*.021,y+.169,z+.315,.009,.07,.005,ink,linen);
  }
  for(let j=0;j<2;j++){
    const y=.982+j*.422;
    for(let k=0;k<2;k++){
      const X=x-.145+k*.29,C=[steel,merlot,bottle,steel][2*j+k];
      b(X,y,z+.048,.261,.028,.557,C);
      for(const side of [-1,1])b(X+.121*side,y+.027,z+.042,.019,.238,.548,C);
      b(X,y+.022,z-.227,.234,.217,.017,C);
      b(X,y+.021,z+.313,.234,.123,.023,C);
      for(let t=0;t<4;t++)o('trueWasher',X,y+.034+t*.036,z+.14,.18,.026,.18,ink,china);
      b(X,y+.052,z+.331,.163,.061,.015,paper,linen);
      b(X-.021,y+.077,z+.342,.08,.011,.008,C);
    }
  }
  for(let j=0;j<4;j++){
    const X=x-.226+j*.151;
    for(let k=0;k<2;k++){
      const Z=z+.163-.261*k;
      cyl(X,1.826,Z,.106,.261,[jade,teal,steel,merlot][j]);
      cyl(X,2.084,Z,.108,.018,mist);
      cyl(X,2.099,Z,.089,.052,ink,china);
      cyl(X,1.861,Z,.108,.15,j%2?cream:pumpkin,linen);
    }
  }
  f.mark('Hub stock',x,z+.31,1.48);
  // A single high stock shelf carries shallow tins, folded aprons and a
  // painted enamel department sign. Brake cables hang from its steel end.
  b(-3.39,2.192,-8.26,3.358,.067,.434,umber,wood,0,104);
  for(const u of [-4.938,-3.479,-1.857]){
    b(u,2.152,-8.224,.039,.043,.351,steel);
    b(u,2.021,-8.44,.042,.211,.072,steel);
  }
  b(-3.738,2.312,-8.391,2.04,.449,.161,bottle,metal,0,102);
  for(const s of [-1,1])b(-3.738,2.524+.186*s,-8.302,1.969,.012,.022,cream);
  letters('WHEEL');letters('ROOM');
  o('valeWHEEL',-4.122,2.42,-8.31,1.041,.208,.018,cream);
  o('valeROOM',-3.164,2.42,-8.309,.787,.208,.018,pumpkin);
  for(let i=0;i<3;i++){
    const X=-2.556+.274*i;
    for(let j=0;j<2+(i===1);j++){
      const y=2.26+j*.099;
      cyl(X,y,-8.252,.211,.091,[steel,jade,merlot][i]);
      cyl(X,y+.084,-8.252,.223,.013,mist);
      cyl(X,y+.024,-8.252,.213,.042,cream,linen);
    }
  }
  disk(-1.217,2.896,-8.261,.043,.426,steel);
  disk(-1.217,2.896,-8.048,.067,.044,honey,wood);
  for(let j=0;j<3;j++)
    o('trueCable',-1.217,2.308,-8.357+j*.091,.659,.64,.797,j===1?tan:black,china);
  for(let i=0;i<2;i++){
    b(-1.217,2.317+i*.577,-8.256,.087,.076,.302,i?ink:paper,linen);
  }
}
function worktop(T){
  const {b,o,cyl,round,disk}=T;
  // Angle-poise inspection lamp. Its shade is below the neck centreline.
  const x=-1.613,z=-7.889;
  cyl(x,surface,z,.189,.049,bottle);
  cyl(x,1.009,z,.127,.027,steel);
  o('trueNeck',x-.185,1.023,z,1,1,1,steel,metal,PI);
  cyl(x-.37,1.378,z,.066,.068,bottle);
  o('inShade',x-.37,1.276,z,.218,.146,.218,bottle,metal);
  cyl(x-.37,1.273,z,.201,.014,cream,china);
  // Counter gear. Oil on the left, parts in the shallow tray, old rag
  // by the vice, service notes and an enamel tea mug within reach.
  for(let i=0;i<5;i++){
    const x=-5.079+i*.121,z=-8.074-.096*(i%2),h=.126+(i%3)*.039;
    const c=[merlot,teal,shade(steel,.76),rust,black][i];
    cyl(x,surface,z,.092,h,c,china);
    cyl(x,surface+h,z,.053,.035,mist);
    cyl(x,surface+h+.03,z,.029,.048,i%2?jade:pumpkin,china);
    cyl(x,surface+.032,z,.094,.078,i%2?paper:pumpkin,linen);
  }
  b(-4.748,surface,-7.702,.416,.017,.238,steel);
  for(const s of [-1,1]){
    b(-4.748,surface+.016,-7.702+s*.116,.429,.041,.013,mist);
    b(-4.748+s*.209,surface+.016,-7.702,.013,.039,.217,mist);
  }
  for(let j=0;j<8;j++){
    o('trueWasher',-4.88+.088*(j%4),surface+.017,-7.742+.082*Math.floor(j/4),.066,.027,.066,j%5?steel:bronze);
  }
  // Small chain oil pump with a rigid angled delivery tube.
  cyl(-3.581,surface,-8.015,.141,.16,merlot);
  cyl(-3.581,1.118,-8.015,.15,.015,mist);
  cyl(-3.581,1.131,-8.015,.051,.071,steel);
  cyl(-3.581,1.197,-8.015,.017,.066,bronze,brass);
  b(-3.537,1.25,-8.015,.146,.014,.024,bronze,brass);
  b(-3.468,1.213,-8.015,.013,.045,.016,bronze,brass);
  b(-3.297,surface,-7.831,.264,.016,.398,umber,wood,.139);
  b(-3.295,surface+.016,-7.833,.246,.009,.373,paper,linen,.139);
  b(-3.315,surface+.024,-7.998,.131,.014,.041,steel,metal,.139);
  for(let j=0;j<7;j++){
    const t=-.11+j*.036;
    b(-3.296+t*.139,surface+.025,-7.837+t,.185-.028*sin(j),.003,.008,j===0?rust:ink,linen,.139);
  }
  b(-3.07,surface,-7.844,.017,.017,.225,pumpkin,wood,.22);
  for(let i=0;i<3;i++)o('inPillow',-4.278+i*.019,surface+i*.031,-7.791,.29,.06,.215,shade(rust,1-.131*i),linen,-.294+i*.212);
  o('inCup',-1.597,surface,-7.437,.119,.126,.119,paper,china);
  cyl(-1.597,1.071,-7.437,.107,.005,walnut,china);
  o('trueWasher',-1.597,1.077,-7.437,.122,.015,.122,cobalt,china);
  b(-1.529,1.002,-7.437,.048,.057,.015,paper,china);
}
