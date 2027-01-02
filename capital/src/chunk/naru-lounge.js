// Han River window seating, Bukchon dry stock displays and tea counter.
// https://world.nol.com/en/content/pois/9610ebd0-ddf1-499e-a731-2e6019371b04
// https://kr.trip.com/moments/detail/mapo-gu-2016462-18883939/
// https://www.osulloc.com/kr/ko/store-introduction/312
// Original furniture and 나루 lettering. All dimensions are artistic estimates.
// Local y=4.30 is the finished upper deck. Keep the cross-aisle at v=2.6
// and central sightline at u=0 unbroken. All wet equipment is on one spine.
import {lay,MESH} from '../meshes.js';
import {quad,tube,box} from './under-base.js';
import {wood,metal,stone,brass,linen,china,steel,bronze,ink,paper,shade,walnut,honey,glow} from './room-kit.js';

const {PI,sin,cos}=Math,deck=4.30, gold=[.71,.439,.136],dark=[.089,.047,.023],
  oat=[.628,.458,.274],pine=[.031,.122,.103],ivory=[.84,.797,.667],celadon=[.282,.502,.431],
  plum=[.32,.054,.044],clay=[.581,.175,.071],tea=[.258,.119,.029],tin=[.426,.47,.485];

const sample=(n,fn)=>Array.from({length:n},(_,j)=>fn(j*PI*2/n,j));
function profile(F,P,n=12){
  const rows=P.map(([r,y])=>sample(n,t=>[r*sin(t),y,r*cos(t)]));
  for(let j=1;j<P.length;j++)for(let i=0;i<n;i++){
    const k=(i+1)%n,A=rows[j-1],B=rows[j],t=(i+.5)*PI*2/n,dy=P[j][1]-P[j-1][1];
    quad(F,[A[i],A[k],B[k],B[i]],[sin(t)*dy,P[j-1][0]-P[j][0],cos(t)*dy]);
  }
  for(const j of [0,P.length-1]){
    const A=rows[j];
    for(let i=2;i<n;i++)quad(F,[A[0],A[i-1],A[i],A[i]],[0,j===0?-1:1,0]);
  }
}
// Encode each profile once, retaining the installation pivot in metres.
const fixtures=new Map();
function part(id,F){
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(q=>-q);
  for(const {P} of F)for(const p of P)for(let i=0;i<3;i++){
    lo[i]=Math.min(lo[i],p[i]);hi[i]=Math.max(hi[i],p[i]);
  }
  const d=hi.map((x,i)=>Math.max(.0001,x-lo[i])),o=lo.map((x,i)=>i===1?x:x+d[i]*.5);
  for(const f of F){
    const cache=new Map();
    f.P=f.P.map(p=>{
      if(!cache.has(p))cache.set(p,p.map((x,i)=>(x-o[i])/d[i]));
      return cache.get(p);
    });
    f.N=f.N.map(n=>{
      const v=n.map((x,i)=>x*d[i]),l=Math.hypot(...v)||1;
      return v.map(x=>x/l);
    });
  }
  lay('inNaruBar'+id,F);fixtures.set(id,{d,o});
}
function put(K,id,x,y,v,c,m=metal,a=0,s=1,range=62){
  const {o,d}=fixtures.get(id);
  K.emit('inNaruBar'+id,x+s*(o[0]*cos(a)+o[2]*sin(a)),y+s*o[1],
    v+s*(o[2]*cos(a)-o[0]*sin(a)),...d.map(q=>q*s),c,m,a,m===glow?1.55:.615,range);
}
const arc=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
function fittings(){
  // A swept plywood horseshoe with a shaped back rail. Both versions use
  // splayed legs, the deeper one adds a brass stretcher for the bar.
  for(const h of [.412,.674]){
    const frame=[];
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        const foot=[s*.192,.0015,t*.181];
        tube(frame,[foot,[s*.157,h-.015,t*.148]],k=>.015+k*.009,7);
      }
      tube(frame,[[s*.159,h-.024,.152],[s*.201,h+.11,.159],[s*.216,h+.259,.122]],.015,7);
      box(frame,.149*s-.016,h-.043,-.178,.149*s+.016,h+.01,.176);
    }
    box(frame,-.165,h-.033,.101,.165,h-.001,.133);
    const curve=(t,q,y)=>[(.266+q)*sin(t),h+y,(.212+q)*cos(t)+y*.11-.027];
    const n=18;
    for(let i=0;i<n;i++){
      const a=i*2.39/n-1.195,b=a+2.39/n;
      const path=t=>{
        const H=.151+.046*cos(t),T=.292+.048*cos(t);
        return [curve(t,-.016,H),curve(t,.016,H),curve(t,.016,T),curve(t,-.016,T)];
      };
      const A=path(a),B=path(b);
      for(let j=0;j<4;j++){
        const k=(j+1)%4;
        quad(frame,[A[j],B[j],B[k],A[k]],[[0,-1,0],[sin(a),0,cos(a)],[0,1,0],[-sin(a),0,-cos(a)]][j]);
      }
      if(!i)quad(frame,A,[-1,0,1]);if(i===n-1)quad(frame,B,[1,0,1]);
    }
    // Trim each circular ferrule flush to the deck.
    for(const {P} of frame)for(const p of P)if(p[1]<.01)p[1]=0;
    part(h>.5?'High':'Low',frame);
  }
  const pot=[],handle=[],spray=[],screen=[],lantern=[],base=[],rack=[],sprig=[];
  profile(pot,[[.04,0],[.048,.012],[.074,.023],[.095,.05],[.098,.085],[.086,.112],
    [.06,.13],[.061,.14],[.05,.14],[.05,.119],[.077,.099],[.088,.066],[.061,.028]],18);
  tube(pot,[[.065,.076,0],[.117,.094,0],[.139,.128,0],[.153,.143,0],[.16,.145,0]],t=>.026-.015*t,10);
  tube(handle,arc(14,t=>[.098*cos(PI*t),.089+.153*sin(PI*t),0]),.009,8);
  tube(spray,[[0,0,0],[0,.354,0],...arc(14,t=>[.141*(cos(PI*t)-1),.372+.14*sin(PI*t),0]),[-.282,.286,0]],.015,10);
  for(let i=0;i<15;i++)box(screen,i*.0525,0,0,i*.0525+.031,.709,.038);
  profile(lantern,[[.092,0],[.185,.028],[.256,.081],[.294,.141],[.309,.214],[.302,.271],
    [.264,.334],[.183,.377],[.074,.398]],24);
  profile(base,[[.232,0],[.235,.019],[.182,.032],[.063,.063],[.038,.133],[.034,.607],[.09,.654],[.169,.677],[.17,.692]],16);
  for(const z of [-.308,.308])tube(rack,[[-.224,0,z],[-.224,.172,z],[.224,.172,z],[.224,.006,z]],.008,6);
  for(const x of [-.213,.213])for(const y of [.037,.147])tube(rack,[[x,y,-.316],[x,y,.316]],.006,6);
  for(let i=-6;i<=6;i++)tube(rack,[[-.211,.15,.047*i],[-.134,.033,.047*i],[.134,.033,.047*i],[.211,.15,.047*i]],.004,5);
  for(let i=-4;i<=4;i++)tube(rack,[[.041*i,.038,-.309],[.041*i,.038,.309]],.004,5);
  tube(sprig,[[0,.133,0],[-.023,.326,0],[.056,.539,0],[.204,.681,-.03],[.336,.719,-.043]],t=>.008-.006*t,6);
  tube(sprig,[[.011,.414,0],[-.178,.527,.045],[-.291,.64,.078]],.004,5);
  for(const [n,f] of Object.entries({pot,handle,spray,screen,lantern,base,rack,sprig}))part(n,f);
}
function chair(K,x,z,a,c,tall=false){
  const h=tall?.674:.412;
  put(K,tall?'High':'Low',x,deck,z,walnut,wood,a,1,148);
  K.emit('inSeat',x,deck+h,z,.447,.058,.43,c,linen,a,.715,148);
  if(tall)K.emit('inHoop',x,deck+.243,z,.489,.029,.476,bronze,brass,a);
}
function kettle(K,x,y,z,a,c=celadon,s=1){
  put(K,'pot',x,y,z,c,china,a,s);
  put(K,'handle',x,y,z,dark,wood,a,s);
  K.emit('dome',x,y+.14*s,z,.117*s,.019*s,.117*s,c,china);
  K.cyl(x,y+.157*s,z,.026*s,.016*s,gold,brass);
}
function cup(K,x,y,z,c,full=true){
  K.emit('inCup',x,y,z,.096,.069,.096,c,china);
  if(full)K.cyl(x,y+.051,z,.083,.002,tea,china);
}
function tray(K,x,y,z,c=celadon){
  K.b(x,y,z,.531,.017,.327,dark);
  K.b(x,y+.017,z,.495,.006,.302,honey);
  for(const s of [-1,1])K.b(x+s*.256,y+.017,z,.016,.029,.314,walnut);
  kettle(K,x-.102,y+.023,z,-.39,c);
  cup(K,x+.149,y+.023,z+.072,ivory);
  cup(K,x+.137,y+.023,z-.063,c);
}
function flowers(K,x,y,z){
  K.emit('inJar',x,y,z,.147,.197,.147,ivory,china);
  put(K,'sprig',x,y,z,dark,wood);
  for(const [u,h,v] of [[-.29,.64,.078],[-.245,.594,.067],[-.207,.558,.053],[.336,.719,-.043],[.277,.697,-.037],[.207,.681,-.03],[.167,.643,-.02]]){
    K.emit('inFruit',x+u,y+h-.012,z+v,.037,.03,.034,plum,china);
    K.emit('inBlade',x+u,y+h,z+v,.041,.044,.091,pine,linen,3*u);
  }
}
function pendant(K,x,z,y,s=1){
  K.cyl(x,7.842,z,.116,.058,ink);
  K.cyl(x,y+.396*s,z,.015,7.842-y-.396*s,dark);
  put(K,'lantern',x,y,z,[.99,.766,.454],glow,0,s,148);
  for(const [h,d] of [[.001,.215],[.141,.593],[.271,.61],[.394,.187]])
    K.emit('inHoop',x,y+h*s,z,d*s,.012*s,d*s,bronze,brass);
}
function dining(K,f){
  const {b,cyl,emit}=K;
  // Plug-in ledge and staggered stools face the uninterrupted river glazing.
  b(-7.2,5.259,-4.275,5.08,.058,.677,oat);
  b(-7.2,5.176,-4.521,5.012,.083,.103,walnut);
  for(const x of [-9.618,-7.183,-4.78]){
    b(x,4.322,-4.242,.071,.937,.44,walnut);
    b(x,deck,-4.242,.144,.022,.541,bronze,brass);
  }
  for(let i=0;i<5;i++){
    const x=-9.095+.945*i;
    chair(K,x,-3.558+.051*sin(i*3.84),.18*cos(3.8*i),i===2?clay:pine,true);
    b(x+.276,5.317,-4.48,.142,.012,.078,bronze,brass);
    for(const s of [-1,1])b(x+.276+s*.027,5.329,-4.48,.033,.004,.019,ink,metal);
  }
  tray(K,-8.24,5.317,-4.213);
  flowers(K,-6.92,5.317,-4.298);
  K.books(-5.739,5.317,-4.32,3);
  cup(K,-5.076,5.317,-4.239,ivory);
  // Conversation table with inset fabric runner and paired benches of chairs.
  b(-6.86,4.978,.06,4.526,.079,1.123,oat);
  for(const x of [-8.565,-5.155]){
    b(x,4.349,.06,.141,.629,.792,walnut);
    b(x,deck,.06,.218,.049,.944,pine,metal);
  }
  b(-6.86,4.514,.06,3.379,.078,.088,dark);
  b(-6.86,5.057,.06,4.376,.007,.309,pine,linen);
  for(let i=0;i<4;i++){
    const x=-8.484+1.07*i;
    for(const s of [-1,1]){
      chair(K,x+.076*cos(i*s),.06+s*(.817+.048*sin(2*i)),(s===1?0:PI)+.135*sin(i*3.91+s),i%3===0?clay:celadon);
      b(x,5.057,.06+s*.36,.573,.004,.35,shade(paper,.9+.04*i),linen);
      for(let j=0;j<3;j++)b(x+.213+.014*j,5.061,.06+s*.36,.007,.006,.343,s>0?pine:plum,linen);
      if(i===2||i*s===-1)cup(K,x-.143,5.061,.06+s*.336,ivory);
    }
  }
  for(const x of [-8.33,-6.86,-5.39])pendant(K,x,.06,x===-6.86?6.568:6.697,1.17);
  flowers(K,-6.86,5.064,.06);
  kettle(K,-7.85,5.064,.06,.23,pine);
  K.books(-5.819,5.064,.06,4);
  // Small round tables with one chair drawn back for an oblique river view.
  for(const [x,z] of [[-2.595,-3.611],[2.607,-3.388],[-2.648,.325]]){
    put(K,'base',x,deck,z,pine,metal,0,1,148);
    cyl(x,4.992,z,1.03,.049,oat,wood);
    for(const s of [-1,1])chair(K,x+s*.665,z+.26-s*.098,s*1.184+.07, s<0?clay:pine);
    if(x>0)tray(K,x,5.041,z,ivory);
    else {
      cup(K,x+.212,5.041,z-.038,pine);
      b(x-.104,5.041,z+.012,.232,.024,.308,walnut,linen,.12);
      b(x-.104,5.065,z+.012,.227,.026,.301,paper,linen,.12);
      b(x-.104,5.091,z+.012,.232,.007,.308,clay,linen,.12);
    }
  }
  f.mark('river tea ledge',-8.24,-4.21,5.317);
  f.mark('communal table',-6.86,.06,5.057);
}
function label(K){
  // Brushed, raised Hangul on a lacquer field. Horizontal and vertical
  // strokes meet end to edge, keeping the broad face free of overlaps.
  const x=7.11,y=4.56;
  K.b(x,4.492,1.352,1.264,.517,.043,gold,brass);
  K.b(x,4.504,1.377,1.239,.494,.02,pine,metal);
  for(const [u,h,w,t] of [
    [-.462,.064,.041,.276],[-.421,.064,.215,.04],[-.159,.01,.041,.373],[-.118,.185,.093,.04],
    [.102,.347,.301,.036],[.367,.299,.036,.048],[.102,.265,.301,.034],[.102,.221,.036,.044],
    [.102,.185,.308,.036],[.057,.106,.392,.038],[.234,0,.038,.106]
  ])K.b(x+u+w*.5,y+h,1.393,w,t,.012,ivory,china);
}
function stock(K,x,y,z,i){
  const h=[.16,.246,.218,.184][i%4],c=[pine,oat,plum,celadon,clay][i%5];
  K.b(x,y,z,.144,h,.117,c,linen);
  K.b(x,y+h-.021,z+.001,.149,.025,.123,c,linen);
  K.b(x,y+.016,z+.059,.064,h*.46,.005,ivory,linen);
  K.b(x,y+.026,z+.063,.038,.015,.004,plum,linen);
}
function serving(K,f){
  const {b,cyl,emit,lit}=K;
  b(7.84,deck,.839,7.09,.111,.569,dark);
  b(7.84,4.411,.881,7.269,.777,.831,honey);
  b(7.84,5.188,.904,7.434,.067,.97,ivory,stone);
  b(7.84,5.138,1.324,7.263,.034,.055,dark);
  lit(7.84,5.173,1.345,7.265,.012,.016,[1,.671,.328],1.35);
  for(let j=0;j<9;j++){
    const x=4.235+j*.808;
    put(K,'screen',x,4.426,1.2965,oat,wood,0,1,148);
    b(x+.379,4.447,.458,.799,.701,.026,walnut);
    b(x+.379,5.051,.437,.227,.022,.024,bronze,brass);
  }
  label(K);
  for(const x of [5.137,7.85,10.563])pendant(K,x,.911,6.697,1.02);
  // Faced gift display with two low staggered tiers, clear of the order pad.
  b(9.965,4.54,1.384,2.904,.638,.134,walnut);
  for(const s of [-1,1])b(9.965+1.439*s,4.533,1.449,.031,.669,.25,oat);
  for(let j=0;j<2;j++){
    const y=4.547+j*.304;
    b(9.965,y,1.446,2.846,.031,.312,oat);
    for(let i=0;i<14;i++){
      if(i===6+j*4||!j&&i===7)continue;
      stock(K,8.71+i*.191,y+.031,1.518,Math.floor(i/3)+3*j);
    }
    b(9.965,y+.026,1.599,2.845,.018,.012,bronze,brass);
  }
  // Payment screen, cradled order slips and guest collection sets.
  b(7.587,5.255,.951,.321,.024,.243,steel,metal);
  b(7.587,5.279,.899,.075,.188,.049,ink,metal);
  b(7.587,5.347,.939,.416,.254,.041,ink,metal);
  b(7.587,5.358,.961,.391,.231,.011,pine,china);
  for(let j=0;j<3;j++){
    b(7.552,5.402+j*.061,.968,.217-.049*j,.015,.005,celadon,china);
    b(7.726,5.395+j*.061,.968,.058,.029,.005,ivory,china);
  }
  b(7.061,5.255,.89,.207,.162,.211,pine,metal);
  b(7.061,5.417,.921,.17,.012,.038,ink,metal);
  b(7.061,5.429,.921,.123,.096,.007,paper,linen);
  for(const x of [4.699,5.369])tray(K,x,5.255,.969,x<5?celadon:ivory);
  for(let j=0;j<3;j++)b(6.111,5.255+j*.024,.844,.574,.024,.367,j%2?walnut:honey);
  flowers(K,6.564,5.255,1.073);
  // A low pastry stand. Ridged rice sweets, bean cakes and persimmons.
  for(let j=0;j<3;j++){
    const x=8.658+j*.638,h=[.063,.162,.097][j];
    cyl(x,5.255,.954,.239,.021,walnut,wood);
    cyl(x,5.276,.954,.068,h,gold,brass);
    emit('inDish',x,5.276+h,.954,.47,.05,.47,ivory,china);
    for(let i=0;i<7;i++){
      const a=i*PI/3,u=x+(i?.119*sin(a):0),v=.954+(i?.119*cos(a):0);
      const y=5.29+h;
      if(!j){
        emit('inFruit',u,y,v,.089,.071,.089,clay,china);
        cyl(u,y+.065,v,.03,.006,pine);
      }else{
        const c=j===2?tea:i%2?celadon:paper;
        emit('inSeat',u,y,v,.082,.041,.069,c,linen,a);
        emit('inBread',u,y+.04,v,.028,.011,.028,j===1?plum:oat,linen);
      }
    }
  }
  // Hot water cylinder and accessible taps on the staff side.
  b(10.944,5.255,.886,.568,.084,.601,pine,metal);
  cyl(10.944,5.339,.939,.426,.512,tin);
  cyl(10.944,5.821,.939,.445,.039,bronze,brass);
  emit('dome',10.944,5.86,.939,.431,.061,.431,tin,metal);
  cyl(10.944,5.918,.939,.069,.052,dark);
  for(const s of [-1,1]){
    const x=10.944+s*.084;
    b(x,5.556,.689,.037,.043,.162,tin,metal);
    cyl(x,5.502,.615,.039,.071,tin);
    cyl(x,5.599,.631,.021,.049,ink);
    b(x,5.648,.631,.098,.02,.031,s>0?plum:pine,metal);
  }
  f.mark('tea pickup',4.699,.969,5.278);
  f.mark('hot water dispenser',10.944,.615,5.514);
}
function scullery(K,f){
  const {b,cyl,emit}=K;
  // Centred sink opening, hollow bowl, splash strip, removable basket. Keep
  // the top surface continuous at the drainboard instead of overlaying it.
  const Z=-2.24;
  b(11.182,deck,-2.213,.573,.104,4.489,ink,metal);
  b(11.162,4.404,-2.213,.749,.484,4.562,steel,metal);
  b(11.532,5.222,-2.213,.039,.211,4.56,tin,metal);
  for(let i=0;i<7;i++){
    const z=-4.17+i*.651;
    b(10.768,4.418,z,.041,.736,.642,i<2?pine:tin,metal);
    b(10.728,5.048,z,.043,.028,.269,steel,metal);
  }
  const work=(x,z,w,d)=>b(x,4.888,z,w,.334,d,tin,metal);
  work(11.148,-3.56,.811,1.88);
  work(11.148,-.889,.811,1.942);
  work(10.8,-2.24,.115,.76);
  work(11.461,-2.24,.185,.76);
  b(11.113,4.888,Z,.511,.042,.76,steel,metal);
  cyl(11.089,4.93,Z,.107,.011,ink);
  cyl(11.089,4.941,Z,.086,.005,tin);
  for(let j=-2;j<=2;j++)b(11.089+.012*j,4.946,Z,.006,.003,.043-.002*j*j,ink,metal);
  cyl(11.436,5.222,Z,.087,.046,steel);
  put(K,'spray',11.436,5.268,Z,tin);
  cyl(11.154,5.526,Z,.048,.081,steel);
  cyl(11.154,5.515,Z,.039,.011,ink);
  for(const s of [-1,1]){
    cyl(11.431,5.222,Z+s*.118,.054,.072,steel);
    b(11.395,5.294,Z+s*.118,.112,.024,.027,s>0?pine:plum,metal);
  }
  for(const z of [-3.068,-3.898]){
    put(K,'rack',11.149,5.222,z,steel);
    for(let i=0;i<3;i++){
      const v=z-.179+i*.18;
      if(z> -3.2) for(let j=0;j<2;j++)cup(K,11.075+.14*j,5.264,v,(i+j)%2?ivory:celadon,false);
      else if(i!==1)emit('inDish',11.149,5.264,v,.176,.039,.176,ivory,china);
    }
  }
  // Used tray and sponge at the incoming end, beside a small pump bottle.
  b(11.133,5.222,-.672,.446,.019,.571,walnut);
  for(const [x,z] of [[11.051,-.811],[11.196,-.774],[11.218,-.565]])cup(K,x,5.241,z,ivory,false);
  emit('inDish',11.044,5.241,-.533,.186,.039,.186,celadon,china);
  b(11.058,5.222,-1.52,.186,.048,.106,paper,linen);
  b(11.058,5.27,-1.52,.183,.013,.104,pine,linen);
  cyl(11.387,5.222,-1.634,.121,.224,celadon,china);
  cyl(11.387,5.446,-1.634,.052,.063,steel);
  b(11.343,5.509,-1.634,.119,.021,.034,ivory,metal);
  f.mark('tray return',11.133,-.672,5.241);
  f.mark('rinse bowl',11.113,Z,4.93);
  f.mark('draining rack',11.149,-3.068,5.264);
  // Low back pantry keeps the river visible above the tins, jars and scales.
  b(7.656,deck,-4.147,4.754,.108,.545,dark);
  b(7.656,4.408,-4.147,4.963,.747,.712,walnut);
  b(7.656,5.155,-4.147,5.021,.063,.774,oat);
  for(let i=0;i<8;i++){
    const x=5.494+i*.618;
    b(x,4.438,-3.778,.602,.688,.039,oat);
    b(x,5.012,-3.74,.236,.03,.043,bronze,brass);
  }
  for(let i=0;i<7;i++){
    const x=5.467+i*.275,h=.234+(i%3)*.053;
    cyl(x,5.218,-4.323,.203,h,i%2?pine:plum);
    cyl(x,5.218+h,-4.323,.211,.039,gold,brass);
    b(x,5.257,-4.222,.092,.134,.01,ivory,linen);
    b(x,5.269,-4.215,.043,.026,.005,dark);
  }
  for(let j=0;j<4;j++)emit('inDish',5.768,5.218+j*.021,-3.967,.286,.049,.286,ivory,china);
  kettle(K,6.312,5.218,-3.998,-.276,pine,1.15);
  b(7.508,5.218,-4.091,.422,.071,.431,steel,metal);
  b(7.508,5.236,-3.87,.18,.031,.016,ink,metal);
  cyl(7.508,5.289,-4.118,.348,.04,tin);
  emit('inCup',7.508,5.329,-4.118,.312,.159,.312,celadon,china);
  b(8.602,5.218,-4.112,.912,.038,.516,honey);
  for(let j=0;j<5;j++)emit('inFruit',8.362+.108*j,5.256,-4.143+.074*sin(j*3.7),.086,.076,.086,clay,china);
  for(let j=0;j<4;j++)b(9.618,5.218+.048*j,-4.171,.466,.048,.328,j===1?pine:paper,linen,.046*cos(j));
  f.mark('tea preparation',7.508,-4.118,5.329);
}
export function naruLounge(K,f){
  if(!MESH.inNaruBarLow)fittings();
  dining(K,f);
  serving(K,f);
  scullery(K,f);
}
