// Civilian retrieval bay. The yellow webbing over black tyres, jack points,
// swivel assemblies and open box beams reference the AMS recovery dolly.
// https://aircraftrecovery.com/commercial/aircraft-towing-2/
// Six outriggers and a clean underslung load path after commercial parcel
// multicopters https://www.a2zdronedelivery.com/
// Original fictional design. All dimensions are visual estimates in metres.
// Hero pivot (U,V), +v to the open yard. Lifting eye bore runs along v.
import {lay,MESH} from '../meshes.js';
import {quad,tube,box} from './under-base.js';
import {metal,brass,linen,china,steel,bronze,ink,paper} from './room-kit.js';
import {crewMark} from './crew-carrier.js';

const U=-6.63,V=-.57,{PI,sin,cos}=Math, tyre=[.012,.015,.019],graphite=[.026,.037,.047],
  carbon=[.061,.078,.083],silver=[.513,.557,.57],zinc=[.29,.333,.344],
  orange=[.926,.152,.021],yellow=[.971,.602,.036],red=[.641,.037,.018],
  white=[.772,.791,.727],blue=[.024,.193,.244],teal=[.013,.104,.136];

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
  lay('inRecover'+id,F);fixtures.set(id,{d,o});
}
function put(K,id,x,y,v,c,m=metal,a=0,s=1,range=148){
  const {o,d}=fixtures.get(id);
  K.emit('inRecover'+id,x+s*(o[0]*cos(a)+o[2]*sin(a)),y+s*o[1],
    v+s*(o[2]*cos(a)-o[0]*sin(a)),...d.map(q=>q*s),c,m,a,.615,range);
}
// A vertical stack of rounded rectangular pressings. The end sections
// can be offset to pull the nose further forward than the rear service seam.
function pressing(F,stations){
  const rows=stations.map(([y,x,z,d,r])=>Array.from({length:20},(_,i)=>{
    const j=Math.floor(i/5),a=(j+(i%5)*.25)*PI*.5;
    return [(j===0||j===3?1:-1)*(x-r)+r*cos(a),y,z+(j<2?1:-1)*(d-r)+r*sin(a)];
  }));
  for(let i=0;i<20;i++){
    const k=(i+1)%20;
    for(let j=1;j<rows.length;j++){
      const a=rows[j-1][i],b=rows[j-1][k];
      quad(F,[a,b,rows[j][k],rows[j][i]],[b[2]-a[2],0,a[0]-b[0]]);
    }
    for(const d of [-1,1]){
      const row=rows[d<0?0:rows.length-1],p=[0,row[0][1],(row[0][2]+row[10][2])/2];
      quad(F,[row[i],row[k],p,p],[0,d,0]);
    }
  }
}
// Transform an axial profile into a tread, along local X. Preserve shared
// indices of cap triangles when reordering normals and points.
function axle(F,p,n=20){
  const A=[];
  profile(A,p,n);
  for(const f of A){
    for(const k of ['P','N']){
      const q=new Map();f[k]=f[k].map(v=>{if(!q.has(v))q.set(v,[v[1],-v[0],v[2]]);return q.get(v);});
    }
    F.push(f);
  }
}
function train(){
  const rubber=[],rim=[],lug=[],strap=[],brace=[],tow=[],grip=[],pipe=[],castor=[],fork=[];
  axle(rubber,[[.119,-.079],[.144,-.082],[.193,-.078],[.221,-.062],[.236,-.043],[.238,-.017],
    [.232,-.015],[.232,-.009],[.238,-.007],[.238,.008],[.232,.011],[.232,.016],[.238,.019],
    [.236,.043],[.221,.062],[.193,.078],[.144,.082],[.119,.079]],28);
  axle(rim,[[.049,-.102],[.075,-.096],[.089,-.074],[.108,-.083],[.127,-.084],
    [.128,-.071],[.128,.071],[.127,.084],[.108,.083],[.089,.074],[.075,.096],[.049,.102]],20);
  for(let i=0;i<7;i++){
    const a=i*2*PI/7;
    tube(lug,[[.091,.061*sin(a),.061*cos(a)],[.105,.061*sin(a),.061*cos(a)]],.008,6);
  }
  // Flexible tyre restraint. End runs are tangent to the crown and terminate
  // on two different latches. Each edge includes the thickness of the fabric.
  const path=[[-.171,-.365],...Array.from({length:16},(_,i)=>{
    const a=(i/15-.5)*2.177;
    return [.241*cos(a),.241*sin(a)];
  }),[-.188,.368]];
  const p=(i,s,t)=>[s*.044,path[i][0]+.005*cos((i-1)/15*2.177-1.0885)*t,
    path[i][1]+.005*sin((i-1)/15*2.177-1.0885)*t];
  for(let i=0;i<path.length-1;i++){
    const m=path[i+1][1]-path[i][1],n=path[i][0]-path[i+1][0],j=i+1;
    for(const s of [-1,1]){
      quad(strap,[p(i,s,0),p(j,s,0),p(j,s,1),p(i,s,1)],[s,0,0]);
      const t=s<0?0:1;
      quad(strap,[p(i,-1,t),p(i,1,t),p(j,1,t),p(j,-1,t)],[0,m*s,n*s]);
    }
  }
  // Twin wishbones surround a shock strut with clearance for the outer webbing.
  tube(brace,[[0,0,0],[-.18,0,0],[-.214,.034,0],[-.226,.319,0],[-.299,.439,0]],.034,10);
  for(const s of [-1,1])tube(brace,[[-.217,.061,0],[-.27,.268,s*.197],[-.321,.392,s*.262]],.021,7);
  // The tow yoke narrows at a captive padded ring.
  for(const s of [-1,1])tube(tow,[[s*.485,.376,.863],[s*.445,.317,1.04],[s*.064,.196,1.631],
    [s*.036,.204,1.748]],.038,8);
  const ring=Array.from({length:25},(_,j)=>[.097*cos(PI*j/12),.206,1.832+.097*sin(PI*j/12)]);
  tube(tow,ring,.022,9,true);
  tube(grip,ring.slice(1,12),.033,9);
  tube(pipe,[[-.423,.413,.902],[-.361,.277,1.232],[-.124,.203,1.553],
    [.042,.162,1.525],[.222,.166,1.419],[.405,.253,1.054],[.445,.355,.883]],.009,6);
  axle(castor,[[.056,-.044],[.094,-.043],[.103,-.034],[.105,-.016],[.105,.016],[.103,.034],[.094,.043],[.056,.044]],16);
  for(const s of [-1,1]){
    tube(fork,[[s*.055,.111,-.036],[s*.055,.154,-.009],[s*.055,.211,.037],
      [s*.047,.227,.05],[s*.029,.232,.051],[0,.232,.051]],.016,7);
  }
  tube(fork,[[-.083,.105,-.036],[.083,.105,-.036]],.021,8);
  for(const [id,F] of Object.entries({Tyre:rubber,Rim:rim,Lugs:lug,Web:strap,Strut:brace,
    Yoke:tow,Pad:grip,Return:pipe,Caster:castor,Swivel:fork}))part(id,F);
}

function aircraft(){
  const sole=[],main=[],gasket=[],lid=[],cap=[],ring=[],outrigger=[],sheath=[],head=[],
    prop=[],tip=[],hub=[],coil=[],plug=[],harness=[],returnLead=[],ribs=[];
  pressing(sole,[[1.039,.421,-.073,.541,.096],[1.117,.535,-.006,.624,.133],[1.17,.534,-.006,.622,.133]]);
  // The forward cowl is off the aircraft. Only the backplane and side
  // cheek plates remain so that the exposed connector bay has actual depth.
  pressing(main,[[1.17,.467,-.154,.437,.119],[1.245,.521,-.151,.477,.153],
    [1.611,.542,-.142,.486,.166],[1.676,.539,-.14,.491,.168]]);
  pressing(gasket,[[1.676,.526,-.01,.619,.169],[1.717,.588,-.007,.67,.158],
    [1.807,.586,-.007,.669,.159],[1.836,.574,-.01,.65,.165]]);
  pressing(lid,[[1.836,.537,-.012,.624,.154],[1.872,.552,-.01,.638,.156],
    [1.947,.54,-.034,.602,.181],[2.103,.427,-.1,.464,.176],[2.129,.398,-.106,.428,.162]]);
  pressing(cap,[[2.129,.369,-.1,.395,.144],[2.144,.356,-.1,.383,.136],[2.166,.313,-.114,.336,.128]]);
  tube(ring,Array.from({length:25},(_,j)=>[.077*cos(j*PI/12),2.37+.077*sin(j*PI/12),0]),.02,10,true);
  tube(ring,[[0,2.235,0],[0,2.298,0]],.033,10);
  // One composite spar and its triangular bottom brace. Local +v points
  // radially out. Individual clamp slots remain visible on the upper joint.
  tube(outrigger,[[0,1.77,.434],[0,1.801,.761],[0,1.9,1.395],[0,1.925,1.536]],.061,12);
  for(const d of [-1,1])tube(outrigger,[[d*.086,1.51,.38],[d*.073,1.586,.609],
    [d*.029,1.782,1.144]],.024,7);
  tube(sheath,[[.048,1.777,.608],[.081,1.804,.793],[.076,1.86,1.196],[.133,1.879,1.415],
    [.126,1.921,1.518],[.068,1.983,1.534]],.011,7);
  for(const t of [.772,.931,1.203,1.281]){
    const y=1.801+.157*(t-.761);
    tube(head,[[0,y-.002,t-.017],[0,y+.002,t+.017]],.071,10);
  }
  // Thin twisted airfoil, swept tip and physical paint break. Profile
  // winding follows the sweep from root to tip, with no overlapping caps.
  const spans=[[.03,-.002,.031,.024],[.13,-.017,.047,.023],[.245,-.018,.044,.019],
    [.431,.005,.035,.012],[.539,.024,.028,.009],[.59,.038,.02,.006],[.613,.051,.009,.003]];
  const skin=spans.map(([r,x,w,k])=>[[x-w,0,r],[x-.44*w,k,r],[x+w,-k*.29,r],[x+.26*w,-k*.54,r]]);
  for(let i=1;i<skin.length;i++){
    const A=skin[i-1],B=skin[i],F=i>4?tip:prop;
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      quad(F,[A[j],A[k],B[k],B[j]],[0,j<2?1:-1,0]);
    }
  }
  quad(tip,skin[6],[0,0,1]);
  profile(hub,[[.047,0],[.094,.019],[.108,.036],[.106,.099],[.097,.112],[.06,.115]],18);
  for(let i=0;i<15;i++){
    const a=i*2*PI/15;
    tube(coil,[[.095*sin(a),.079,.095*cos(a)],[.091*sin(a+.13),.128,.091*cos(a+.13)]],.011,6);
  }
  // Service harness drops below the open hatch then runs back to the
  // frame terminal. A second lead on the damaged pod ends in a loose plug.
  tube(harness,[[-.291,1.489,.487],[-.303,1.453,.554],[-.219,1.195,.692],[-.149,1.087,.707],
    [-.064,1.053,.722],[.029,1.117,.719],[.05,1.224,.636],[.157,1.34,.556],[.179,1.387,.499]],.018,8);
  tube(returnLead,[[-.28,1.322,.477],[-.231,1.26,.486],[-.091,1.181,.694],[.029,1.14,.761],
    [.143,1.151,.752],[.213,1.203,.682],[.267,1.298,.563],[.258,1.391,.495]],.011,7);
  tube(plug,[[.051,1.924,1.465],[.109,1.867,1.528],[.152,1.836,1.566],[.176,1.713,1.592],
    [.156,1.585,1.581],[.129,1.499,1.571]],.011,7);
  for(let i=0;i<14;i++){
    const x=-.126+.019*i;
    box(ribs,x,0,0,x+.009,.111,.048);
  }
  for(const [id,F] of Object.entries({Sole:sole,Fuselage:main,Gasket:gasket,Lid:lid,Cap:cap,Eye:ring,
    Spar:outrigger,Sheath:sheath,Clamps:head,Prop:prop,Tip:tip,Motor:hub,Coil:coil,Plug:plug,
    Harness:harness,Lead:returnLead,Fins:ribs}))part(id,F);
}

function dolly(K){
  const {b,cyl}=K;
  // Hollow stretcher ends, corner sockets and two adjustable wheel rails.
  for(const s of [-1,1]){
    const x=s*.855;
    b(x,.318,0,.217,.118,2.154,orange);
    b(s*.547,.315,0,.139,.103,1.939,orange);
    b(s*.547,.419,0,.069,.013,1.913,graphite);
    for(const q of [-1,1]){
      const z=q*.561;
      b(x,.333,q*1.079,.184,.089,.006,tyre);
      b(x,.359,q*1.085,.133,.026,.009,steel);
      b(x,.445,z,.282,.07,.934,orange);
      for(const r of [-1,1]){
        b(x,.515,z+.169*r,.193,.044,.059,graphite);
        b(x+r*.132,.511,z,.023,.042,.873,zinc);
        b(x+r*.125,.446,z+.405*r,.04,.045,.057,yellow);
        b(x,.513,z+.367*r,.142,.053,.081,teal);
        b(x,.566,z+.366*r,.132,.026,.054,silver);
        b(x,.592,z+.369*r,.075,.014,.048,orange);
        put(K,'Keeper',x,0,z,silver,metal,r>0?0:PI,1,62);
      }
      const Z=q*.946;
      b(x,.281,Z,.26,.037,.214,orange);
      cyl(x,.244,Z,.168,.039,zinc);
      const turn=q>0?s*.3:PI+s*.51,A=x-.051*sin(turn),B=Z-.051*cos(turn);
      put(K,'Swivel',A,0,B,zinc,metal,turn);
      put(K,'Caster',A-.036*sin(turn),.105,B-.036*cos(turn),graphite,metal,turn);
      // The strapped pneumatic landing wheels are part of the cargo aircraft.
      const a=s>0?0:PI;
      put(K,'Tyre',x,.753,z,tyre,metal,a);
      put(K,'Rim',x,.753,z,zinc,metal,a);
      put(K,'Lugs',x,.753,z,silver,metal,a,1,62);
      put(K,'Web',x,.753,z,yellow,linen);
      put(K,'Strut',x,.753,z,carbon,metal,a);
      b(x+s*.104,.716,z,.012,.075,.072,orange);
      const u=x-s*.222;
      cyl(u,.84,z,.097,.141,carbon);
      cyl(u,.981,z,.067,.108,silver);
      cyl(u,1.076,z,.105,.073,teal);
      b(u-s*.087,1.083,z,.181,.111,.103,carbon);
    }
  }
  for(const s of [-1,1]){
    const z=s*.858;
    b(0,.327,z,1.968,.11,.176,orange);
    b(0,.358,z+s*.093,.784,.048,.012,graphite);
    for(let i=-2;i<=2;i++)b(i*.145,.363,z+s*.101,.087,.038,.009,paper,linen);
    for(const side of [-1,1]){
      b(side*.555,.417,z,.195,.043,.233,zinc);
      cyl(side*.555,.454,z,.099,.104,orange);
      cyl(side*.555,.558,z,.065,.041,steel);
      cyl(side*.555,.599,z,.074,.023,graphite);
    }
  }
  put(K,'Yoke',0,0,0,orange);
  put(K,'Pad',0,0,0,graphite,linen);
  put(K,'Return',0,0,0,tyre);
  b(0,.149,1.657,.184,.103,.133,orange);
  cyl(0,.251,1.667,.103,.023,silver);
}

// Flush tape and cooling slots follow the slope of the upper composite
// cover. A short wire carries a red maintenance tag on the damaged arm.
function markings(){
  const tape=[],slots=[],lacing=[],hook=[];
  const face=(x,y,q)=>[x,1.947+y,.568-y*.204/.156+q];
  for(const d of [-1,1]){
    quad(tape,[face(.189*d,.014,.003),face(.239*d,.014,.003),
      face(.151*d,.138,.003),face(.098*d,.138,.003)],[0,.78,.63]);
    quad(tape,[face(.264*d,.014,.003),face(.287*d,.014,.003),
      face(.2*d,.138,.003),face(.177*d,.138,.003)],[0,.78,.63]);
  }
  for(let i=0;i<5;i++){
    const y=.013+i*.027,w=.144-i*.017;
    quad(slots,[face(-w,y,.005),face(w,y,.005),face(w-.006,y+.013,.005),face(-w+.006,y+.013,.005)],[0,.78,.63]);
  }
  for(const d of [-1,1]){
    tube(lacing,[[d*.067,1.895,1.556],[d*.043,1.819,1.612],[0,1.795,1.617]],.004,5);
    // Pressed pin, strap keeper and axle cap.
    tube(hook,[[d*.056,.557,.371],[d*.056,.634,.371],[d*.033,.664,.371],[0,.664,.371]],.009,6);
  }
  for(const [name,F] of Object.entries({Tape:tape,Slots:slots,Lacing:lacing,Keeper:hook}))part(name,F);
}
function cabin(K){
  const {b,cyl}=K;
  put(K,'Sole',0,0,0,teal);
  put(K,'Fuselage',0,0,0,white,china);
  put(K,'Gasket',0,0,0,carbon);
  put(K,'Lid',0,0,0,blue,china);
  put(K,'Cap',0,0,0,white,china);
  put(K,'Eye',0,0,0,silver);
  put(K,'Tape',0,0,0,white,linen);put(K,'Slots',0,0,0,tyre);
  cyl(0,2.166,0,.263,.033,carbon);
  cyl(0,2.199,0,.176,.042,orange);
  for(let j=0;j<6;j++)cyl(.106*sin(j*PI/3),2.199,.106*cos(j*PI/3),.022,.014,zinc);
  // The central courier cassette drops out from a keyed mount. Pads and
  // latch knobs leave access to the two withdrawal rails from the front.
  b(0,.687,-.055,.769,.341,.822,white,china);
  b(0,1.028,-.055,.729,.023,.801,graphite);
  b(0,.658,-.052,.788,.033,.841,teal);
  for(const s of [-1,1]){
    b(s*.308,.68,-.052,.058,.367,.858,blue);
    b(s*.308,.949,.387,.081,.046,.025,steel);
    b(s*.308,.894,.405,.063,.077,.016,orange);
    b(s*.318,.623,-.063,.066,.039,.644,tyre);
    b(s*.358,.86,-.496,.167,.069,.067,zinc);
  }
  crewMark(K,0,.849,.357,.248);
  for(const d of [-1,1]){
    // Contrasting downturned cheeks and the exposed panel's keeper screws.
    b(d*.477,1.163,.421,.083,.514,.352,white,china);
    b(d*.489,1.187,.594,.076,.481,.047,blue);
    b(d*.453,1.179,.612,.042,.482,.027,silver);
    for(let i=0;i<4;i++)b(d*.45,1.212+.131*i,.628,.021,.018,.011,steel);
    b(d*.546,1.266,-.116,.019,.288,.637,teal);
    b(d*.561,1.298,-.126,.016,.227,.585,blue);
    b(d*.573,1.31,-.236,.016,.203,.31,white);
    for(let j=0;j<8;j++)b(d*.584,1.341,-.356+j*.034,.011,.144,.017,tyre);
    b(d*.574,1.366,.065,.016,.047,.127,yellow);
    b(d*.574,1.419,.065,.016,.028,.126,paper,linen);
    b(d*.257,1.717,.668,.165,.032,.018,yellow);
    b(d*.252,1.762,.669,.179,.031,.021,white);
    b(d*.33,1.188,-.628,.056,.416,.067,graphite);
    b(d*.33,1.216,-.669,.08,.084,.037,silver);
  }
  crewMark(K,0,1.392,-.641,.371,PI);
  // Removable access hatch. The cavity has a recessed gasket, latch bar,
  // cast heat sink, two differently keyed plugs and a pulled-out module.
  b(0,1.182,.341,.877,.489,.041,graphite);
  b(0,1.193,.381,.823,.448,.04,steel);
  b(0,1.217,.411,.79,.393,.026,teal);
  for(const h of [1.179,1.622]){
    b(0,h,.481,.839,.037,.213,zinc);
    b(0,h+.003,.598,.836,.027,.025,ink);
    for(let j=-2;j<=2;j++)b(j*.185,h+.007,.613,.018,.017,.009,silver);
  }
  for(const x of [-.151,.087]){
    b(x,1.253,.451,.176,.217,.056,graphite);
    b(x,1.284,.482,.147,.149,.016,x>0?blue:carbon);
    b(x,1.312,.493,.097,.085,.015,paper,linen);
    for(let i=0;i<6;i++)b(x-.035+i*.012,1.335,.502,.004+(i%2)*.003,.041,.005,tyre);
  }
  for(const [x,h,c] of [[-.291,1.489,orange],[-.28,1.322,yellow],[.179,1.387,orange],[.258,1.391,yellow]]){
    b(x,h-.032,.454,.073,.071,.068,tyre);
    b(x,h-.026,.489,.056,.053,.038,c);
  }
  b(.347,1.256,.452,.08,.263,.063,graphite);
  for(let j=0;j<5;j++)b(.347,1.268+j*.048,.497,.059,.026,.044,j===3?red:silver);
  b(.041,1.465,.466,.293,.143,.089,graphite);
  put(K,'Fins',.041,1.481,.506,silver,metal,0,1,62);
  for(let j=0;j<4;j++)b(-.342+j*.055,1.558,.448,.041,.037,.048,paper,linen);
  put(K,'Harness',0,0,0,orange);
  put(K,'Lead',0,0,0,tyre);
}

function rotors(K){
  const {b,cyl}=K;
  for(let i=0;i<6;i++){
    const a=(i+.5)*PI/3,s=sin(a),c=cos(a),x=1.488*s,z=1.488*c,loose=i===0;
    put(K,'Spar',0,0,0,graphite,metal,a);
    put(K,'Sheath',0,0,0,i%2?zinc:orange,metal,a);
    put(K,'Clamps',0,0,0,zinc,metal,a);
    b(.73*s,1.727,.73*c,.168,.153,.128,i%3===0?yellow:teal,metal,a);
    b(.73*s,1.88,.73*c,.144,.017,.147,zinc,metal,a);
    b(.938*s,1.859,.938*c,.081,.037,.139,white,metal,a);
    for(const d of [-1,1])cyl(.73*s+d*.045*c,1.897,.73*c-d*.045*s,.021,.013,carbon);
    b(x,1.829,z,.173,.106,.211,carbon,metal,a);
    cyl(x,1.934,z,.225,.041,i===0||i===5?orange:teal);
    if(loose){
      cyl(x,1.975,z,.173,.025,graphite);
      cyl(x,2,z,.081,.014,silver);
      cyl(x,2.014,z,.041,.046,steel);
      for(let j=0;j<4;j++)cyl(x+.069*sin(j*PI/2),2,z+.069*cos(j*PI/2),.017,.029,silver);
      put(K,'Plug',0,0,0,orange,metal,a);
      put(K,'Lacing',0,0,0,graphite,metal,a,1,62);
      b(s*1.617,1.618,c*1.617,.096,.189,.009,red,linen,a);
      b(s*1.624,1.744,c*1.624,.072,.028,.007,white,linen,a);
      for(let j=0;j<3;j++)b(s*1.624,1.651+j*.019,c*1.624,.059-j*.008,.006,.007,white,linen,a);
      const X=.129*c+1.571*s,Z=1.571*c-.129*s;
      b(X,1.465,Z,.042,.047,.049,tyre,metal,a);
      b(X,1.449,Z,.035,.021,.034,yellow,metal,a);
      continue;
    }
    put(K,'Motor',x,1.975,z,carbon);
    put(K,'Coil',x,1.975,z,bronze,brass,0,1,62);
    cyl(x,2.098,z,.207,.024,zinc);
    cyl(x,2.122,z,.111,.021,graphite);
    cyl(x,2.143,z,.068,.029,steel);
    cyl(x,2.172,z,.053,.011,yellow);
    for(let j=0;j<3;j++){
      const r=a+j*PI*2/3+[0,.269,.77,1.207,.277,.917][i];
      put(K,'Prop',x,2.13,z,graphite,metal,r);
      put(K,'Tip',x,2.13,z,i===5?orange:yellow,metal,r);
    }
  }
}

function tools(){
  const fork=[],key=[],ratchet=[],line=[],rail=[];
  // Ring spanner and open jaw. Folded handle has a raised centre ridge.
  tube(fork,Array.from({length:15},(_,i)=>[.02*cos(i*PI/7),.005,.102+.02*sin(i*PI/7)]),.005,6,true);
  tube(fork,[[-.016,.005,-.126],[-.022,.005,-.101],[-.014,.005,-.08],[0,.005,-.074],
    [.014,.005,-.08],[.022,.005,-.101],[.016,.005,-.126]],.006,6);
  box(fork,-.008,.001,-.079,.008,.011,.087);
  tube(key,[[0,.005,.069],[0,.005,-.055],[.011,.005,-.066],[.039,.005,-.066]],.005,6);
  tube(ratchet,[[0,.012,-.151],[0,.012,.088],[0,.026,.114]],.009,8);
  tube(ratchet,[[0,.005,.128],[0,.041,.128]],.022,12);
  tube(line,Array.from({length:44},(_,i)=>{
    const a=i*PI*.153,r=.074+i*.001;
    return [r*cos(a),.009+i*.00085,r*sin(a)];
  }),.008,6);
  tube(line,[[.074,.009,0],[.067,.016,-.091],[.083,.035,-.138],[.13,.045,-.166]],.008,6);
  for(const d of [-1,1])tube(rail,[[d*.446,.714,.204],[d*.446,.842,.205],[d*.446,.917,.177],
    [d*.446,.962,.145],[d*.446,.976,.116],[d*.446,.976,-.136],[d*.446,.955,-.178],
    [d*.446,.906,-.203],[d*.446,.735,-.203]],.014,7);
  for(const [id,F] of Object.entries({Wrench:fork,Key:key,Ratchet:ratchet,Bundle:line,Handle:rail}))part(id,F);
}
// Detached matching cover and unplugged motor on a three-level cart. Park
// outside the tyre footprint to leave the tow ring and both jacks reachable.
function tray(K){
  const {b,cyl}=K,x=-1.872,z=1.016;
  const bar=(u,h,v,w,t,d,c,m=metal,a=0)=>b(x+u,h,z+v,w,t,d,c,m,a);
  for(const i of [-1,1])for(const j of [-1,1]){
    const X=x+i*.397,Z=z+j*.241;
    put(K,'Caster',X,.06615,Z,tyre,metal,i*.312,.63);
    put(K,'Swivel',X+.02268*sin(i*.312),0,Z+.02268*cos(i*.312),steel,metal,i*.312,.63);
    cyl(X,.149,Z,.069,.078,carbon);
    cyl(X,.211,Z,.036,.608,zinc);
  }
  put(K,'Handle',x,0,z,silver);
  for(const y of [.184,.474,.818]){
    bar(0,y,0,.943,.036,.566,teal);
    for(const d of [-1,1]){
      bar(.461*d,y+.036,0,.021,.063,.558,blue);
      bar(0,y+.036,d*.272,.901,.058,.018,blue);
    }
  }
  bar(0,.22,0,.708,.171,.365,graphite);
  bar(0,.389,0,.734,.034,.38,orange);
  for(const s of [-1,1])bar(s*.242,.303,.188,.056,.094,.019,silver);
  bar(0,.51,0,.826,.036,.446,white,china);
  bar(0,.546,0,.713,.014,.387,blue);
  for(let i=0;i<5;i++)bar(-.281+.138*i,.56,0,.023,.027,.355,white);
  bar(0,.854,0,.881,.006,.511,carbon,linen);
  // Loose motor on a rag and a detached, folded pair of blade halves.
  bar(.28,.86,.036,.242,.007,.317,yellow,linen,.068);
  put(K,'Motor',x+.284,.867,z+.035,graphite);
  put(K,'Coil',x+.284,.867,z+.035,bronze,brass,0,1,62);
  cyl(x+.284,.99,z+.035,.207,.021,zinc);
  cyl(x+.284,1.011,z+.035,.091,.027,carbon);
  bar(-.143,.86,-.179,.578,.005,.131,paper,linen);
  for(let j=0;j<2;j++){
    const a=PI*.5-.142+j*.108;
    put(K,'Prop',x-.381,.88+j*.041,z-.161,graphite,metal,a);
    put(K,'Tip',x-.381,.88+j*.041,z-.161,orange,metal,a);
  }
  cyl(x-.351,.865,z-.163,.039,.087,zinc);
  cyl(x-.351,.952,z-.163,.049,.011,orange);
  put(K,'Bundle',x-.231,.86,z+.049,tyre,metal,-.39,1,62);
  put(K,'Wrench',x+.025,.86,z+.075,silver,metal,.16,1,62);
  put(K,'Key',x-.064,.86,z+.138,orange,metal,-.673,1,62);
  put(K,'Ratchet',x+.113,.86,z+.042,silver,metal,-.082,1,62);
  bar(.12,.86,-.056,.036,.038,.125,red,linen,-.082);
  for(let i=0;i<4;i++){
    cyl(x-.146-i*.054,.86,z+.209,.036,.034,zinc);
    cyl(x-.146-i*.054,.894,z+.209,.024,.005,graphite);
  }
}

export function recoveryCradle(K,f){
  if(!MESH.inRecoverTyre){train();aircraft();tools();markings();}
  // All geometry fits the shed in local metres. Leave world transforms,
  // indoor finish flags, batching and random finish seeds to the room kit.
  const L={
    b:(x,y,z,w,h,d,c,m=metal,...a)=>K.b(x+U,y,z+V,w,h,d,c,m,...a),
    cyl:(x,y,z,...r)=>K.cyl(x+U,y,z+V,...r),
    emit:(id,x,y,z,...r)=>K.emit(id,x+U,y,z+V,...r)
  };
  dolly(L);cabin(L);rotors(L);tray(L);
  f.mark('rescue cradle',U,V,.519);
  f.mark('padded towing eye',U,V+1.832,.206);
  f.mark('courier access bay',U,V+.55,1.427);
  f.mark('empty motor pad',U+.744,V+1.289,2.002);
  f.mark('crane lifting eye',U,V,2.37);
  f.mark('removed courier motor',U-1.588,V+1.051,1.001);
}
