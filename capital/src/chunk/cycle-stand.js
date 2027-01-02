// The proportions of this courier's long john come from the 2.43 m
// Original Bullitt. The parts, livery and slatted dispatch case are new.
// https://larryvsharry.com/products/original-bullitt
// https://www.splendidcycles.com/products/bullitt-cargo-bikes/
// Single-post workshop lift and aisle clearance reference
// https://ternbicycles.com.au/blogs/news/the-real-value-of-your-local-bike-shop
import {MESH,lay} from '../meshes.js';
import {box,quad,skin,tube} from './under-base.js';
import {wood,brass,linen,metal,paper,bronze} from './room-kit.js';

const {sin,cos,PI}=Math,tau=2*PI;
const finishes={
  Enamel:[[.024,.154,.159],metal],Postal:[[.946,.361,.023],metal],
  Nickel:[[.51,.566,.574],metal],Tyre:[[.013,.016,.017],metal],
  Beech:[[.433,.231,.094],wood],Hide:[[.164,.047,.019],linen],
  Platen:[[.067,.082,.086],metal],Ticket:[paper,linen],Ferrule:[bronze,brass]
};
const lift=.524;
function make(){
  if(MESH.cycleEnamel)return;
  // All the mechanisms are static on the stand. Batch by finish so that
  // spokes, fittings and controls cost no extra draw calls.
  const panels=Object.fromEntries(Object.keys(finishes).map(k=>[k,[]]));
  const {Enamel:E,Postal:O,Nickel:N,Tyre:T,Beech:B,Hide:L,Platen:P,Ticket:I,Ferrule:G}=panels;
  const bar=(F,r,a,b,n=7)=>tube(F,[a,b],r,n);
  const block=(F,x,y,z,w,h,d)=>box(F,x-w/2,y,z-d/2,x+w/2,y+h,z+d/2);
  const arc=(n,a,b,point)=>Array.from({length:n+1},(_,j)=>point(a+(b-a)*j/n));
  // Discs and tyres are revolved directly about the wheel axle.
  function hub(F,x,y,z,r,w,n=12){
    const p=(a,s)=>[x+s*w/2,y+r*cos(a),z+r*sin(a)];
    for(let i=0;i<n;i++){
      const a=tau*i/n,b=tau*(i+1)/n;
      quad(F,[p(a,-1),p(a,1),p(b,1),p(b,-1)],[0,cos(a),sin(a)]);
      for(const s of [-1,1]){
        const c=[x+s*w/2,y,z];
        quad(F,[p(a,s),p(b,s),c,c],[s,0,0]);
      }
    }
  }
  function band(F,x,y,z,r,width,thick,n=32,start=0,end=tau){
    const p=(a,t,q)=>[x+t*width*.5,y+(r+q*thick*.5)*cos(a),z+(r+q*thick*.5)*sin(a)];
    for(let i=0;i<n;i++){
      const a=start+(end-start)*i/n,b=start+(end-start)*(i+1)/n;
      for(const s of [-1,1]){
        quad(F,[p(a,-1,s),p(a,1,s),p(b,1,s),p(b,-1,s)],[0,s*cos(a),s*sin(a)]);
        quad(F,[p(a,s,-1),p(a,s,1),p(b,s,1),p(b,s,-1)],[s,0,0]);
      }
    }
  }
  const R=-.904,H=.33,C=-.462,D=.283;
  const rear=(x,r,a)=>[x,H+r*cos(a),R+r*sin(a)];
  // Round crown, amber walls, recessed double-wall rim. The two spoke
  // flanges lace in alternating directions to a single staggered rim.
  const tyre=arc(42,0,tau,a=>rear(0,.305,a));
  skin(T,arc(42,0,tau,a=>Array.from({length:10},(_,j)=>rear(.026*sin(tau*j/10),.305+.025*cos(tau*j/10),a))),tyre);
  band(N,0,H,R,.282,.03,.022,40);
  for(const s of [-1,1]){
    const x=s*.0248;
    for(let j=0;j<42;j++){
      const a=tau*j/42,b=tau*(j+1)/42;
      quad(B,[rear(x,.295,a),rear(s*.026,.311,a),rear(s*.026,.311,b),rear(x,.295,b)],[s,0,0]);
    }
    hub(N,s*.038,H,R,.033,.008);
    hub(G,s*.083,H,R,.013,.021,6);
    for(let j=0;j<18;j++){
      const a=tau*(2*j+(s+1)/2)/36;
      bar(N,.00172,rear(s*.039,.028,a+(j%2?-.84:.84)),rear(0,.274,a),4);
    }
  }
  hub(P,0,H,R,.024,.086);hub(T,0,H,R,.009,.202,7);
  bar(P,.003,rear(0,.229,.9),rear(0,.279,.9),5);
  // Enamel chainstays, seat stays, carrier and stays to the rear fender.
  band(P,0,H,R,.353,.065,.007,26,-1.924,1.123);
  for(const s of [-1,1]){
    const axle=[s*.067,H,R];
    tube(O,[axle,[s*.049,.297,-.555],[s*.03,D,C]],.013,7);
    tube(O,[axle,[s*.045,.621,-.702],[0,.727,-.611]],.012,7);
    bar(P,.007,axle,[s*.079,.721,-1.061]);
    bar(N,.004,axle,rear(s*.03,.356,-1.562),5);
    tube(P,[[s*.074,.721,-1.163],[s*.074,.721,-.775],[s*.036,.723,-.702],[s*.014,.739,-.607]],.008,6);
  }
  for(let i=0;i<6;i++)bar(P,.006,[-.074,.721,-1.159+i*.075],[.074,.721,-1.159+i*.075],5);
  block(T,0,.673,-1.148,.105,.053,.033);
  block(O,0,.678,-1.171,.093,.037,.018);
  // Diamond, seatpost, split post clamp and a moulded leather saddle.
  hub(O,0,D,C,.044,.092);
  bar(O,.024,[0,D,C],[0,.762,-.621],10);
  bar(O,.024,[0,.719,-.611],[0,.823,-.123],10);
  tube(O,[[0,D,C],[0,.25,-.321],[0,.234,-.115],[0,.235,.557],[0,.322,.708],[0,.571,.797]],.032,10);
  bar(N,.015,[0,.731,-.609],[0,.913,-.674],8);
  bar(T,.028,[0,.753,-.619],[0,.774,-.626],9);
  hub(G,0,.764,-.649,.009,.051,6);
  for(const s of [-1,1])tube(N,[[s*.044,.945,-.751],[s*.025,.907,-.707],[s*.016,.91,-.626],[s*.006,.932,-.576]],.005,5);
  const pads=[[-.794,.967,.01,.009],[-.784,.963,.067,.021],[-.748,.956,.085,.03],
    [-.704,.952,.077,.028],[-.62,.948,.031,.02],[-.54,.943,.022,.018],[-.524,.943,.008,.009]];
  skin(L,pads.map(([z,y,w,r])=>Array.from({length:10},(_,i)=>[w*sin(tau*i/10),y+r*cos(tau*i/10),z])),
    pads.map(([z,y])=>[0,y,z]));
  for(const j of [0,pads.length-1]){
    const [z,y,w,h]=pads[j],m=[0,y,z];
    const p=a=>[w*sin(a),y+h*cos(a),z];
    for(let i=0;i<10;i++)quad(L,[p(tau*i/10),p(tau*(i+1)/10),m,m],[0,0,j===0?-1:1]);
  }
  // A five-arm chainring with an unbroken shadowed chain. The near
  // crank is forward and down, revealing the bottom bracket behind it.
  band(N,.082,D,C,.088,.009,.014,26);
  band(T,.082,H,R,.044,.01,.016,16);
  for(let i=0;i<5;i++){
    const a=tau*i/5;
    bar(P,.009,[.082,D,C],[.082,D+.09*cos(a),C+.09*sin(a)],5);
  }
  hub(N,0,D,C,.028,.206);hub(P,.083,H,R,.039,.014);
  const chain=[...arc(12,0,PI+.213,a=>[.083,D+.099*cos(a),C+.099*sin(a)]),
    ...arc(8,PI+.213,tau,a=>[.083,H+.054*cos(a),R+.054*sin(a)])];
  // Flat chain plates are intentionally separate from both toothed rings.
  tube(P,[...chain,chain[0]],.0068,5,true);
  for(const s of [-1,1]){
    const y=D-.092*s,z=C+.144*s;
    bar(P,.016,[s*.106,D,C],[s*.106,y,z]);
    hub(T,s*.106,D,C,.019,.024,9);hub(N,s*.118,D,C,.01,.009,6);
    hub(N,s*.158,y,z,.009,.116,7);
    block(T,s*.17,y-.012,z,.086,.023,.066);
    block(O,s*.17,y-.008,z+.033,.07,.013,.004);
    for(const t of [-1,1])block(P,s*.17,y+.011,z+t*.021,.08,.005,.009);
  }
  // Swept city bar, separated brake levers and continuous hydraulic lines.
  bar(O,.029,[0,.21,-.123],[0,.868,-.123],10);
  bar(T,.019,[0,.867,-.123],[0,1.047,-.123]);
  bar(N,.014,[0,1.039,-.123],[0,1.064,-.055]);
  hub(P,0,1.064,-.055,.024,.048);
  for(const s of [-1,1]){
    tube(N,[[0,1.064,-.055],[s*.128,1.064,-.055],[s*.194,1.096,-.08],[s*.309,1.096,-.135]],.013,7);
    bar(L,.023,[s*.194,1.096,-.08],[s*.312,1.096,-.136],9);
    hub(G,s*.31,1.096,-.136,.021,.014,8);
    tube(P,[[s*.188,1.094,-.079],[s*.192,1.075,-.023],[s*.273,1.066,-.037]],.008,6);
    tube(T,[[s*.192,1.075,-.023],[s*.177,1.017,.024],[s*.101,.915,.046],
      [s*.068,.837,.038],[s*.037,.806,-.059],[s*.034,.785,-.132]],.004,5);
  }
  bar(G,.03,[0,.799,-.129],[0,.81,-.129],9);
  hub(O,.16,1.105,-.065,.028,.016);
  // Resin deck, outboard rails, steering bellcrank and return linkage.
  for(const s of [-1,1]){
    tube(O,[[0,.243,-.106],[s*.197,.235,-.042],[s*.207,.235,.525],[s*.145,.262,.622],[0,.46,.765]],.023,7);
    bar(N,.011,[s*.164,.236,-.052],[s*.193,.032,-.157]);
    bar(P,.015,[s*.193,.032,-.157],[s*.193,.008,-.205]);
    bar(N,.006,[s*.193,.031,-.157],[0,.031,-.157]);
  }
  bar(P,.015,[0,.207,-.123],[.112,.18,-.104]);
  tube(N,[[.112,.18,-.104],[.144,.17,-.03],[.144,.17,.544],[.125,.233,.701],[.119,.526,.817]],.011,7);
  bar(P,.017,[.119,.526,.817],[0,.527,.823]);
  bar(O,.041,[0,.493,.839],[0,.673,.777],10);
  bar(T,.034,[0,.667,.779],[0,.703,.765]);
  // The 510 mm wheel is being trued on the adjoining bench. Retain the
  // front mudguard, split dropouts and a bright spacer in the caliper.
  band(P,0,.255,.941,.277,.073,.006,17,-1.536,.471);
  for(const s of [-1,1])band(N,s*.034,.255,.941,.273,.007,.009,12,-1.536,.471);
  for(const s of [-1,1]){
    tube(O,[[0,.588,.807],[s*.057,.539,.825],[s*.059,.34,.904],[s*.056,.255,.941]],.018,8);
    hub(N,s*.057,.255,.941,.022,.017,9);
    bar(N,.0036,[s*.054,.27,.932],[s*.036,.291,.667],5);
    block(T,s*.057,.231,.941,.02,.026,.012);
  }
  block(T,.072,.288,.878,.035,.064,.058);
  block(O,.085,.282,.882,.024,.043,.019);
  tube(T,[[.074,.329,.873],[.067,.415,.851],[.061,.571,.78],[.016,.594,.752],
    [.015,.328,.701],[.027,.239,.533],[.039,.222,-.095],[.035,.328,-.131],[.034,.785,-.132]],.0045,5);
  for(const h of [.38,.713])bar(P,.037,[0,h,-.123],[0,h+.009,-.123],9);
  tube(T,[[-.034,.785,-.132],[-.029,.776,-.241],[-.028,.714,-.593],[-.048,.656,-.676],
    [-.054,.537,-.752],[-.074,.378,-.852]],.0038,5);
  block(P,-.064,.364,-.857,.035,.043,.036);
  // Headlamp and a projecting clear lens, seen edge-on from the aisle.
  bar(N,.012,[0,.62,.795],[0,.666,.891]);
  block(P,0,.612,.846,.025,.018,.058);
  bar(T,.044,[0,.667,.841],[0,.667,.924],10);
  bar(I,.042,[0,.667,.923],[0,.667,.938],10);
  block(I,0,.635,.937,.061,.064,.004);
  // Removable beech crate. Through gaps between its five boards,
  // the maroon parcel wrap is visible. Stamped brass lift handles.
  block(O,0,.261,.266,.458,.028,.667);
  block(B,0,.289,.271,.476,.019,.675);
  const bow=y=>.588+(y-.3)*.257;
  for(let i=0;i<5;i++){
    const y=.308+i*.066;
    block(B,0,y,-.056,.434,.061,.016);
    block(B,0,y,bow(y),.438,.061,.016);
    for(const s of [-1,1])block(i===3?E:B,s*.228,y,(bow(y)-.059)/2,.021,.06,bow(y)+.07);
  }
  for(const s of [-1,1]){
    const x=s*.242;
    block(O,s*.208,.296,-.03,.022,.341,.043);
    bar(O,.019,[s*.21,.3,.56],[s*.21,.641,.65]);
    block(E,s*.228,.632,.307,.029,.018,.752);
    block(G,s*.239,.294,.047,.009,.35,.021);
    block(G,s*.239,.296,.555,.009,.348,.02);
    tube(G,[[x,.58,.247],[s*.266,.573,.247],[s*.27,.572,.267],[s*.27,.572,.35],[s*.266,.574,.367],[x,.58,.367]],.006,6);
    for(const z of [.047,.555])for(const y of [.33,.565])hub(N,s*.246,y,z,.007,.008,6);
    // The open-book insignia also faces the window on the far side.
    hub(G,s*.242,.446,.307,.106,.011,20);
    hub(E,s*.249,.446,.307,.096,.006,20);
    for(const q of [-1,1]){
      const page=(u,y)=>[s*.254,.446+y,.307+q*u];
      quad(I,[page(.004,-.05),page(.066,-.026),page(.066,.051),page(.004,.026)],[s,0,0]);
      bar(O,.003,[s*.255,.385,.307],[s*.255,.41,.307+.066*q],5);
      for(let j=0;j<2;j++)block(I,s*.24,.517+j*.018,.307+.147*q,.004,.007,.099-j*.038);
    }
  }
  for(const z of [-.056,.66])block(E,0,.632,z,.424,.018,.02);
  block(L,0,.308,.239,.364,.247,.468);
  for(let j=0;j<3;j++){
    const y=.555+j*.04;
    block(I,-.021,y,.235,.313,.033,.429);
    block(j===1?L:E,-.02,y+.033,.235,.322,.007,.435);
  }
  for(const x of [-.109,.099]){
    block(G,x,.675,.236,.021,.005,.444);
    for(const z of [.016,.456])block(G,x,.552,z,.021,.125,.006);
  }
  // Lift post sits behind the frame. A pair of rubber-padded saddles
  // supports both deck rails, with clearance below for the tie rod.
  const M=-.528,Z=.178;
  block(P,-.257,-lift,Z,.977,.028,.943);
  block(E,M,-lift+.028,Z,.241,.051,.37);
  block(P,M,-lift+.079,Z,.166,1.807,.207);
  block(N,M+.084,-lift+.083,Z,.022,1.692,.079);
  block(O,M,1.312,Z,.194,.051,.229);
  block(T,M,.019,Z,.244,.28,.283);
  block(E,-.386,.061,Z,.148,.083,.657);
  for(const z of [-.015,.479]){
    block(P,-.064,.064,z,.677,.057,.061);
    for(const x of [-.207,.207]){
      block(O,x,.121,z,.089,.054,.068);
      block(T,x,.175,z,.075,.038,.067);
    }
  }
  block(T,M+.084,.734,Z,.09,.284,.169);
  block(N,M+.132,.758,Z,.01,.238,.136);
  block(T,M+.141,.928,Z,.009,.052,.102);
  for(let i=0;i<3;i++)hub(i===2?O:E,M+.15,.786+i*.053,Z,.018,.028,8);
  tube(T,[[M,.943,Z+.095],[M,.978,Z+.192],[M,.965,Z+.227],[M,.931,Z+.255],
    [M,.879,Z+.27],[M,.37,Z+.234],[M,.189,Z+.116]],.009,6);
  for(const [k,F] of Object.entries(panels))lay('cycle'+k,F);
}

export function cycleStand(f,K){
  make();
  const x=-4.36,z=-4.354;
  let i=0;
  for(const [k,[c,m]] of Object.entries(finishes))
    K.emit('cycle'+k,x,lift,z,1,1,1,c,m,0,++i*.083,62);
  f.mark('cargo bicycle',x+.084,z-.462,lift+.283);
  (f.special??={}).cargoframe=[-2.26,-4.071,1.334,82,8,47];
}
