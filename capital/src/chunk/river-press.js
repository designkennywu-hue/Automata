// Singapore garment care. On-form finishing and the tubular shirt rail
// from Laundry Cares, suspended wall fan and colour-sorted notions from
// Lee Hua in Yishun, pad and hose after a commercial vacuum table.
// https://www.laundrycares.com/laundry-ironing-service/
// https://wherecrowded.sg/at/place/lee-hua-tailor-laundry-services
// https://www.fajtradingllc.com/products/oshima-vacuum-ironing-table-with-arms-opb-778i
// This is an original layout in metres, facing the service counter on +Z.
import {MESH,lay} from '../meshes.js';
import {skin,tube,quad,box} from './under-base.js';
import {metal,wood,linen,china,glow,ink,steel,mist,shade} from './room-kit.js';

const {sin,cos,PI}=Math, navy=[.026,.071,.134],silver=[.426,.485,.496],
  ivory=[.792,.807,.731],pad=[.023,.289,.483],sea=[.017,.369,.327],
  red=[.619,.074,.043],gold=[.836,.431,.05],rose=[.521,.167,.186],
  sky=[.304,.521,.678],cream=[.821,.66,.438],coffee=[.194,.106,.061],
  plum=[.203,.069,.126],violet=[.31,.249,.424],black=[.012,.019,.027];
const row=(n,fn)=>Array.from({length:n},(_,i)=>fn(i,2*PI*i/n));
const soft=(v,k)=>Math.sign(v)*Math.abs(v)**k;

// Rolled edges and soft rectangular sections, with rounded sleeves
// separate from the body. Garments have no hard caps across the hems.
function section(F,n,rows,k=.66,cap=true){
  const centres=[],rings=rows.map(([y,w,d,x=0,z=0])=>{
    centres.push([x,y,z]);
    return row(n,(_,a)=>[x+w*soft(sin(a),k),y,z+d*soft(cos(a),k)]);
  });
  skin(F,rings,centres);
  if(cap)for(const i of [0,rings.length-1])for(let j=0;j<n;j++){
    const R=rings[i],p=centres[i];
    quad(F,[R[j],R[(j+1)%n],p,p],[0,i?1:-1,0]);
  }
}
function patterns(){
  if(MESH.riverShirt)return;
  for(const cut of ['Shirt','Dress','Jacket']){
    const F=[],shirt=cut==='Shirt',skirt=cut==='Dress';
    const sections=skirt?[[0,.462,.44],[.43,.317,.39],[.653,.258,.326],
      [.842,.346,.459],[.921,.342,.384],[.97,.116,.226]]:
      [[0,.354,.353],[.058,.359,.412],[.49,.311,.31],[.768,.347,.448],[.866,.368,.36],[.967,.126,.279]];
    const rings=sections.map(([y,w,d],j)=>row(16,(i,a)=>{
      const fold=(1-y)*sin(5*a+y)*.091,hem=shirt?.012+.042*sin(a)**2:.007;
      return [w*soft(sin(a),.563),y+(j===0?hem:0),d*soft(cos(a),.615)+fold];
    }));
    skin(F,rings,sections.map(([y])=>[0,y,0]));
    for(const s of [-1,1]){
      const h=skirt?.628:shirt?.194:.088;
      section(F,8,[[h,.066,.211,s*.434,.097],[h+.064,.072,.222,s*.438,.109],
        [.729,.087,.258,s*.394,-.026],[.86,.077,.253,s*.375],[.91,.062,.16,s*.263]]);
    }
    section(F,10,[[.953,.129,.286],[.985,.121,.327],[1,.121,.281]],.76,false);
    lay('river'+cut,F);
  }
  const trim=[],placket=[],revers=[],stripe=[];
  for(const s of [-1,1]){
    quad(trim,[[0,.956,.323],[s*.116,.995,.273],[s*.174,.925,.362],[s*.069,.857,.449]],[0,0,1]);
    const p=[.013*s,.418,.416],q=[s*.176,.79,.481],v=[s*.146,.846,.451];
    quad(revers,[p,[s*.231,.759,.468],q,v],[0,0,1]);
    quad(revers,[p,v,[s*.214,.841,.428],[s*.103,.971,.291]],[0,0,1]);
    quad(revers,[[s*.117,.207,.427],[s*.293,.223,.383],[s*.291,.259,.37],[s*.114,.248,.409]],[0,0,1]);
    box(trim,s*.436-.059,.211,.294,s*.436+.059,.23,.348);
  }
  for(const [lo,hi,y,Y] of [[.424,.341,.061,.489],[.341,.472,.489,.773],[.472,.34,.773,.956]]){
    quad(placket,[[-.019,y,lo],[.019,y,lo],[.019,Y,hi],[-.019,Y,hi]],[0,0,1]);
  }
  for(let j=0;j<5;j++){
    const y=.224+j*.133,z=y<.49?.435-.177*y:.352+(y-.49)*.457;
    box(placket,-.01,y,z,.01,y+.014,z+.037);
  }
  for(let j=0;j<6;j++){
    const y=.228+j*.099,z=y<.49?.435-.177*y:.352+(y-.49)*.457;
    for(const s of [-1,1])quad(stripe,[[s*.029,y,z],[s*.297,y,z-.069],
      [s*.298,y+.016,z-.069],[s*.029,y+.016,z]],[0,0,1]);
  }
  lay('riverCollar',trim);lay('riverBand',placket);lay('riverLapels',revers);lay('riverStripe',stripe);
  const hook=[],bar=[];
  tube(hook,[[0,0,0],[0,.069,0],[0,.084,-.021],[0,.105,-.033],
    [0,.124,-.025],[0,.136,0],[0,.125,.023],[0,.105,.031]],.0041,5);
  tube(bar,[[-.217,-.103,0],[-.208,-.067,0],[-.057,-.011,0],[0,0,0],
    [.057,-.011,0],[.208,-.067,0],[.217,-.103,0],[-.217,-.103,0]],.0074,6,true);
  lay('riverHook',hook);lay('riverHanger',bar);
  const fold=[];
  section(fold,12,[[0,.449,.441],[.191,.494,.481],[.746,.499,.5],[1,.431,.449]],.415);
  lay('riverFold',fold);
  const board=[],shoe=[];
  // The pressing buck has a narrow nose, parallel padded sides and a
  // broad square heel to support an iron pad.
  for(const [G,P] of [[board,[[-.5,.12],[-.408,.296],[-.201,.452],[.23,.489],[.487,.475]]],
    [shoe,[[-.496,.033],[-.287,.244],[.026,.436],[.411,.497],[.491,.399]]]]){
    const outline=[...P,...P.slice().reverse().map(([x,z])=>[x,-z])];
    const rings=[[0,.981],[.218,1],[.817,.99],[1,.958]].map(([y,r])=>outline.map(([x,z])=>[x*r,y,z*r]));
    skin(G,rings,[[0,0,0],[0,.218,0],[0,.817,0],[0,1,0]]);
    for(const i of [0,3])for(let j=0;j<outline.length;j++){
      const a=rings[i],p=[0,i?1:0,0];
      quad(G,[a[j],a[(j+1)%a.length],p,p],[0,i?1:-1,0]);
    }
  }
  lay('riverBuck',board);lay('riverSole',shoe);
  const hose=[],pipe=[],press=[],checks=[];
  tube(hose,[[0,.812,0],[.065,.952,.002],[.145,1.34,-.008],[.132,1.76,-.061],
    [.066,1.899,-.126],[-.071,1.932,-.264],[-.199,1.868,-.362],
    [-.251,1.612,-.401],[-.226,1.247,-.34],[-.186,1.134,-.228],[-.095,1.058,-.14]],.014,7);
  tube(pipe,[[0,.528,0],[.209,.634,0],[.329,.936,-.079],[.311,1.253,-.161],
    [.202,1.481,-.188],[.09,1.493,-.212]],.019,6);
  lay('riverFlex',hose);lay('riverAir',pipe);
  const path=[[.303,-.245],[.308,.031],[.302,.201],[.292,.238],[.255,.264],[.143,.28],[.011,.311]];
  const p=(u,j,dy=0)=>{
    const [y,z]=path[j],k=(1-y/.32);
    return [u,y+.008*k*cos(27*u)+dy,z+.022*k*cos(17*u+j*.396)+dy];
  };
  for(let i=0;i<14;i++)for(let j=0;j<path.length-1;j++){
    const a=i*.035-.245,b=a+.035;
    const strip=(F,u,v,h)=>quad(F,[p(u,j,h),p(v,j,h),p(v,j+1,h),p(u,j+1,h)],[0,1,1]);
    strip(press,a,b,0);
    if(i%2===0)strip(checks,a,a+.008,.002);
  }
  lay('riverLinen',press);lay('riverCheck',checks);
  // Paired claim slips share the same stamped numbers on the rail and
  // on folded parcels. Cut the bars from one thin sheet per ticket.
  const seven=['012345','12','01643','01623','5612','05623','056432','012','0123456','012356'];
  const bars=[[0,.919,1],[.291,.713,0],[.291,.283,0],[0,.071,1],[-.291,.283,0],[-.291,.713,0],[0,.498,1]];
  for(const number of [21,24,32,37,49]){
    const stamp=[];
    for(const [i,n] of [...String(number)].entries())for(const digit of seven[n]){
      const [u,v,w]=bars[digit],x=u+.919*(i-.5),dx=w?.232:.057,dy=w?.056:.164;
      quad(stamp,[[x-dx,v-dy,0],[x+dx,v-dy,0],[x+dx,v+dy,0],[x-dx,v+dy,0]],[0,0,1]);
    }
    lay('riverSlip'+number,stamp);
  }
  const fan=[],guard=[];
  const radial=(t,r,z)=>[r*sin(t),.5+r*cos(t),z];
  for(let i=0;i<5;i++){
    const a=2*PI*i/5;
    quad(fan,[radial(a,.065,0),radial(a+.225,.432,-.094),radial(a+1.047,.36,.048),
      radial(a+.694,.092,.076)],[0,0,1]);
  }
  for(let j=0;j<14;j++){
    const a=PI*j/7;
    tube(guard,[radial(a,.086,.415),radial(a,.36,.348),radial(a,.475,.162),radial(a,.477,-.287)],.0047,4);
  }
  for(const [r,z] of [[.352,.352],[.477,.154],[.477,-.279]]){
    const ring=row(28,(_,a)=>radial(a,r,z));
    tube(guard,[...ring,ring[0]],.007,4,true);
  }
  lay('riverFan',fan);lay('riverGuard',guard);
}

// Garment rail and a second copy of each number on its matching bundle.
const orders=[
  [21,sea,[sky,navy,ivory],1.137],
  [24,rose,[rose,plum,violet,cream],1.29],
  [32,pad,[navy],-.081],
  [37,coffee,[coffee,ivory,sky],-1.174],
  [49,navy,[steel,sea,navy,sky],-1.301]
];

export function riverPress(f,K){
  patterns();
  let seed=0;
  const e=(mesh,x,y,z,w,h,d,c,m=metal,a=0,s=++seed*.618034%1,r)=>
    K.emit(mesh,x,y,z,w,h,d,c,m,a,s,r??(Math.max(w,h,d)<.43?62:148));
  const b=(...a)=>e('box',...a);
  const lamp=(x,y,z,w,h,d,c,power)=>b(x,y,z,w,h,d,c,glow,0,power);
  const item=(name,x,y,z,c,m=metal,a=0)=>e(name,x,y,z,1,1,1,c,m,a);
  const slip=(x,y,z,id,c,k=1)=>{
    b(x,y,z,.198*k,.132*k,.017,ivory,linen);
    b(x-.079*k,y+.002*k,z+.01,.034*k,.128*k,.007,c,linen);
    e('riverSlip'+id,x+.017*k,y+.017*k,z+.01,.081*k,.095*k,.01,navy,metal);
  };
  function garment(x,z,top,h,c,a,cut,depth=.093,w=.538){
    const g=(name,C)=>e('river'+name,x,top-h,z,w,h,depth,C,linen,a);
    g(cut,c);
    if(cut==='Shirt'){
      g('Collar',shade(c,.832));g('Band',shade(c,.649));
      if(c===sky)g('Stripe',shade(navy,1.85));
    }
    if(cut==='Jacket')g('Lapels',shade(c,1.95));
  }
  const R=6.681,Z=-5.236;
  for(const x of [4.963,8.402]){
    b(x,0,Z,.122,.042,.712,navy);
    b(x,.042,Z,.047,2.228,.047,steel);
    b(x,2.153,Z,.048,.064,.761,steel);
    b(x,2.171,-5.622,.152,.136,.11,steel);
  }
  b(R,1.958,Z,3.514,.033,.036,silver);
  b(R,2.214,Z,3.558,.045,.816,ivory);
  b(R,2.226,-4.819,3.561,.034,.027,navy);
  lamp(R,2.197,-4.992,3.181,.017,.07,[.748,.903,1],1.643);
  for(const [k,[id,c,garments,a]] of orders.entries()){
    const X=R+.669*(k-2);
    // The bracket projects from the shelf, clear of hanger hooks.
    b(X,2.063,-4.863,.046,.153,.037,steel);
    slip(X,2.002,-4.838,id,c,1.148);
    for(const [j,color] of garments.entries()){
      const x=X+.116*(j-(garments.length-1)*.5);
      const cut=k===2||color===navy?'Jacket':color===violet||color===rose?'Dress':'Shirt';
      const h=cut==='Dress'?1.24+.084*cos(j):.763+.058*sin(k*4+j);
      item('riverHook',x,1.857,Z,steel);
      item('riverHanger',x,1.856,Z,j===0?c:mist,metal,a);
      garment(x,Z,1.848,h,color,a,cut,.102);
    }
    // Folded knitwear stored separately from suits on the same order.
    const y=.166;
    b(X,y-.052,Z,.564,.052,.498,steel);
    for(const s of [-1,1])b(X+s*.219,0,Z,.044,.114,.365,navy);
    const layers=2+(k%2);
    for(let j=0;j<layers;j++){
      e('riverFold',X+.01*sin(k+j),y+.076*j,Z,.434,.076,.349,j===1?c:ivory,linen,.026*sin(k*4+j));
    }
    b(X-.063,y+.006,Z+.172,.035,layers*.076,.019,c,linen);
    b(X+.051,y+.048,Z+.174,.032,.053,.021,silver);
    slip(X+.051,y+.033,Z+.187,id,c,.68);
  }
  // Unfilled linen bags, folded flat. The spaces between lots leave
  // room around a narrow service riser on the back wall.
  for(const [j,n] of [2,3,0,2,4].entries()){
    for(let i=0;i<n;i++){
      e('riverFold',5.287+.697*j,2.259+.081*i,Z,.551,.081,.46,
        i%2?shade(sky,1.127):ivory,linen,.036*sin(i+j*4));
    }
  }
  b(6.678,2.271,-5.63,.187,.592,.098,steel);
  for(const y of [2.29,2.736])b(6.676,y,-5.57,.217,.051,.041,mist);

  // Open collection cubbies at the end of the line hold boxed shirts
  // and folded table linen. Half-height writing surface and ticket file.
  const D=9.069;
  b(D,0,-5.188,1.036,.122,.717,navy);
  b(D,.122,-5.188,1.079,.767,.744,mist);
  for(let j=0;j<3;j++){
    const y=.154+j*.237;
    b(D,y,-4.803,1.029,.215,.039,ivory);
    b(D,y+.136,-4.763,.291,.035,.056,steel);
    b(D-.361,y+.093,-4.776,.172,.073,.018,pad,linen);
  }
  b(D,.89,-5.033,1.114,.065,1.063,silver);
  for(const s of [-1,1])b(D+.508*s,.955,-5.343,.034,1.622,.525,steel);
  b(D,.959,-5.626,1.044,1.581,.042,mist);
  for(const y of [1.449,1.962,2.481])b(D,y,-5.342,1.007,.037,.548,ivory);
  for(const [k,[id,c]] of orders.entries()){
    const y=k<2?1.486:k<4?1.999:.955;
    const x=D+(k%2===1?.236:-.236),z=k===4?-4.792:-5.313;
    const count=[3,2,2,4,1][k];
    for(let i=0;i<count;i++)e('riverFold',x,y+i*.081,z,.41,.081,.379,i===count-1?c:ivory,linen);
    b(x-.092,y+.002,z+.19,.042,.081*count,.015,cream,linen);
    b(x+.051,y+.019,z+.19,.048,.042,.029,silver);
    slip(x+.051,y+.008,z+.209,id,c,.636);
  }
  b(D+.244,.955,-4.82,.342,.041,.433,navy,linen);
  b(D+.244,.996,-4.82,.31,.015,.397,ivory,linen);
  for(let j=0;j<6;j++)b(D+.236,1.011,-4.91+j*.041,.195+.043*sin(j*3),.003,.005,steel);
  b(D+.243,1.012,-4.632,.157,.012,.018,silver);
  b(D+.356,1.011,-4.799,.017,.014,.155,red,metal,.196);
  for(let i=0;i<7;i++){
    const x=8.699+i*.126;
    b(x,.955,-5.323,.098,.116,.372,[navy,pad,mist][i%3]);
    b(x,.987,-5.129,.062,.031,.016,cream,linen);
  }

  // Floor-mounted torso finisher. Extend the cloth over the padded body
  // and drop two independent cuff clamps from the outside uprights.
  const X=2.893,A=-4.732;
  b(X,0,A,.875,.096,.762,navy);
  b(X,.096,A,.922,.486,.797,pad);
  b(X,.582,A,.937,.046,.824,mist);
  b(X,.141,A+.406,.84,.383,.033,sky);
  for(let i=0;i<9;i++)b(X-.316+i*.079,.174,A+.428,.031,.148,.014,navy);
  b(X,.381,A+.436,.673,.089,.033,navy);
  for(let j=0;j<4;j++){
    b(X-.247+j*.076,.396,A+.46,.049,.052,.023,j%2?ivory:sea,china);
  }
  e('disc',X+.229,.387,A+.461,.073,.073,.037,red);
  b(X,.627,A,.119,.848,.096,steel);
  b(X,.664,A,.319,.264,.162,ivory);
  for(const s of [-1,1]){
    b(X+s*.388,.627,A+.003,.034,.719,.051,silver);
    b(X+s*.374,1.267,A+.044,.047,.207,.052,ink);
    b(X+s*.338,1.199,A+.028,.086,.056,.058,steel);
    b(X+s*.303,1.153,A+.026,.061,.127,.121,mist);
    b(X+s*.304,1.174,A+.089,.049,.084,.023,navy);
  }
  garment(X,A,1.827,.809,sky,0,'Shirt',.268,.697);
  e('cyl',X,1.829,A,.145,.056,.145,ivory,china);
  e('cyl',X,1.885,A,.102,.024,.102,silver);
  item('riverAir',X+.044,0,A-.079,ink);
  b(X+.129,1.337,A-.296,.071,.31,.076,steel);
  b(X+.073,1.547,A-.227,.186,.052,.173,ink);

  // Powder-coated vacuum bench with foot treadle, sleeve board, steam
  // solenoid and gauge. This front edge faces the operator's clear lane.
  const U=4.107,V=-4.262;
  b(U,.001,V,.967,.065,.584,ink);
  b(U,.066,V,.899,.644,.542,ivory);
  b(U,.709,V,.92,.059,.56,steel);
  b(U-.198,.032,-3.897,.325,.044,.186,steel);
  for(let j=0;j<5;j++)b(U-.198,.076,-3.951+j*.028,.309,.012,.014,ink);
  b(U-.267,.383,-3.976,.257,.257,.025,navy);
  for(const s of [-1,1]){
    lamp(U-.263+s*.061,.559,-3.956,.062,.042,.018,s===1?[.417,.92,.436]:[1,.416,.055],1.2);
    b(U-.263+s*.061,.438,-3.946,.068,.079,.052,s===1?sea:red,china);
  }
  e('disc',U+.191,.479,-3.969,.152,.152,.067,steel);
  e('disc',U+.191,.493,-3.93,.123,.123,.024,ivory);
  for(let j=-2;j<=2;j++)b(U+.191+.048*sin(.682*j),.555+.04*cos(.682*j),-3.915,.006,.007,.007,navy);
  b(U+.191,.554,-3.914,.009,.035,.009,red);
  for(let i=0;i<7;i++)b(U+.012+i*.05,.202,-3.987,.019,.131,.024,steel);
  b(U,.768,V,.313,.049,.378,mist);
  e('riverBuck',U,.814,V,1.424,.058,.542,steel);
  e('riverBuck',U,.872,V,1.431,.063,.545,pad,linen);
  item('riverLinen',U-.101,.637,V,ivory,linen);
  item('riverCheck',U-.101,.637,V,sky,linen);
  // Press iron. The insulated line goes up the stay, and drops to
  // the back of the handle. Clearance under the grip stays open.
  const x=4.413,z=-4.165;
  b(x,.935,z,.294,.022,.196,ink);
  e('riverSole',x,.957,z,.265,.027,.139,silver);
  e('riverSole',x+.01,.984,z,.227,.059,.126,ivory,china);
  for(const s of [-1,1])b(x+.014+.062*s,1.038,z,.036,.069,.031,navy);
  b(x+.017,1.105,z,.163,.027,.046,coffee,wood);
  b(x-.037,1.126,z,.032,.016,.028,red,china);
  b(x+.107,1.026,z,.032,.045,.047,steel);
  b(4.611,.804,-4.029,.136,.089,.143,mist);
  item('riverFlex',4.611,0,-4.029,ink);
  b(4.534,.826,-4.53,.031,1.118,.031,steel);
  b(4.534,1.904,-4.41,.033,.038,.272,silver);
  // Independent swivel rail sets the sleeve buck above the padded board.
  b(4.265,.727,-4.53,.064,.59,.065,steel);
  b(4.268,1.282,-4.467,.063,.045,.171,steel);
  e('riverBuck',4.049,1.314,-4.41,.583,.047,.153,mist);
  e('riverBuck',4.049,1.361,-4.41,.591,.022,.154,pad,linen);

  // A detachable wire grille and a three-step wall switch. The fan is
  // held by the rear yoke, independent of the lighting above the rail.
  const fan=3.192;
  b(fan,2.093,-5.626,.153,.367,.122,ivory);
  b(fan,2.278,-5.51,.063,.151,.217,steel);
  e('disc',fan,2.282,-5.381,.227,.227,.21,mist);
  e('riverFan',fan,2.12,-5.264,.553,.553,.176,sky,china);
  e('riverGuard',fan,2.12,-5.264,.553,.553,.176,steel);
  e('disc',fan,2.347,-5.195,.104,.104,.049,ivory);
  b(2.691,1.221,-5.637,.129,.238,.099,ivory);
  for(let i=0;i<3;i++)b(2.689,1.257+.059*i,-5.574,.067,.033,.029,steel);

  // Vertical bobbin bins, steam water and a short peg strip for the next
  // three vacant hangers. Sorting space remains open below the station.
  const J=4.186;
  b(J,1.135,-5.633,1.262,1.319,.076,mist);
  b(J,1.466,-5.436,1.272,.047,.357,ivory);
  b(J,1.874,-5.468,1.272,.039,.301,ivory);
  for(let i=0;i<8;i++){
    const u=3.673+i*.146,c=[navy,sky,sea,gold,red,rose,violet,ink][i];
    b(u,1.912,-5.461,.037,.246,.039,steel);
    e('cyl',u,1.914,-5.461,.115,.172,.115,c,linen);
    for(const y of [1.914,2.08])b(u,y,-5.46,.118,.012,.117,ivory,china);
    b(u,1.895,-5.304,.096,.035,.028,c,linen);
  }
  for(let j=0;j<3;j++){
    const x=3.71+.203*j;
    e('riverFold',x,1.513,-5.431,.167,.24,.194,ivory,china);
    b(x,1.603,-5.332,.119,.059,.021,j===1?gold:sea,linen);
    b(x,1.753,-5.444,.058,.064,.056,navy,china);
  }
  b(4.54,1.513,-5.43,.399,.194,.267,navy);
  for(let j=0;j<7;j++)b(4.413+.042*j,1.706,-5.412,.032,.069+.028*cos(j),.163,
    j===4?cream:ivory,linen);
  b(4.186,1.223,-5.333,1.032,.028,.032,steel);
  for(const s of [-1,1])b(4.186+s*.516,1.216,-5.457,.032,.041,.285,steel);
  for(let j=0;j<3;j++){
    item('riverHook',3.926+j*.235,1.117,-5.333,steel);
    item('riverHanger',3.926+j*.235,1.113,-5.333,j===1?pad:ivory,metal,.71);
  }
  b(J,2.414,-5.413,1.278,.069,.495,navy);
  lamp(J,2.391,-5.237,1.166,.024,.092,[.792,.91,1],1.621);
  f.mark('Vacuum pressing bench',x,-4.096,1.035);
  f.mark('Collected order 49',D-.185,-4.576,1.008);
  Object.assign(f.special??={},{pressline:[6.1,-1.37,1.51,0,6,76]});
}


// Three-sided roll container. The bent shoulders, twin webbing restraints
// and top shelf follow the AMS trolley. The clean sets are folded in
// mixed heights as on the loaded Anteck cages. Model envelope .8 x 1 x 1.5.
// https://www.materiel-blanchisserie.com/produit/chariot-cabri-h1479-mm-professionnel-2-roues-fixes-2-pivotantes-roues-diametres-125-mm-ams
// https://anteck.com.au/products/a-base-roll-cage-4-sided-with-base-and-mid-shelves-full-height-and-split-doors
function cageParts(){
  if(MESH.riverCage)return;
  const frame=[],tyre=[],squares=[];
  for(const s of [-1,1]){
    const u=.38*s;
    tube(frame,[[u,.176,-.472],[u,1.392,-.472],[u,1.449,-.452],
      [u,1.481,-.412],[u,1.484,.393],[u,1.464,.447],
      [u,1.412,.472],[u,.174,.472]],.015,7);
    for(let j=-3;j<=3;j++){
      const v=j*.117;
      tube(frame,[[u,.219,v],[u,1.482,v]],.0044,5);
    }
    for(const h of [.502,.793,1.127]){
      tube(frame,[[u,-.001+h,-.472],[u,h,.472]],.007,5);
    }
  }
  for(const h of [.291,.793,1.091,1.413]){
    tube(frame,[[-.38,h,-.47],[.38,h,-.47]],.009,6);
  }
  for(let i=-3;i<=3;i++)tube(frame,[[i*.097,.22,-.47],[i*.097,1.416,-.47]],.0044,5);
  lay('riverCage',frame);

  // Rounded solid rubber tyre. Axis along local z before caster swivel.
  const section=[[-.5,.327],[-.447,.452],[-.266,.5],[.266,.5],[.447,.452],[.5,.327]];
  const rings=section.map(([z,r])=>row(12,(_,a)=>[r*sin(a),.5+r*cos(a),z]));
  skin(tyre,rings,section.map(([z])=>[0,.5,z]));
  for(const i of [0,5])for(let j=0;j<12;j++){
    const p=[0,.5,section[i][0]];
    quad(tyre,[rings[i][j],rings[i][(j+1)%12],p,p],[0,0,i?1:-1]);
  }
  lay('riverTyre',tyre);
  for(let i=0;i<9;i++){
    const x=i%2?.001:-.02,y=i*.021;
    quad(squares,[[x,y,0],[x+.019,y,0],[x+.019,y+.019,0],[x,y+.019,0]],[0,0,1]);
  }
  lay('riverWebCheck',squares);
}

export function riverCart(K,x,z,turn=0){
  patterns();cageParts();
  const C=cos(turn),S=sin(turn),phase=sin(x*6.181+z*3.173);
  let i=0;
  const put=(name,u,y,v,w,h,d,c,m=metal,a=0,r=62)=>
    K.emit(name,x+u*C+v*S,y,z+v*C-u*S,w,h,d,c,m,turn+a,++i*.618034%1,r);
  const b=(...a)=>put('box',...a);
  const web=phase<-.43?sea:phase<.39?pad:navy,clasp=phase<0?gold:red;
  put('riverCage',0,0,0,1,1,1,silver,metal,0,148);
  b(0,.164,0,.782,.052,.962,steel,metal,0,148);
  b(0,.216,0,.773,.016,.951,navy,metal,0,148);
  b(0,.788,0,.759,.022,.931,mist,metal,0,148);
  for(const s of [-1,1]){
    for(const t of [-1,1]){
      const u=.307*s,v=.39*t;
      // Fixed rear axle, two independently turned front swivel forks.
      const a=t<0?PI/2:PI/2+.279*sin(s+phase*4);
      put('riverTyre',u,0,v,.125,.125,.042,ink,china,a);
      for(const q of [-1,1]){
        const p=u+sin(a)*q*.029,k=v+cos(a)*q*.029;
        b(p,.051,k,.035,.098,.012,silver,metal,a);
        b(p+.009*sin(a)*q,.054,k+.009*cos(a)*q,.018,.017,.013,ink,metal,a);
      }
      b(u,.137,v,.109,.027,.106,steel,metal,a);
      b(s*.349,.159,t*.437,.101,.064,.118,black);
    }
    // Low bumpers, brake tabs, shelf clips and the front corner grips.
    b(.306*s,.127,.445,.077,.013,.068,clasp);
    b(.379*s,.193,0,.016,.094,.753,steel);
    for(const y of [.762,1.082])b(.38*s,y,.471,.037,.095,.037,clasp);
    b(.379*s,.776,-.468,.035,.079,.037,web);
    b(.38*s,1.459,.051,.032,.038,.273,ink);
  }
  // Clean towels have rounded hems and a contrasting narrow bound edge.
  // A shorter second stack keeps the load from reading as a solid cube.
  for(const s of [-1,1]){
    const h=.077,x0=s*.171;
    const upper=s===1?4+Math.round(phase):6;
    for(const [y,n] of [[.232,7],[.81,upper]]){
      for(let j=0;j<n;j++){
        const k=phase*4.222+j*5.371+s,t=y+j*h;
        put('riverFold',x0+.002*cos(k),t,.008*sin(k),.327,h,.801,
          j===1&&s===1?shade(sky,1.129):shade(ivory,.93+.066*sin(k)),linen,.013*cos(k),148);
        if(j%3===1)b(x0,t+.023,.396+.008*sin(k),.246,.014,.01,mist,linen);
      }
    }
    const u=.189*s;
    b(u,.211,.455,.046,1.192,.013,web,linen,0,148);
    b(u,1.403,-.005,.046,.014,.928,web,linen,0,148);
    for(const y of [.274,1.174])put('riverWebCheck',u,y,.463,1,1,1,ivory,linen);
    b(u,.975,.465,.079,.11,.027,ink);
    b(u,.999,.482,.067,.065,.013,silver);
    b(u,1.019,.491,.046,.023,.009,clasp);
    b(u,.834,.473,.046,.154,.012,web,linen);
  }
  // Matching collection slip on a reinforced top pocket.
  b(0,.541,.453,.366,.119,.012,web,linen);
  b(0,.554,.464,.172,.093,.013,ivory,linen);
  put('riverSlip'+(phase>0?32:49),0,.564,.473,.076,.071,.01,navy);
}
