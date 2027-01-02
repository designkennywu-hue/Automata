// Camellia studio, daylit part of the room. Reference for timber returns,
// sleeping by the window and integrated desktop in a very small plan
// https://architizer.com/projects/176-square-meter-apartment/
// The single-level plan, book, fabric repeat and controls are original.
import {lay,MESH} from '../meshes.js';
import {tube,quad} from './under-base.js';
import {wood,linen,metal,brass,china,ink,paper,steel,bronze,mist,walnut,honey,
        lamp,shade,porcelain} from './room-kit.js';
const {sin,cos,PI,hypot,min,max}=Math;
const beat=[.657,.169,.081],sun=[.814,.374,.069],jade=[.056,.236,.213],
      sea=[.024,.093,.132],reed=[.419,.275,.135],wax=[.908,.775,.541],
      cloud=[.624,.716,.666],gum=[.016,.018,.021];
const series=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));

// Reverse the actual profiles as well as the placement of their origins
// when the wet room changes sides. No negative scales in the renderer.
function compile(id,F,flip){
  if(!flip)return lay(id,F);
  const mirror=vs=>vs.slice().reverse().map(([x,y,z])=>[-x,y,z]);
  lay(id+'R',F.map(({P,N})=>({P:mirror(P),N:mirror(N)})));
}
function normal(u,v){
  const [a,b,c]=u,[d,e,f]=v;
  const n=[b*f-c*e,c*d-a*f,a*e-b*d],l=hypot(...n)||1;
  return n.map(x=>x/l);
}
const delta=(a,b)=>a.map((x,i)=>x-b[i]);

// Folds are sampled from the rolled edge near the pillow out to the
// hanging foot. The hem and decorative diamonds are part of the same
// cloth surface. The book compresses a shallow hollow in the filling.
function bedding(flip){
  const panels=[[],[],[],[],[]],fringe=[];
  const left=[[-.458,.159],[-.452,.237],[-.451,.341],[-.443,.407],[-.423,.462],[-.379,.486]];
  const cross=[...left,...series(24,t=>[-.346+.631*t,.491])];
  const long=[[.823,.464],[.825,.503],[.858,.543],[.916,.563],[.967,.552],[.995,.52],[1.01,.502],
    ...series(36,t=>[1.031+t*1.105,.491]),[2.183,.479],[2.205,.45],[2.226,.409],[2.232,.347],[2.234,.287]];
  function point(i,j){
    const [x,y]=cross[i],[z,h]=long[j];
    const side=max(0,5-i)/5,foot=max(0,j-42)/5;
    const curl=sin(32*z+7*x)+.45*cos(55*z-6*x)+.3*sin(8*z-4*x);
    const crest=cos(61*x+z*11)+.5*cos(18*x-z*5);
    const load=min(1,max(0,1.8-5*hypot(x+.064,z-1.635)));
    const loft=(.009*curl+.005*crest+.004*cos(16*z+22*x))*(1-load);
    const seam=(j===7||j===41||j===20||j===32)?.004:0;
    return [x-.014*curl*side-.009*foot,
      y+h-.491+loft-.01*load-seam+.31*side*foot+.008*side*sin(14*z),
      z+.016*crest*foot+.013*sin(12*x)*(j<8?1-j/8:0)+.009*side*curl];
  }
  const P=cross.map((_,i)=>long.map((_,j)=>point(i,j)));
  const N=cross.map((_,i)=>long.map((_,j)=>{
    const dx=delta(P[min(i+1,cross.length-1)][j],P[max(i-1,0)][j]);
    const dz=delta(P[i][min(j+1,long.length-1)],P[i][max(0,j-1)]);
    return normal(dz,dx);
  }));
  for(let i=0;i<cross.length-1;i++)for(let j=0;j<long.length-1;j++){
    const face=A=>[A[i][j],A[i][j+1],A[i+1][j+1],A[i+1][j]];
    const v=face(P),n=face(N),drop=j>=35&&j<44;
    let slot=j<6?1:0;
    if(j===5||j===7||j===14||j===45)slot=3;
    if(j===8||j===12||j===33||j===44||!i)slot=2;
    if(drop){
      const step=Math.abs((i%8)-3.5)+Math.abs(j-39);
      slot=step<2?3:step<3?4:step<4?2:1;
    }
    panels[slot].push({P:v,N:n});
    // Show the backing only where a fold can be seen from below.
    if(i<5||j>41||j<7)panels[slot].push({P:v.slice().reverse(),N:n.slice().reverse().map(b=>b.map(a=>-a))});
  }
  for(let i=6;i<cross.length;i++){
    const [x,y,z]=P[i].at(-1);
    tube(fringe,[[x,y,z],[x,y-.021,z-.004],[x+.009*sin(6*i),y-.069+.01*sin(i*9),z+.009*cos(i)]],
      t=>.004+.003*cos(2*PI*t),5);
  }
  panels.forEach((F,i)=>compile('camQuilt'+i,F,flip));
  compile('camFringe',fringe,flip);
}

function journal(flip){
  const leaves=[],inked=[],plate=[],cover=[];
  for(const q of [-1,1]){
    const at=(t,u,h=0)=>[q*(.002+.146*t),.009+.024*sin(PI*t*.97)+h,u];
    const sheet=(F,a,b,s,t,h)=>quad(F,[at(a,s,h),at(a,t,h),at(b,t,h),at(b,s,h)],[0,1,0]);
    for(let i=0;i<10;i++){
      const a=i/10,b=(i+1)/10;
      sheet(leaves,a,b,-.105,.105,0);
      for(const k of [-1,1])quad(leaves,[at(a,k*.105),at(a,k*.105,-.012),
        at(b,k*.105,-.012),at(b,k*.105)],[0,0,k]);
      if(i<1||i>8)continue;
      for(let j=0;j<13;j++){
        if(q===1&&j<8||i===8&&j%3===2||i>5&&j===12)continue;
        const u=-.078+j*.013;
        sheet(inked,a,b,u,u+.003,.0012);
      }
      if(q===1)sheet(plate,a,b,-.086,.009,.0014);
      if(i===8||i===1)continue;
      if(q===1)sheet(cover,a,b,-.064,-.044+.016*cos(i*1.7),.0028);
    }
    quad(leaves,[at(1,-.105),at(1,.105),at(1,.105,-.012),at(1,-.105,-.012)],[q,0,0]);
  }
  for(const [id,F] of [['camBook',leaves],['camType',inked],['camMap',plate],['camHill',cover]])compile(id,F,flip);
}

export function camelliaHome(f,plan,K){
  const {w,mirrored}=plan,postfix=mirrored?'R':'';
  const profile=(mesh,x,y,z,col,m,a=0)=>K.emit(mesh+postfix,x,y,z,1,1,1,col,m,a,.431,38);
  if(!MESH['camQuilt0'+postfix]){
    bedding(mirrored); journal(mirrored);
  }
  const X=w-.454;
  for(const [i,col] of [jade,sea,paper,sun,beat].entries())profile('camQuilt'+i,X,0,0,col,linen);
  profile('camFringe',X,0,0,wax,linen);
  K.box(X-.064,.479,1.635,.315,.011,.227,beat,linen,.137);
  for(const [mesh,col] of [['camBook',paper],['camType',ink],['camMap',jade],['camHill',sun]])
    profile(mesh,X-.064,.494,1.635,col,linen,.137);
  sticks(K,profile,mirrored); nook(plan,K);
  const view=(x,z,h,yaw,pitch,fov,title)=>[(x-w/2)*(mirrored?-1:1)-.23,z-plan.d/2-8.23,h,mirrored?-yaw:yaw,pitch,fov,title];
  Object.assign(f.extraViews??={},{
    camellialoom:view(2.553,2.443,1.302,-49,20,68,'A book by the window'),
    camelliastick:view(2.246,.798,1.34,0,32,79,'Operator seat')
  });
}

// Two axis sticks, cables terminating at a shallow powered hub rather
// than disappearing through the desk. The braided audio lead follows
// the edge of the shared wall into the same hub.
function harness(flip){
  const lead=[],grip=[],brassParts=[],band=[],mic=[];
  for(const q of [-1,1]){
    const x=q*.401;
    tube(lead,[[x,.016,.397],[x,.016,.365],[x*.95,.009,.334],
      [x*.854,.006,.318],[.021+x*.754,.006,.314],[.043+x*.631,.006,.312],
      [.044+x*.501,.007,.309],[.067+x*.329,.014,.293],[.078+x*.254,.017,.252]],.0042,7);
    tube(grip,series(8,t=>[x,.039+.042*t,.464]),t=>.054-.03*t+.004*cos(8*PI*t),16);
    // Grip, palm rest and the guard over the index trigger.
    tube(grip,[[x,.092,.464],[x,.095,.464],[x,.102,.464],[x,.137,.461],
      [x,.152,.455],[x,.18,.455]],t=>[.028,.035,.025,.022,.03,.029][Math.round(t*5)],12);
    tube(brassParts,[[x-.011*q,.114,.452],[x-.011*q,.122,.426],[x-.011*q,.139,.417],
      [x-.011*q,.158,.422],[x-.011*q,.169,.443]],.0055,7);
  }
  tube(lead,[[.078,.018,.378],[.078,.013,.324],[.073,.009,.302],[.078,.01,.268],[.078,.015,.254]],.0042,7);
  tube(lead,[[.027,.018,.251],[.027,.016,.286],[-.014,.013,.322],[-.136,.011,.351],[-.216,.008,.296],[-.358,.008,.299],
    [-.461,.009,.271],[-.536,.007,.284],[-.611,.006,.344],[-.622,.009,.523],
    [-.621,.013,.585],[-.614,-.002,.63],[-.593,-.044,.674],[-.556,-.062,.697],
    [-.502,-.04,.712],[-.482,.019,.738],[-.472,.113,.756],[-.448,.314,.755]],.0045,7);
  // Side-on headset, sprung band and padded saddle. Local Y starts at
  // desktop height. Both ear cups are shown clear of the shower slider.
  tube(band,series(18,t=>[-.519+.107*cos(t*PI),.353+.147*sin(t*PI),.791]),.014,10);
  tube(brassParts,series(18,t=>[-.519+.117*cos(t*PI),.345+.173*sin(t*PI),.792]),.005,8);
  tube(mic,[[-.408,.324,.784],[-.395,.282,.829],[-.403,.258,.877],
    [-.433,.255,.903],[-.476,.265,.918]],.006,7);
  for(const [id,F] of [['camLead',lead],['camBoot',grip],['camWire',brassParts],['camBand',band],['camMic',mic]])
    compile(id,F,flip);
}
function sticks({box:b,cyl:c,emit:o,light},profile,flip){
  if(!MESH[flip?'camLeadR':'camLead'])harness(flip);
  const X=2.271;
  for(const [id,col,m] of [['camLead',gum,metal],['camBoot',ink,linen],
    ['camWire',bronze,brass],['camBand',sea,linen],['camMic',gum,metal]])
    profile(id,X,.748,0,col,m);
  for(const q of [-1,1]){
    const x=X+q*.401;
    c(x,.782,.464,.119,.007,bronze,brass);
    c(x,.789,.464,.11,.004,ink);
    o('inSeat',x,.94,.461,.056,.023,.06,sea,metal);
    c(x-q*.014,.96,.462,.019,.014,beat);
    b(x,.888,.432,.019,.024,.014,sun,metal);
    b(x-q*.078,.782,.471,.021,.004,.131,steel,metal);
    b(x-q*.078,.786,.471+.031*q,.027,.017,.021,paper,metal);
    for(let j=-2;j<=2;j++){
      const u=x+j*.031;
      b(u,.782,.541,.024,.009,.026,steel,metal);
      b(u,.791,.543,.017,.009+(j%2===0?.004:0),.017,j===q?beat:j===0?sun:mist,metal);
    }
    b(x,.753,.378,.029,.026,.037,steel,metal);
    b(x,.755,.356,.016,.018,.015,ink,metal);
  }
  // Bound wrist pad and raised corners of the controller keys.
  o('inSeat',X,.748,.565,.465,.019,.065,shade(sea,1.61),linen);
  for(let j=-2;j<=2;j++)b(X+j*.089,.786,.502,.064,.003,.015,j===2?beat:sea,metal);
  // Hub and short loom into the existing cable tray under the desk.
  b(2.35,.748,.211,.246,.046,.087,sea,metal);
  for(let j=0;j<5;j++){
    const x=2.247+.051*j;
    b(x,.758,.257,.036,.02,.008,gum,metal);
    b(x,.794,.226,.023,.003,.007,j===3?sun:mist,metal);
  }
  b(2.377,.753,.141,.116,.026,.033,steel,metal);
  b(2.339,.75,.09,.071,.032,.076,sea,metal);
  // Hang the cans off a small brass peg, away from the window opening.
  b(1.657,.748,.551,.081,.032,.086,sea,metal);
  c(1.657,.779,.551,.019,.437,bronze,brass);
  b(1.657,1.204,.669,.023,.026,.27,bronze,brass);
  b(1.718,1.207,.791,.124,.019,.042,bronze,brass);
  b(1.772,1.219,.791,.017,.029,.041,bronze,brass);
  for(const q of [-1,1]){
    const x=1.752+q*.085;
    o('inSeat',x,1.003,.791,.054,.137,.107,ink,linen);
    o('disc',x+q*.022,1.016,.791,.112,.113,.031,sea,metal,PI/2);
    o('disc',x+q*.041,1.032,.791,.079,.079,.017,bronze,brass,PI/2);
    o('disc',x+q*.049,1.038,.791,.064,.064,.009,beat,metal,PI/2);
  }
  o('inPillow',1.794,.998,.919,.041,.028,.023,ink,linen,-.314);
  // Swappable pack and relay below the left edge. Perforations are
  // confined to the intake, away from the operator's knee space.
  b(1.793,.053,.304,.217,.457,.438,ink,metal);
  b(1.793,.085,.527,.189,.406,.028,sea,metal);
  for(let j=0;j<11;j++)b(1.793,.118+.014*j,.54,.149,.007,.006,steel,metal);
  for(let j=0;j<2;j++){
    const x=1.753+.081*j;
    b(x,.286,.549,.069,.129,.024,steel,metal);
    b(x,.349,.562,.058,.017,.011,bronze,brass);
    light(x,.44,.544,.034,.007,.008,j?lamp:cloud,1.16);
  }
  b(1.793,.014,.302,.196,.047,.401,steel,metal);
}

// The bed becomes a day sofa. A bolstered arm, thin piping at the reveal
// and a stitched button in each cushion give the back a catchlight. The
// amber lamp borrows its power from the wood-lined return at the window.
function nook(plan,{box:b,emit:o,cyl:c,light}){
  const {w}=plan;
  b(w-.021,.704,1.227,.032,1.928,2.025,shade(paper,.88),wood);
  b(w-.047,.752,1.263,.025,.033,1.98,honey,wood);
  b(w-.048,2.614,1.263,.033,.036,1.98,honey,wood);
  for(const z of [.228,2.267])b(w-.046,.749,z,.047,1.895,.041,walnut,wood);
  for(let i=0;i<9;i++){
    const z=.299+i*.079;
    b(w-.043,.782,z,.021,1.83,.052,shade(reed,1+.088*sin(i*7)),wood);
  }
  // Plate and turn button for the bedside sconce. A short brass pull
  // hangs from the underside of its flared enamel shade.
  b(w-.064,1.34,.494,.025,.22,.113,walnut,wood);
  o('disc',w-.084,1.455,.494,.076,.076,.041,bronze,brass,PI/2);
  c(w-.289,1.498,.493,.059,.043,bronze,brass);
  c(w-.188,1.128,.517,.006,.202,bronze,brass);
  c(w-.188,1.094,.517,.021,.044,walnut,wood);
  o('inHoop',w-.288,1.311,.493,.281,.022,.274,bronze,brass);
  // Shelf brackets, outlet, charging pad, bookend and a trail of heart
  // leaves below the ceramic cachepot. Keep the print in the open bay.
  for(const z of [1.088,2.102])b(w-.119,1.176,z,.189,.164,.022,honey,wood);
  b(w-.064,1.027,1.339,.024,.119,.211,porcelain,china);
  for(const z of [1.288,1.389])for(const d of [-1,1])
    b(w-.077,1.064,z+.017*d,.005,.039,.009,ink,metal);
  b(w-.146,1.375,1.616,.126,.023,.239,ink,metal);
  b(w-.146,1.397,1.616,.098,.011,.208,jade,metal);
  b(w-.143,1.375,1.453,.178,.111,.008,bronze,brass);
  light(w-.166,1.319,1.584,.033,.018,.873,lamp,1.321);
  for(let j=0;j<2;j++){
    const x=w-.252-j*.02,z=1.913+j*.076;
    b(w-.211,1.438,z,.151,.008,.011,jade,wood);
    c(x,1.092-.103*j,z,.007,.353+.103*j,jade,wood);
    for(let i=0;i<5+j*2;i++){
      const q=i%2?1:-1;
      o('inBlade',x-.019,1.338-i*.054,z+q*.027,.067,.077,.091,
        shade(jade,.725+.267*sin(i+2*j)),8207,q*1.5+i*.126);
    }
  }

  // Recess the buttons into the existing upholstered panels.
  for(let j=0;j<3;j++)for(const v of [-.148,.148])
    o('disc',w-.211,.626,.583+.633*j+v,.026,.026,.012,sea,linen,-PI/2);
  for(const z of [.892,1.524])
    o('inSeat',w-.193,.523,z,.028,.238,.018,cloud,linen);
  // Reading bolster against the head end of the daybed.
  o('inPillow',w-.609,.457,.656,.341,.222,.188,sea,linen,.316);
  o('inPillow',w-.286,.508,1.136,.197,.287,.351,shade(beat,.82),linen,.17);
  // Three deep overhead storage bays are reachable from the built-in bed.
  b(w-.197,2.669,1.27,.39,.716,2.004,walnut,wood);
  for(let j=0;j<3;j++){
    const z=.603+.668*j;
    b(w-.405,2.715,z,.038,.625,.659,j===1?paper:shade(paper,.89),wood);
    b(w-.434,2.785,z,.028,.021,.179,bronze,brass);
  }
  b(w-.237,2.63,1.27,.47,.056,2.044,honey,wood);
  light(w-.376,2.608,1.604,.033,.023,1.145,lamp,1.661);
}
