// WILLOW / 2W2. The lit wire racks, brass card clips and short rows of
// viennoiserie draw on Ken's Artisan Bakery, Portland (Foodgressing)
// https://foodgressing.com/best-bakery-america-portland-oregon/
// Berry tart, opera slice and curd shelf grouping after St Honoré, Division
// https://joe.coffee/locations/or/portland/st-honor-bakery-se-division-portland/
// The shop layout, equipment fits and dimensions here are design estimates.
import {lay,MESH} from '../meshes.js';
import {skin,quad,tube} from './under-base.js';
import {letters} from './channel-letters.js';
import {brass,stone,wood,bronze,metal,ink,walnut,honey,linen,china,steel,mist,porcelain,paper,shade} from './room-kit.js';

const fir=[.043,.114,.079],pale=[.471,.598,.487],gold=[.742,.423,.141],
  biscuit=[.601,.206,.038],coffee=[.096,.027,.012],raspberry=[.591,.028,.044],
  clay=[.449,.088,.048],custard=[.973,.542,.081],cream=[.91,.825,.66];
const {sin,cos,PI}=Math;
function pastries(){
  if(MESH.willowRoll)return;
  // Tapered, overlapping rolled layers around a curved spine. Flatten the
  // underside on the baking steel and pinch the two ends.
  const F=[],rings=[],line=[];
  for(let j=0;j<=24;j++){
    const t=j/24,u=2*t-1,L=.001+.996*sin(t*PI)**.61*(.91+.09*cos(16*PI*t));
    const x=t-.5,y=.425*L,z=.645*u*u-.169;
    line.push([x,y,z]);
    rings.push(Array.from({length:8},(_,i)=>{
      const a=i*PI/4;
      return [x,Math.max(0,y+.56*cos(a)*L),z+.323*L*sin(a)];
    }));
  }
  skin(F,rings,line);lay('willowRoll',F);
  // Small fluted pastry shells. The cut lip surrounds the curd or jam.
  const T=[],n=24;
  for(let j=0;j<n;j++){
    const p=(k,r,h)=>[sin(k*2*PI/n)*r*(k%2?.93:1),h,cos(k*2*PI/n)*r*(k%2?.93:1)];
    quad(T,[p(j,.38,0),p(j,.5,1),p(j+1,.5,1),p(j+1,.38,0)],p(j,.5,-.133));
    quad(T,[p(j,.5,1),p(j,.419,1),p(j+1,.419,1),p(j+1,.5,1)],[0,1,0]);
  }
  lay('willowCrust',T);
  // A tiny turned topping reused for berries and dots of piped cream.
  const B=[],centres=[],profile=[[.028,0],[.423,.112],[.495,.442],[.324,.834],[.022,1]];
  for(const [r,y] of profile){
    centres.push([0,y,0]);
    B.push(Array.from({length:7},(_,i)=>[r*sin(i*2*PI/7)+.04*y,y,r*cos(i*2*PI/7)]));
  }
  const berry=[];skin(berry,B,centres);lay('willowBerry',berry);
  const H=[];
  tube(H,Array.from({length:13},(_,i)=>[-.425*cos(i*PI/12),.1+.83*sin(i*PI/12),0]),.052,6);
  lay('willowCord',H);
  const W=[];
  tube(W,[[0,.017,-.45],[0,.648,-.45],[0,.853,-.396],[0,.964,-.221],[0,.998,.012],
    [0,.936,.227],[0,.821,.375],[0,.709,.397]],.05,10);
  lay('willowTap',W);
  const U=[];
  tube(U,[[-.326,.15,.361],[-.342,.31,.318],[-.369,.74,.215],[-.397,.929,.032],
    [-.39,.938,-.318],[-.29,.71,-.423],[0,.58,-.461],[.29,.71,-.423],[.39,.938,-.318],
    [.397,.929,.032],[.369,.74,.215],[.342,.31,.318],[.326,.15,.361]],.064,6);
  lay('willowTongs',U);
}

export function alderBakery(f,K,V,glass){
  pastries();
  const h=f.upperFloor;
  const o=(shape,x,y,z,w,H,d,C,m=wood,turn=0,near=44)=>K.emit(shape,x,h+y,z,w,H,d,C,m,turn,.315,near);
  const b=(...a)=>o('box',...a),cab=(x,y,z,...a)=>K.b(x,y+h,z,...a),
    c=(x,y,z,w,H,C,m=metal)=>o('cyl',x,y,z,w,H,w,C,m),
    light=(x,y,z,w,d,p=1.7)=>K.lit(x,h+y,z,w,.014,d,[1,.777,.484],p);
  f.mark('bakery display',-7.58,-3.04,h+1);
  Object.assign(f.special??={},{
    alderpastry:[-7.465,-1.814,h+1.415,28,11,78],
    alderoven:[-10.891,-3.29,h+1.58,-38,6,84]
  });
  // Counter stops short of the west windows, leaving a staff entrance
  // and a clear working lane between the open backs and the bakeoff line.
  cab(-8.61,0,-3.4,3.193,.126,.684,ink,metal);
  cab(-8.61,.126,-3.365,3.282,.476,.747,fir);
  for(let j=0;j<54;j++)
    b(-10.21+.0604*j,.158,-2.979,.047,.432,.029,shade(walnut,1.165+.15*cos(2*j)));
  cab(-8.61,.602,-3.365,3.31,.032,.78,bronze,brass);
  cab(-8.61,.634,-3.365,3.345,.069,.841,cream,stone);
  // Bread and pastry cases share a centre jamb and removable trays.
  // Angle clips carry the intermediate shelves. Staff side stays open.
  const a=-9.178,A=-6.961;
  glass.end(a,A,h+.703,h+1.379,h+1.379,-3.008,1);
  glass.roof(a,h+1.379,A,h+1.379,-3.685,-3.008);
  for(const [x,sign] of [[a,-1],[A,1]])glass.side(x,-3.685,-3.008,h+.703,h+1.379,sign);
  for(const x of [a,(a+A)*.5,A]){
    for(const z of [-3.681,-3.008])b(x,.703,z,.033,.682,.032,bronze,brass);
    b(x,1.362,-3.343,.024,.029,.632,bronze,brass);
    for(const y of [.927,1.145])b(x,y,-3.346,.035,.022,.644,steel,metal);
  }
  for(const z of [-3.669,-3.013])b(-8.069,1.359,z,2.26,.039,.044,gold,brass);
  for(let row=0;row<3;row++){
    const y=.732+.218*row, inset=.04*row;
    b(-8.069,y-.029,-3.362-inset/2,2.209,.029,.625-inset,steel,metal);
    b(-8.069,y-.026,-3.042-inset,2.221,.022,.019,gold,brass);
    light(-8.069,y+.178,-3.103-inset,2.16,.032,1.18);
    if(row===2)b(-8.069,1.32,-3.161,2.204,.058,.051,bronze,brass);
    else b(-8.069,y+.192,-3.103-inset,2.17,.009,.04,ink,metal);
    for(let col=0;col<4;col++){
      const x=-8.893+col*.549,k=(row*4+col)%6,t=y+.015,z=-3.379-inset/2;
      const dark=(col+row)%2;
      b(x,y,z,.51,.015,.497,dark?ink:mist,metal);
      for(const side of [-1,1])b(x+.251*side,t,z,.008,.014,.497,steel,metal);
      // Small stamped metal clip, price slip and a colour-coded seal.
      const u=x-.142,v=-3.076-inset;
      b(u,y,v,.081,.009,.049,bronze,brass);
      b(u,y+.009,v,.011,.058,.011,bronze,brass);
      b(u,y+.053,v+.007,.13,.07,.007,paper,linen);
      for(let j=0;j<2;j++)b(u-.012+j*.012,y+.1-.021*j,v+.012,.083-.032*j,.007,.004,coffee,linen);
      b(u+.043,y+.061,v+.013,.024,.023,.004,clay,linen);
      for(let i=0;i<6;i++){
        // Partial batches read as a mid-service case.
        if((row*3+col+i*4)%11===2)continue;
        const j=i%3,U=x+(j-1)*.155,Z=z+(i<3?.091:-.112)+.009*sin(i+col);
        if(k===0||k===4){
          o('willowRoll',U,t,Z,.149,.084,.119,shade(biscuit,(k?.78:1.11)+.093*cos(i)),china,(i-3)*.069);
        }else if(k===1||k===5){
          o('willowCrust',U,t,Z,.127,.033,.127,shade(biscuit,.86));
          c(U,t,Z,.1,.036,k===5?custard:raspberry,china);
          for(let s=-1;s<=1;s++){
            o('willowBerry',U+.029*s,t+.031,Z+(s?.009:-.014),.037,s?.046:.056,.037,
              k===5?cream:(s===1?[.048,.045,.124]:shade(raspberry,1.17+.3*s)),china);
          }
        }else if(k===2){
          b(U,t,Z,.091,.074,.135,coffee,china);
          for(const H of [.019,.049])b(U,t+H,Z,.094,.009,.138,shade(cream,.846),linen);
          b(U,t+.074,Z,.092,.008,.136,[.044,.013,.009],china);
          b(U-.014,t+.082,Z-.025,.029,.014,.042,cream,china,-.285);
          o('willowBerry',U+.012,t+.081,Z+.029,.026,.024,.027,raspberry,china);
        }else{
          o('inBread',U,t,Z,.121,.07,.119,biscuit);
          o('inBread',U,t+.043,Z,.109,.041,.107,i%2?cream:pale,china);
          o('willowBerry',U,t+.076,Z,.031,.026,.031,raspberry,china);
        }
      }
    }
  }
  // Rigid takeaway carriers by the customer display and a recessed
  // stainless return for trays with its own raised landing.
  cab(-9.726,.703,-3.373,1.065,.212,.726,fir);
  cab(-9.726,.915,-3.377,1.081,.046,.787,cream,stone);
  b(-10.047,.736,-2.998,.331,.131,.025,steel,metal);
  b(-10.047,.755,-2.982,.306,.093,.013,ink,metal);
  b(-10.047,.743,-2.973,.312,.012,.049,mist,metal);
  for(let i=0;i<2;i++){
    const x=-10.067+.319*i,z=-3.464+.17*i,H=i?.271:.323;
    b(x,.961,z,.26,H-.045,.141,i?cream:honey,linen);
    b(x,.916+H,z,.263,.002,.146,coffee,linen);
    for(const side of [-1,1]){
      b(x,.961,z+side*.076,.275,H,.01,i?cream:honey,linen);
      b(x+.134*side,.961,z,.008,H-.005,.142,i?shade(cream,.78):shade(honey,.78),linen);
    }
    for(const s of [-1,1])o('willowCord',x,.952+H,z+s*.067,.14,.103,.09,walnut,linen);
    o('disc',x,1.039,z+.084,.109,.109,.011,fir,linen);
    b(x,1.078,z+.091,.049,.009,.004,cream,linen);
  }
  b(-9.428,.961,-3.403,.271,.027,.24,ink,metal);
  c(-9.428,.988,-3.388,.048,.12,bronze,brass);
  b(-9.428,1.066,-3.388,.289,.178,.04,ink,metal);
  b(-9.428,1.081,-3.364,.264,.147,.011,[.057,.181,.157],china);
  for(let j=0;j<3;j++)b(-9.464,1.111+.038*j,-3.356,.086+.032*j,.01,.006,pale,china);
  b(-9.334,1.116,-3.355,.045,.056,.007,paper,china);
  // Spring tongs on a clean drip tray beside the till. Ends flare
  // into perforated paddles so that the server can lift a soft bun.
  b(-9.524,.961,-3.658,.532,.018,.167,steel,metal);
  b(-9.524,.979,-3.658,.517,.003,.154,paper,linen);
  o('willowTongs',-9.52,.988,-3.658,.099,.042,.364,mist,metal,PI/2);
  for(const s of [-1,1]){
    const z=-3.658+s*.033;
    o('inBread',-9.381,.982,z,.095,.02,.043,mist,metal);
    for(let i=-1;i<=1;i++)b(-9.382+.016*i,.999,z,.007,.003,.024,steel,metal);
  }
  bakehouse();
  function bakehouse(){
    // Pale green ceramic back wall and a dry timber sign over the cooling shelves.
    cab(-9.073,0,-5.505,4.364,3.418,.084,pale,china);
    for(let j=0;j<21;j++)b(-11.167+j*.21,.915,-5.46,.006,1.388,.009,shade(pale,.614),china);
    for(let j=0;j<7;j++)b(-9.07,1.007+j*.21,-5.456,4.354,.004,.006,shade(pale,.608),china);
    cab(-9.073,2.307,-5.399,4.372,.844,.13,fir);
    for(const H of [2.343,3.082])b(-9.073,H,-5.319,4.349,.023,.036,gold,brass);
    letters('WILLOW');
    o('valeWILLOW',-9.073,2.531,-5.34,2.056,.366,.049,cream,china,0,115);
    for(const s of [-1,1]){
      const x=-9.073+1.607*s;
      b(x,2.718,-5.305,.518,.016,.064,gold,brass);
      for(let j=-1;j<=1;j++)o('disc',x+.145*j,2.61,-5.304,.064,.061,.063,gold,brass);
    }
    cab(-9.06,3.16,-5.184,4.368,.175,.721,walnut);
    light(-9.058,3.146,-4.886,4.201,.048);
    // Double deck oven, brushed steel doors, lamp strip, capillary
    // thermometers, brass pulls and a vent hood on the return.
    const x=-10.652;
    cab(x,0,-5.112,1.115,.163,.61,ink,metal);
    cab(x,.163,-5.193,1.184,1.757,.52,steel,metal);
    for(const side of [-1,1])b(x+.572*side,.163,-4.839,.04,1.757,.188,steel,metal);
    b(x,.163,-4.839,1.108,.519,.211,steel,metal);
    b(x,1.856,-4.839,1.107,.064,.203,steel,metal);
    for(let j=0;j<2;j++){
      const y=.682+j*.603;
      // Split the door around an actual recess. A batch sits on the
      // lower hearth. The upper one is empty, ready to reload.
      b(x,y-.003,-4.816,1.156,.099,.228,mist,metal);
      b(x,y+.388,-4.816,1.156,.208,.228,mist,metal);
      b(x-.561,y+.096,-4.816,.033,.292,.228,mist,metal);
      b(x+.445,y+.096,-4.816,.258,.292,.228,mist,metal);
      const C=x-.112;
      for(const dy of [.073,.355])b(C,y+dy,-4.715,.865,.054,.055,ink,metal);
      for(const dx of [-.414,.414])b(C+dx,y+.127,-4.715,.037,.228,.055,ink,metal);
      b(C,y+.094,-4.924,.86,.292,.018,coffee,china);
      glass.end(C-.405,C+.405,h+y+.111,h+y+.392,h+y+.392,-4.716,1);
      light(C,y+.34,-4.814,.762,.074,2.34);
      b(C,y+.119,-4.818,.82,.021,.206,steel,metal);
      if(j===0)for(let i=-2;i<=2;i++)
        o('inBread',C+i*.153,y+.14,-4.824,.139,.096,.128,shade(biscuit,1.28+.24*sin(i)));
      b(x+.446,y+.078,-4.683,.189,.42,.045,ink,metal);
      for(let i=0;i<2;i++){
        const Y=y+.116+.151*i;
        o('disc',x+.448,Y,-4.646,.102,.102,.036,i?cream:steel,metal);
        b(x+.448,Y+.04,-4.625,.013,.042,.012,clay,metal);
        b(x-.111+(i-.5)*.771,y+.461,-4.637,.048,.056,.136,ink,metal);
      }
      b(x-.111,y+.47,-4.568,.906,.039,.05,bronze,brass);
    }
    for(let j=0;j<5;j++)b(x,.276+j*.057,-4.731,.96,.021,.018,ink,metal);
    cab(x,1.981,-5.016,1.206,.158,.892,steel,metal);
    cab(x,2.139,-5.254,.484,.168,.403,mist,metal);
    // Under-counter proving drawers with inset pulls. The left end is
    // kept clear for the baker's peel and a just-turned loaf.
    cab(-8.461,0,-5.172,3.128,.135,.537,ink,metal);
    // Plumbed sink at the east end. Cut both the worktop and base
    // cabinet around a 610 x 412 mm bowl instead of a painted decal.
    cab(-9.08,.135,-5.153,1.94,.733,.609,walnut);
    cab(-7.491,.135,-5.153,1.238,.451,.609,walnut);
    cab(-7.491,.586,-4.868,1.238,.282,.039,walnut);
    for(let sign of [-1,1])b(-7.491+sign*.598,.586,-5.172,.041,.282,.563,walnut);
    const sink=-7.536,Z=-5.087;
    for(const [lo,hi] of [[-10.055,sink-.305],[sink+.305,-6.867]])
      cab((lo+hi)/2,.868,-5.106,hi-lo,.062,.709,porcelain,stone);
    for(const [lo,hi] of [[-5.46,Z-.206],[Z+.206,-4.752]])
      b(sink,.868,(lo+hi)/2,.61,.062,hi-lo,porcelain,stone);
    b(sink,.676,Z,.633,.024,.431,steel,metal);
    for(const side of [-1,1]){
      b(sink+.305*side,.698,Z,.017,.236,.421,mist,metal);
      b(sink,.699,Z+.206*side,.594,.234,.017,mist,metal);
      b(sink+side*.307,.93,Z,.025,.008,.448,steel,metal);
      b(sink,.93,Z+side*.211,.593,.009,.024,steel,metal);
    }
    c(sink,.7,Z,.103,.004,ink);
    c(sink,.704,Z,.083,.002,mist);
    for(let i=-1;i<=1;i++)b(sink+.02*i,.706,Z,.009,.002,.046,steel,metal);
    c(sink,.93,-5.367,.091,.041,steel);
    c(sink,.971,-5.367,.063,.079,mist);
    o('willowTap',sink,1.037,-5.2545,.317,.256,.25,mist,metal);
    c(sink,1.198,-5.155,.044,.041,steel);
    b(sink+.071,1.016,-5.367,.103,.019,.018,bronze,brass);
    b(sink+.118,1.017,-5.367,.022,.061,.022,bronze,brass);
    c(-7.093,.93,-5.298,.108,.174,shade(fir,1.7),china);
    c(-7.093,1.104,-5.298,.057,.034,bronze,brass);
    c(-7.093,1.138,-5.298,.019,.035,ink);
    b(-7.13,1.167,-5.298,.113,.016,.029,ink,metal);
    b(-7.093,.976,-5.245,.073,.076,.01,cream,linen);
    for(let i=0;i<5;i++)for(let j=0;j<2;j++){
      const u=-9.731+.633*i,y=.146+.358*j;
      b(u,y,-4.83,.615,.341,.042,shade(fir,1.25),metal);
      b(u,y+.252,-4.788,.213,.027,.051,bronze,brass);
    }
    for(const H of [1.57,1.989]){
      b(-8.445,H,-5.234,3.096,.051,.465,walnut);
      light(-8.439,H-.014,-5.034,3.017,.026,1.35);
      for(let i=0;i<4;i++){
        b(-9.777+i*.884,H-.126,-5.425,.031,.127,.059,bronze,brass);
        b(-9.777+i*.884,H-.028,-5.247,.033,.029,.381,bronze,brass);
      }
      for(let j=0;j<6;j++){
        const u=-9.71+.497*j,y=H+.051;
        b(u,y,-5.218,.475,.016,.376,steel,metal);
        if(H>1.8&&j<3){
          for(let i=0;i<3;i++)o('inBread',u,y+.016,-5.342+.121*i,.455,.093,.1,shade(biscuit,1.2+.1*i));
        }else if(j<4||H>1.8){
          o('inBread',u,y+.016,-5.215,.348,.207,.287,shade(biscuit,.754+.206*cos(j)));
          for(let i=-1;i<=1;i++)o('inBread',u+i*.069,y+.189,-5.219,.036,i?.032:.045,.146,shade(honey,1.34),wood,-.412);
        }else if(j===4){
          for(let i=0;i<4;i++)b(u,y+.016+.032*i,-5.22,.463,.024,.374,mist,metal);
        }else for(let i=0;i<3;i++){
          const h=y+.016+.106*i;
          b(u,h,-5.191,.318,.087,.306,cream,linen);
          b(u,h+.087,-5.191,.328,.019,.317,i===1?honey:paper,linen);
          b(u,h+.011,-5.033,.059,.075,.012,fir,linen);
        }
      }
    }
    b(-9.556,.93,-5.098,.741,.037,.514,honey);
    o('inBread',-9.611,.967,-5.094,.383,.163,.269,shade(paper,.914),linen);
    c(-9.022,.93,-5.24,.158,.231,paper,china);
    c(-9.022,1.161,-5.24,.163,.031,bronze,brass);
    // Countertop planetary mixer with a split head, polished guard,
    // bowl, drive spindle and a small lock lever.
    const u=-8.523;
    b(u,.93,-5.137,.464,.062,.556,clay,metal);
    b(u,.992,-5.329,.238,.377,.148,clay,metal);
    o('inCup',u,.992,-5.038,.375,.259,.373,mist,metal);
    c(u,1.242,-5.038,.372,.015,steel);
    c(u,1.257,-5.039,.042,.122,ink);
    o('inBread',u,1.303,-5.148,.331,.169,.561,clay,metal);
    b(u,1.325,-5.137,.328,.053,.49,clay,metal);
    b(u,1.356,-4.882,.234,.026,.061,bronze,brass);
    for(let i=0;i<3;i++)
      b(-7.052,.93+i*.021,-4.959,.257,.021,.241,i%2?fir:cream,linen);
  }
}
