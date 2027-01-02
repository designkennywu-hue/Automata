// Vienna Postsparkasse. Dark timber cupboards, bright stone writing shelf,
// repeated fine metal screens and studded trim.
// https://www.typografie.info/3/topic/34367-beschriftung-in-%C3%B6sterr-postsparkasse-in-wien-otto-wagner-bau/
// https://www.markus-kaiser.at/otto-wagner-postsparkasse.html
// Trieste's central post office. Echo the arcaded gallery at window scale.
// https://www.urbanphotoawards.com/events/urban-unveils-the-city-and-its-secrets-post-office-building/
// Red cast base and brass letter pan from a Victor balance. The large
// sprung parcel dial, winged mail device and proportions are our design.
// https://www.ricardo.ch/de/a/antike-victor-england-briefwaage-rot-mit-gewichten-1288101286/
import {MESH,lay} from '../meshes.js';
import {quad,skin,box,tube} from './under-base.js';
import {bar} from './channel-letters.js';
import {brass,wood,linen,metal,stone,china,paper,ink,bronze,walnut,honey,shade} from './room-kit.js';

const {PI,sin,cos}=Math;
const wine=[.225,.011,.009],red=[.61,.028,.009],gold=[.67,.402,.127],
  mahogany=[.087,.023,.009],verde=[.023,.056,.045],cream=[.788,.702,.541],
  wrapping=[.512,.303,.149],seal=[.079,.155,.21],vellum=[.89,.84,.735];
const cx=-1.95,pitch=1.94,desk=.96;

function forms(){
  if(MESH.inPostArch)return;
  let F=[];
  const finish=id=>{lay('inPost'+id,F);F=[];};
  // Forged segmental arches. Frames and beads share one section.
  function arc(r,h,w,depth,z){
    const p=(i,side,face)=>{
      const a=i*PI/30;
      return [(r+side*w)*cos(a),(h+side*w)*sin(a),z+depth*face];
    };
    for(let i=0;i<30;i++)for(const s of [-1,1]){
      const a=(i+.5)*PI/30;
      quad(F,[p(i,s,-1),p(i,s,1),p(i+1,s,1),p(i+1,s,-1)],[s*cos(a),s*sin(a),0]);
      quad(F,[p(i,-1,s),p(i,1,s),p(i+1,1,s),p(i+1,-1,s)],[0,0,s]);
    }
  }
  arc(.891,.676,.046,.063,0);
  finish('Arch');
  arc(.891,.676,.012,.006,.066);
  arc(.715,.495,.012,.018,0);
  arc(.829,.612,.008,.009,.006);
  // Brass sunburst between an open hatch and the dark outer arch.
  for(let i=1;i<20;i++){
    const a=i*PI/20;
    bar(F,.713*cos(a),.49*sin(a),.852*cos(a),.642*sin(a),.014,-.007,.015);
  }
  finish('Rays');

  // Vitreous enamel numerals, raised in relief against the red.
  const numbers=[
    [[-.061,.058,.003,.129,.003,-.125],[-.064,-.12,.066,-.12]],
    [[-.078,.056,-.071,.091,-.037,.119,.037,.119,.075,.085,.075,.038,-.082,-.119,.09,-.119]],
    [[-.079,.123,.073,.123,-.021,.014,.038,.014,.078,-.027,.078,-.084,.04,-.124,-.038,-.124,-.076,-.086]],
    [[.045,-.14,.045,.136,-.097,-.051,.098,-.051]]
  ];
  numbers.forEach((paths,i)=>{
    let n=0;
    for(const p of paths)for(let j=2;j<p.length;j+=2){
      bar(F,p[j-2],p[j-1],p[j],p[j+1],.036,-.005,.012+(n++%3)*.001);
    }
    finish('N'+i);
  });
  // Winged envelope cut into every cabinet.
  for(const d of [-1,1]){
    bar(F,d*.152,.09,0,-.023,.013,0,.011);
    bar(F,d*.152,-.089,d*.041,.005,.01,.001,.008);
    box(F,d*.159-.008,-.1,-.002,d*.159+.008,.1,.008);
    box(F,-.154,d*.091-.007,-.003,.154,d*.091+.007,.006);
    for(let j=0;j<4;j++){
      const y=.041-j*.037;
      bar(F,d*.19,y,d*(.45-.055*j),y+.046,.024,0,.014);
    }
  }
  finish('Wings');

  // Bevelled stone ledge including ends. All dimensions local metres.
  const levels=[[0,.117],[.018,.143],[.05,.15],[.087,.15],[.1,.134]];
  const rings=levels.map(([y,r])=>{
    const p=[];
    for(let i=0;i<4;i++)for(let j=0;j<7;j++){
      const a=(i+j/6)*PI/2;
      p.push([(i<2?3.96:-3.96)+r*sin(a),y,(i%3===0?.665:-.665)+r*cos(a)]);
    }
    return p;
  });
  skin(F,rings,levels.map(([y])=>[0,y,0]));
  for(const j of [0,4]){
    const p=rings[j],c=[0,levels[j][0],0];
    p.forEach((a,i)=>quad(F,[a,p[(i+1)%p.length],c,c],[0,j?1:-1,0]));
  }
  finish('Ledge');

  function turned(id,P,n){
    const point=(i,[r,h])=>[r*sin(i*2*PI/n),h,r*cos(i*2*PI/n)];
    for(let i=0;i<n;i++)for(let j=1;j<P.length;j++){
      const a=P[j-1],b=P[j],t=(i+.5)*2*PI/n;
      quad(F,[point(i,a),point(i+1,a),point(i+1,b),point(i,b)],
        [(b[1]-a[1])*sin(t),a[0]-b[0],(b[1]-a[1])*cos(t)]);
    }
    finish(id);
  }
  turned('Cast',[[.002,0],[.201,0],[.214,.013],[.214,.046],[.206,.056],[.167,.071],
    [.115,.165],[.113,.264],[.08,.325],[.053,.335],[.053,.41],[.002,.41]],24);
  turned('Pan',[[.002,0],[.061,0],[.076,.041],[.136,.046],[.206,.07],
    [.21,.078],[.208,.085],[.198,.085],[.134,.064],[.002,.064]],28);
  turned('Handle',[[.004,0],[.023,0],[.023,.012],[.012,.036],[.014,.051],
    [.025,.068],[.02,.083],[.012,.089],[.001,.089]],10);
  // The scale stops a little short of a full revolution. Concentric
  // tick marks and two coronets match the casing on both balances.
  for(let i=0;i<=50;i++){
    const a=(i-25)*.034*PI,r=i%5?.127:.109;
    bar(F,r*sin(a),r*cos(a),.14*sin(a),.14*cos(a),i%5?.0026:.005,-.003,.005);
  }
  // Raised kg lettering beneath the pivot. Keep the fine scale
  // legible at tray height on both sides of the counter.
  function label(x,y,p,k=.011){
    for(let j=2;j<p.length;j+=2){
      bar(F,x+p[j-2]*k,y+p[j-1]*k,x+p[j]*k,y+p[j+1]*k,.003,-.003,.005+j*.0001);
    }
  }
  const digits=[
    [-.55,-.68,-.55,.68,-.24,1,.24,1,.55,.68,.55,-.68,.24,-1,-.24,-1,-.55,-.68],
    [-.45,.61,.04,1,.04,-1],
    [-.53,.51,-.53,.76,-.26,1,.29,1,.55,.75,.55,.27,-.55,-1,.58,-1],
    [-.54,1,.55,1,-.14,.12,.28,.12,.55,-.18,.55,-.71,.28,-1,-.29,-1,-.55,-.69],
    [.34,-1,.34,1,-.6,-.37,.59,-.37],
    [.52,1,-.48,1,-.48,.12,.26,.12,.55,-.15,.55,-.67,.27,-1,-.33,-1,-.6,-.74]
  ];
  digits.forEach((points,i)=>{
    const a=(i*10-25)*.034*PI;
    label(.09*sin(a),.09*cos(a),points);
  });
  label(-.017,-.044,[-.6,1,-.6,-1]);
  label(-.017,-.044,[.59,.96,-.6,-.22]);
  label(-.017,-.044,[-.16,.19,.61,-1]);
  label(.004,-.044,[.54,.63,.22,1,-.24,1,-.59,.65,-.59,-.65,-.23,-1,.56,-1,.56,-.08,0,-.08]);
  bar(F,-.028,-.067,.028,-.067,.004,-.003,.004);
  bar(F,-.027,-.081,.027,-.081,.003,-.003,.004);
  finish('Ticks');
  for(const loaded of [false,true]){
    const a=((loaded?12:0)-25)*.034*PI;
    bar(F,-.033*sin(a),-.033*cos(a),.134*sin(a),.134*cos(a),.007,-.003,.006);
    finish(loaded?'Needle':'Zero');
  }
  // Bail handles on the clerk's side.
  tube(F,[[-.073,0,0],[-.067,0,-.027],[-.045,0,-.04],[.045,0,-.04],[.067,0,-.027],[.073,0,0]],.008,7);
  finish('Pull');
}

export function postCounter(K,f){
  forms();
  const {b,emit}=K;
  const prop=(id,x,y,z,c,m=brass,s=1,range=62)=>emit('inPost'+id,x,y,z,s,s,s,c,m,0,undefined,range);
  const disc=(x,y,z,r,d,c,m=brass)=>emit('disc',x,y-r,z,2*r,2*r,d,c,m);
  b(cx,0,-1.205,7.92,.174,1.27,verde,stone);
  b(cx,.105,-1.205,8.008,.064,1.365,mahogany);
  b(cx,.142,-1.205,7.995,.679,1.341,walnut);
  b(cx,.803,-1.205,8.06,.061,1.406,mahogany);
  b(cx,.771,-1.205,8.023,.015,1.366,bronze,brass);
  prop('Ledge',cx,.86,-1.205,cream,stone,1,148);

  const screen=-1.33;
  for(let i=-2;i<=2;i++){
    const x=cx+i*pitch;
    b(x,.153,-.528,.152,.653,.072,mahogany);
    for(const s of [-1,0,1])b(x+.043*s,.236,-.492,.012,.482,.012,bronze,brass);
    b(x,desk,screen,.154,1.009,.186,walnut);
    b(x,.966,screen,.219,.096,.235,bronze,brass);
    b(x,1.909,screen,.218,.145,.253,mahogany);
    b(x,1.923,screen,.233,.019,.266,gold,brass);
    b(x,2.046,screen,.202,.043,.21,bronze,brass);
    for(const s of [-1,1])b(x+.041*s,1.059,screen+.093,.014,.839,.014,gold,brass);
  }

  for(let i=0;i<4;i++){
    const x=cx+(i-1.5)*pitch;
    b(x,.225,-.527,1.664,.49,.047,mahogany);
    b(x,.252,-.542,1.604,.437,.106,shade(walnut,.72));
    prop('Wings',x,.478,-.488,bronze,brass);
    for(const s of [-1,1]){
      b(x+s*.633,.314,-.489,.015,.308,.012,honey);
      b(x+s*.671,.314,-.49,.008,.308,.011,bronze,brass);
      // Rear drawer stacks and pigeonhole returns.
      for(let j=0;j<3;j++){
        const y=.177+j*.206;
        b(x+s*.451,y,-1.893,.874,.19,.064,walnut);
        prop('Pull',x+s*.451,y+.101,-1.92,bronze);
        b(x+s*.451,y+.122,-1.929,.119,.042,.012,bronze,brass);
        b(x+s*.451,y+.126,-1.934,.1,.031,.007,paper,linen);
      }
      // Fluted side screens leave 1.42 m free at each counter.
      for(let j=0;j<4;j++)b(x+s*(.717+j*.042),desk,screen,.015,.98,.019,j%2?bronze:gold,brass);
      for(const y of [1.046,1.821])b(x+s*.807,y,screen,.196,.024,.051,bronze,brass);
    }
    prop('Arch',x,1.961,screen,mahogany,wood,1,148);
    prop('Rays',x,1.961,screen,gold,brass,1,148);
    disc(x,2.555,screen+.06,.248,.101,bronze);
    disc(x,2.555,screen+.109,.217,.016,cream,china);
    disc(x,2.555,screen+.117,.205,.01,wine,china);
    prop('N'+i,x,2.555,screen+.123,vellum,china,1,148);
    // A clerk sees the same number on the reverse, facing outwards.
    disc(x,2.555,screen-.061,.247,.07,bronze);
    disc(x,2.555,screen-.096,.211,.015,wine,china);
    emit('inPostN'+i,x,2.555,screen-.104,1,1,1,vellum,china,PI,undefined,148);
    // Fulfilment slot and red leather writing surface.
    b(x,desk,-1.275,.954,.012,.417,bronze,brass);
    b(x,.971,-1.275,.934,.004,.397,verde,metal);
    if(i!==1)b(x-.088,desk,-.73,.832,.009,.523,wine,linen);
  }
  // Paper wrapping, twine, a crossed label and cancelled stamps.
  function parcel(x,y,z,w,h,d,c=wrapping){
    const t=y+h;
    b(x,y,z,w,h,d,c,linen);
    b(x,y+.015,z+d*.5,w-.026,.012,.003,shade(c,.79),linen);
    b(x-.092*w,y+.004,z,.0045,h+.001,d+.006,paper,linen);
    b(x,y+.003,z+.041*d,w+.006,h+.004,.005,paper,linen);
    b(x+.19*w,t,z-.196*d,.297*w,.003,.258*d,vellum,linen);
    b(x+.28*w,t+.002,z-.26*d,.077*w,.003,.087*d,red,linen);
    for(let j=0;j<2;j++)
      b(x+.143*w,t+.002,z-d*(.221-.064*j),(.165-.026*j)*w,.002,.014*d,ink,metal);
    b(x+.227*w,t-h*.457,z+.5*d,.263*w,.33*h,.005,paper,linen);
    for(let j=0;j<2;j++)
      b(x+.207*w,t-h*(.234+j*.092),z+.5*d+.003,.165*w,.015*h,.003,seal,metal);
    b(x-.091*w,t+.004,z+.041*d,.019,.009,.013,mahogany,wood,.39);
  }

  function scale(x,z,s,c,loaded){
    const t=desk+s*.241;
    prop('Cast',x,desk,z,c,china,s);
    prop('Pan',x,desk+s*.384,z,gold,brass,s);
    disc(x,t,z,.185*s,.346*s,mahogany,metal);
    for(const d of [-1,1]){
      disc(x,t,z+d*.172*s,.183*s,.039*s,gold);
      disc(x,t,z+d*.193*s,.159*s,.012*s,vellum,china);
      emit('inPostTicks',x,t,z+d*.2*s,s,s,s,ink,metal,d>0?0:PI,undefined,62);
      emit(loaded?'inPostNeedle':'inPostZero',x,t,z+d*.205*s,s,s,s,red,china,d>0?0:PI,undefined,62);
      disc(x,t,z+d*.211*s,.014*s,.009*s,bronze);
    }
    if(loaded)parcel(x,desk+s*.447,z,.194*s,.137*s,.152*s);
  }
  function form(x,z,y,c){
    b(x,y,z,.212,.004,.293,vellum,linen);
    b(x,y+.003,z-.113,.157,.003,.015,c,linen);
    for(let j=0;j<7;j++)
      b(x-.011,y+.003,z-.074+j*.023,[.135,.126,.087,.145][j%4],.003,.0033,seal,metal);
    b(x+.062,y+.003,z+.098,.05,.004,.042,red,linen);
    b(x+.014,y+.003,z+.11,.13,.003,.0075,ink,metal,.5);
    b(x+.085,y+.003,z+.071,.025,.004,.009,bronze,brass,.5);
  }
  function stampTray(x,z){
    b(x,desk,z,.311,.021,.15,mahogany);
    b(x+.061,.981,z,.126,.02,.107,bronze,brass);
    b(x+.061,1.001,z,.111,.003,.09,wine,linen);
    for(let j=0;j<2;j++){
      const a=x-.11+j*.068;
      b(a,.981,z,.054,.02,.041,ink,metal);
      prop('Handle',a,1.001,z,j?red:mahogany,wood,.98-j*.17);
    }
  }
  function rack(x,z,cols,rows){
    const w=cols*.31,y=desk;
    b(x,y+.012,z-.119,w+.017,rows*.107+.013,.016,mahogany);
    for(let j=0;j<=cols;j++){
      const a=x-w/2+j*.31;
      b(a,y+.013,z,.018,rows*.107,.222,walnut);
      if(j===cols)continue;
      for(let i=0;i<rows;i++){
        const h=y+.014+i*.107,q=a+.155;
        if(K.roll()>.25){
          const t=.018+.036*K.roll();
          b(q-.013,h,z,.231,t,.18,K.pick([cream,wrapping,paper]),linen);
          b(q-.01,h+t,z+.02,.204,.007,.18,K.pick([seal,wine,paper]),linen,K.roll()*.12);
        }
        b(q,h-.011,z+.117,.072,.021,.013,gold,brass);
      }
    }
    for(let i=0;i<=rows;i++)b(x,y+i*.107,z,w+.03,.014,.229,mahogany);
  }
  // Four different stages of service. Clerks stand behind the ledge.
  const a=cx-1.5*pitch,u=a+pitch,v=u+pitch,w=v+pitch;
  rack(a,-1.798,4,4);
  form(a-.113,-.68,.969,seal);
  stampTray(a+.583,-.801);
  parcel(a-.687,desk,-.873,.322,.121,.203,paper);

  scale(u+.366,-.851,1.03,red,true);
  stampTray(u-.554,-.941);
  form(u-.215,-.747,desk,wine);
  parcel(u-.239,desk,-1.758,.503,.287,.367);
  parcel(u-.208,1.254,-1.714,.293,.102,.215,cream);
  parcel(u+.362,desk,-1.79,.36,.177,.279,honey);

  scale(v-.568,-1.711,.804,verde,false);
  form(v+.031,-.724,.969,wine);
  parcel(v+.572,desk,-.772,.368,.281,.381);
  parcel(v+.548,1.248,-.74,.208,.091,.212,paper);
  stampTray(v+.176,-1.672);

  rack(w+.139,-1.784,3,2);
  parcel(w-.591,desk,-1.706,.335,.331,.341,cream);
  form(w-.113,-.623,.969,seal);
  // A partially lowered bronze end shutter, grip bar and recessed catch.
  for(let j=0;j<16;j++)
    b(w,1.337+j*.039,screen,1.454,.038,.036,j%3?bronze:shade(bronze,.89),brass);
  b(w,1.289,screen,1.462,.051,.068,mahogany);
  b(w,1.282,screen+.035,.215,.066,.015,bronze,brass);
  b(w,1.297,screen+.043,.183,.018,.012,ink,metal);
  b(w,1.312,screen+.054,.192,.016,.033,gold,brass);

  // Lower return for seated visitors. Independent narrow end frames
  // leave 834 mm between posts with 705 mm clear under the worktop.
  const end=-6.535;
  for(const side of [-1,1]){
    const x=end+.449*side;
    for(const z of [-.224,-1.342]){
      b(x,0,z,.08,.072,.106,bronze,brass);
      b(x,.069,z,.064,.64,.09,mahogany);
      b(x,.116,z+.044,.017,.545,.009,gold,brass);
    }
    b(x,.643,-.783,.059,.064,1.11,walnut);
    b(x,.081,-.783,.044,.04,1.094,bronze,brass);
  }
  b(end,.705,-.761,.97,.03,1.538,mahogany);
  b(end,.719,-.761,.988,.009,1.568,bronze,brass);
  b(end,.727,-.761,1.008,.042,1.592,cream,stone);
  b(end,.769,-.389,.706,.008,.616,wine,linen);
  form(end-.071,-.372,.777,seal);
  b(end,.769,-1.037,.596,.006,.372,bronze,brass);
  b(end,.774,-1.037,.579,.005,.355,verde,metal);
  b(end+.271,.777,-.243,.091,.016,.093,mahogany);
  b(end+.271,.792,-.243,.046,.035,.046,bronze,brass);
  b(end+.271,.826,-.243,.013,.118,.013,ink,metal);
  b(end+.271,.934,-.243,.014,.018,.014,gold,brass);
  f.mark('low postal counter',end,-.389,.777);
  f.mark('postal balance',u+.366,-.851,1.207);
  f.mark('letter pigeonholes',a,-1.798,1.19);
  f.mark('parcel handover',v+.572,-.772,1.112);
}
