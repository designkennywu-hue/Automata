// Shallow fittings on the three back walls across from Leaf. Reference
// photographs of Wanhua and Beitou service lanes, plus a local fire lane.
// https://www.sso.gov.taipei/News_Content.aspx?n=8F9EC0AE93AD1641&s=A58BC484F3AA3C5C&sms=72544237BBE4C5F6
// https://www.sso.gov.taipei/News_Content.aspx?n=8F9EC0AE93AD1641&s=C6EC852F27E0C06C&sms=72544237BBE4C5F6
// https://n.yam.com/Article/20200102873524
// Fitting sizes are design estimates. Preserve the gaps between buildings,
// the opening for paper receipts and the clear width of the paved route.
import {cement} from './camellia-road.js';
import {lay,MESH} from '../meshes.js';
import {box,tube,quad} from './under-base.js';
import {brass,metal,tile,stone,plaster,linen,ink,steel,bronze,paper,shade} from './room-kit.js';
const angle=.020243,c=Math.cos(angle),s=Math.sin(angle), jade=[.039,.159,.117],
  smoke=[.026,.048,.049],ochre=[.653,.313,.048],oxidised=[.118,.253,.221],
  clay=[.334,.151,.084],white=[.64,.618,.523],tin=[.39,.411,.389],red=[.531,.049,.024];
function prototypes(){
  if(MESH.inLeafSaddle)return;
  // Hat-section pipe clamps, with ears for a pair of square nuts.
  const F=[];
  for(const k of [-1,1]){
    box(F,.5*k-.064,0,-.41,.5*k+.064,1,.332);
    box(F,.642*k-.177,.08,-.48,.642*k+.177,.92,-.324);
    box(F,.712*k-.043,.305,-.333,.712*k+.043,.691,-.246);
  }
  box(F,-.556,.006,.298,.556,.994,.476);
  lay('inLeafSaddle',F);
  // Small goose-neck bends on the condensate lines. All horizontal runs
  // return to a drain or a head box rather than ending above the alley.
  const L=[];
  for(let i=0;i<=7;i++){
    const a=i*Math.PI/14;
    L.push([.092*(1-Math.cos(a)),.092*Math.sin(a),0]);
  }
  const B=[];tube(B,L,.013,8);
  lay('inLeafElbow',B);
  // The two inspection windows use the same enamel graduations and
  // differing pressure needles. Each face and its trim use a single draw.
  const front=[0,0,1],face=[],dial=[],needle=[],warning=[],bolt=[];
  for(let i=0;i<24;i++){
    const p=(j,r,z)=>[r*Math.sin(j*Math.PI/12),.5+r*Math.cos(j*Math.PI/12),z];
    const o=[0,.5,.1];
    quad(face,[p(i,.448,.1),p(i+1,.448,.1),o,o],front);
    quad(dial,[p(i,.449,.09),p(i+1,.449,.09),p(i+1,.5,.09),p(i,.5,.09)],front);
    quad(dial,[p(i,.5,.09),p(i+1,.5,.09),p(i+1,.5,-.46),p(i,.5,-.46)],p(i+.5,.5,0).map((v,k)=>k===1?v-.5:v));
  }
  for(let i=-8;i<=8;i++){
    const mark=(r,t)=>[r*Math.sin(i*Math.PI/12+t),.5+r*Math.cos(i*Math.PI/12+t),.261];
    const h=i%2===0?.297:.348;
    quad(dial,[mark(.405,-.027),mark(.405,.027),mark(h,.026),mark(h,-.026)],front);
  }
  for(const j of [-1,1]){
    const x=.237*j;
    quad(needle,[[x-.013,.766,.37],[x+.013,.766,.37],[.028,.462,.37],[-.028,.462,.37]],front);
    quad(needle,[[-.052,.544,.45],[.052,.544,.45],[.052,.451,.45],[-.052,.451,.45]],front);
    lay(j===1?'inLeafHigh':'inLeafLow',needle);
    needle.length=0;
  }
  quad(warning,[[-.5,0,0],[-.039,1,0],[.039,1,0],[.5,0,0]],front);
  quad(bolt,[[-.076,.873,0],[.105,.873,0],[-.005,.478,0],[-.151,.478,0]],front);
  quad(bolt,[[-.151,.478,0],[.137,.478,0],[-.072,.138,0],[0,.393,0]],front);
  lay('inLeafGauge',face);lay('inLeafBezel',dial);lay('inLeafCaution',warning);lay('inLeafBolt',bolt);
  // Tapered mineral trails at old drip edges, longest at a loose corner.
  const streak=[];
  for(let j=0;j<13;j++){
    const x=j*.076-.473,y=.52+.397*Math.sin(2.497*j+.577);
    quad(streak,[[x+.011,y,0],[x+.027,y,0],[x+.04,1,0],[x,1,0]],front);
  }
  lay('inLeafLime',streak);
}

// x is distance along each surveyed wall, d points into the lane.
// Keep absolute coordinates local to this frontage. The alley is skewed
// 1.15984 degrees relative to the shop, 37 cm over this run.
function wall({emit},u,v,halfDepth){
  function mesh(id,x,y,d,w,h,t,col,m=metal,r=72,a=0){
    const z=d+halfDepth;
    emit(id,u+x*c+z*s,y,v+z*c-x*s,w,h,t,col,m,angle+a,undefined,r);
  }
  const b=(x,y,d,w,h,t,col,m=metal,r=72)=>mesh('box',x,y,d,w,h,t,col,m,r);
  function riser(x,H,d,col,spacing=1.13){
    mesh('cyl',x,-.039,.054,d,H+.039,d,col);
    for(let y=.134;y<H-.1;y+=spacing){
      mesh('inLeafSaddle',x,y,.05,d+.014,.035,.096,steel,metal,46);
      // The jacket collars stand just clear of the thin zinc straps.
      b(x,y+.059,.051,d+.011,.022,d+.01,shade(col,.752));
    }
    b(x,H-.055,.046,d+.057,.062,.09,steel);
  }
  function splash(x,w,color,n){
    b(x,-.038,.006,w,.426,.012,shade(color,.48),stone,109);
    const k=w/n;
    for(let i=0;i<n;i++){
      const h=.326+(i%3)*.016,u=x+(i+.5)*k-w/2;
      b(u,-.033,.017,k-.009,h,.013,shade(color,.707+.122*(i%4)),stone);
      b(u,h-.029,.018,k-.015,.057,.015,shade(color,1.093),tile);
      if(i%4===2)b(u,.051,.026,k*.579,.119,.006,shade(color,.927),stone);
    }
  }
  // The old wings already use shader glass. Add only a welded guard and
  // reveal around the opening. All cross bars are supported on the ends.
  function screen(x,w,h,finish){
    const y=.476;
    b(x,y-.054,.046,w+.098,.063,.091,finish);
    b(x,y+h,.047,w+.131,.045,.093,steel);
    for(const j of [-1,1])b(x+j*(w/2-.015),y,.036,.03,h,.071,finish);
    for(let i=0;i<15;i++)b(x+(i-7)*(w-.218)/14,y,.057,.014,h,.026,finish);
    for(const q of [.061,.254,h-.206,h-.049])b(x,y+q,.076,w,.023,.024,finish);
  }
  return {mesh,b,riser,splash,screen};
}

function hatch({b,mesh},x,y,w,h,paint){
  // Outer rolled lip around two inset doors. The grille is above the
  // latch, leaving enough space for two hinge sets and a reading port.
  b(x,y,.025,w,h,.05,smoke);
  for(const q of [y+.009,y+h-.046])b(x,q,.068,w,.037,.042,tin);
  for(const side of [-1,1]){
    const a=x+side*w*.241;
    b(x+side*(w*.5-.018),y+.047,.065,.035,h-.095,.041,tin);
    b(a,y+.061,.055,w*.475-.032,h-.122,.022,paint);
    b(a,y+h-.344,.068,w*.475-.139,.228,.012,ink);
    for(let j=0;j<5;j++)b(a,y+h-.326+.044*j,.078,w*.475-.134,.024,.021,shade(paint,1.21));
    for(const q of [.127,h-.233])b(x+side*(w*.5-.043),y+q,.078,.033,.101,.029,steel);
    b(a,y+.141,.069,.177,.092,.011,paper,linen);
    for(let i=0;i<5;i++)b(a-.052+i*.026,y+.164,.079,i%2?.016:.009,.041,.011,ink);
    b(x+side*.067,y+h*.402,.082,.035,.124,.032,steel);
    if(w>1){
      const u=a+side*.027,k=y+.571;
      for(const [name,col] of [['Gauge',paper],['Bezel',smoke],[side===1?'High':'Low',red]]){
        mesh('inLeaf'+name,u,k,.078,.176,.176,.035,col,metal,43);
      }
      b(u,k+.024,.089,.074,.018,.008,ink);
      for(let i=0;i<4;i++)b(u-.025+.017*i,k+.026,.095,.01,.012,.005,white,linen);
    }
  }
  b(x,y+h+.018,.046,w+.031,.021,.092,steel);
}

function plantRoom(W){
  const {b,riser,splash,mesh}=W;
  // The rear of this deep block is solid for 10.923 m. One long retiled
  // patch surrounds the extraction grille, the rest is a patched render.
  b(0,.001,.005,10.886,3.209,.01,[.342,.321,.266],plaster,135);
  b(-2.521,.401,.014,4.545,1.976,.016,[.357,.209,.141],tile,109);
  for(const t of [-.042,1.293,2.64,3.987])b(t,.393,.013,.017,2.267,.01,shade(steel,.651));
  for(const [x,y,w,h,k] of [[-2.72,.422,1.033,.49,.77],[-.676,1.642,.287,.448,1.29],
    [-1.803,2.119,.693,.23,1.09],[-3.932,2.121,.467,.23,.86]]){
    b(x,y,.024,w,h,.009,shade(clay,k),tile);
  }
  for(const [x,y,w,h] of [[.376,.417,.634,.373],[3.494,.773,.671,.147],[3.584,.898,.19,.165],
    [4.562,.394,.296,1.036],[1.526,1.737,.284,.475],[1.86,2.089,.402,.123]]){
    b(x,y,.016+(y>.81?.0018:0),w,h,.011,[.386,.378,.353],plaster);
  }
  splash(0,10.854,[.157,.168,.146],14);
  // High louvres serve the workshop. A coarse uprating mesh sits over
  // the left return only. The other bay has a cast circular extractor.
  const u=-3.391;
  b(u,1.106,.035,1.876,.913,.02,smoke);
  for(const y of [1.104,1.979])b(u,y,.064,1.906,.047,.062,tin);
  for(const s of [-1,0,1])b(u+s*.913,1.148,.061,.044,.831,.058,steel);
  for(let j=0;j<11;j++)b(u,1.183+j*.072,.057,1.776,.048,.036,shade(oxidised,.791+.061*(j%3)));
  for(let j=0;j<8;j++)b(u-.841+j*.11,1.141,.083,.013,.842,.018,tin);
  b(u,2.035,.049,1.947,.036,.097,steel);
  for(const [x,y,w] of [[-4.188,.584,.217],[-2.688,.819,.329],[-1.728,.577,.192]]){
    const h=x< -2?1.106:1.21;
    mesh('inLeafLime',x,y,.025,w,h-y,.001,[.291,.162,.109],tile,32);
  }
  b(-1.633,1.21,.034,.767,.763,.023,smoke);
  mesh('disc',-1.633,1.226,.049,.732,.732,.012,ink);
  for(let j=0;j<12;j++){
    const q=(j-5.5)*.058,w=.684*Math.sqrt(1-(q/.358)**2);
    b(-1.633,1.571+q,.067,w,.027,.033,steel);
  }
  for(const x of [-1.762,-1.504])b(x,1.262,.086,.022,.651,.021,tin);
  b(-1.633,1.966,.047,.87,.064,.094,oxidised);
  hatch(W,.619,.808,1.001,1.242,[.32,.355,.336]);
  // One splashproof maintenance switch with a weathered enamel tag.
  b(1.497,1.121,.045,.34,.477,.077,steel);
  b(1.497,1.146,.086,.293,.416,.014,shade(jade,.831));
  mesh('inLeafCaution',1.497,1.31,.095,.197,.179,.003,ochre,metal,47);
  mesh('inLeafBolt',1.497,1.311,.098,.23,.167,.003,ink,metal,47);
  for(const s of [-1,1])b(1.497+s*.063,1.201,.094,.045,.05,.008,s===1?red:ochre);
  b(1.499,1.596,.05,.402,.032,.098,steel);

  // A high service window leaves the patched wall below it free.
  b(3.188,1.436,.026,1.628,.906,.031,darkGlass);
  for(let j=0;j<3;j++)b(2.666+j*.522,1.489,.044,.482,.773,.016,
    j===2?[.31,.298,.246]:shade(tin,.422-.098*j));
  for(const y of [1.428,2.306])b(3.188,y,.061,1.749,.052,.078,oxidised);
  for(const j of [-1,1])b(3.188+j*.801,1.48,.063,.04,.826,.055,tin);
  for(let j=0;j<14;j++)b(2.467+j*.111,1.462,.063,.017,.868,.016,tin);
  for(const y of [1.598,1.686,2.174])b(3.188,y,.079,1.609,.019,.022,oxidised);
  b(3.188,2.385,.049,1.762,.037,.098,steel);
  mesh('inLeafLime',2.614,.929,.014,.423,.499,.001,[.29,.28,.241],plaster,32);
  mesh('inLeafLime',3.914,1.071,.014,.157,.357,.001,[.297,.27,.22],plaster,32);

  // Paired trunk lines and short right-angle drops. The over-door
  // intake stays high and does not project into the freight route.
  for(const [x,d,col] of [[-5.151,.063,tin],[-4.962,.032,jade],[-.47,.058,bronze],
    [-.315,.042,oxidised],[1.913,.068,tin],[4.916,.068,jade],[5.091,.049,steel]])riser(x,3.175,d,col);
  for(const [y,k] of [[2.782,steel],[2.922,oxidised],[3.076,tin]]){
    b(-.104,y,.035,9.681,.038,.038,k);
    for(const x of [-4.662,-3.139,-1.717,.218,1.673,3.218,4.647])b(x,y-.01,.053,.092,.062,.023,tin);
  }
  for(const x of [-4.662,-1.717,.218,3.218,4.647])b(x,2.657,.022,.043,.54,.037,steel);
  for(const [x,y,r] of [[-.833,.044,.34],[2.173,.046,1.12],[4.355,.044,.47]]){
    // Rounded elbows rise to a fall pipe. Horizontal ends meet a clipped
    // stop box cut into the plaster face.
    const h=y+r;
    mesh('cyl',x,-.035,.062,.026,h+.035,.026,tin);
    mesh('inLeafElbow',x,h,.062,1,1,1,tin,metal,54);
    const length=x<0?.241:.327;
    b(x+.092+length*.5,h+.079,.062,length,.026,.026,tin);
    b(x+.115+length,h+.023,.045,.097,.133,.09,steel);
  }
}
const darkGlass=[.048,.059,.066];

export function alleyWall(E){
  prototypes();
  alleyPaving(E);
  const west=wall(E,-11.16747,-23.68416,7.5);
  const middle=wall(E,-1.20296,-20.16655,3.78105);
  const east=wall(E,9.70642,-23.60675,7);
  west.splash(2.168,4.086,[.247,.277,.252],5);
  west.screen(1.781,2.163,2.267,steel);
  west.riser(3.845,2.798,.056,oxidised,.875);
  west.riser(3.981,2.748,.031,tin,.88);
  plantRoom(middle);
  east.splash(-3.872,2.424,[.285,.243,.203],4);
  east.riser(-4.811,3.094,.057,clay);
  east.riser(-4.647,3.134,.036,tin);
  hatch(east,-4.089,.664,.769,.971,oxidised);
}

// Three slightly skewed plots share this rain channel. End each strip
// at its own party wall. Leave the receiving grilles on the other side.
function alleyPaving({b,roll}){
  for(const [l,r,u,v,h] of [[-10.8,-6.708,-11.16747,-23.68416,7.5],[-6.58,4.305,-1.20296,-20.16655,3.78105],[4.721,7.44,9.70642,-23.60675,7]]){
    let a=l;
    const n=Math.round((r-l)/1.32);
    for(let j=0;j<n;j++){
      const w=(r-a)/(n-j)*(j===n-1?1:.846+roll()*.288),x=a+w/2;
      const face=v+h/c-(x-u)*s/c,edge=face+.122+w*.011;
      const d=-15.423-edge;
      b(x,-.043,edge+d/2,w-.013,.011,d,shade([.193,.177,.15],.77+roll()*.322),cement);
      b(x,-.042,face+.07,w-.012,.012,.124,shade(smoke,1.36+.47*roll()),cement,angle);
      const wet=.046+.099*roll();
      b(x,-.034,edge+wet/2,w-.021,.005,wet,shade([.071,.078,.069],.719+.61*roll()),cement);
      if(j%4===2&&d>.54){
        b(x,-.034,-15.654,.478,.006,.381,smoke,metal);
        b(x,-.029,-15.654,.445,.004,.348,shade(tin,.504),cement);
        for(const k of [-1,1])b(x+k*.167,-.026,-15.654,.032,.004,.072,smoke,metal);
      }
      a+=w;
    }
  }
}
