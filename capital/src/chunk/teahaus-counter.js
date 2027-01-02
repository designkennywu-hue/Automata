// Singapore National Heritage Board, celadon service, loose leaf and paper parcels
// https://www.roots.gov.sg/ich-landing/ich/Making-and-Sharing-of-Tea
// Pek Sin Choon at the tea table, kettle, dark wet tray, small clay brewing vessels
// https://www.timeout.com/singapore/shopping/pek-sin-choon-tea-merchants
// This is a fictional shop. Sizes are modelling estimates in metres. The
// counterweighted pouring cradle is a shop-made adaptation for this setting.
import {MESH,lay} from '../meshes.js';
import {quad,skin,tube} from './under-base.js';
import {bar} from './channel-letters.js';
import {bronze,wood,brass,china,linen,metal,ink,paper,honey,walnut,shade} from './room-kit.js';

const {PI,cos,sin}=Math,clay=[.344,.067,.021],soot=[.022,.021,.018],lacquer=[.096,.033,.014],
  amber=[.75,.232,.019],gold=[.697,.409,.143],jade=[.076,.258,.203],celadon=[.36,.541,.389],
  moss=[.17,.233,.056],verm=[.522,.042,.019],indigo=[.032,.116,.144];
const top=.952,wet=1.002,X=-1.84,Z=-1.47;

function forms(){
  if(MESH.inTeahausClay)return;
  let F=[];
  const finish=id=>{lay('inTeahaus'+id,F);F=[];};
  function lathe(id,p,n=14){
    for(let i=0;i<n;i++){
      const a=2*PI*i/n,b=2*PI*(i+1)/n,m=(a+b)/2;
      const at=(t,[r,h])=>[r*sin(t),h,r*cos(t)];
      for(let j=1;j<p.length;j++){
        const v=p[j-1],w=p[j],h=w[1]-v[1];
        quad(F,[at(a,v),at(b,v),at(b,w),at(a,w)],[h*sin(m),v[0]-w[0],h*cos(m)]);
        // Preserve the profile's hand-cut bevels while smoothing the
        // wheel direction. Keep the negative radius normal inside a cup.
        const face=F[F.length-1],len=Math.hypot(h,v[0]-w[0]);
        face.N=face.P.map(([x,,z])=>{
          const r=Math.hypot(x,z)*len;
          return [x*h/r,(v[0]-w[0])/len,z*h/r];
        });
      }
    }
    if(id)finish(id);
  }
  // A quarter-round at each end of the counter and a softly rolled lip.
  const levels=[[0,.91],[.16,.966],[.56,1],[.84,1],[1,.976]];
  const rings=levels.map(([y,k])=>{
    const out=[];
    for(let i=0;i<4;i++)for(let j=0;j<=9;j++){
      const a=(i+j/9)*PI/2;
      out.push([(i<2?.21:-.21)+.29*k*sin(a),y,(i===0||i===3?.44:-.44)+.06*k*cos(a)]);
    }
    return out;
  });
  skin(F,rings,levels.map(([y])=>[0,y,0]));
  for(const i of [0,rings.length-1]){
    const p=rings[i],o=[0,levels[i][0],0];
    p.forEach((a,j)=>quad(F,[a,p[(j+1)%p.length],o,o],[0,i?1:-1,0]));
  }
  finish('Bullnose');

  // Small wheel-thrown brewer. Sweep the handle and spout in their own
  // plane to keep the loop untwisted through the vertical tangent.
  function arc(path,r){
    const centers=path.map(([y,z])=>[0,y,z]);
    const rings=path.map(([y,z],i)=>{
      const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];
      const t=Math.atan2(b[0]-a[0],b[1]-a[1]),s=Array.isArray(r)?r[i]:r;
      return Array.from({length:10},(_,k)=>[s*cos(k*PI/5),y+s*cos(t)*sin(k*PI/5),z-s*sin(t)*sin(k*PI/5)]);
    });
    skin(F,rings,centers);
  }
  arc([[.025,-.049],[.034,-.065],[.035,-.082],[.029,-.094],[.016,-.099],[0,-.098],[-.012,-.089],[-.021,-.077],[-.023,-.052]],.0078);
  arc([[-.012,.046],[-.007,.069],[.004,.082],[.022,.091],[.034,.104],[.038,.117],[.038,.125]],
      [.026,.019,.014,.011,.009,.008,.009]);
  lathe('',[[.0001,-.046],[.038,-.046],[.04,-.04],[.055,-.031],[.063,-.017],[.065,-.002],[.062,.011],
    [.052,.024],[.036,.031],[.036,.036],[.033,.037],[.036,.04],[.026,.045],[.006,.047],[.006,.05],
    [.01,.056],[.008,.062],[.0001,.064]],22);
  const hot=F;
  const tilt=([x,y,z])=>[x,y*cos(.73)-z*sin(.73),z*cos(.73)+y*sin(.73)];
  finish('Clay');
  F=hot.map(({P,N})=>({P:P.map(tilt),N:N.map(tilt)}));
  finish('Tilt');
  const [,y,z]=tilt([0,.038,.125]);
  arc([[y,z-.003],[y-.007,z+.004],[y-.017,z+.008],[y-.031,z+.011],[y-.05,z+.014],[-.132,z+.016]],
      [.005,.0055,.004,.0034,.003,.0027]);
  finish('Pour');

  lathe('Cup',[[.0001,0],[.017,0],[.017,.005],[.026,.009],[.034,.02],[.039,.039],[.042,.045],
    [.039,.046],[.036,.04],[.031,.022],[.023,.013],[.015,.009],[.0001,.009]],16);
  lathe('Rim',[[.037,.034],[.0385,.034],[.0395,.0379],[.038,.0379]],16);
  lathe('Dish',[[.0001,0],[.027,0],[.028,.004],[.062,.011],[.064,.016],[.058,.015],[.03,.008],[.0001,.008]],16);
  lathe('Binding',[[.5,0],[.5,1],[.453,1]],12);
  lathe('Tin',[[.001,0],[.457,0],[.5,.043],[.5,.83],[.464,.86],[.465,.98],[.45,1],[.001,1]],12);
  lathe('Urn',[[.001,0],[.37,0],[.372,.046],[.45,.114],[.493,.263],[.5,.65],[.45,.75],
    [.341,.81],[.34,.841],[.37,.854],[.36,.876],[.07,.924],[.07,.935],[.104,.973],[.091,.994],[.001,1]],16);
  lathe('Kettle',[[.001,0],[.161,0],[.181,.028],[.178,.066],[.163,.082],[.169,.158],[.184,.189],[.184,.41],
    [.176,.436],[.15,.452],[.145,.485],[.115,.505],[.031,.529],[.023,.541],[.037,.551],[.031,.57],[.001,.57]],24);
  tube(F,[[.15,.144,0],[.208,.144,0],[.25,.148,0],[.277,.146,0],[.286,.125,0],[.286,.084,0]],.017,12);
  for(const s of [-1,1])arc([[.377,s*.17],[.398,s*.215],[.394,s*.241],[.372,s*.256],[.332,s*.254],[.312,s*.23],[.314,s*.177]],.013);
  finish('Taps');

  // Raised brush mark 茶 on the tea chest, the sample tickets and the till.
  [[-.42,.802,.388,.841,.065],[-.235,.95,-.163,.681,.075],[.236,.986,.133,.685,.083],
    [.038,.748,-.18,.521,.087],[-.153,.545,-.468,.371,.059],[-.013,.695,.189,.516,.072],
    [.169,.527,.445,.438,.092],[-.306,.34,.266,.39,.065],[.002,.527,.003,.018,.082],
    [-.132,.252,-.358,.082,.078],[.14,.264,.339,.091,.08]]
    .forEach(([x,y,u,v,w],i)=>bar(F,x,y,u,v,w,0,.018+i*.0018));
  // The brush strokes are pressed to a backing on every use.
  F=F.filter(face=>face.N[0][2]>-.99);
  finish('Mark');
  // A curled dry bud with a raised midrib.
  for(const s of [-1,1]){
    const a=[0,.18,-.5],b=[s*.48,.13,-.06],c=[0,.98,.5],d=[0,.65,.05];
    for(const q of [1,-1])quad(F,[a,b,c,d],[0,q,0]);
  }
  finish('Bud');
}

export function tasting(K,f){
  forms();
  const {emit,b,roll,pick,lit,cyl}=K;
  const model=(id,x,y,z,w,h,d,c,m=china,a=0,range=62)=>emit('inTeahaus'+id,x,y,z,w,h,d,c,m,a,roll(),range);
  const mark=(x,y,z,s,c)=>model('Mark',x,y,z,s,s,s,c,brass,PI/2,s<.14?62:148);
  const pot=(x,y,z,s,c,a=0)=>model('Clay',x,y+.046*s,z,s,s,s,c,china,a);
  const cup=(x,y,z,s,c,full=false)=>{
    model('Dish',x,y,z,s,s,s,c);
    model('Cup',x,y+.008*s,z,s,s,s,celadon);
    model('Rim',x,y+.008*s,z,s,s,s,bronze,brass);
    if(full)cyl(x,y+.033*s,z,.063*s,.006*s,amber,china);
  };
  function caddy(x,y,z,w,h,c){
    model('Tin',x,y,z,w,h,w,c,metal);
    model('Binding',x,y+.838*h,z,w*1.01,.048*h,w*1.01,gold,brass);
    b(x+w*.49,y+.118*h,z,.014,h*.602,w*.45,paper,linen);
    mark(x+w*.49+.0071,y+.326*h,z,w*.35,verm);
  }

  // Rounded tasting island on a recessed brass shoe, lacquered ribs, oiled end grain.
  const U=-1.965,V=-1.7;
  for(const [y,w,h,d,c,m] of [[0,.854,.105,5.32,soot,metal],[.105,.95,.045,5.44,bronze,brass],
    [.15,.951,.636,5.45,lacquer,wood],[.786,1.043,.047,5.6,bronze,brass],
    [.833,1.106,.028,5.724,soot,wood],[.861,1.222,.091,5.938,honey,wood]]){
    model('Bullnose',U,y,V,w,h,d,c,m,0,148);
  }
  for(let i=-32;i<=32;i++){
    b(-1.491,.152,V+i*.071,.043,.633,.054,shade(walnut,.68+.5*roll()));
  }
  for(let i=-2;i<=2;i++){
    const z=V+i*.904;
    b(-2.44,.201,z,.034,.523,.87,walnut);
    b(-2.473,.641,z,.048,.031,.186,bronze,brass);
  }
  b(-1.459,.192,Z,.043,.55,.592,lacquer);
  mark(-1.436,.263,Z,.405,gold);
  b(-1.41,.269,Z-.206,.023,.074,.063,verm,china);

  // The drainage tray sits on a woven runner. A pair of bronze trunnions
  // holds the tilted brewer over the sharing bowl so nothing floats.
  b(-1.937,top,Z,.983,.005,1.17,indigo,linen);
  for(const e of [-1,1])for(const d of [.53,.546])b(-1.937,top+.005,Z+e*d,.981,.0015,.005,gold,linen);
  b(X,.957,Z,.616,.03,.921,soot,china);
  for(const e of [-1,1]){
    b(X+.295*e,.987,Z,.026,.026,.92,ink,china);
    b(X,.987,Z+.448*e,.56,.026,.026,ink,china);
    b(X+.295*e,1.013,Z-.26,.022,.002,.148,bronze,brass);
  }
  for(let i=-12;i<=12;i++)b(X,.987,Z+i*.035,.558,.015,.03,shade(ink,.97+roll()*.44),china);
  b(X,wet,Z-.027,.198,.012,.127,lacquer);
  for(const e of [-1,1]){
    b(X+.081*e,wet+.026,Z,.012,.142,.018,bronze,brass);
    b(X+.081*e,wet+.012,Z-.005,.019,.015,.072,gold,brass);
    b(X+.079*e,wet+.148,Z,.04,.024,.024,gold,brass);
  }
  b(X+.11,wet+.151,Z,.023,.019,.019,soot,metal);
  model('Tilt',X,wet+.16,Z,1,1,1,clay);
  model('Pour',X,wet+.16,Z,1,1,1,amber);
  cup(X,wet,Z+.132,1.47,indigo,true);
  for(let j=-2;j<=2;j++)cup(X+.191,wet,Z+.154*j,.846,j%2?jade:paper,j!==0);
  pot(X-.082,wet,Z-.264,1.17,lacquer,.61);
  cup(X-.146,wet,Z+.316,.89,clay);
  // A pair of lacquered bamboo picks and four brass corner inlays.
  for(const e of [-1,1]){
    b(X-.221+e*.009,wet,Z-.043,.007,.007,.208,honey,wood,e*.026);
    for(const s of [-1,1]){
      b(X+.293*e,1.013,Z+.399*s,.006,.001,.112,bronze,brass);
      b(X+.262*e,1.013,Z+.448*s,.055,.001,.006,bronze,brass);
      b(X+.236*e,1.013,Z+.44*s,.006,.001,.01,bronze,brass);
    }
  }
  caddy(-2.289,.957,Z-.348,.157,.197,jade);
  caddy(-2.305,.957,Z-.16,.121,.169,verm);
  // Six tools in a bamboo pot. A bamboo measure, tongs, and a pair of tea needles.
  model('Tin',-2.27,.957,Z+.284,.111,.131,.111,honey,wood);
  cyl(-2.27,1.088,Z+.284,.095,.002,soot,metal);
  for(let j=0;j<6;j++){
    const a=j*PI/3,x=-2.27+.032*cos(a),z=Z+.284+.032*sin(a),h=.062+.052*roll();
    b(x,1.087,z,.009,h,.008,pick([walnut,honey,paper]),wood,a);
    if(j%2===0)b(x,1.086+h,z,.021,.054,.009,honey,wood,a);
  }
  f.mark('gongfu pouring tray',X,Z,wet+.16);

  // Three infusions offered dry for smelling. Use the same tasting bowls
  // on a taller foot and distinguish rolled green, oxidized and dark roasts.
  b(-1.926,top,.113,.808,.013,1.23,jade,linen);
  for(let j=-1;j<=1;j++){
    const v=.102+j*.38,tint=[soot,moss,walnut][j+1];
    const x=-1.801+(j===0?.027:0);
    caddy(-2.161,.965,v+.052,.161,.211,[indigo,clay,celadon][j+1]);
    model('Dish',x,.965,v,2.025,1.38,2.025,walnut,wood);
    model('Cup',x,.976,v,2.19,1.43,2.19,paper);
    cyl(x,1.002,v,.132,.017,shade(tint,.63),china);
    for(let i=0;i<21;i++){
      const a=i*2.4,r=.059*Math.sqrt(i/21);
      model('Bud',x+r*cos(a),1.017,v+r*sin(a),.012+roll()*.014,.012+.02*roll(),.031+roll()*.024,shade(tint,.65+1.23*roll()),linen,roll()*PI);
    }
    b(-1.594,.965,v,.048,.015,.152,walnut);
    b(-1.592,.98,v,.008,.077,.134,paper,linen);
    mark(-1.587,.986,v+.025,.057,verm);
    for(let k=0;k<=j+1;k++)b(-1.586,.996,v-.013-k*.016,.003,.039-k*.004,.005,ink,metal);
  }
  f.mark('aroma samples',-1.8,.102,1.03);
  // Cast boiler on an inset hotplate with drain, fill gauge and manual lever.
  const B=-2.088,D=-3.743;
  b(-1.957,top,D,.85,.033,.743,soot,metal);
  for(let i=-7;i<=7;i++)b(-1.795,.985,D+.031*i,.189,.008,.018,bronze,brass);
  model('Kettle',B,.985,D,1,1,1,ink,metal);
  model('Taps',B,.985,D,1,1,1,bronze,brass);
  for(const [y,d,h] of [[.04,.369,.019],[.19,.377,.009],[.412,.369,.012],[.49,.278,.009]])cyl(B,.985+y,D,d,h,bronze,brass);
  b(B+.251,1.125,D,.021,.074,.018,bronze,brass);
  b(B+.263,1.198,D,.098,.021,.028,verm,china);
  b(B+.169,1.192,D-.083,.019,.181,.037,gold,brass);
  b(B+.18,1.206,D-.083,.006,.151,.02,indigo,china);
  for(let j=0;j<5;j++)b(B+.184,1.219+.026*j,D-.083,.006,.004,.018,paper,metal);
  mark(B+.188,1.233,D+.012,.103,gold);
  lit(-1.628,.985,D-.309,.097,.003,.018,[1,.172,.02],1.34);
  f.mark('hot water boiler',B+.28,D,1.13);

  // Setting for the next flight, with a bamboo leaf scoop on a small rest.
  b(-1.946,top,-2.734,.701,.012,.71,[.503,.319,.129],linen);
  pot(-1.882,.964,-2.774,1.69,jade,.671);
  for(let j=0;j<3;j++)cup(-1.701,.964,-2.919+.181*j,1,indigo);
  caddy(-2.144,.964,-2.941,.134,.172,verm);
  b(-2.111,.964,-2.621,.153,.018,.046,walnut);
  b(-2.112,.982,-2.616,.033,.011,.274,honey);
  model('Dish',-2.112,.98,-2.525,.55,.86,1.08,paper,wood);
  for(const e of [-1,1])b(-1.942,.964,-2.457+.023*e,.242,.009,.01,walnut,wood,.014*e);

  // Built-in tea library. A low preparation worktop runs under an
  // asymmetrical lit display and the raised mark of the merchant.
  b(-4.072,0,-1.739,.339,.128,5.957,lacquer);
  b(-4.064,.128,-1.739,.407,.711,6.06,walnut);
  b(-4.063,.839,-1.739,.429,.064,6.071,honey);
  for(let j=0;j<10;j++){
    const v=-4.442+.601*j;
    for(const [y,h] of [[.154,.407],[.575,.238]]){
      b(-3.851,y,v,.025,h,.586,shade(walnut,.9+roll()*.32));
      b(-3.833,y+h-.101,v,.013,.041,.169,lacquer);
      b(-3.819,y+h-.091,v,.021,.021,.14,gold,brass);
    }
  }
  b(-4.252,.903,-1.739,.054,2.12,6.049,lacquer);
  b(-4.079,2.961,-1.739,.374,.104,6.071,walnut);
  for(const z of [-4.728,-2.774,-.74,1.245]){
    b(-4.081,.903,z,.287,2.058,.067,walnut);
    b(-3.929,.912,z,.019,2.032,.026,bronze,brass);
  }
  for(const [z,rows] of [[-3.751,[1.424,1.924,2.443]],[-1.757,[1.411]],[.253,[1.533,2.027,2.465]]]){
    for(let j=0;j<rows.length;j++){
      const y=rows[j];
      b(-4.061,y-.047,z,.336,.047,1.899,shade(honey,.68));
      b(-3.893,y-.04,z,.005,.011,1.894,gold,brass);
      lit(-3.962,y-.054,z,.022,.007,1.73,[1,.59,.284],1.62);
    }
    lit(-3.952,2.951,z,.032,.01,1.74,[1,.66,.317],1.5);
  }
  // Dark celadon circular medallion, brass keyline and square red chop.
  emit('disc',-4.188,1.543,-1.746,1.27,1.27,.081,bronze,brass,PI/2);
  emit('disc',-4.142,1.583,-1.746,1.19,1.19,.029,indigo,china,PI/2);
  mark(-4.126,1.784,-1.734,.834,gold);
  b(-4.11,1.831,-2.079,.044,.125,.111,verm,china);
  b(-4.086,1.855,-2.079,.004,.017,.079,gold,brass);
  for(const s of [-1,1]){
    b(-4.085,1.893,-2.079+s*.023,.005,.045,.011,gold,brass);
    for(let j=0;j<6;j++){
      b(-4.192,1.488,-1.757+s*(.665+.038*j),.043,1.394,.017,shade(honey,.48+roll()*.52));
    }
  }
  for(let i=0;i<5;i++){
    const z=-2.475+i*.361;
    pot(-4.067,1.411,z,1.08+.5*roll(),[jade,clay,honey,lacquer,celadon][i],.215+.017*i);
  }
  // Stock changes in short runs by tea family. Some shelf bays hold
  // hand-wrapped parcels instead of matching factory-made canisters.
  for(const [z,y,n,c] of [[-3.751,1.424,6,verm],[-3.751,2.443,5,indigo],[.253,2.027,6,jade],[.253,1.533,7,clay]]){
    for(let i=0;i<n;i++){
      const v=z+(i-(n-1)*.5)*1.75/n;
      caddy(-4.056,y,v,.237-.007*(n-5),.299+.062*sin(i*2.4),shade(c,.76+roll()*.43));
    }
  }
  for(let i=0;i<6;i++){
    const v=.253+(i-2.5)*.301;
    model('Urn',-4.056,2.465,v,.251,.412+sin(i*1.3)*.03,.251,i%3===1?jade:paper,china,0,148);
    mark(-3.932,2.589,v,.092,i%3===1?paper:indigo);
  }
  for(const [v,y] of [[-4.333,1.924],[-3.88,1.924],[-3.32,1.924],[-4.379,.903],[.496,.903],[.853,.903]]){
    for(let i=0;i<3;i++){
      const h=y+.094*i,x=-4.06+.021*roll();
      b(x,h,v,.227,.094,.323,pick([paper,celadon,[.642,.385,.167]]),linen);
      b(x+.001,h+.002,v,.231,.09,.076,verm,linen);
      if(i===1)mark(x+.117,h+.016,v,.051,paper);
      else for(const e of [-1,1])b(x+.118,h+.008,v+.028*e,.004,.078,.006,gold,brass);
    }
  }
  // Weighing pan stands at the hand-wrapping end of the prep run.
  b(-4.035,.903,-.309,.284,.046,.347,soot,metal);
  b(-3.922,.949,-.309,.041,.007,.171,jade,china);
  model('Dish',-4.06,.949,-.309,1.7,3.94,2.07,bronze,brass);
  b(-4.014,.903,-2.311,.307,.064,.542,paper,linen);
  for(let k=0;k<5;k++)b(-3.872,.908+.012*k,-2.311,.026,.004,.537,shade(honey,1.34),linen);
  caddy(-4.083,.903,-2.937,.184,.244,jade);
  caddy(-4.047,.903,-3.175,.183,.207,honey);
  model('Urn',-4.064,.903,-3.524,.212,.351,.212,indigo);
  f.mark('tea weighing station',-4.06,-.309,1.01);
}
