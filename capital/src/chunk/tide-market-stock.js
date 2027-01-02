// The small shapes here are reusable meshes, including all four facets of
// each fishtail, instead of individual primitives for each visible part.
import {lay} from '../meshes.js';
import {wood,linen,stone,china,metal,brass,sign,steel,walnut,mist,porcelain,paper,
  blue,ink,honey,rust,bronze,shade} from './room-kit.js';
const {PI,sin,cos,hypot}=Math;
const ice=[.664,.817,.85],white=[.877,.879,.795],salmon=[.662,.238,.14],
  mullet=[.819,.396,.231],scale=[.399,.533,.559],sardine=[.118,.21,.275];
function face(F,a,b,c,d){
  const [x,y,z]=b.map((v,i)=>v-a[i]),[u,v,w]=d.map((p,i)=>p-a[i]);
  const N=[y*w-z*v,z*u-x*w,x*v-y*u],r=hypot(...N);
  if(r>1e-9)F.push({P:[a,b,c,d],N:Array(4).fill(N.map(k=>k/r))});
}
function stockFish(){
  const body=[],stripe=[],dots=[];
  const profile=[[-.322,.142],[-.169,.337],[.058,.499],[.243,.459],[.357,.33],[.486,.038]];
  const t=(j,k,lift=0)=>{
    const [x,r]=profile[j],a=k*PI/4;
    return [x,.436+(r+lift)*cos(a),.038*cos(x*5)+(r+lift)*sin(a)];
  };
  for(let i=1;i<profile.length;i++)for(let j=0;j<8;j++)
    face(j===5||j===6?stripe:body,t(i-1,j),t(i-1,j+1),t(i,j+1),t(i,j));
  for(const q of [-1,1]){
    const a=[-.378,.459,0],b=[-.506,.499,q*.422],c=[-.287,.549,q*.112],d=[-.283,.541,0];
    face(body,a,b,c,d);face(body,d,c,b,a);
    const e=[.126,.448,-.412],g=[-.139,.443,-.612],h=[-.174,.434,-.524],j=[-.137,.453,-.266];
    if(q>0)face(stripe,e,g,h,j);else face(stripe,j,h,g,e);
  }
  for(let i=0;i<8;i++){
    const eye=k=>[.337+.029*cos(k*PI/4),.796-.027*cos(k*PI/4),-.094+.082*sin(k*PI/4)];
    face(dots,eye(i+1),eye(i),[.337,.809,-.094],[.337,.809,-.094]);
  }
  // In-store fish lie on their sides. The same profile, turned upright,
  // forms the painted trade mark suspended above the doorway.
  const sign=F=>F.map(({P,N})=>({P:P.map(([x,y,z])=>[x,.52-z,y-.436]),N:N.map(([x,y,z])=>[x,-z,y])}));
  lay('inSeaBream',body);lay('inSeaStripe',stripe);lay('inSeaEye',dots);
  lay('inFishMark',sign(body));lay('inFishBand',sign(stripe));lay('inFishEye',sign(dots));
}
export function catchMeshes(){
  stockFish();
  const F=[],profile=[[.132,0],[.127,.313],[.154,.54],[.201,.639],[.304,.734],[.452,.789],[.478,.906],[.481,1]];
  for(const s of [-1,1])for(let i=1;i<profile.length;i++){
    const p=(j,k,a=1)=>[k*.5,profile[j][1],profile[j][0]*s*a];
    const side=(...points)=>face(F,...(s===1?points:points.reverse()));
    side(p(i-1,-1),p(i-1,1),p(i,1),p(i,-1));
    side(p(i-1,-1,0),p(i-1,-1),p(i,-1),p(i,-1,0));
    side(p(i-1,1),p(i-1,1,0),p(i,1,0),p(i,1));
  }
  lay('inColdFoot',F);
}

// Three catches share one profile. Their proportions, colours, angle and
// spacing distinguish a tray of small pelagic fish from whole sea bream.
const species=[
  [scale,sardine,.415,.093,.174],[mullet,salmon,.303,.063,.098],
  [mist,blue,.238,.047,.062],[[.501,.614,.622],[.169,.326,.345],.56,.126,.195]
];
function fish(K,x,y,z,k,a,s=1){
  const [side,back,l,h,w]=species[k],size=s*(.913+.148*K.roll());
  for(const [shape,col] of [['inSeaBream',shade(side,.834+.228*K.roll())],['inSeaStripe',back],['inSeaEye',ink]])
    K.emit(shape,x,y,z,l*size,h*size,w*size,col,china,a,K.roll(),k===2?20:40);
}
function foam(K,x,y,z,w,d,n=12){
  const {b,roll}=K;
  b(x,y,z,w,.058,d,ice,china);
  // Faceted clusters of flake ice break the continuous rim without
  // needing an instance for every individual grain.
  for(let j=0;j<n;j++){
    const u=x+(roll()-.5)*(w-.095),v=z+(roll()-.5)*(d-.09);
    b(u,y+.039,v,.041+roll()*.055,.025+roll()*.031,.055+roll()*.03,
      j%3?white:mist,china,roll()*PI,roll(),19);
  }
}
function lot(K,x,y,z,w,d,k,rows,n){
  const {b,roll}=K;
  b(x,y,z,w-.012,.064,d-.012,porcelain,china);
  for(const s of [-1,1]){
    b(x+s*(w/2-.014),y+.061,z,.028,.092,d,white,china);
    b(x,y+.061,z+s*(d/2-.013),w-.056,.092,.026,white,china);
    b(x,y+.112,z+s*d/2,.218,.028,.008,steel,metal);
  }
  foam(K,x,y+.063,z,w-.057,d-.052,14);
  for(let a=0;a<rows;a++){
    const flip=(a+k)%2===1;
    for(let j=0;j<n;j++){
      if(n>4&&j+a>1&&roll()<.095)continue;
      const v=z+d*((a+.5)/rows-.5)+.053*(roll()-.5),
        u=x+(w-.081)*((j+.5)/n-.5)+.019*(roll()-.5);
      fish(K,u,y+.121+.002*j,v,k,(flip?PI:0)-1.49+.36*(roll()-.5),
        Math.min((d-.063)/rows/species[k][2],(w-.074)/n/species[k][4],1.093));
    }
  }
}
function tag(K,x,y,z,k,colour){
  const {b}=K;
  b(x,y,z,.021,.131,.014,steel,metal);
  b(x,y+.081,z,.231,.138,.018,colour,china);
  b(x,y+.091,z+.011,.21,.119,.006,paper,linen);
  // Numbered lots 7, 9, 6 and 3. A small line below stands for the port
  // ticket. These are physical tags, not priced transactions.
  const bits=[0b0000111,0b1101111,0b1111101,0b1001111][k];
  const bars=[[0,.031], [.017,.016],[.017,-.016],[0,-.031],[-.017,-.016],[-.017,.016],[0,0]];
  bars.forEach(([u,h],i)=>{
    if(!(bits&1<<i))return;
    b(x+.058+u,y+.152+h,z+.015,u?.006:.039,u?.036:.006,.004,ink,linen,0,.1,19);
  });
  for(let j=0;j<2;j++)b(x-.042,y+.158-j*.026,z+.016,.083-j*.022,.01,.005,colour,linen,0,.1,19);
}
function weigh(K,P){
  const x=1.913,z=1.486,{b,cyl,emit}=K;
  // Spring scale with a suspended pan and two opposing enamel dials.
  b(x,2.866,z,1.519,.077,.078,P.iron,metal);
  cyl(x,2.408,z,.023,.513,steel);
  emit('rigLoop',x,2.267,z,.119,.18,.039,bronze,brass);
  for(const s of [-1,1]){
    emit('rigLoop',x,1.746,z+s*.059,.516,.526,.078,P.enamel,metal);
    emit('inFruit',x,1.77,z+s*.05,.47,.486,.079,white,china);
    for(let j=-6;j<=6;j++){
      const a=j*.339;
      b(x+.177*sin(a),2.007+.17*cos(a),z+s*.092,.013,j%3?.019:.032,.014,ink,metal,0,.23,30);
    }
    for(let j=0;j<7;j++)b(x-.011*j,2.013+.018*j,z+s*.1,.017,.021,.013,rust,china,0,.21,31);
    b(x,1.931,z+s*.091,.106,.029,.02,steel,metal);
  }
  cyl(x,1.591,z,.034,.186,bronze);
  b(x,1.573,z,.528,.028,.045,P.iron,metal);
  for(const s of [-1,1])cyl(x+s*.248,1.207,z,.014,.374,steel);
  emit('inDish',x,1.132,z,.586,.121,.443,mist,metal);
  fish(K,x,1.218,z,0,.138);
  for(let i=0;i<4;i++)b(x,.885+.009*i,1.916,.441,.009,.29,
    i===3?paper:white,linen,.023*i);
  b(x,.922,1.909,.212,.021,.019,P.enamel,metal,.26);
}
function counters(f,K,P){
  const {b,cyl,emit}=K;
  for(const s of [-1,1]){
    const u=3.164*s;
    // Undercut marble Y-legs keep the lower shelf open to a deck brush.
    b(u,.001,1.451,3.584,.087,1.341,P.slab,stone);
    for(const q of [-1,0,1])emit('inColdFoot',u+1.585*q,.087,1.451,.183,.648,1.292,P.wash,stone);
    b(u,.735,1.451,3.62,.118,1.363,P.wash,stone);
    b(u,.841,1.451,3.633,.043,1.376,white,china);
    b(u,.884,.802,3.616,.114,.064,porcelain,china);
    b(u,.751,2.135,3.619,.068,.029,P.azure,china);
    for(let j=0;j<13;j++)b(u+(j-6)*.267,.765,2.152,.037,.04,.017,P.cream,china);
    for(const q of [-1,1]){
      const v=u+q*.832;
      if(q===s){
        cyl(v,.089,1.541,.433,.415,P.azure,metal);
        cyl(v,.471,1.541,.463,.048,mist,metal);
        cyl(v,.504,1.541,.41,.018,P.enamel,metal);
        b(v,.219,1.756,.248,.144,.013,paper,linen);
      }else crate(K,v,.091,1.59,P.jade,1,true);
    }
  }
  weigh(K,P);
  // The packing end has large silver fish and red mullet. Small
  // silver catch fills a separate tray near the public threshold.
  for(const [u,w,k,rows,n] of [[2.842,1.026,0,2,5],[3.847,.932,1,3,7],[4.632,.601,3,2,3],
    [-1.846,.893,2,4,9],[-2.806,.987,1,3,7],[-3.923,1.189,3,2,5]]){
    lot(K,u,.884,1.461,w,1.143,k,rows,n);
    tag(K,u+.067,1,2.023,k,P.enamel);
  }
  for(const s of [-1,1]){
    const x=-4.723;
    cyl(x,.887,1.451+s*.269,.31,.289,s<0?P.azure:P.jade,china);
    cyl(x,1.151,1.451+s*.269,.337,.052,white,china);
    for(let j=0;j<7;j++){
      const r=j?.108:0;
      emit('inFruit',x+r*sin(j*PI/3),1.177+(j?0:.059),1.451+s*.269+r*cos(j*PI/3),.111,.104,.096,
        s<0?P.ochre:[.366,.526,.082],china);
    }
  }
  f.mark('whole fish counter',3.193,2.097,.974);
  f.mark('small catch',-1.883,2.067,.925);
  f.mark('hanging scale',1.915,1.486,1.219);
}
function crate(K,x,y,z,c,n,vent=false){
  const {b}=K;
  for(let j=0;j<n;j++){
    const h=y+.224*j;
    b(x,h,z,.657,.201,.411,c,metal);
    b(x,h+.191,z,.693,.033,.443,shade(c,1.209),metal);
    for(const s of [-1,1]){
      b(x,h+.133,z+s*.208,.221,.045,.014,ink,metal);
      if(vent)for(let r=0;r<7;r++)b(x+(r-3)*.084,h+.042,z+s*.207,.035,.064,.011,
        shade(c,.33),metal,0,.6,30);
    }
    if(j===n-1)b(x,h+.224,z,.605,.006,.361,shade(c,.393),metal);
  }
}
function wash(f,K,P){
  const {b,cyl,emit,lit}=K;
  // Runs of small glaze tiles, a splash return, a steel top ending in a
  // drainer, and a separate chopping board beside the open window.
  b(-4.819,.103,-.792,.354,1.424,3.045,white,china);
  b(-4.907,.194,-.745,.285,1.354,3.004,P.azure,china);
  for(let j=0;j<14;j++)for(let i=0;i<2;i++)
    b(-4.631,.992+.207*i,-2.155+j*.201,.024,.198,.193,(j+2*i)%5===1?P.azure:P.jade,china);
  b(-4.532,.088,-.77,.754,.735,2.746,mist,metal);
  for(let i=0;i<4;i++){
    const v=-1.823+.686*i;
    b(-4.144,.167,v,.038,.613,.649,steel,metal);
    b(-4.119,.641,v,.035,.035,.402,P.iron,metal);
  }
  b(-4.482,.806,-.764,.876,.094,2.802,steel,metal);
  b(-4.342,.9,-.269,.489,.022,.76,ink,metal);
  b(-4.342,.901,-.269,.406,.026,.652,P.iron,metal);
  b(-4.343,.928,-.269,.174,.006,.12,steel,metal);
  for(let i=0;i<8;i++)b(-4.354,.898,.184+i*.053,.477,.017,.026,mist,metal);
  cyl(-4.565,.886,-.272,.043,.539,mist);
  b(-4.423,1.386,-.272,.311,.042,.046,mist,metal);
  cyl(-4.289,1.283,-.272,.042,.137,mist);
  for(const s of [-1,1]){
    cyl(-4.54,.9,-.277+s*.189,.076,.055,steel);
    b(-4.47,.957,-.277+s*.189,.181,.023,.033,s===1?rust:P.azure,metal);
  }
  K.bottle(-4.562,.901,.346,P.jade,1);
  b(-4.357,.901,-1.366,.495,.035,1.069,honey);
  b(-4.349,.936,-1.377,.457,.021,.976,paper,china);
  fish(K,-4.407,.963,-1.496,3,-1.471);
  b(-4.208,.958,-1.269,.069,.021,.169,walnut,wood,.169);
  b(-4.235,.96,-1.475,.04,.01,.25,steel,metal,.169);
  K.mug(-4.511,.903,-2.013,white);
  b(-4.78,1.563,-.778,.486,.052,2.691,P.azure,wood);
  lit(-4.629,1.535,-.735,.059,.039,2.535,[.82,.962,1],2.343);
  for(let i=0;i<6;i++){
    const z=-1.86+i*.266,h=[.297,.221,.228,.386,.326,.228][i];
    cyl(-4.763,1.614,z,.196,h,i%3?porcelain:P.jade,china);
    cyl(-4.763,1.614+h,z,.213,.029,i%3?P.jade:bronze,metal);
    b(-4.663,1.688,z,.01,.085,.127,shade(P.azure,.67),linen);
  }
  // A wet apron, its neck strap and waist ties hang on a rail by the sink.
  b(-4.944,2.193,-.467,.114,.052,2.394,steel,metal);
  for(const s of [-1,1]){
    const v=.122+s*.163;
    b(-4.876,1.848,v,.031,.353,.044,P.cream,linen);
    b(-4.824,1.692,v+s*.083,.021,.063,.185,P.cream,linen);
  }
  b(-4.875,1.688,.122,.039,.189,.409,P.azure,linen);
  b(-4.876,1.613,.122,.061,.138,.626,P.azure,linen);
  b(-4.812,1.664,.122,.018,.094,.23,P.cream,linen);
  // Carton shelf under the rear shutter. Clear of the received goods lane.
  b(-2.681,.699,-2.213,2.054,.078,.636,steel,metal);
  for(const u of [-3.568,-1.796])for(const v of [-2.444,-1.972])
    b(u,0,v,.041,.728,.041,steel,metal);
  for(let j=0;j<5;j++){
    b(-2.447,.781+.051*j,-2.251,.669,.048,.418,j%2?white:mist,china);
    b(-2.447,.804+.051*j,-2.039,.509,.013,.014,P.azure,metal);
  }
  crate(K,-3.214,.778,-2.229,P.azure,1);
  for(let j=0;j<4;j++)b(-3.213,1.006+.028*j,-2.219,.49,.024,.309,j%2?white:P.cream,linen,.025*j);
  f.mark('rinse bowl',-4.33,-.276,.906);
  f.mark('filleting board',-4.317,-1.378,.962);
  f.mark('wrapped orders',-2.442,-2.235,1.05);
}
function iceRoom(f,K,P){
  const {b,lit,cyl,emit}=K;
  // A vented flake-ice head above a lower insulated bin with a separate
  // dispensing door and scoop. The catch cart parks beside the inlet.
  const z=-1.145;
  for(const s of [-1,1])for(const q of [-1,1])cyl(4.238+.512*s,0,z+.54*q,.108,.224,P.iron);
  b(4.266,.179,z,1.354,.827,1.518,P.enamel,metal);
  b(4.344,1.006,z,1.258,1.448,1.5,mist,metal);
  b(4.34,2.443,z,1.279,.134,1.521,steel,metal);
  b(3.691,1.308,z,.126,1.083,1.416,steel,metal);
  b(3.607,1.967,z,.108,.333,1.383,P.azure,metal);
  b(3.54,2.003,z,1.077,.269,.041,P.azure,sign,-PI/2,21+32,190);
  b(3.613,1.459,z-.367,.053,.398,.539,P.iron,metal);
  for(let j=0;j<10;j++)b(3.579,1.472+.036*j,z-.367,.026,.015,.471,mist,metal);
  b(3.611,1.468,z+.296,.032,.377,.471,P.enamel,metal);
  b(3.59,1.666,z+.29,.021,.098,.283,ink,metal);
  for(let i=0;i<4;i++)lit(3.574,1.519,z+.16+i*.083,.031,.044,.033,i===2?[1,.317,.141]:[.271,.842,.709],1.859);
  b(3.745,1.085,z,.068,.258,1.41,ink,metal);
  b(3.628,1.15,z,.227,.117,.679,steel,metal);
  b(3.586,1.288,z,.109,.072,1.49,mist,metal);
  lit(3.592,1.273,z,.08,.034,1.2,[.653,.868,1],2.813);
  b(3.295,.737,z,.614,.125,1.417,steel,metal);
  for(const s of [-1,1]){
    b(3.289,.846,z+s*.683,.689,.191,.048,mist,metal);
    b(3.329,.372,z+s*.61,.421,.378,.059,P.iron,metal);
  }
  b(2.986,.846,z,.063,.169,1.328,P.enamel,metal);
  foam(K,3.30,.924,z,.523,1.298,22);
  emit('inDish',3.206,1.009,z-.162,.263,.115,.396,mist,metal,-.42);
  b(3.131,1.039,z+.087,.051,.047,.274,P.azure,metal,-.36);
  for(let j=0;j<4;j++)b(3.567,.222+.121*j,z,.041,.041,1.265,steel,metal);
  f.mark('flake ice',3.163,-1.141,.962);
  // One low wheeled dolly, one closed box, one awaiting chilled stock.
  for(const x of [1.989,2.584])for(const v of [-2.165,-1.453])cyl(x,.003,v,.111,.182,P.iron);
  b(2.297,.136,-1.814,.836,.084,.939,steel,metal);
  b(2.293,.217,-1.815,.844,.067,.941,P.azure,metal);
  for(const s of [-1,1])cyl(2.271+s*.325,.248,-1.366,.049,.869,P.iron);
  b(2.269,1.089,-1.365,.694,.064,.06,P.ochre,metal);
  crate(K,2.292,.285,-2.039,P.jade,2,true);
  crate(K,2.291,.285,-1.598,white,1);
  lot(K,2.292,.732,-2.038,.672,.433,1,1,5);
  b(2.284,.508,-1.597,.628,.093,.389,paper,linen);
  b(2.277,.599,-1.588,.097,.012,.411,rust,linen);
  f.mark('chilled returns',2.285,-1.814,.51);
}
export function trade(f,K,P,outer){
  counters(f,K,P);wash(f,K,P);iceRoom(f,K,P);
  // Returnable boxes on the outside below the mark, a clear metre to
  // the existing brazier and no obstruction at the seaward stair.
  outer.b(-5.69,-.1,1.779,.825,.094,1.552,P.iron,metal);
  for(const [v,c,n] of [[1.269,P.azure,3],[1.761,P.jade,2],[2.252,P.azure,1]])
    crate(outer,-5.699,-.006,v,c,n,true);
}
