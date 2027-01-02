// Bedok consultation room photographs, True Medical. Screen curtain,
// drawer plinth and handwash return. https://www.truemedical.sg/locations
// HMI OneCare Jurong Point. Desk opposite the examination bay.
// https://www.hmimedical.com/clinics/hmi-onecare-clinic-jurong-point
// Cushion envelope 1900 × 650 mm and nominal surface 650 mm after
// https://rehabmart.com.sg/products/one-function-examination-couch-w-adjustable-back
// Lamp joints, reflector and handle after the MI 750 wall unit.
// https://boothmed.com/products/bovie-mi-750-led-exam-diagnostic-procedure-room-light
// Other dimensions are model estimates for this particular room.
import {lay,MESH} from '../meshes.js';
import {quad,tube,skin} from './under-base.js';
import {wood,metal,brass,china,linen,stone,glow,ink,bronze,paper,steel,shade} from './room-kit.js';

const {PI,sin,cos,hypot}=Math;
const forest=[.026,.128,.092],lagoon=[.045,.234,.193],fern=[.197,.38,.28],ivory=[.855,.799,.674],
  biscuit=[.602,.487,.33],birch=[.51,.294,.144],teak=[.315,.162,.076],clay=[.696,.271,.13],
  cream=[.78,.754,.663],aluminium=[.441,.47,.452],shadow=[.057,.081,.076],milk=[.878,.868,.81];

// Static curved parts share a draw by fixture and finish. Retain the tight
// local box, including the rotated headrest and lamp, for the near pass.
const parts=[];
function part(name,F,c,m=metal){
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(v=>-v);
  for(const {P} of F)for(const p of P)for(let j=0;j<3;j++){
    lo[j]=Math.min(lo[j],p[j]); hi[j]=Math.max(hi[j],p[j]);
  }
  const dims=hi.map((v,i)=>v-lo[i]),base=lo.map((v,i)=>i===1?v:v+dims[i]/2);
  for(const face of F){
    const refs=new Map();
    face.P=face.P.map(p=>{
      if(!refs.has(p))refs.set(p,p.map((v,i)=>(v-base[i])/dims[i]));
      return refs.get(p);
    });
    face.N=face.N.map(n=>{
      const v=n.map((q,i)=>q*dims[i]),l=hypot(...v)||1;
      return v.map(q=>q/l);
    });
  }
  const mesh='inMeranti'+name;
  lay(mesh,F);
  parts.push([mesh,base,dims,c,m]);
}
const sample=(n,fn)=>Array.from({length:n},(_,j)=>fn(j*2*PI/n,j));
const add=(a,b,k=1)=>a.map((x,i)=>x+b[i]*k);
const up=[0,1,0];
function cap(F,row,n){
  for(let i=2;i<row.length;i++)quad(F,[row[0],row[i-1],row[i],row[i]],n);
}
// Soft upholstery, piped at the edge, tilted about its transverse pivot.
function pad(F,x,y,z,W,H,D,a,r,welt){
  const axis=[0,cos(a),sin(a)],place=(u,h,v)=>[x+u,y+cos(a)*h-sin(a)*v,z+sin(a)*h+cos(a)*v];
  const rim=(e,h)=>sample(24,(t,j)=>{
    const q=Math.floor(j/6),angle=q*PI/2+(j%6)*PI/10,k=(q+.5)*PI/2;
    return place(Math.sign(sin(k))*(W/2-r)+(r-e)*sin(angle),h,
      Math.sign(cos(k))*(D/2-r)+(r-e)*cos(angle));
  });
  const p=H*.218,G=[[p,0],[p*.31,.24*p],[0,p],[0,H-p],[p*.31,H-.24*p],[p,H]];
  const grid=G.map(([e,h])=>rim(e,h));
  skin(F,grid,G.map(([,h])=>place(0,h,0)));
  cap(F,grid[0],axis.map(x=>-x));cap(F,grid[5],axis);
  if(welt){
    const line=rim(-.001,H-p);
    tube(welt,[...line,line[0]],.0029,5,true);
  }
}

// More fabric gathers near the window. The top seam and carrier pins share
// these stations, so every crest remains directly below its own runner.
const pleats=12,sections=pleats*8;
function screenFold(t,h){
  const g=1-h/3.161,a=2*PI*pleats*t;
  const u=-5.741+(1.316+.026*g)*t*(.694+.306*t);
  const y=h+.01*g*sin(8*PI*t)-.002*(1-g)*(1-cos(a));
  const v=-3.526+(.035-.013*t)*sin(a+.43*g)+.009*g*cos(4*PI*t);
  return [u,y,v];
}

function couchForms(){
  const vinyl=[],welts=[],head=[],frame=[];
  pad(vinyl,-5.381,.553,-4.242,.65,.097,1.264,0,.057,welts);
  const a=.388;
  pad(vinyl,-5.381,.553+.312*sin(a),-4.919-.312*cos(a),.65,.097,.624,a,.055,welts);
  pad(head,-5.381,.553+.443*sin(a)+.1*cos(a),-4.919-.443*cos(a)+.1*sin(a),.449,.096,.212,a,.057);
  for(const s of [-1,1]){
    const x=-5.381+s*.239;
    tube(frame,[[x,.532,-5.249],[x,.674,-5.264],[x,.731,-5.318]],.014,8);
    tube(frame,[[x,.54,-4.903],[x,.762,-5.444]],.017,8);
  }
  // Narrow tubular assist rail on the window side of the table.
  tube(frame,[[-5.739,.523,-3.917],[-5.739,.765,-3.917],[-5.739,.799,-3.954],
    [-5.739,.8,-4.511],[-5.739,.759,-4.555],[-5.739,.523,-4.555]],.014,8);
  for(let j=0;j<3;j++){
    const y=.156+.124*j;
    for(const v of [-4.09,-4.996])tube(frame,[[-5.089,y,v-.081],[-5.051,y,v-.081],
      [-5.044,y,v-.071],[-5.044,y,v+.071],[-5.051,y,v+.081],[-5.089,y,v+.081]],.007,7);
  }
  part('Couch',vinyl,forest,linen);part('Piping',welts,fern,linen);
  part('Head',head,ivory,linen);part('Rail',frame,aluminium);
  // Screen drawn across the foot end, leaving access from the aisle.
  const curtain=[],hem=[];
  const rows=[.151,.189,.208,.224,.246,.803,1.662,2.823,3.077,3.161];
  const fold=(i,h)=>screenFold(i/sections,h);
  for(let j=1;j<rows.length;j++)for(let i=0;i<sections;i++){
    const P=[fold(i,rows[j]),fold(i+1,rows[j]),fold(i+1,rows[j-1]),fold(i,rows[j-1])],F=j===2||j===4||j===9?hem:curtain;
    for(const s of [-1,1])quad(F,P,[0,0,s]);
  }
  part('Screen',curtain,biscuit,linen);part('Hem',hem,clay,linen);
}

function lampForms(){
  const arms=[],pivots=[],reflector=[],lens=[];
  const A=[-5.386,2.209,-6.051],B=[-4.682,2.209,-5.597],C=[-4.682,1.886,-4.706],D=[-5.033,1.81,-4.53];
  tube(arms,[A,B],.033,10);
  for(const s of [-1,1])tube(arms,[add(B,up,s*.042),add(C,up,s*.042)],.019,8);
  tube(pivots,[add(A,up,-.122),add(A,up,.122)],.065,14);
  for(const p of [B,C]){
    tube(arms,[add(p,[1,0,0],-.064),add(p,[1,0,0],.064)],.079,14);
    tube(pivots,[add(p,[1,0,0],-.071),add(p,[1,0,0],.071)],.053,14);
    const ring=sample(14,a=>add(p,[.071,.053*sin(a),.053*cos(a)]));
    cap(pivots,ring,[1,0,0]);
  }
  tube(arms,[C,[-4.823,1.824,-4.588],D],.027,10);
  // Tilt the light towards the couch. A dark well keeps the individual
  // reflectors legible at ordinary eye height.
  const a=.78,n=[0,-cos(a),sin(a)],at=(u,v,h)=>[D[0]+u,D[1]+v*sin(a)+h*n[1],D[2]+v*cos(a)+h*n[2]];
  function turn(F,u,v,profile,m){
    const rows=profile.map(([r,h])=>sample(m,t=>at(u+r*sin(t),v+r*cos(t),h)));
    skin(F,rows,profile.map(([,h])=>at(u,v,h)));
    cap(F,rows[0],n.map(k=>-k));cap(F,rows[rows.length-1],n);
  }
  turn(arms,0,0,[[.061,-.058],[.143,-.03],[.187,.008],[.184,.041],[.174,.051]],28);
  turn(reflector,0,0,[[.16,.051],[.161,.061]],28);
  for(let j=0;j<9;j++){
    const t=j*2*PI/9,u=.113*sin(t),v=.113*cos(t);
    turn(arms,u,v,[[.034,.061],[.03,.068]],10);
    turn(lens,u,v,[[.025,.068],[.021,.072]],10);
  }
  turn(pivots,0,0,[[.048,.061],[.048,.078],[.021,.089],[.016,.188],[.022,.191],[.02,.202]],14);
  part('Lamp',arms,milk);part('Pivots',pivots,steel);
  part('Optics',reflector,ink);part('Lenses',lens,[.763,.9,.987],glow);
}
function couch(K){
  const {b,cyl,emit}=K;
  b(-5.403,0,-4.555,.534,.08,1.694,shadow);
  b(-5.404,.08,-4.555,.59,.431,1.817,birch);
  for(let i=0;i<3;i++)for(const z of [-4.09,-4.996]){
    b(-5.095,.101+i*.124,z,.036,.116,.879,shade(cream,.986+i*.022));
    b(-5.074,.119+i*.124,z+.325,.008,.041,.098,lagoon,metal);
  }
  b(-5.387,.511,-4.555,.647,.042,1.894,aluminium,metal);
  b(-5.387,.483,-4.555,.632,.025,1.861,forest,metal);
  b(-5.386,2.017,-6.185,.284,.381,.044,steel,metal);
  b(-5.386,2.033,-6.131,.257,.353,.068,cream,metal);
  b(-5.386,2.109,-6.079,.144,.211,.063,milk,metal);
  b(-5.386,2.325,-6.052,.139,.018,.135,steel,metal);
  b(-5.386,2.077,-6.052,.125,.014,.125,steel,metal);
  // Ceiling rail and individually hooked folds. Leave the entire chair bay open.
  b(-4.874,3.17,-3.526,1.766,.026,.047,aluminium,metal);
  b(-3.994,3.17,-4.799,.047,.026,2.493,aluminium,metal);
  for(const x of [-5.703,-4.089])cyl(x,3.196,-3.526,.017,.094,steel);
  for(const v of [-4.19,-5.89])cyl(-3.994,3.196,v,.017,.094,steel);
  for(let j=0;j<=pleats;j++){
    const [u,y,v]=screenFold(j/pleats,3.161);
    // Only the original seven pins take seeds from the furnishings stream.
    emit('cyl',u,y-.003,v,.012,3.17-y+.003,.012,steel,metal,0,j<7?undefined:.518,62);
  }
  // Low non-slip step at the foot end.
  for(const x of [-4.90,-4.654])for(const v of [-4.247,-3.866]){
    cyl(x,0,v,.046,.029,ink);cyl(x,.029,v,.027,.14,aluminium);
  }
  b(-4.777,.169,-4.056,.322,.035,.459,aluminium,metal);
  b(-4.777,.204,-4.056,.301,.009,.434,ink,metal);
  for(let i=0;i<10;i++)b(-4.777,.213,-4.24+i*.041,.288,.004,.009,steel,metal);
}

function chairForms(){
  const frame=[],cloth=[],trim=[],chromed=[],seat=[];
  const x=-4.511,z=-3.038;
  pad(cloth,x,.375,z,.531,.106,.508,0,.09,trim);
  pad(cloth,x,.781,z-.272,.483,.077,.554,1.426,.102,trim);
  // Five splayed feet. The central gas lift, casters and swivel sit below.
  for(let j=0;j<5;j++){
    const t=j*PI*.4;
    const P=(r,h)=>[x+r*sin(t),h,z+r*cos(t)];
    tube(frame,[P(.033,.146),P(.186,.113),P(.3,.082),P(.3,.052)],.021,7);
  }
  for(const s of [-1,1]){
    tube(frame,[[x+s*.254,.436,z-.104],[x+s*.267,.609,z-.104],[x+s*.267,.657,z-.079],[x+s*.267,.657,z+.103]],.014,7);
    const u=x+s*.207;
    tube(chromed,[[u,.806,-1.434],[u,.069,-1.433],[u,.019,-1.473],[u,.019,-1.832],[u,.056,-1.862],[u,.403,-1.862]],.014,8);
  }
  tube(frame,[[x,.338,z],[x,.337,z-.266],[x,.384,z-.312],[x,.67,z-.317]],.035,8);
  pad(seat,x,.384,-1.671,.493,.074,.461,0,.063);
  pad(seat,x,.674,-1.466,.489,.061,.325,-1.485,.058);
  part('Swivel',frame,shadow);part('Weave',cloth,lagoon,linen);part('Edging',trim,forest,linen);
  part('Sled',chromed,aluminium);part('Visitor',seat,clay,linen);
}

function desk(K){
  const {b,cyl,pick,emit}=K,x=-4.511,z=-3.038;
  for(let j=0;j<5;j++){
    const a=j*.4*PI;
    emit('inStool',x+.3*sin(a),0,z+.3*cos(a),.069,.062,.048,ink,metal,a);
  }
  cyl(x,.109,z,.084,.198,ink);cyl(x,.215,z,.049,.15,aluminium);
  cyl(x,.339,z,.21,.036,shadow);
  for(const s of [-1,1])emit('inSeat',x+s*.267,.655,z,.061,.031,.262,ink,metal);
  const X=-4.857,Z=-2.301;
  b(X,.715,Z,1.721,.049,.669,birch);
  b(X,.764,Z,1.708,.008,.662,cream,stone);
  b(X,.671,Z,1.628,.044,.591,aluminium,metal);
  b(-4.091,0,Z,.07,.671,.586,forest);
  b(-5.461,0,Z,.384,.066,.486,shadow,metal);
  b(-5.461,.066,Z,.449,.605,.549,teak);
  for(let i=0;i<3;i++){
    b(-5.461,.093+i*.187,Z-.288,.423,.179,.029,birch);
    b(-5.461,.216+i*.187,Z-.314,.134,.021,.032,aluminium,metal);
  }
  b(-4.673,.245,-2.048,1.17,.426,.047,forest);
  // Screen is turned toward the clinician. No patient names or borrowed UI.
  const u=-4.457;
  b(u,.772,-2.157,.202,.024,.174,steel,metal);
  b(u,.795,-2.113,.047,.292,.052,shadow,metal);
  b(u,.904,-2.174,.529,.321,.039,ink,metal);
  b(u,.966,-2.147,.243,.186,.031,shadow,metal);
  for(let i=0;i<8;i++)b(u-.116,.989+i*.015,-2.129,.061,.005,.008,ink,metal);
  b(u,.921,-2.196,.496,.283,.008,[.023,.132,.135],metal);
  b(u+.135,.94,-2.201,.188,.241,.003,cream,metal);
  for(let i=0;i<6;i++){
    b(u+.138,1.124-i*.03,-2.204,.152,.007,.004,i?steel:clay,metal);
    b(u-.126,.958+i*.035,-2.203,.2-i*.023,.01,.004,fern,metal);
  }
  b(u-.1,1.157,-2.204,.217,.017,.005,ivory,linen);
  b(-4.623,.772,-2.492,.381,.017,.125,steel,metal);
  for(let i=0;i<14;i++)for(let j=0;j<4;j++)
    b(-4.792+i*.026,.789,-2.529+j*.025,.021,.005,.02,ink,metal);
  emit('inSeat',-4.933,.772,-2.486,.066,.038,.109,aluminium,metal);
  // Sample sleeves and a bound notebook with a turned page corner.
  b(-5.345,.772,-2.462,.372,.017,.244,forest,linen);
  for(const s of [-1,1]){
    b(-5.345+s*.089,.789,-2.462,.173,.018,.229,paper,linen);
    for(let i=0;i<4;i++)b(-5.345+s*.089,.807,-2.516+.035*i,.138,.0018,.003,biscuit,linen);
  }
  b(-5.573,.772,-2.419,.014,.014,.197,ink,metal,.123);
  cyl(-5.114,.772,-2.139,.098,.124,birch,wood);
  for(let i=0;i<6;i++)cyl(-5.114+.028*cos(i*PI/3),.871,-2.139+.028*sin(i*PI/3),.012,.074+i*.009,pick([clay,shadow,ivory]));
  for(let i=0;i<7;i++){
    const t=-5.625+i*.058,a=pick([forest,shadow,clay,ivory,fern]);
    b(t,.772,-2.148,.052,.298,.211,a,linen);
    b(t,.887,-2.255,.039,.113,.007,paper,linen);
    b(t,.807,-2.255,.029,.009,.008,steel,metal);
  }
}

function washForms(){
  const basin=[],taps=[],leads=[];
  const xyz=(r,h,t)=>[-3.354+.306*r*sin(t),.862+h,-5.852+.204*r*cos(t)];
  const profile=[[.719,0],[.884,.042],[1,.129],[.981,.152],[.917,.157],[.869,.135],[.774,.068],[.581,.042],[.069,.021]];
  for(let i=0;i<24;i++)for(let j=1;j<profile.length;j++){
    const t=i*PI/12,u=(i+1)*PI/12,[r,h]=profile[j-1],[R,H]=profile[j];
    const n=(H-h);
    quad(basin,[xyz(r,h,t),xyz(r,h,u),xyz(R,H,u),xyz(R,H,t)],[n*sin(t),r-R,n*cos(t)]);
  }
  tube(taps,[[-3.354,.85,-6.104],[-3.354,1.226,-6.104],[-3.354,1.262,-6.083],
    [-3.354,1.273,-6.049],[-3.354,1.273,-5.911],[-3.354,1.26,-5.885],[-3.354,1.232,-5.88]],.018,10);
  tube(taps,[[-3.354,1.017,-6.104],[-3.264,1.017,-6.104],[-3.213,1.043,-6.073]],.012,7);
  // Tethered handles on a wall set. The two leads have different slack.
  for(const [j,x] of [-4.594,-4.402].entries()){
    const y=1.154+j*.057;
    tube(leads,[[x,1.39,-5.972],[x-.018,1.292,-5.904],[x-.059,y+.031,-5.91],
      [x-.099,y,-5.926],[x-.143,y+.044,-5.963],[x-.142,1.261,-5.993],[x-.079,1.381,-6.034]],.007,6);
  }
  part('Basin',basin,milk,china);part('Mixer',taps,aluminium);part('Cords',leads,ink);
}

function wash(K){
  const {b,cyl,emit,lit,pick}=K,x=-3.388;
  // Continuous reveal returns the carcass to the back wall. The taps
  // project from the splashback instead of passing through its face.
  b(x,0,-6.176,2.954,2.713,.062,birch,wood);
  b(x,0,-5.878,2.811,.114,.485,shadow,metal);
  b(x,.114,-5.868,2.914,.695,.551,forest);
  b(x,.809,-5.865,2.982,.053,.594,cream,stone);
  b(x,.862,-6.151,2.949,.922,.036,fern,stone);
  for(let i=0;i<6;i++){
    const u=x+.48*(i-2.5);
    const n=i===0||i===5?3:1;
    for(let j=0;j<n;j++){
      const y=.134+.668*j/n;
      b(u,y,-5.582,.471,.668/n-.009,.032,i===2||i===3?forest:lagoon);
      b(u,y+.668/n-.066,-5.556,.174,.018,.035,bronze,brass);
    }
  }
  cyl(-3.354,.862,-5.852,.054,.022,steel);cyl(-3.354,.884,-5.852,.027,.003,ink);
  cyl(-3.354,.862,-6.104,.065,.034,aluminium);
  cyl(-3.354,1.214,-5.88,.044,.022,steel);
  // Shallow upper cupboards with recessed stock shelf and valance.
  b(x,1.801,-6.137,2.96,.884,.043,teak);
  for(let i=0;i<3;i++)b(x,1.756+i*.456,-5.983,2.96,.044,.356,birch);
  for(let i=0;i<4;i++)b(x+.969*(i-1.5),1.8,-5.987,.036,.868,.338,teak);
  for(const k of [-1,1])for(const s of [-1,1]){
    const u=x+k*.968+s*.236;
    b(u,1.804,-5.792,.463,.858,.033,cream);
    b(u-s*.169,1.882,-5.761,.021,.123,.032,aluminium,metal);
  }
  b(x,1.733,-5.918,2.801,.026,.048,steel,metal);
  lit(x,1.723,-5.919,2.763,.012,.032,[1,.826,.61],1.57);
  for(let i=0;i<5;i++){
    const u=x-.344+i*.172;
    if(i<3){
      cyl(u,1.8,-5.994,.129,.223,milk,china);
      cyl(u,2.023,-5.994,.137,.029,forest);
      cyl(u,1.881,-5.994,.131,.059,i===1?clay:fern,linen);
    }else for(let j=0;j<3;j++)
      emit('inSeat',u,1.801+j*.066,-5.981,.163,.064,.263,ivory,linen);
    const c=pick([ivory,clay,biscuit,fern]);
    b(u,2.256,-5.996,.162,.273,.206,c,linen);
    b(u,2.373,-5.888,.12,.092,.009,milk,linen);
    b(u,2.433,-5.882,.091,.008,.005,steel,linen);
  }
  // Mounted examination set and a folded supply stack clear of the sink.
  b(-4.522,1.364,-6.078,.481,.301,.105,ivory,metal);
  for(const u of [-4.594,-4.402]){
    b(u,1.437,-6.004,.096,.092,.071,steel,metal);
    cyl(u,1.391,-5.972,.048,.164,ink);
    cyl(u,1.482,-5.972,.05,.048,aluminium);
    cyl(u,1.55,-5.972,.071,.062,shadow);
    emit('inSeat',u,1.562,-5.935,.051,.042,.03,steel,metal);
  }
  b(-3.889,1.183,-6.067,.158,.327,.135,ivory,china);
  b(-3.889,1.259,-5.994,.035,.142,.018,lagoon,china);
  b(-3.889,1.157,-6.031,.063,.029,.054,steel,metal);
  for(let j=0;j<4;j++)emit('inSeat',-4.443,.862+j*.061,-5.852,.43,.061,.315,j===2?fern:ivory,linen);
  // Paper dispenser and divided tray with thread-capped sample jars.
  b(-2.451,1.269,-6.06,.406,.31,.147,cream,china);
  b(-2.451,1.284,-5.98,.322,.044,.022,steel,metal);
  b(-2.451,1.172,-5.964,.247,.133,.012,milk,linen);
  b(-2.34,.862,-5.887,.62,.026,.378,steel,metal);
  for(const s of [-1,1]){
    b(-2.34+s*.303,.888,-5.887,.013,.044,.378,aluminium,metal);
    b(-2.34,.888,-5.887+s*.182,.588,.044,.014,aluminium,metal);
    for(let i=0;i<4;i++){
      const u=-2.55+i*.141,v=-5.887+s*.089;
      const h=s<0?.204:.127;
      cyl(u,.888,v,.111,h,cream,china);
      cyl(u,.91,v,.114,.047,i%2?paper:fern,linen);
      cyl(u,.888+h,v,.119,.024,i%3?forest:clay);
    }
  }
}

export function consultation(K,f){
  if(!MESH.inMerantiCouch){
    couchForms();lampForms();chairForms();washForms();
  }
  for(const [name,origin,dims,c,m] of parts)
    K.emit(name,...origin,...dims,c,m,0,m===glow?1.71:.518,62);
  couch(K);desk(K);wash(K);finishing(K);
  f.mark('examination couch',-5.381,-4.242,.65);
  f.mark('exam light',-5.033,-4.53,1.81);
  f.mark('consultation desk',-4.857,-2.301,.772);
  f.mark('handwash basin',-3.354,-5.852,1.019);
}

// Framed paperwork above the return and closed binders on the consult side,
// after https://www.alldermamed.com/about-1 . The seals and document marks
// are original, with no personal identifiers or borrowed lettering.
function finishing(K){
  const {b,emit}=K;
  for(const [j,x] of [-5.412,-4.878,-4.344].entries()){
    const bottom=j===1?1.596:1.636;
    b(x,bottom,-1.39,.456,.548,.06,teak);
    b(x,bottom+.018,-1.424,.42,.512,.012,ivory,linen);
    b(x,bottom+.052,-1.433,.327,.437,.01,j===1?paper:[.832,.707,.467],linen);
    b(x,bottom+.068,-1.439,.303,.004,.003,bronze,brass);
    b(x,bottom+.471,-1.439,.303,.004,.003,bronze,brass);
    for(const s of [-1,1])b(x+s*.15,bottom+.072,-1.439,.003,.399,.003,bronze,brass);
    b(x,bottom+.369,-1.44,.172,.016,.004,forest,linen);
    b(x,bottom+.398,-1.44,.033,.039,.004,fern,linen);
    for(let i=0;i<6;i++)b(x,bottom+.329-.026*i,-1.44,.231-.021*((j+i)%3),.005,.004,steel,linen);
    b(x+.049,bottom+.115,-1.44,.121,.004,.004,teak,linen);
    const tag='inMerantiSeal';
    if(!MESH[tag]){
      const F=[];
      const rim=sample(24,(t,i)=>[sin(t)*(i%2?.49:.433),.5+cos(t)*(i%2?.49:.433),0]),centre=[0,.5,0];
      for(let i=0;i<24;i++)quad(F,[rim[i],rim[(i+1)%24],centre,centre],[0,0,-1]);
      lay(tag,F);
    }
    emit(tag,x-.084,bottom+.091,-1.446,.061,.061,.003,j?clay:bronze,brass,0,.451,62);
  }
  // Low service raceway on the solid wall below the privacy glass. Valves
  // and corded fittings stay off the glazing and behind the couch edge.
  b(-5.756,1.095,-4.595,.066,.166,1.841,ivory,metal);
  for(const y of [1.102,1.229])b(-5.719,y,-4.595,.011,.014,1.795,aluminium,metal);
  for(const v of [-3.847,-3.971,-4.976,-5.104]){
    b(-5.705,1.127,v,.037,.091,.108,milk,china);
    for(const s of [-1,1])b(-5.683,1.154,v+s*.022,.009,.007,.015,shadow,metal);
    b(-5.683,1.175,v,.009,.019,.007,shadow,metal);
    b(-5.684,1.201,v+.034,.008,.008,.013,clay,linen);
  }
  b(-5.699,1.119,-5.334,.051,.105,.169,lagoon,metal);
  b(-5.671,1.138,-5.366,.011,.054,.071,milk,china);
  b(-5.671,1.155,-5.296,.011,.022,.019,bronze,brass);
  // Light switch and privacy control beside the desk, clear of the door.
  b(-4.089,1.09,-1.382,.126,.181,.041,milk,china);
  for(const s of [-1,1])b(-4.089+s*.025,1.122,-1.409,.04,.095,.019,steel,metal);
  // Insets on the three sorted drawers. Bevel strip below the worktop and a
  // packet of spare hand towels by the sink.
  for(const v of [-4.09,-4.996])for(let j=0;j<3;j++){
    b(-5.068,.127+j*.124,v+.325,.005,.024,.077,paper,linen);
    b(-5.064,.139+j*.124,v+.325,.003,.004,.047,steel,linen);
  }
  b(-3.388,.783,-5.569,2.872,.012,.054,shadow,metal);
  for(const u of [-4.588,-2.188])for(let j=0;j<3;j++){
    b(u-.143,.227+j*.22267,-5.562,.119,.054,.011,ivory,linen);
    b(u-.174,.24+j*.22267,-5.554,.021,.026,.006,j===0?clay:fern,linen);
    b(u-.119,.256+j*.22267,-5.554,.053,.005,.006,steel,linen);
  }
  const u=-3.925;
  for(let j=0;j<3;j++){
    b(u,.862+j*.056,-5.836,.236,.053,.183,shade(biscuit,1.04-.07*j),linen);
    b(u-.019,.869+j*.056,-5.741,.14,.033,.009,ivory,linen);
    b(u+.032,.882+j*.056,-5.734,.02,.009,.006,forest,linen);
  }
  // Reference cards on the far end of the station.
  b(-4.134,.772,-2.115,.135,.017,.166,forest,metal);
  b(-4.134,.789,-2.076,.111,.113,.022,fern,linen);
  b(-4.135,.789,-2.09,.109,.109,.006,milk,linen);
  b(-4.136,.86,-2.096,.076,.021,.007,clay,linen);
  b(-4.136,.79,-2.116,.111,.019,.013,aluminium,metal);
}
