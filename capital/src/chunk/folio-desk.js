// Personal conservation bench and flight console at the Folio flat.
// The paper tools follow this photograph from the Venice State Archives.
// https://warwick.ac.uk/news/pressreleases/venetian_parchment/
// Cradle construction, weighted pages and articulated task lighting:
// https://www.qirab.org/en/docs/hardware/conservationcradle/
// https://www.sangeministudies.info/programs/program-c-book-bindings-restoration
// https://now.uiowa.edu/news/2012/09/ui-libraries-new-conservation-lab-merits-closer-look
// All plans and the operator's survey are original. +v points to the lane.
import {lay,MESH} from '../meshes.js';
import {quad,tube,skin} from './under-base.js';
import {wood,linen,metal,brass,china,glow,ink,walnut,paper,steel,bronze,shade} from './room-kit.js';
const {PI,sin,cos}=Math;
const loden=[.089,.149,.088],reed=[.234,.297,.139],oak=[.416,.217,.094],
  saddle=[.275,.102,.042],wine=[.226,.041,.024],cream=[.91,.788,.572],
  flax=[.702,.521,.298],ivory=[.815,.796,.691],teal=[.026,.172,.161],
  salt=[.287,.637,.618],pin=[.918,.356,.066],slate=[.018,.036,.041],
  rubber=[.011,.015,.014],gilt=[.581,.371,.154],oxblood=[.418,.078,.039],
  pearl=[.415,.472,.456];
const steps=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n,i));

// Lay out both pages in the local coordinates of a 655 mm cradle.
// The spine is unloaded. Each padded wing supports one block of leaves,
// gently corrugated at the gutter, pitched up to the outside and back.
function volume(){
  const pad=[],block=[],leaf=[],binding=[],edges=[],inked=[],rubric=[],canal=[],weights=[];
  for(const s of [-1,1]){
    const height=(x,z)=>.044+.316*x+.283*z;
    const sheet=(x,z,h)=>[s*x,height(x,z)+h,z];
    function panel(F,u,w,v,d,y,h){
      const p=(r,t,b)=>sheet(u+w*r,v+d*t,y+h*b);
      for(const j of [0,1]){
        const n=2*j-1;
        quad(F,[p(0,0,j),p(1,0,j),p(1,1,j),p(0,1,j)],[0,n,0]);
        quad(F,[p(j,0,0),p(j,1,0),p(j,1,1),p(j,0,1)],[n*s,0,0]);
        quad(F,[p(0,j,0),p(1,j,0),p(1,j,1),p(0,j,1)],[0,0,n]);
      }
    }
    panel(pad,.022,.294,.009,.379,-.029,.036);
    panel(binding,.016,.28,.021,.353,.007,.013);
    panel(block,.021,.267,.029,.336,.02,.033);
    for(let j=0;j<4;j++){
      const h=.026+.006*j;
      panel(edges,.021,.267,.028,.0014,h,.0014);
      panel(edges,.288,.0016,.029,.336,h,.0012);
    }
    // The rolled gutter and the small ripple at the unbound edge are
    // continuous across the writing surface. Keep the ink on that surface.
    const pt=(u,v,h=0)=>sheet(u,v,.056+.017*Math.exp(-u*41)+.0027*sin(27*u+9*v)+h);
    const mark=(F,x,y,w,d,h=.0012)=>{
      quad(F,[pt(x,y,h),pt(x+w,y,h),pt(x+w,y+d,h),pt(x,y+d,h)],[0,1,0]);
    };
    for(let i=0;i<16;i++)for(let j=0;j<9;j++)mark(leaf,i*.018,.029+j*.0374,.018,.0374,0);
    mark(rubric,.037,.055,.226,.002);
    mark(rubric,.037,.329,.226,.002);
    for(const x of [.036,.262])mark(rubric,x,.055,.0015,.276);
    for(let k=0;k<(s<0?6:21);k++){
      const y=.073+k*.012;
      for(let j=0;j<4;j++){
        if(j===3&&k%5===3)continue;
        mark(k%6===5?rubric:inked,.051+.051*j,y,.033+.012*sin(26*k+5*j),.0026);
        if((k+j)%3===1)mark(inked,.052+.051*j,y+.003,.014,.0016);
      }
    }
    if(s<0){
      // A surveyed waterfront with a turning canal, irregular building
      // plots, coloured roofs, a scale and a compass cross.
      for(let j=0;j<12;j++){
        const v=.161+j*.011;
        const x=t=>.154+.026*sin(41*t);
        quad(canal,[pt(x(v),v,.002),pt(x(v)+.028,v,.002),
          pt(x(v+.011)+.028,v+.011,.002),pt(x(v+.011),v+.011,.002)],[0,1,0]);
        for(const q of [-1,1]){
          const u=q===-1?x(v)-.046:x(v)+.04;
          mark((j+q)%4?inked:rubric,u,v,.021+.009*sin(j*8+q),.008);
          mark(inked,u+.021,v,.014,.0016);
        }
      }
      for(let j=0;j<8;j++)mark(j%2?inked:rubric,.054+j*.011,.151,.01,.004);
      mark(inked,.057,.267,.002,.036);mark(inked,.045,.283,.024,.002);
    }
    const path=steps(15,t=>pt(.273+.004*sin(7*t),.035+.314*t,.007));
    tube(weights,path,t=>.005+.002*cos(5*t),7);
    for(const z of [.044,.342]){
      const A=sheet(.21,z,-.035);
      tube(edges,[[A[0],0,A[2]],A],.012,7);
    }
  }
  for(const [k,G] of Object.entries({Pad:pad,Block:block,Paper:leaf,Leather:binding,
    Edge:edges,Script:inked,Red:rubric,Canal:canal,Weight:weights}))lay('folioDesk'+k,G);
}

function consoleParts(){
  const shell=[],trim=[],screen=[],survey=[],river=[],cursor=[],signals=[],keys=[],leads=[];
  // Folded strut and plate. At full tilt the top clears the seated ray
  // to the far pavement by more than 70 mm.
  const p=(x,v,d)=>[x,.021+v*.739+d*.674,v*.674-d*.739];
  const patch=(F,x,y,w,h,d=.014)=>quad(F,[p(x,y,d),p(x+w,y,d),p(x+w,y+h,d),p(x,y+h,d)],[0,1,-1]);
  patch(shell,-.244,0,.488,.23,.012);patch(screen,-.23,.012,.46,.205,.013);
  quad(shell,[p(-.244,0,-.008),p(.244,0,-.008),p(.244,.23,-.008),p(-.244,.23,-.008)],[0,-1,1]);
  for(const s of [-1,1]){
    const x=.244*s,v=s===1?.23:0;
    quad(trim,[p(x,0,-.008),p(x,.23,-.008),p(x,.23,.012),p(x,0,.012)],[s,0,0]);
    quad(trim,[p(-.244,v,-.008),p(.244,v,-.008),p(.244,v,.012),p(-.244,v,.012)],[0,s,s]);
    tube(trim,[[s*.221,.009,.179],[s*.221,.082,.113],[s*.221,.126,.085]],.006,6);
    tube(leads,[[s*.373,.023,-.06],[s*.354,.009,.02],[s*.337,.009,.056],
      [s*.303,.009,.072],[s*.286,.014,.044],[s*.239,.018,.033]],.0044,6);
  }
  // A field overlay of the canal and two banks of surveyed frontages,
  // paired range bars, telemetry, four movable alignment corners.
  const centre=v=>-.049+.085*sin(v*22+.412),bank=(v,d)=>p(centre(v)+d,v,.015);
  for(let j=0;j<18;j++){
    const v=.034+j*.009,d=v+.009;
    quad(river,[bank(v,-.033),bank(d,-.033),bank(d,.033),bank(v,.033)],[0,1,-1]);
    for(const q of [-1,1]){
      const x=centre(v)+(q===1?.044:-.085);
      patch(survey,x,v,.028+.011*cos(5*j),.006);
    }
  }
  for(const s of [-1,1])for(const t of [-1,1]){
    patch(cursor,-.023+s*.054,.112+t*.039,.003,.015,.017);
    patch(cursor,-.023+s*.054-(s>0?.016:0),.119+t*.045,.017,.003,.017);
  }
  for(let j=0;j<6;j++){
    patch(signals,.146,.052+j*.022,.047+.021*sin(11*j),.005);
    patch(survey,-.219,.041+j*.026,.012,.021);
    patch(j===5?cursor:signals,-.216,.044+j*.026,.006,.015,.016);
  }
  for(let i=0;i<4;i++)for(let j=0;j<10;j++){
    const x=-.14+j*.028,z=-.15+i*.032;
    quad(keys,[[x,.018,z],[x+.024,.018,z],[x+.024,.018,z+.026],[x,.018,z+.026]],[0,1,0]);
  }
  for(const [k,G] of Object.entries({Shell:shell,Trim:trim,Screen:screen,Survey:survey,
    Water:river,Cursor:cursor,Status:signals,Keys:keys,Lead:leads}))lay('folioDesk'+k,G);
}

function mechanics(){
  const yoke=[],feet=[],arms=[],spring=[],chair=[],cord=[],bristles=[],knob=[],ticks=[];
  // Paired bars and hinge disks form a real parallelogram, with an
  // extension spring across the lower arm and a separate fabric lead.
  const pivots=[[0,.088,0],[.067,.619,-.026],[.47,.753,-.169],[.515,.681,-.224]];
  for(const s of [-1,1]){
    const bar=(a,b,x,h)=>tube(arms,[a,b].map(([u,v,w])=>[u+x,v+h,w]),.008,7);
    bar(pivots[0],pivots[1],.021*s,0);bar(pivots[1],pivots[2],0,.019*s);
    tube(spring,steps(84,t=>[.006+.071*t+.008*cos(36*PI*t),.147+.325*t,-.023+s*.012+.008*sin(36*PI*t)]),.00175,4);
    tube(yoke,[[.036*s,.114,0],[.036*s,.076,0],[0,.035,0]],.007,6);
    // The head tips toward the pages and has a reflector lintel.
    tube(yoke,[[.507,.689,-.214],[.507+s*.117,.689,-.214],[.507+s*.117,.654,-.214]],.006,6);
  }
  tube(arms,pivots.slice(2),.016,9);
  tube(cord,[[.472,.74,-.168],[.325,.656,-.145],[.16,.616,-.109],[.057,.59,-.062],
    [.028,.401,-.053],[.012,.117,-.056],[.052,.019,-.012],[.105,.013,.016],
    [.107,.019,.042],[.087,.023,.069]],.004,6);
  lay('folioDeskArm',arms);lay('folioDeskWire',cord);lay('folioDeskSpring',spring);lay('folioDeskYoke',yoke);
  for(const a of steps(4,i=>i*1.6*PI)){
    const point=(r,h)=>[r*cos(a),h,r*sin(a)];
    tube(feet,[point(.026,.14),point(.172,.107),point(.289,.083),point(.301,.068),point(.301,.047)],.018,8);
  }
  for(const s of [-1,1]){
    tube(chair,[[.165*s,.409,.059],[.274*s,.433,.061],[.301*s,.471,.06],
      [.301*s,.611,.061],[.301*s,.642,.038],[.301*s,.642,-.122]],.017,8);
    tube(chair,[[.163*s,.385,-.06],[.17*s,.389,-.181],[.173*s,.423,-.24],
      [.173*s,.566,-.269],[.173*s,.795,-.291]],.017,8);
  }
  lay('folioDeskFeet',feet);lay('folioDeskChair',chair);
  // Calibrated jog dial with engraved ticks, keyed pointer and a knurled
  // grip. A second compact version adjusts the task lamp.
  const levels=[[0,.41],[.097,.5],[.267,.499],[.354,.438],[.897,.455],[1,.398]];
  const ring=levels.map(([y,r])=>steps(31,(_,i)=>{
    const a=i*PI/16,k=r*(i%2||y<.35||y===1?1:.924);
    return [sin(a)*k,y,cos(a)*k];
  }));
  skin(knob,ring,levels.map(([v])=>[0,v,0]));
  const M=[0,1,0];
  for(let i=0;i<32;i++){
    quad(knob,[ring[5][i],ring[5][(i+1)%32],M,M],[0,1,0]);
    const a=i*PI/16,r=i%4?.329:.254;
    const p=(t,d)=>[sin(t)*d,1.016,cos(t)*d];
    quad(ticks,[p(a,r),p(a,.376),p(a+.046,.376),p(a+.046,r)],[0,1,0]);
  }
  lay('folioDeskKnob',knob);lay('folioDeskTicks',ticks);
  for(let i=0;i<14;i++){
    const x=i*.0022;
    tube(bristles,[[x,.004,.11],[x,.004,.151],[x*1.168-.002,.004,.181+.002*cos(i)]],.0011,4);
  }
  lay('folioDeskHair',bristles);
}
const colors=[[.249,.098,.051],[.638,.383,.244],[.192,.276,.449],[.116,.196,.093],
  [.314,.227,.494],[.127,.525,.45],[.837,.317,.025],[.068,.126,.367],
  [.663,.082,.098],[.143,.037,.149],[.423,.659,.093],[.846,.468,.038],
  [.017,.056,.272],[.051,.312,.116],[.494,.021,.038],[.943,.71,.017],
  [.561,.077,.296],[.017,.327,.453],ivory,[.68,.694,.68],pearl,steel,[.096,.094,.088],ink];

export function folioDesk(f,K){
  if(!MESH.folioDeskPad){volume();consoleParts();mechanics();}
  let seed=0;
  const e=(mesh,x,y,z,w,h,d,c,m=wood,a=0,s=++seed*.618034%1)=>
    K.emit(mesh,x,y,z,w,h,d,c,m,a,s,Math.max(w,h,d)<.32?35:62);
  const b=(...a)=>e('box',...a);
  const c=(x,y,z,d,h,C,m=metal)=>e('cyl',x,y,z,d,h,d,C,m);
  const item=(name,x,y,z,C,m=metal,a=0,s)=>e('folioDesk'+name,x,y,z,1,1,1,C,m,a,s);
  const dial=(x,y,z,w,h)=>{
    e('folioDeskKnob',x,y,z,w,h,w,slate,metal);
    e('folioDeskTicks',x,y,z,w,h,w,cream,linen);
    b(x+.011,y+h+.0008,z-.003,.006,.0026,w*.261,pin,china,.82);
  };
  // Thin brass lipping, green work linoleum and two dissimilar supports.
  // The west pedestal is made up of paper drawers with inset label holders.
  const H=.752;
  b(3.823,.692,1.97,2.107,.052,.634,oak);
  b(3.823,.744,1.97,2.083,.008,.603,loden,linen);
  b(3.818,.718,1.652,2.079,.009,.007,gilt,brass);
  b(3.818,.709,2.287,2.079,.013,.009,bronze,brass);
  b(3.222,0,1.976,.721,.077,.467,walnut);
  b(3.222,.077,1.976,.788,.615,.54,oak);
  for(let i=0;i<7;i++){
    const y=.095+i*.083,x=3.222,z=i===4?1.634:1.692;
    if(i===4){
      b(x,y+.016,1.676,.711,.041,.097,walnut);
      b(x,y+.057,1.675,.698,.008,.084,paper,linen);
    }
    b(x,y,z,.754,.075,.029,shade(oak,.714+.098*sin(i*3)));
    b(x,y+.018,z-.019,.144,.042,.011,bronze,brass);
    b(x,y+.023,z-.026,.119,.031,.006,shade(flax,1+.11*sin(i*4)),linen);
    b(x-.013,y+.033,z-.03,.048+.02*cos(i),.006,.004,walnut,linen);
    for(const s of [-1,1]){
      const u=x+.247*s;
      for(const t of [-1,1])b(u+.049*t,y+.026,z-.029,.014,.018,.034,gilt,brass);
      b(u,y+.029,z-.045,.117,.013,.013,bronze,brass);
    }
  }
  for(const s of [-1,1]){
    const v=1.971+s*.233;
    b(4.792,0,v,.067,.039,.066,bronze,brass);
    b(4.792,.039,v,.061,.653,.061,oak);
  }
  b(4.792,.126,1.971,.042,.051,.421,walnut);
  b(4.201,.571,2.211,1.178,.092,.046,walnut);
  // Hand-bound register buffered by cloth wedges. The original and the
  // field proof have independent supports and never sit under the controls.
  const U=3.313,V=1.846;
  b(U,H,V+.197,.681,.021,.411,saddle);
  for(const s of [-1,1]){
    b(U+.307*s,H+.019,V+.196,.022,.023,.384,bronze,brass);
    for(const d of [.039,.331])b(U+.307*s,H+.042,V+d,.008,.009,.017,gilt,brass);
  }
  for(const [name,C,m] of [['Pad',reed,linen],['Block',flax,linen],['Paper',cream,linen],
    ['Leather',wine,linen],['Edge',bronze,brass],['Script',ink,linen],['Red',oxblood,linen],
    ['Canal',teal,linen],['Weight',ivory,linen]])item(name,U,H+.021,V,C,m);
  // Small reference print, grey patches and repeated calibration colours.
  b(3.189,H,1.757,.42,.007,.151,ivory,linen);
  b(3.293,H+.007,1.757,.191,.003,.131,slate,linen);
  for(let i=0;i<24;i++)b(3.369-.0304*(i%6),H+.01,1.803-.0306*Math.floor(i/6),
      .027,.002,.027,colors[i],linen);
  b(3.083,H+.007,1.757,.169,.003,.124,flax,linen);
  for(let j=0;j<7;j++){
    const u=3.071+.023*sin(j*.69),z=1.713+j*.014;
    b(u,H+.01,z,.032,.001,.014,teal,linen);
    for(const s of [-1,1])b(u+.032*s,H+.01,z,.018,.001,.01,j%3?walnut:wine,linen);
  }
  // The soft brush and bone folder lie in the operator's immediate reach.
  b(3.463,H,1.718,.023,.012,.108,oak);
  b(3.463,H+.001,1.774,.038,.013,.026,bronze,brass);
  item('Hair',3.447,H,1.654,flax,linen);
  b(3.527,H,1.759,.026,.009,.131,cream,china,.106);
  for(const s of [-1,1])b(3.602+s*.022,H,1.757,.008,.006,.144,steel,metal,s*.269);
  c(3.602,H+.003,1.823,.027,.009,gilt,brass);

  // Counterbalanced magnifier and broad folding task light. Driver box
  // and cable clamp sit at the rear of the binder's bench.
  const A=2.846,B=2.171;
  c(A,H,B,.133,.033,walnut,wood);c(A,H+.033,B,.091,.023,gilt,brass);
  for(const [m,C,k] of [['Arm',loden,metal],['Yoke',gilt,brass],['Spring',bronze,brass],['Wire',slate,metal]]){
    item(m,A,H,B,C,k);
  }
  for(const [x,y,z] of [[0,.088,0],[.067,.619,-.026],[.47,.753,-.169]]){
    e('disc',A+x,H+y-.032,B+z,.064,.064,.044,gilt,brass);
    e('disc',A+x,H+y-.016,B+z-.024,.032,.032,.018,slate,metal);
  }
  b(A+.507,H+.61,B-.214,.397,.05,.091,loden,metal);
  b(A+.507,H+.601,B-.214,.38,.011,.081,bronze,brass);
  b(A+.507,H+.597,B-.214,.364,.005,.063,[1,.87,.694],glow,0,1.671);
  for(let j=0;j<8;j++)b(A+.382+j*.034,H+.659,B-.214,.012,.004,.039,ink,metal);
  b(2.915,H,2.25,.101,.044,.039,slate,metal);
  // Eraser, size jar and raised brush pot.
  b(2.891,H,1.768,.146,.021,.136,walnut);
  c(2.888,H+.021,1.768,.12,.065,loden,china);
  c(2.888,H+.086,1.768,.111,.009,gilt,brass);
  c(2.888,H+.095,1.768,.078,.011,teal,china);
  for(const s of [-1,1])b(2.912+s*.027,H,1.966,.033,.014,.134,s>0?cream:oak,wood,.065);
  e('inPot',3.744,H,2.181,.111,.113,.111,teal,china);
  for(let j=0;j<5;j++){
    const u=3.716+.014*j,z=2.18+.016*cos(j*4),h=.139+.055*sin(j*2.41);
    c(u,H+.061,z,.012,h,j%2?oak:cream,wood);
    c(u,H+.061+h,z,.015,.027,gilt,brass);
    c(u,H+.088+h,z,.013,.031,walnut,linen);
  }
  // Compact pilot deck. The tablet is below the long street sightline
  // and the control bases stay on either side of the keyboard.
  const X=4.27,Z=1.955;
  b(X,H,Z,.554,.014,.419,slate,metal);
  for(const [m,C,k] of [['Shell',ink,metal],['Trim',bronze,brass],['Screen',slate,china],
    ['Survey',salt,china],['Water',teal,china],['Cursor',pin,china],['Status',ivory,china],
    ['Keys',shade(pearl,.69),china],['Lead',rubber,metal]])item(m,X,H,Z,C,k);
  b(X,H+.016,Z-.012,.447,.018,.021,bronze,brass);
  b(X,H+.014,Z-.177,.212,.011,.021,ink,metal);
  for(const s of [-1,1]){
    const u=X+s*.374;
    b(u,H,1.875,.172,.041,.278,slate,metal);
    b(u,H+.041,1.875,.164,.011,.267,pearl,metal);
    c(u,H+.052,1.837,.144,.009,ink);
    c(u,H+.061,1.837,.134,.008,gilt,brass);
    for(let j=0;j<4;j++){
      b(u-.055+.036*j,H+.052,1.961,.024,.013,.041,j===0?oxblood:ink,metal);
      b(u-.055+.036*j,H+.065,1.967,.013,.002,.007,j===2?pin:salt,china);
    }
    if(s===1){
      c(u,H+.069,1.837,.098,.032,slate);
      c(u,H+.101,1.837,.061,.031,rubber);
      c(u,H+.132,1.837,.029,.048,bronze,brass);
      e('inSeat',u,H+.178,1.837,.064,.094,.069,wine,linen);
      c(u,H+.267,1.831,.024,.011,pin,china);
      b(u,H+.202,1.874,.031,.038,.017,ink,metal);
    }else dial(u,H+.069,1.837,.123,.057);
  }
  // The small charging enclosure doubles as a side ledge. Nothing rises
  // above the side-window sill. Two removable sensor packs and test pens.
  b(4.744,0,.741,.234,.068,.654,walnut);
  b(4.744,.068,.741,.267,.525,.71,loden);
  b(4.744,.593,.741,.299,.043,.749,oak);
  b(4.603,.098,.741,.024,.458,.655,slate,metal);
  for(let j=0;j<11;j++)b(4.589,.146,.483+j*.049,.01,.064,.019,steel,metal);
  for(const s of [-1,1]){
    const z=.741+.146*s;
    b(4.587,.282,z,.038,.236,.253,steel,metal);
    b(4.559,.297,z,.032,.19,.211,ink,metal);
    b(4.539,.448,z,.017,.023,.143,gilt,brass);
    b(4.54,.322,z,.014,.017,.088,s<0?pin:salt,china);
  }
  b(4.741,.636,.69,.209,.024,.381,ink,metal);
  for(const s of [-1,1]){
    const z=.69+.087*s;
    b(4.741,.66,z,.142,.113,.138,shade(loden,1.18),metal);
    b(4.741,.773,z,.119,.019,.12,bronze,brass);
    c(4.741,.792,z,.069,.032,ink);
    c(4.741,.824,z,.051,.009,teal,china);
  }
  // Repaired wool swivel chair with brass spindles, wrapped arms and
  // a separate lumbar cushion. Base sits just behind the desk rail.
  const Q=1.372;
  item('Feet',X,0,Q,bronze,brass);
  item('Chair',X,0,Q,bronze,brass);
  for(const a of steps(4,i=>i*1.6*PI)){
    e('disc',X+.301*cos(a),0,Q+.301*sin(a),.077,.077,.041,rubber,metal,a);
  }
  c(X,.081,Q,.092,.187,ink);
  c(X,.268,Q,.061,.112,gilt,brass);
  c(X,.377,Q,.287,.041,walnut,wood);
  e('inSeat',X,.406,Q,.522,.091,.478,loden,linen);
  e('inSeat',X,.556,Q-.25,.504,.448,.092,loden,linen);
  e('inSeat',X,.581,Q-.208,.433,.181,.109,reed,linen);
  for(const s of [-1,1]){
    e('inSeat',X+s*.301,.64,Q-.031,.067,.045,.336,saddle,linen);
    b(X+.218*s,.708,Q-.292,.024,.183,.012,walnut);
  }
  f.mark('workstation',X,1.921,.771);
  f.mark('Document cradle',U,2.012,.895);
  Object.assign(f.special??={},{
    folios:[X,1.53,1.262,164,26,79],
    sightline:[4.35,2.615,1.659,-179.43,49,68],
    lighttable:[3.24,.514,1.53,-157,24,68]
  });
}

