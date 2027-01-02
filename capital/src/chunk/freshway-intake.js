// Produce intake at the Vale store. S. Bramwell's picture of the
// Tumwater packing line informed the bright outer faces, high hand
// holes, bare kraft folds and open gravity rollers. Scale is our own.
// https://wpcdn.web.wsu.edu/wp-extension/uploads/sites/2056/2023/07/Food-Hub-Establishment-A-case-study-of-the-SW-Washington-Food-Hub.pdf#page=8
import {lay,MESH} from '../meshes.js';
import {box,quad,tube} from './under-base.js';
import {wood,metal,linen,china,ink,steel,mist,
        honey,walnut,paper,porcelain,lamp,shade} from './room-kit.js';
const {PI,cos,sin,hypot,abs}=Math;
const kraft=[.442,.269,.122],chalk=[.809,.718,.542],oat=[.894,.827,.666],
      fir=[.024,.136,.084],lake=[.054,.184,.233],leaf=[.179,.374,.045],
      gold=[.868,.411,.029],rust=[.658,.093,.041],
      rubber=[.015,.02,.022],galv=[.322,.364,.352],ice=[.373,.912,.772];
const pack=[kraft,chalk,shade(kraft,1.24),paper,kraft,shade(chalk,.86)];
const stamp=[fir,rust,fir,rust,lake,fir];
const samples=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));

// A ring of quads around a rounded hand slot. Each cut panel has a
// visible inner liner and edge returns. No black decals in the holes.
function slotted(F,w,d,h,side=false){
  for(const q of [-1,1]){
    const R=.023,C=side?.043:.052,Y=h-.061;
    const pt=(u,y,t)=>side?[q*t,y,u]:[u,y,q*t];
    const n=(u,y,t)=>pt(u,y,t);
    const slots=[];
    for(const k of [1,-1])for(let i=0;i<=6;i++){
      const a=PI*(i/6-.5);
      slots.push([k*(C+R*cos(a)),Y+k*R*sin(a)]);
    }
    for(let i=0;i<slots.length;i++){
      const [a,b]=slots[i],[c,e]=slots[(i+1)%slots.length];
      const A=i<=6?w/2:-w/2,D=(i+1)%14<=6?w/2:-w/2;
      // The semicircle spans one upright. The two straight sections
      // connect to top and bottom over the whole width of the panel.
      const B=h*(1-abs(6-i)/6),E=h*(1-abs(6-((i+1)%14))/6);
      const y0=i<=6?B:h*(13-i)/6;
      const y1=i===13?0:i+1<=6?E:h*(12-i)/6;
      for(const t of [d,d-.009]){
        quad(F,[pt(a,b,t),pt(c,e,t),pt(D,y1,t),pt(A,y0,t)],n(0,0,t===d?1:-1));
      }
      quad(F,[pt(a,b,d),pt(c,e,d),pt(c,e,d-.009),pt(a,b,d-.009)],n((a+c)*-.5,Y-(b+e)/2,0));
    }
    for(const y of [0,h])quad(F,[pt(-w/2,y,d),pt(w/2,y,d),pt(w/2,y,d-.009),pt(-w/2,y,d-.009)],n(0,y?1:-1,0));
    if(!side)for(const x of [-w/2,w/2])quad(F,[pt(x,0,d),pt(x,h,d),pt(x,h,d-.009),pt(x,0,d-.009)],n(x,0,0));
  }
}

function carton(){
  if(MESH.farmTray)return;
  const F=[],code=[],print=[];
  box(F,-.289,0,-.19,.289,.013,.19);
  slotted(F,.6,.2,.24); slotted(F,.382,.3,.24,true);
  // Corner gussets and double returns at the two shorter ends.
  for(const q of [-1,1])for(const j of [-1,1]){
    const x=.273*q,z=.173*j;
    box(F,x-.017,.013,z-.017,x+.017,.237,z+.017);
  }
  lay('farmTray',F);
  // Print the shipping slip in one pass, including irregular bars, a
  // short rule and sorting bands. The slip is intentionally unscored.
  function rect(G,x,y,w,h,z){
    quad(G,[[x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z]],[0,0,1]);
  }
  for(let i=0;i<18;i++)rect(code,.078+.0063*i,.055,.002+.0014*(i%3),.034-(i%4===1?.007:0),.206);
  for(let i=0;i<3;i++)rect(code,-.061,.048+.015*i,.086+.018*sin(i*7),.005,.206);
  rect(print,-.063,.097,.259,.018,.206);
  rect(print,-.289,.014,.578,.013,.2017);
  // Two field furrows and a half sun. One packer, several colour grades.
  for(let i=0;i<12;i++){
    const p=(a,r)=>[-.181+r*cos(a),.083+r*sin(a),.202];
    quad(print,[p(i*PI/12,.063),p((i+1)*PI/12,.063),p((i+1)*PI/12,.026),p(i*PI/12,.026)],[0,0,1]);
  }
  for(let i=0;i<3;i++)rect(print,-.258+i*.012,.068-i*.011,.154-i*.024,.006,.202);
  lay('farmTicket',code); lay('farmInk',print);
  // Simple smooth orchard profiles. Apples and tomatoes use the same
  // indented shoulders with different axial scales.
  for(const [id,rings] of [
    ['farmPome',[[.002,.082],[.23,0],[.416,.139],[.5,.563],[.466,.804],[.27,.974],[.055,.902]]],
    ['farmPear',[[.002,.007],[.291,.034],[.486,.237],[.49,.438],[.318,.659],[.183,.926],[.061,.984]]]
  ]){
    const body=[];
    for(let i=0;i<rings.length-1;i++){
      const pt=(k,t)=>[rings[k][0]*sin(t),rings[k][1],rings[k][0]*cos(t)];
      const N=(k,t)=>{
        const a=rings[Math.max(0,k-1)],b=rings[Math.min(rings.length-1,k+1)];
        const r=b[1]-a[1],h=a[0]-b[0],l=hypot(r,h);
        return [sin(t)*r/l,h/l,cos(t)*r/l];
      };
      for(let j=0;j<9;j++){
        const a=j*2*PI/9,b=(j+1)*2*PI/9;
        body.push({P:[pt(i,a),pt(i,b),pt(i+1,b),pt(i+1,a)],N:[N(i,a),N(i,b),N(i+1,b),N(i+1,a)]});
      }
    }
    lay(id,body);
  }
  // Discrete folded leaves around a common root. Two staggered rotations
  // make a full head. The same profile forms calyxes at a smaller scale.
  const leaflets=[];
  for(let i=0;i<7;i++){
    const a=i*2*PI/7;
    const p=(r,h,t)=>[r*cos(a)-t*sin(a),h,r*sin(a)+t*cos(a)];
    for(const q of [-1,1]){
      const A=p(.02,0,0),B=p(.31,.63,0),C=p(.5,.93+.07*sin(i),0);
      const D=p(.44,.774,q*.147),E=p(.251,.342,q*.127);
      for(const up of [-1,1]){
        quad(leaflets,[A,B,D,E],[0,up,0]);
        quad(leaflets,[B,C,D,D],[0,up,0]);
      }
    }
  }
  lay('farmHead',leaflets);
}

// Centre footprint 600 x 400 mm, base at y, rim 240 mm, top <= 280 mm.
// +Z reads from the picking side. 0 empty, 1 citrus, 2 greens,
// 3 tomatoes, 4 pears, 5 mixed apples. Shelf spacing >= 300 mm.
export function farmCase(K,x,y,z,fill=0){
  carton();
  const color=pack[fill],seed=.5+.5*sin(x*323+z*189+y*327);
  const part=(mesh,X,Y,Z,w,h,d,c,m,a=0,r=42)=>
    K.emit(mesh,x+X,y+Y,z+Z,w,h,d,c,m,a,seed,r);
  part('farmTray',0,0,0,1,1,1,color,linen,0,72);
  part('box',.067,.039,.202,.282,.086,.005,oat,linen);
  part('farmTicket',0,0,0,1,1,1,ink,linen,0,24);
  part('farmInk',0,0,0,1,1,1,stamp[fill],linen);
  if(!fill)return;
  const count=fill===2?3:fill===1?6:5,rows=fill===2?2:fill===1||fill===5?4:3;
  const size=[0,.085,.166,.103,.095,.088][fill],height=[0,.084,.145,.084,.127,.089][fill];
  const bottom=[0,.161,.125,.157,.133,.166][fill];
  // Recessed pulp insert supports the visible top layer of produce.
  part('box',0,.013,0,.539,bottom-.013,.336,shade(kraft,.58),linen);
  for(let i=0;i<count;i++)for(let j=0;j<rows;j++){
    const a=i*4.32+j*2.33+seed*PI*2;
    if(i===count-1&&j===rows-1&&seed<.31)continue;
    const u=(i-(count-1)*.5)*(.537/count)+.005*cos(a);
    const v=(j-(rows-1)*.5)*(.35/rows)+.005*sin(a);
    const h=height*(.978+.035*cos(3*a)),w=size*(.962+.041*sin(a));
    if(fill===2){
      part('farmHead',u,bottom,v,w,h,w,shade(fir,1.18+.36*sin(a)),wood,a);
      part('farmHead',u,bottom+.009,v,w*.76,h*.93,w*.76,shade(leaf,.91+.17*cos(a)),wood,a+.36);
    }else{
      const c=fill===1?[.879,.247+.07*sin(a),.011]:fill===3?[.623,.039+.044*seed,.011]:
        fill===4?[.477,.531,.062]:sin(a)<-.33?[.374,.505,.049]:[.462,.026,.013];
      part(fill===4?'farmPear':'farmPome',u,bottom,v,w,h,w,shade(c,.864+.153*cos(a*4)),china,a);
      part('farmHead',u,bottom+.887*h,v,.031,.011,.029,fill===4?walnut:fir,wood,a,21);
    }
  }
}


// Two-part flaps are separate from the reusable retail tray. A fold can
// stand up at the back, lie nearly flat or turn down over the short edge.
function intakeProfiles(){
  if(MESH.farmRoll)return;
  const deck=[],lock=[],cable=[],roll=[];
  for(let i=0;i<22;i++){
    const x=(i-10.5)*.093;
    for(let j=0;j<12;j++){
      const a=j*PI/6,b=(j+1)*PI/6;
      const n=t=>[cos(t),sin(t),0],p=(t,q)=>[x+.032*cos(t),.032*sin(t),q*.332];
      deck.push({P:[p(a,-1),p(b,-1),p(b,1),p(a,1)],N:[n(a),n(b),n(b),n(a)]});
    }
    box(lock,x-.012,-.012,.349,x+.012,.012,.361);
  }
  lay('farmRoll',deck); lay('farmLock',lock);
  for(const q of [-1,1])for(const j of [-1,1]){
    const F=[];
    const start=q>0?.195:.295;
    const p=(s,t,u)=>{
      const a=j>0?(q>0?.314:.712):(q>0?1.194:2.211);
      const height=q>0?.141:.107;
      const w=(q>0?.281:.175)-t*.007;
      const v=start+t*height*sin(a)+u*.0028;
      const h=t*height*cos(a)+(j<0&&q<0?u*.003:0);
      return q>0?[w*s,h,v]:[v,h,w*s];
    };
    const norm=q>0?[0,-1,1]:[1,j<0?1:-1,0];
    for(const u of [-1,1]){
      const sample=[p(-1,0,u),p(1,0,u),p(1,1,u),p(-1,1,u)];
      quad(F,sample,norm.map(c=>u*c));
    }
    const cap=q>0?[0,1,1]:[1,j,0];
    quad(F,[p(-1,1,-1),p(1,1,-1),p(1,1,1),p(-1,1,1)],cap);
    for(const s of [-1,1])quad(F,[p(s,0,-1),p(s,1,-1),p(s,1,1),p(s,0,1)],q>0?[s,0,0]:[0,0,s]);
    lay('farmFlap'+(q>0?'Long':'End')+(j>0?'Up':'Out'),F);
  }
  // Scanner parked in the cradle with its spiral lead to the printer.
  tube(cable,[[-.092,.219,.032],[-.162,.174,.038],[-.218,.141,.042],
    ...samples(48,t=>[-.235+.014*cos(16*PI*t),.14-.112*t,.044+.014*sin(16*PI*t)]),
    [-.221,.015,.041],[-.155,.011,.141],[-.051,.016,.173],[.084,.033,.184]],.0046,6);
  lay('farmCord',cable);
  // Hollow paper roll for the thermal printer, axle along X.
  const at=(x,r,a)=>[x,.064+r*cos(a),r*sin(a)];
  for(let j=0;j<20;j++){
    const a=j*PI/10,b=(j+1)*PI/10;
    for(const q of [-1,1]){
      const z=q*.072;
      quad(roll,[at(z,.062,a),at(z,.062,b),at(z,.026,b),at(z,.026,a)],[q,0,0]);
      const r=q>0?.062:.026;
      quad(roll,[at(-z,r,a),at(-z,r,b),at(z,r,b),at(z,r,a)],[0,q*cos(a),q*sin(a)]);
    }
  }
  lay('farmLabelRoll',roll);
}

function openCase(K,x,y,z,fill,style){
  farmCase(K,x,y,z,fill);
  for(const q of [-1,1]){
    const side=style===1&&q<0||style===2&&q>0;
    K.emit('farmFlapEnd'+(side?'Out':'Up'),x,y+.239,z,1,1,1,kraft,linen,q>0?0:PI,.42,42);
    if(q<0||style!==0)K.emit('farmFlapLong'+(q<0&&style!==2?'Up':'Out'),
      x,y+.239,z,1,1,1,shade(kraft,q<0?1:1.16),linen,q<0?PI:0,.3,42);
  }
}

function feed(K){
  const {b,emit,cyl}=K,x=-11.822,z=-1.851;
  for(const q of [-1,1]){
    b(x,.731,z+q*.338,2.094,.079,.023,shade(steel,.756),metal);
    b(x,.803,z+q*.336,2.108,.013,.032,mist,metal);
    for(const j of [-1,1]){
      const a=x+.914*q,t=z+.299*j;
      b(a,.038,t,.063,.702,.059,galv,metal);
      b(a,.012,t,.099,.035,.085,ink,metal);
      b(a,.622,t,.096,.093,.076,fir,metal);
      b(a,.666,t+.038,.054,.009,.011,gold,metal);
    }
    b(x+.914*q,.177,z,.053,.047,.588,steel,metal);
  }
  // Leave a short empty length at the start of the line. Two adjacent
  // boxes demonstrate a lifted flap and a folded-out handling edge.
  b(x,.185,z,1.814,.045,.037,galv,metal);
  emit('farmRoll',x,.801,z,1,1,1,galv,metal,0,.4,63);
  emit('farmLock',x,.801,z,1,1,1,ink,metal,0,.3,40);
  openCase(K,-12.189,.833,z,2,1);
  openCase(K,-11.288,.833,z,3,0);
  for(const v of [-2.036,-1.663])b(-10.788,.815,v,.028,.066,.095,rust,metal);
  // Modular bridge and flush weighing deck.
  b(-10.194,.638,z,1.113,.092,.755,steel,metal);
  b(-10.194,.714,z,1.127,.029,.777,mist,metal);
  for(const dx of [-.495,.495])for(const q of [-1,1]){
    b(-10.194+dx,.044,z+.317*q,.053,.609,.054,steel,metal);
    cyl(-10.194+dx,.003,z+.317*q,.086,.046,ink);
  }
  b(-10.194,.17,z,1.026,.042,.646,galv,metal);
  b(-10.261,.744,z,.804,.061,.523,ink,metal);
  b(-10.261,.805,z,.834,.028,.553,galv,metal);
  b(-10.238,.651,z+.384,.463,.058,.013,ink,metal);
  for(let i=0;i<8;i++)b(-10.418+.05*i,.672,z+.393,.034,.022,.012,i>5?rust:mist,metal);
  farmCase(K,-10.271,.833,z,4);
  // Display and controller, mounted off the load cells.
  b(-9.781,.743,-2.122,.043,.632,.054,steel,metal);
  b(-9.821,1.257,-2.096,.342,.18,.091,ink,metal);
  b(-9.821,1.276,-2.044,.305,.139,.019,shade(lake,.325),metal);
  const segments=[[0,.043,1],[.022,.021,0],[.022,-.021,0],[0,-.043,1],[-.022,-.021,0],[-.022,.021,0],[0,0,1]];
  for(const [i,bits] of ['012','0123456','1256'].entries()){
    const u=-9.918+.077*i;
    for(const n of bits){
      const [du,dy,wide]=segments[n];
      b(u+du,1.341+dy,-2.032,wide?.037:.009,wide?.009:.036,.006,ice,china);
    }
  }
  b(-9.881,1.297,-2.032,.012,.011,.006,ice,china);
  for(let j=0;j<3;j++)b(-9.709,1.297+.035*j,-2.032,.043,.021,.017,j===0?rust:mist,metal);
}
export function freshwayIntake(f,K){
  intakeProfiles();
  feed(K); checkDesk(K); returns(K);
  f.mark("Lot scanner and label printer",-11.13,-4.08,1.18);
  f.mark("Empty farm totes",-9.425,-4.015,.76);
  f.mark('Farm case roller intake',-11.822,-1.851,.833);
  f.mark('Receiving scale',-10.261,-1.851,.833);
  Object.assign(f.special??={},{lotcheck:[-10.146,.184,1.593,16,12,66]});
}

// Empty slatted return lugs nest below a full rim. The upper walls
// remain open and the bottom is absent on the nested portions only.
function returns(K){
  const {b,emit}=K;
  if(!MESH.farmLug){
    const F=[];
    for(const q of [-1,1]){
      for(let i=0;i<11;i++){
        const X=(i-5)*.051;
        box(F,X-.009,.002,q*.176-.006,X+.009,.086,q*.176+.006);
      }
      for(let i=0;i<7;i++){
        const Z=(i-3)*.049;
        box(F,q*.277-.006,.002,Z-.007,q*.277+.006,.086,Z+.007);
      }
      box(F,-.298,.085,q*.19-.01,.298,.102,q*.19+.01);
      box(F,q*.287-.011,.085,-.18,q*.287+.011,.102,.18);
      box(F,-.284,0,q*.175-.008,.284,.019,q*.175+.008);
      box(F,q*.277-.007,0,-.167,q*.277+.007,.019,.167);
      for(const x of [-.273,.273])box(F,x-.009,.015,q*.179-.009,x+.009,.095,q*.179+.009);
    }
    lay('farmLug',F);
  }
  const X=-9.422,Z=-4.015;
  // Timber pallet with open fork slots.
  for(let j=-1;j<=1;j++){
    b(X+.49*j,.001,Z,.111,.018,.751,honey,wood);
    b(X+.49*j,.019,Z,.076,.102,.751,kraft,wood);
  }
  for(let i=0;i<6;i++)b(X,.12,Z-.331+i*.132,1.311,.023,.111,honey,wood);
  for(const [i,count] of [8,5].entries()){
    const x=X+(i-.5)*.646;
    b(x,.143,Z,.526,.104,.348,fir,metal);
    for(let j=0;j<count;j++){
      const y=.246+.105*j;
      emit('farmLug',x,y,Z,1,1,1,j===count-2?gold:i?fir:lake,metal,0,.472+j*.02,59);
      if(j===count-1){
        b(x,y,Z,.542,.012,.342,steel,metal);
        b(x-.127,y+.03,Z+.181,.154,.047,.011,oat,linen);
        b(x-.132,y+.047,Z+.189,.111,.012,.006,ink,linen);
      }
    }
  }
  // Recessed stack of flattened kraft cartons beside the tote trolley.
  for(let i=0;i<6;i++)b(-8.667,.013+i*.042,Z,.131,.041,.612,shade(kraft,.821+i*.047),linen);
}

function checkDesk(K){
  const {emit,b,cyl,lit}=K,X=-11.522,Z=-4.073;
  // Clear 1.4 m packing aisle between the line and the rear workbench.
  b(X,.801,Z,2.642,.069,.726,galv,metal);
  b(X,.817,Z+.365,2.638,.034,.013,mist,metal);
  for(const u of [-1.241,0,1.241])for(const v of [-.287,.287]){
    b(X+u,.027,Z+v,.052,.779,.056,steel,metal);
    b(X+u,.005,Z+v,.082,.026,.078,rubber,metal);
  }
  b(X,.159,Z,2.497,.042,.591,steel,metal);
  for(const q of [-1,1]){
    // Closed packs on the bottom shelf leave the centre leg free.
    const u=X+q*.716;
    b(u,.201,Z,.784,.396,.491,kraft,linen);
    b(u,.586,Z,.798,.039,.503,shade(kraft,1.29),linen);
    b(u,.216,Z+.247,.066,.368,.008,honey,wood);
    b(u-.239,.34,Z+.251,.19,.135,.009,chalk,linen);
    for(let j=0;j<4;j++)b(u-.252,.36+.024*j,Z+.259,.122,.012,.007,steel,linen);
  }
  farmCase(K,-12.415,.87,-4.008,1);
  openCase(K,-11.663,.87,-4.049,0,2);
  const u=-11.039,v=-4.13;
  // Cradle and hand scanner, trigger, optical window and cable gland.
  b(u-.094,.871,v,.19,.036,.154,ink,metal);
  b(u-.095,.905,v,.063,.154,.085,steel,metal);
  b(u-.092,1.056,v+.029,.074,.138,.058,lake,metal);
  b(u-.092,1.163,v+.045,.109,.072,.132,ink,metal);
  b(u-.092,1.176,v+.112,.087,.043,.015,rust,china);
  b(u-.092,1.125,v+.066,.025,.038,.027,gold,metal);
  emit('farmCord',u,.87,v,1,1,1,rubber,metal,0,.4,45);
  // Thermal label stock behind the printer. The roll throat and paper
  // tail emerge on the same side as the scanner and sorted packs.
  b(u+.218,.87,v+.135,.302,.124,.258,steel,metal);
  b(u+.218,.992,v+.117,.293,.093,.231,porcelain,metal);
  b(u+.216,.971,v+.261,.245,.025,.016,rubber,metal);
  b(u+.219,.973,v+.311,.199,.009,.089,paper,linen);
  lit(u+.314,1.084,v+.133,.036,.004,.038,ice,1.517);
  for(const x of [u+.115,u+.286])
    emit('farmLabelRoll',x,.87,v-.105,1,1,1,oat,linen,0,.31,32);
  b(u+.559,.874,v+.034,.211,.029,.278,fir,linen,-.126);
  b(u+.558,.901,v+.034,.19,.012,.246,oat,linen,-.126);
  b(u+.558,.911,v-.068,.108,.017,.029,steel,metal,-.126);

  // Standalone rack, supply shelf, dispatch slips and task lighting.
  // The rack stands just inside the rear lining, independent of its finish.
  b(X,1.013,-4.448,2.612,1.19,.043,walnut,wood);
  for(let j=0;j<15;j++)b(X+.17*(j-7),1.028,-4.414,.162,1.159,.031,
    shade(kraft,.74+.14*sin(j*9)),wood);
  for(const x of [X-1.27,X+1.27]){
    b(x,.867,-4.406,.068,1.772,.068,steel,metal);
    b(x,2.476,-4.145,.061,.053,.573,steel,metal);
    b(x,1.86,-4.262,.045,.172,.277,steel,metal);
  }
  b(X,2.426,-3.923,2.568,.053,.127,galv,metal);
  lit(X,2.414,-3.925,2.472,.012,.092,lamp,1.931);
  b(X,2.019,-4.215,2.648,.042,.422,steel,metal);
  for(let j=0;j<6;j++){
    const x=-12.588+j*.303;
    b(x,1.492,-4.383,.247,.365,.019,shade(walnut,1.28),wood);
    b(x,1.516,-4.371,.214,.321,.013,j===3?gold:paper,linen);
    b(x,1.792,-4.36,.092,.043,.022,steel,metal);
    b(x,1.705,-4.361,.162,.041,.011,j===2?rust:fir,linen);
    for(let k=0;k<4;k++)b(x-.013,1.552+.032*k,-4.361,.131+.027*sin(j*9+k),.01,.013,ink,linen);
  }
  for(let i=0;i<3;i++){
    const x=-12.291+i*.707;
    b(x,2.061,-4.219,.638,.331,.376,shade(kraft,.916+.089*i),linen);
    b(x,2.388,-4.219,.641,.031,.388,chalk,linen);
    b(x,2.16,-4.027,.246,.131,.013,paper,linen);
    b(x,2.216,-4.018,.174,.022,.007,i?fir:rust,linen);
  }
}
