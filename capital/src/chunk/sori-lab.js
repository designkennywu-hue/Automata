// Sori photographic archive. Dimensioned in metres around a 4.8 m bench.
// Digitisation references, used for the mechanics and working sequence
// https://library.duke.edu/rubenstein/about/digital-production-center/still-image
// https://library.duke.edu/sites/default/files/inline-images/Kaiser.jpg
// https://www.museum.qld.gov.au/assets/media/project/qm/qm-website/join-and-support/2024-eofy-campaign/card-main-kurilpa-digitisation.png
// https://satakunnanmuseo.pori.fi/kokoelmat/valokuva-ja-arkistokokoelmat/
import {lay,MESH} from '../meshes.js';
import {quad,tube,skin} from './under-base.js';
import {linen,metal,wood,stone,china,brass,glow,ink,bronze,mist,steel,paper,porcelain,honey,shade} from './room-kit.js';

const {PI,sin,cos,exp}=Math;
const dark=[.013,.018,.024],graphite=[.069,.084,.091],jade=[.058,.185,.196],
  blue=[.072,.204,.322],red=[.617,.079,.032],card=[.881,.862,.758],
  cyan=[.613,.862,.937],sand=[.57,.39,.187],ash=[.552,.458,.302];
const centre=-1.46,screen=.972;
const tones={
  Frame:[dark,metal],Cable:[ink,linen],Silver:[mist,metal],Glow:[cyan,glow],
  Broad:[card,linen],Warm:[sand,linen],Cold:[jade,linen],Sky:[blue,linen]
};

// One original print and its enlarged scan. The river, hills, tower,
// bridge and reflected lights are built in the image plane, not decals.
function exposure(P,wall){
  const at=(u,v,k=0)=>wall?[.652+.492*u,1.178+.32*v,-.135+k*.0012]
                              :[centre-.15+.30*u,.961+k*.00074,.18-.195*v];
  const n=wall?[0,0,1]:[0,1,0];
  function area(F,x,y,X,Y,level){
    quad(F,[at(x,y,level),at(X,y,level),at(X,Y,level),at(x,Y,level)],n);
  }
  area(P.Warm,0,.278,1,1,0);
  area(P.Cold,0,0,1,.277,0);
  // Low sun and two successive colour planes for the terrain.
  for(let i=0;i<16;i++){
    const disk=(j,r)=>at(.718+.058*r*cos(j*PI/8),.79+.087*r*sin(j*PI/8),1);
    quad(P.Broad,[disk(i,.01),disk(i,1),disk(i+1,1),disk(i+1,.01)],n);
  }
  for(let j=0;j<2;j++){
    const line=x=>.552-.136*j+.078*cos(11*x-4*j)+.039*cos(23*x+j)+.016*sin(87*x)+.039*sin(5*x);
    for(let i=0;i<36;i++){
      const x=i/36,u=(i+1)/36,k=2+j;
      quad(j?P.Cold:P.Sky,[at(x,.275,k),at(u,.275,k),at(u,line(u),k),at(x,line(x),k)],n);
    }
  }
  for(let i=0;i<26;i++){
    const x=i*.038,h=.333+.049*sin(i*11)+.022*cos(i*4);
    area(P.Frame,x,.26,x+.026,h,4);
    if(i%3===1)area(P.Warm,x+.012,.287,x+.02,.303,5);
  }
  area(P.Frame,.263,.31,.277,.812,4.5);
  area(P.Frame,.247,.774,.295,.82,5);
  area(P.Frame,.268,.818,.274,.925,5);
  area(P.Frame,0,.181,1,.21,4);
  for(let i=0;i<9;i++){
    const x=.046+i*.115;
    area(P.Frame,x,.025,x+.02,.187,3);
    area(P.Broad,x,.216,x+.009,.226,4);
    area(P.Sky,x+.028,.06+i%3*.035,x+.083,.077+i%3*.035,4);
  }
}

// A rectangular luminaire and its shallow case tilt about the long axis.
// Separate steel hinge links keep both diffusers aimed at the same print.
function reproLights(P){
  for(const s of [-1,1]){
    const x=centre+s*.641;
    const at=(u,v,t)=>[x+s*(.734*u+.679*t),1.52-.679*u+.734*t,.015+v];
    const n=[-s*.679,-.734,0],plate=(F,w,l,t,N)=>
      quad(F,[at(-w,-l,t),at(w,-l,t),at(w,l,t),at(-w,l,t)],N);
    plate(P.Frame,.151,.244,0,n);
    plate(P.Glow,.135,.225,-.003,n);
    plate(P.Frame,.151,.244,.047,n.map(a=>-a));
    for(const d of [-1,1]){
      const u=.151*d,v=.244*d;
      quad(P.Frame,[at(u,-.244,0),at(u,.244,0),at(u,.244,.047),at(u,-.244,.047)],[s*d*.734,-.679*d,0]);
      quad(P.Frame,[at(-.151,v,0),at(.151,v,0),at(.151,v,.047),at(-.151,v,.047)],[0,0,d]);
    }
    for(let j=-2;j<=2;j++){
      const u=.038*j;
      quad(P.Silver,[at(u,-.18,.048),at(u+.009,-.18,.048),at(u+.009,.18,.048),at(u,.18,.048)],[s*.679,.734,0]);
    }
    const elbow=[x+s*.097,1.311,-.376];
    tube(P.Silver,[[x,.927,-.345],elbow,at(.053,-.242,.026)],.016,8);
    tube(P.Cable,[at(.026,-.245,.038),[x-.031*s,1.492,-.291],[x-.018*s,1.418,-.372],
      [x+.049*s,1.359,-.404],[x+.078*s,1.276,-.415],[x+.132*s,1.041,-.386],
      [x+.121*s,.957,-.38],[x+.09*s,.949,-.412]],.005,5);
  }
  // Hanging tether and the two parallel checks on the recording head.
  for(const s of [-1,1]){
    tube(P.Cable,[[centre+s*.033,1.748,.072],[centre+s*.041,1.834,.058],
      [centre+s*.064,1.859,-.042],[centre+s*.055,1.834,-.156],
      [centre+s*.074,1.742,-.272],[centre+s*.083,1.498,-.336],
      [centre+s*.096,1.091,-.342],[centre+s*.131,.955,-.359]],.006,6);
  }
  for(let j=0;j<53;j++){
    const y=1.003+.024*j,x=centre-.047,X=centre-(j%5===0?.019:.033);
    quad(P.Broad,[[x,y,-.305],[X,y,-.305],[X,y+.004,-.305],[x,y+.004,-.305]],[0,0,1]);
  }
}

// One laid-out pair of blue nitrile gloves, folded cuffs towards the edge.
function gloves(P){
  for(const s of [-1,1]){
    const at=(u,v,y=0)=>[.266+s*(.068+u-.092*v),.897+y,.207+v];
    const palm=[[-.036,.042,.003],[-.004,.045,.007],[.033,.041,.006],
      [.084,.036,.004],[.095,.044,.005],[.103,.044,.003]];
    const ring=palm.map(([v,r,h])=>Array.from({length:12},(_,j)=>at(cos(j*PI/6)*r,v,
      h*sin(j*PI/6)+.0016*sin(j*PI/2+16*v))));
    skin(P.Sky,ring,palm.map(([v])=>at(0,v)));
    for(let j=0;j<4;j++){
      const u=(j-1.5)*.021;
      tube(P.Sky,[at(u,-.019),at(u*1.13,-.058,.001),at(u*1.31,-.098+.008*(j-1)**2),
        at(u*1.37,-.121+.008*(j-1)**2,-.002)],t=>.0096-.009*t**8,6);
    }
    tube(P.Sky,[at(.032,.028),at(.051,.004),at(.062,-.013),at(.066,-.031)],t=>.012-.011*t**6,7);
    tube(P.Cold,[at(-.045,.092,.003),at(0,.092,.006),at(.044,.092,.003)],.003,5);
  }
}

function instruments(K){
  if(!MESH.soriBenchFrame){
    const P=Object.fromEntries(Object.keys(tones).map(k=>[k,[]]));
    reproLights(P);exposure(P,false);exposure(P,true);gloves(P);
    tube(P.Cable,[[screen+.1,1.257,-.252],[screen+.148,.997,-.302],[screen+.124,.915,-.371],
      [screen+.095,.909,-.38],[screen-.114,.922,-.38],[screen-.114,.95,-.408]],.005,5);
    for(const [name,F] of Object.entries(P))lay('soriBench'+name,F);
  }
  for(const [name,[colour,finish]] of Object.entries(tones))
    K.emit('soriBench'+name,0,0,0,1,1,1,colour,finish,0,finish===glow?1.54:.323,52);
}

// An uninterrupted standing surface, two drawer banks and open knee space.
function cabinet({b}){
  b(0,.829,0,4.79,.042,1.068,ash);
  b(0,.871,0,4.792,.009,1.071,graphite,stone);
  b(0,.844,.535,4.763,.008,.003,honey);
  b(0,.714,-.49,4.742,.115,.072,steel,metal);
  b(0,.736,.451,4.74,.093,.046,jade,metal);
  for(const x of [-2.347,-.648,.55,2.347]){
    for(const z of [-.442,.425]){
      b(x,.007,z,.077,.041,.079,dark,metal);
      b(x,.048,z,.061,.781,.062,steel,metal);
    }
    b(x,.135,-.01,.053,.05,.843,mist,metal);
  }
  for(const [x,w,N] of [[-1.806,.997,7],[1.915,.768,4]]){
    b(x,.007,-.012,w-.083,.095,.845,ink,metal);
    b(x,.101,-.02,w,.627,.919,jade,metal);
    b(x,.729,-.01,w,.042,.863,steel,metal);
    const h=.607/N;
    for(let i=0;i<N;i++){
      const y=.113+i*h;
      b(x,y,.451,w-.018,h-.009,.028,shade(jade,i%3===2?1.25:1.125),metal);
      for(const dx of [-.079,.079])b(x+dx,y+h*.49,.479,.012,.018,.031,bronze,brass);
      b(x,y+h*.49,.501,.171,.018,.015,mist,metal);
      b(x-w*.334,y+h*.39,.466,.107,.029,.005,bronze,brass);
      b(x-w*.334,y+h*.39+.004,.47,.095,.021,.005,card,linen);
      b(x-w*.363,y+h*.39+.006,.474,.014,.017,.003,[red,blue,ash][i%3],linen);
    }
  }
}

function copyStand({b,emit,lit}){
  const x=centre;
  b(x,.88,-.014,1.133,.048,.91,steel,metal);
  b(x,.928,-.016,1.084,.017,.876,dark,metal);
  b(x,.945,.08,.873,.008,.571,graphite,linen);
  b(x,.953,.083,.361,.007,.239,card,linen);
  // A physical colour target beside the paper, off the print itself.
  b(x+.257,.953,.113,.121,.004,.176,ink,linen);
  const chips=[porcelain,mist,steel,ink,sand,honey,red,blue,jade,bronze,[.13,.339,.168],[.386,.13,.305]];
  chips.forEach((c,i)=>b(x+.221+i%3*.036,.957,.054+Math.floor(i/3)*.038,.03,.002,.03,c,linen));
  b(x,.945,-.352,.264,.055,.16,ink,metal);
  b(x,1,-.371,.127,1.329,.125,graphite,metal);
  b(x,2.329,-.371,.138,.033,.134,dark,metal);
  b(x,1,-.304,.017,1.31,.009,steel,metal);
  for(const s of [-1,1]){
    b(x+.055*s,1,-.299,.012,1.318,.019,mist,metal);
    b(x+.641*s,.88,-.341,.119,.05,.233,ink,metal);
    b(x+.641*s,.93,-.341,.069,.045,.063,steel,metal);
  }
  b(x,1.576,-.341,.213,.187,.221,steel,metal);
  b(x,1.61,-.124,.096,.078,.227,ink,metal);
  b(x,1.632,.065,.166,.123,.171,dark,metal);
  b(x,1.746,.067,.133,.014,.122,steel,metal);
  b(x,1.656,.155,.102,.07,.012,graphite,metal);
  b(x-.052,1.704,.157,.012,.018,.016,red,metal);
  lit(x+.021,1.714,.162,.022,.006,.004,[.258,.825,.518],1.77);
  for(let i=0;i<6;i++)b(x,1.665+.007*i,.162,.054,.003,.003,ink,metal);
  const ring=(y,w,h,c)=>emit('cyl',x,y,.069,w,h,w,c,metal,0,.135,62);
  ring(1.619,.134,.013,steel);
  ring(1.569,.102,.05,dark);
  ring(1.562,.113,.007,red);
  ring(1.511,.109,.051,ink);
  ring(1.499,.112,.012,dark);
  ring(1.472,.083,.027,graphite);
  ring(1.47,.069,.003,blue);
  for(let j=0;j<18;j++){
    const a=j*PI/9;
    b(x+.055*sin(a),1.516,.069+.055*cos(a),.005,.041,.006,graphite,metal,a);
  }
  b(x+.133,1.592,-.327,.098,.113,.074,dark,metal);
  for(let i=0;i<3;i++)b(x+.14,1.616+i*.029,-.289,.054,.011,.007,i===1?jade:mist,metal);
}

function lightBox({b,lit,emit}){
  const x=-.218,z=.111;
  b(x,.88,z,.639,.037,.504,steel,metal);
  b(x,.917,z,.627,.012,.493,ink,metal);
  lit(x,.929,z,.59,.006,.462,cyan,1.46);
  // Two strips of 35 mm film. Paired, perforated edges catch light.
  for(let j=0;j<2;j++){
    const a=x-.122,v=z-.167+.047*j;
    b(a,.935,v,.284,.002,.035,honey,linen);
    for(let i=0;i<7;i++){
      b(a+(i-3)*.039,.937,v,.036,.0018,.024,[jade,blue,ink,graphite][(i+2*j)%4],china);
      for(let k=0;k<4;k++)for(const s of [-1,1])
        b(a+(i-3)*.039+(k-1.5)*.0095,.937,v+s*.014,.004,.0014,.0025,card,china);
    }
  }
  // Individually mounted transparencies in a partly emptied sheet.
  for(let j=0;j<4;j++)for(let i=0;i<6;i++){
    if((i===5&&j<2)||(i===1&&j===2))continue;
    const u=x-.232+i*.057,v=z-.059+j*.057;
    b(u,.935,v,.051,.004,.051,j===3?mist:card,linen);
    b(u,.939,v,.036,.0016,.024,[jade,blue,graphite,ink,sand][(i+j*4)%5],china);
    b(u,.9406,v+.006,.036,.0012,.012,[ink,steel,honey][(i^j)%3],linen);
    b(u-.015,.939,v-.019,.008,.0017,.003,j%2?red:ink,linen);
  }
  const tube=(y,d,h,c)=>emit('cyl',x+.182,y,z-.011,d,h,d,c,metal,0,.351,62);
  tube(.935,.072,.008,dark);
  tube(.943,.064,.047,steel);
  tube(.99,.052,.021,ink);
  tube(1.011,.054,.007,dark);
  tube(1.018,.043,.002,blue);
  b(.267,.88,.19,.312,.007,.392,shade(jade,.69),linen);
  // Negative sleeves and a tissue dispenser at the screen end.
  for(let j=0;j<4;j++)b(x-.013*j,.88+.009*j,-.3,.36,.009,.225,j%2?ash:paper,linen,-.034*j);
  b(x+.004,.916,-.305,.118,.003,.046,card,linen);
  b(x-.044,.919,-.305,.012,.002,.031,red,linen);
  b(.232,.88,-.17,.164,.078,.197,blue,linen);
  b(.232,.958,-.17,.167,.012,.2,shade(blue,1.4),linen);
  b(.232,.97,-.17,.107,.002,.049,ink,linen);
  for(let j=0;j<4;j++)b(.212+j*.015,.972,-.17,.013,.012+j*.007,.045,card,linen,.027*j);
}

function consoleBay({b,lit}){
  const x=screen;
  b(x,.88,-.226,.328,.022,.261,dark,metal);
  b(x,.902,-.277,.081,.508,.072,steel,metal);
  b(x,1.272,-.228,.162,.117,.083,graphite,metal);
  b(x,1.116,-.169,.732,.454,.061,dark,metal);
  b(x,1.136,-.137,.706,.415,.003,graphite,china);
  b(x,1.564,-.087,.75,.016,.213,ink,metal);
  for(const s of [-1,1])b(x+s*.368,1.165,-.09,.011,.399,.204,ink,metal);
  // Tonal histogram, focus strip and reference chips.
  for(let j=0;j<37;j++){
    const h=.005+.036*exp(-.025*(j-11)**2)+.065*exp(-.032*(j-24)**2)+.003*sin(3*j);
    b(1.168+.00382*j,1.414,-.133,.0035,h,.003,j<16?mist:jade,china);
  }
  for(let i=0;i<6;i++){
    b(1.236,1.202+.031*i,-.134,.134,.008,.002,steel,china);
    b(1.189+.065*(.5+.5*sin(i*8)),1.2+.031*i,-.132,.014,.012,.002,paper,china);
  }
  [jade,red,sand,blue,card,steel,ink].forEach((c,i)=>b(1.177+.02*i,1.507,-.133,.016,.014,.003,c,china));
  for(let i=0;i<9;i++){
    b(.683+.052*i,1.149,-.134,.042,.021,.002,[mist,steel,jade][i%3],china);
    b(.683+.052*i,1.149,-.132,.036,.008,.002,ink,china);
  }
  lit(1.293,1.123,-.136,.015,.004,.004,cyan,1);
  b(x-.05,.88,.256,.441,.018,.149,steel,metal);
  for(let j=0;j<6;j++)for(let i=0;i<19;i++){
    if(j===5&&i>4&&i<12)continue;
    const bar=j===5&&i===4;
    b(x-.245+.0215*i+(bar?.075:0),.898,.2+.022*j,bar?.169:.019,.01,.018,i===0&&j===0?red:ink,metal);
  }
  b(1.307,.88,.24,.194,.004,.262,graphite,linen);
  b(1.281,.884,.239,.065,.026,.117,dark,metal,-.144);
  b(1.275,.91,.213,.008,.005,.02,mist,metal,-.144);
}

function storage({b,lit}){
  // Warm timber archive bay, cool steel standards and a spare sleeve shelf.
  for(const x of [1.592,2.313]){
    b(x,.88,-.506,.029,1.685,.064,steel,metal);
    for(const h of [1.336,1.772,2.155,2.497])
      b(x,h-.074,-.31,.025,.074,.426,jade,metal);
  }
  const archive=(x,y,z,w,h,d,c,i)=>{
    b(x,y,z,w,h-.013,d,c,linen);
    b(x,y+h-.028,z,w+.006,.028,d+.006,shade(c,.87),linen);
    const Z=z+d*.5;
    b(x,y+h*.246,Z+.002,.099,.047,.005,card,linen);
    b(x-.033,y+h*.246+.006,Z+.005,.015,.033,.002,i%3?jade:red,linen);
    for(let k=0;k<2;k++)b(x+.013,y+h*.246+.012+.014*k,Z+.005,.053-.014*k,.004,.002,steel,linen);
    if(w>.23)b(x+w*.329,y+h*.324,Z+.002,.025,.018,.005,graphite,metal);
  };
  for(const h of [1.336,1.772,2.155,2.497])b(1.952,h,-.299,.838,.029,.454,ash);
  for(let i=0;i<3;i++)archive(1.956,.88+i*.103,.014,.632,.103,.449,[paper,mist,sand][i],i);
  for(let j=0;j<2;j++)for(let i=0;i<2;i++)
    archive(1.766+.366*i,1.365+.161*j,-.273,.328,.161,.349,[mist,paper,ash][i+j],i+j);
  for(let i=0;i<5;i++)archive(1.666+i*.128,1.801,-.256,.116,.287,.315,i===3?jade:mist,5-i);
  archive(1.812,2.184,-.269,.393,.219,.347,ash,1);
  archive(2.163,2.184,-.249,.279,.163,.298,steel,0);
  lit(1.947,1.319,-.146,.626,.015,.031,cyan,1.22);
}


// Felt-lined proof rail and shelf above the checking station. Enclosed
// sleeves and colour tabs keep the working prints off the light table.
function proofRail({b,lit}){
  b(-.026,1.243,-.506,1.024,.612,.052,ash);
  b(-.026,1.255,-.479,.998,.581,.012,shade(graphite,1.48),linen);
  b(-.026,1.812,-.458,1.019,.028,.035,steel,metal);
  for(const [i,u] of [-.329,-.026,.276].entries()){
    const y=1.396-.033*i;
    b(u,y,-.464,.261,1.826-y,.009,[card,paper,porcelain][i],linen);
    b(u,1.777,-.438,.055,.065,.046,dark,metal);
    b(u,1.839,-.424,.037,.015,.041,mist,metal);
    b(u-.095,y+.024,-.457,.028,.015,.006,i===1?red:jade,linen);
    for(let j=0;j<2;j++)b(u-.023,y+.021+.012*j,-.457,.094+j*.013,.005,.004,graphite,linen);
    if(i===1){
      // Balance marks around an enlarged test strip.
      b(u,y+.062,-.457,.225,.318,.006,dark,linen);
      for(let j=0;j<5;j++){
        const z=y+.069+j*.061;
        b(u,z,-.452,.178,.056,.005,shade(steel,.51+.22*j),linen);
        b(u-.006,z+.011,-.447,.156,.018,.006,shade(ink,1+.31*j),linen);
        b(u+.043,z+.026,-.446,.012,.022,.005,ink,linen);
        for(const s of [-1,1])for(let k=0;k<3;k++)
          b(u+s*.101,z+.007+.018*k,-.45,.008,.009,.008,card,linen);
      }
    }else{
      for(let j=0;j<4;j++)for(let k=0;k<2;k++){
        const x=u-.057+.114*k,t=y+.056+j*.079;
        b(x,t,-.458,.107,.072,.006,[mist,ash,steel,blue][(j+k+i)%4],linen);
        b(x,t+.004,-.453,.104,.024,.005,j%2?ink:graphite,linen);
        b(x-.031+.061*k,t+.027,-.451,.008,.032,.006,graphite,linen);
        if((i+j+k)%3===2)b(x+.034,t+.049,-.451,.012,.013,.004,paper,linen);
      }
    }
  }
  // Conduit and outlet boxes feeding the rig and display.
  b(-.49,.896,-.49,3.81,.111,.073,steel,metal);
  for(const u of [-2.161,-.699,.658,.888,1.188]){
    b(u,.915,-.442,.122,.073,.03,dark,metal);
    b(u-.03,.93,-.415,.038,.041,.027,ink,metal);
    lit(u+.036,.939,-.426,.014,.022,.005,[.95,.162,.051],1.14);
  }
  for(const x of [-.466,.538,1.332]){
    b(x,1.896,-.51,.031,.448,.056,jade,metal);
    b(x,1.904,-.34,.027,.056,.332,steel,metal);
  }
  b(.427,1.96,-.337,1.885,.038,.384,ash);
  b(.427,1.925,-.149,1.885,.047,.036,jade,metal);
  lit(.427,1.935,-.189,1.698,.018,.036,cyan,1.15);
  for(let j=0;j<7;j++){
    const x=.455+j*.067,h=.308+.019*sin(5*j),c=[mist,steel,jade,paper,ash][j%5];
    b(x,1.998,-.306,.062,h,.27,c,linen);
    b(x,2.131,-.168,.042,.115,.009,card,linen);
    b(x,2.183,-.162,.034,.009,.004,j===3?red:jade,linen);
    b(x,2.045,-.169,.023,.021,.006,dark,metal);
  }
  for(let j=0;j<2;j++){
    const x=.076-.013*j,y=1.998+j*.092;
    b(x,y,-.319,.508,.086,.286,j?mist:paper,linen);
    b(x,y+.064,-.319,.516,.028,.294,j?steel:ash,linen);
    b(x-.044,y+.011,-.174,.127,.044,.005,card,linen);
    b(x-.089,y+.019,-.17,.018,.026,.003,j?jade:red,linen);
  }
}

export function printLab(K){
  cabinet(K);copyStand(K);lightBox(K);consoleBay(K);storage(K);proofRail(K);instruments(K);
}

