// Switchyard · Signwriter’s flat. Local axes match the shop below. The
// market faces +v. Access is on the left, via the old through service lane.
import {roomEnvelope} from '../room-camera.js';
import {signwriterDesk} from './signwriter-desk.js';
import {signProof} from './return-sign.js';
import {lay,MESH} from '../meshes.js';
import {frame} from './room-sites.js';
import {register} from './property.js';
import {stairRail} from './office-studio.js';
import {kit,wood,parquet,stone,metal,tile,china,brass,linen,bronze,ink,blue,
  walnut,paper,steel,mist,porcelain,rust,honey,green,lamp} from './room-kit.js';
const {abs,PI,sin,cos}=Math;
const side=4.21565,back=-6.63163,front=4.3,ceiling=4.702,landing=-3.695;
const jade=[.018,.218,.21],rose=[.712,.09,.173],teal=[.094,.316,.363],
  clay=[.453,.192,.076],ochre=[.767,.332,.048],jadeite=[.251,.485,.414],
  cream=[.754,.701,.535],plaster=[.64,.629,.513],cocoa=[.136,.063,.037],
  oak=[.435,.27,.144],plum=[.215,.036,.058],slate=[.111,.128,.161],
  aqua=[.135,.897,1],neon=[1,.219,.423],lemon=[1,.723,.24];
const floor=-4.16,turn=-2.672,foot=-8.187,bend=-9.449,top=-5.927,
  first=-2.801,second=-4.897,tread=1.294,upper=1.083;

// Identify the occupied plot and its neighbours, not an instance number.
// Other layouts retain the entire original shell and ground circulation.
function plot(w){
  const below=w.interiors.find(f=>f.keys.includes('arcade-entry'));
  if(!below||abs(below.y-34.16)>.002||abs(below.a-3.17419)>.0001)return;
  const D=w.data;
  let slab=-1,fascia=-1,roof=false,next=false,service=false;
  for(const d of w.draws){
    if(d.tenant||d.mover||d.mesh!=='box')continue;
    if(d.r&&Math.hypot(d.x-below.x,d.y-below.y,d.z-below.z)>d.r+24)continue;
    for(let i=d.first*12,end=i+d.count*12;i<end;i+=12){
      if(abs(D[i]-below.x)>13||abs(D[i+2]-below.z)>16)continue;
      const [u,v]=below.local(D[i],D[i+2]),h=D[i+1]-below.y;
      const match=(x,y,z,W,H,T,m)=>abs(u-x)<.003&&abs(h-y)<.003&&abs(v-z)<.003&&
        abs(D[i+4]-W)<.003&&abs(D[i+5]-H)<.003&&abs(D[i+6]-T)<.003&&D[i+7]===m;
      if(abs(D[i+3]-below.a+PI)<.0001){
        if(match(0,3.85,4.52,8.038,1.25,.32,71))fascia=i;
        if(match(0,4,-1.166,8.431,4.949,10.932,195))slab=i;
        if(match(1.349,8.949,-2.488,5.733,4.081,8.288,194))roof=true;
        if(match(-10.278,0,-2.394,9.104,4.2,9.788,0))next=true;
      }
      if(match(-3.182,0,-12.433,2.5,4,1.9,197))service=true;
    }
  }
  if(slab<0||fascia<0||!roof||!next||!service)return;
  // Lower the sign within its original vertical bounds. It clears the
  // first-floor desk sill and stays 3.85 m above the arcade apron.
  D[fascia+5]=.704;
  const f=frame(below.x,below.y+4,below.z,below.a);
  // Keep the original top plane beneath the tower. A setback beside the
  // tower makes room for a ventilated lightwell over the drying rack.
  const [x,z]=f.at((side-1.654)*.5,(back+front)*.5),cap=D[slab+1]+D[slab+5];
  D.set([x,f.y+ceiling,z,f.a,side+1.654,cap-f.y-ceiling,front-back,stone|16384,...plaster],slab);
  return f;
}

function access(f,K){
  const {b,lit}=K;
  // Two short runs put the low end behind the shop. The second run
  // passes overhead where the public alley turns into the rear court.
  function run(x,y,z,end,rise,n,tread){
    const dir=Math.sign(end-z),length=abs(end-z),pitch=length/n,h=rise/n;
    (f.flights??=[]).push({x,y,z,run:length,rise,dir,n});
    stairRail(K,x,y-.185,z,tread,rise,length,dir);
    for(let i=0;i<n;i++){
      const v=z+dir*(i+.5)*pitch,Y=y+h*(i+1);
      // Returned metal pans keep the full headroom under the return flight.
      b(x,Y-.042,v,tread,.042,pitch+.0014,slate,metal);
      b(x,Y-h,v-dir*(pitch/2-.016),tread,h-.041,.032,jade,metal);
      b(x,Y-.012,v-dir*(pitch/2-.024),tread-.061,.016,.043,bronze,brass);
      for(const q of [-1,1]){
        const X=x+q*(tread/2-.041);
        b(X,Y-.033,v,.063,.128,pitch+.003,teal,metal);
        if(i%3===0||i===n-1)b(X,Y,v,.042,.909,.042,steel,metal);
      }
    }
  }
  b(first,floor,-7.542,tread,.495,1.29,slate,stone);
  for(let i=0;i<2;i++)b(first-tread*.5-.369+.246*i,floor,-7.542,.246,.165*(i+1),1.29,slate,stone);
  run(first,floor+.495,foot,bend,turn-floor-.495,6,tread);
  run(second,turn,bend,top,-turn,17,upper);
  const left=second-upper*.5,right=first+tread*.5,edge=-5.581;
  b((left+right)*.5,turn-.196,-10.436,right-left,.196,1.976,slate,stone);
  b((edge-side)*.5,-.202,-4.271,-side-edge,.202,3.312,slate,stone);
  function guard(x,y,z,L,along){
    const post=(t,h)=>b(x+(along?0:t),y,z+(along?t:0),.054,h,.054,jade,metal);
    const n=Math.ceil(L/1.275);
    for(let i=0;i<=n;i++)post((i/n-.5)*L,1.078);
    for(const h of [.143,.471,.775,1.053]){
      const d=h>1?.071:.026;
      b(x,y+h,z,along?d:L,d,along?L:d,h>1?bronze:steel,h>1?brass:metal);
    }
  }
  guard((left+right)*.5,turn,-11.391,right-left-.073);
  for(const u of [left+.041,right-.041]){
    guard(u,turn-.079,-10.357,1.922,true);
    for(const v of [-11.247,-9.511])b(u,floor,v,.149,turn-floor-.189,.141,jade,metal);
  }
  guard((first+second)*.5,turn,bend-.053,first-second-tread+.055);
  guard(edge+.041,0,-4.273,3.214,true);
  guard((edge-side)*.5,0,-2.659,-side-edge-.132);
  for(const v of [top+.209,-2.798]){
    b(-4.866,-.391,v,1.351,.189,.144,jade,metal);
    b(-4.264,-.738,v,.087,.346,.211,steel,metal);
  }
  // Throat light, enamel flat number and return-side wall lantern.
  b(-4.879,-.272,-3.187,.798,.068,.142,ink,metal);
  lit(-4.879,-.288,-3.187,.756,.019,.123,lemon,2.162);
  for(const u of [left+.079,-2.225]){
    b(u,turn+.292,-10.714,.064,.477,.066,steel,metal);
    lit(u,turn+.312,-10.673,.048,.411,.028,aqua,1.674);
  }
  b(-4.458,2.578,landing,.526,.139,1.878,jade,metal);
  lit(-4.463,2.545,landing,.413,.042,.78,lamp,2.375);
  b(-4.264,1.161,-2.549,.129,.405,.283,plum,metal);
  for(const z of [-2.615,-2.495]){
    b(-4.34,1.242,z,.032,.197,.033,bronze,brass);
    b(-4.341,1.427,z+.026,.037,.041,.078,bronze,brass);
  }
  b(-4.378,.003,landing,.297,.019,1.384,slate,linen);
}

function structure(f,K){
  const {b,lit}=K,post=side-.101;
  // Shop slab ends at +3.60. Carry the room over the sign to meet the
  // two original corner posts. Use recessed sills above the air unit.
  b(0,-.214,3.95,2*side,.214,.7,jade,stone);
  b(0,.001,-1.148,8.047,.018,10.45,oak,parquet|64);
  b(post,0,-1.1658,.202,ceiling,front-back,plaster,stone);
  const opening=(v1,v2,h,y=0)=>b(-post,y,(v1+v2)*.5,.202,h,v2-v1,plaster,stone);
  b(-4.095,0,(back-4.521)/2,.161,ceiling,-4.521-back,plaster,stone);
  opening(-2.869,front,ceiling);
  opening(-4.521,-2.869,ceiling-2.473,2.473);
  b(0,0,back+.1,8.027,ceiling,.2,plaster,stone);
  for(const v of [-4.501,-2.889]){
    b(-4.082,0,v,.211,2.417,.108,cocoa);
    b(-3.951,.024,v,.073,2.385,.146,honey);
  }
  b(-post,2.398,landing,.296,.097,1.756,cocoa);
  // Folded security gate and an inward-open timber door, clear of the lane.
  b(-3.233,.038,-4.497,1.411,2.316,.079,teal);
  for(const h of [.236,1.23])b(-3.229,h,-4.451,1.127,.889,.041,jade);
  b(-2.689,1.057,-4.358,.194,.042,.094,bronze,brass);
  for(let i=0;i<7;i++)b(-4.185,.044,-2.724-.016*i,.231,2.279,.02,steel,metal,.082*i);
  // A row of timber casements, operable clerestories, glazed ceramic
  // spandrel and the old condenser below a blank central pier.
  const skin=front-.1;
  const bay=.879666667,end=2.785666667;
  b(0,0,skin,8.027,.58,.2,teal,stone);
  for(const [a,r] of [[-4.0135,bay],[end,4.0135]])
    b((a+r)/2,.58,skin,r-a,.61,.2,teal,stone);
  // A lower fixed light behind the desk lets a seated operator see
  // the counter. Keep the high sill over the old condenser and hatch.
  const mid=(bay+end)/2;
  b(mid,.573,4.185,end-bay+.032,.058,.319,walnut);
  b(mid,1.006,4.249,end-bay,.029,.074,bronze,brass);
  b(mid,.631,4.225,end-bay,.032,.09,cocoa);
  for(const t of [bay,end]){
    b(t,.624,4.197,.064,.654,.132,cocoa);
    b(t,.614,4.123,.024,.65,.026,honey);
  }
  // Replace the painted surround and connect the shorter street fascia
  // to the masonry below the sill.
  b(0,.542,4.514,8.102,.032,.374,teal,metal);
  b(0,-.201,4.516,8.115,.054,.356,cocoa,metal);
  for(let i=-3;i<=3;i++)b(1.276*i,-.181,4.334,.119,.714,.132,slate,metal);
  b(0,3.565,skin,8.027,ceiling-3.565,.2,jade,stone);
  for(const [x,w] of [[-3.743,.541],[-.978,1.173],[3.717,.592]]){
    b(x,1.19,skin,w,2.375,.2,teal,stone);
  }
  for(const [a,r,n] of [[-3.473,-1.565,3],[-.391,3.421,6]]){
    const l=r-a,x=(r+a)*.5;
    for(const [left,right] of n===6?[[a,bay],[end,r]]:[[a,r]]){
      b((left+right)/2,1.162,4.167,right-left+.088,.081,.436,walnut);
      b((left+right)/2,1.289,4.218,right-left,.061,.134,cocoa);
    }
    for(const y of [2.716,3.519])b(x,y,4.218,l,.061,.134,cocoa);
    for(let j=0;j<=n;j++){
      const u=a+l*j/n;
      const transom=n===6&&(j===3||j===4);
      b(u,transom?2.751:1.241,4.19,.069,transom?.829:2.339,.122,cocoa);
      b(u,transom?2.775:1.256,4.121,.028,transom?.75:2.269,.025,honey);
      if(j===n)continue;
      if(n===6&&j>=2&&j<=4){
        // Three folding sashes give the operator a real sightline down the lane.
        b(u+l/n*.5,2.775,4.207,.032,.743,.061,honey);
        if(j===3)continue;
        const q=j===2?-1:1,t=mid+q*.926;
        for(const h of [1.368,1.921,2.653])b(t,h,4.567,.054,.047,.638,cocoa);
        b(t,1.372,4.86,.057,1.318,.055,honey);
        b(t-q*.026,1.785,4.756,.057,.163,.037,bronze,brass);
        continue;
      }
      b(u+.136,1.81,4.104,.179,.023,.044,bronze,brass);
      b(u+l/n*.5,2.775,4.207,.032,.743,.061,honey);
    }
    if(n===6){
      for(const [left,right] of [[a,bay],[end,r]])b((left+right)/2,1.921,4.228,right-left,.048,.084,cocoa);
    }else b(x,1.921,4.228,l,.048,.084,cocoa);
    b(x,3.567,4.372,l+.063,.083,.209,teal,metal);
    lit(x,3.564,4.432,l-.102,.022,.044,lemon,1.916);
  }
  // Panels span to the edge of the upper tower, leaving its setback open.
  const roof=(a,r,v,t)=>b((a+r)*.5,ceiling,(v+t)*.5,r-a,.247,t-v,plaster,stone);
  roof(-side,-1.654,back,-1.948);roof(-side,-1.654,1.143,front);
  roof(-side,-3.932,-1.948,1.143);roof(-1.802,-1.654,-1.948,1.143);
  for(const x of [-3.931,-1.801])b(x,4.483,-.404,.108,.589,3.182,jade,metal);
  for(const z of [-1.946,1.141])b(-2.869,4.483,z,2.102,.588,.112,jade,metal);
  for(let i=0;i<6;i++)b(-2.866,4.865,-1.655+i*.497,2.043,.082,.128,steel,metal);
  // The high ceiling is partially serviced over rear wet zones. Open
  // timber beams carry the ceiling fan and lower the front window rhythm.
  for(const z of [-2.178,1.446,3.867]){
    b(0,4.341,z,8.027,.361,.21,teal);
    b(0,4.301,z,8.023,.047,.249,jadeite);
  }
  for(let j=0;j<8;j++)b(.955,4.579,-1.76+.714*j,6.097,.122,.086,cocoa);
  b(0,3.109,-5.484,8.015,.131,1.863,plaster,stone);
}

function occupy(w,f,K){
  const views={
    switchflat:[-4.782,landing,1.65,-89,7.5,75],
    frontroom:[-.84,-1.749,1.634,-168.67,6,71],
    wok:[-.585,-3.508,1.533,-16,10,76],
    entryhall:[-4.938,5.789,-2.51,0,-2.44,66],
    windowdesk:[1.811,1.827,1.65,182,6,73],
    desk:[1.548,2.841,1.289,198,8,72],
    inkseat:[1.548,2.841,1.289,201,8,61],
    inkview:[1.602,3.364,1.473,203,10,38],
    inkproof:[2.223,2.967,1.214,211,23,49],
    inkparcel:[.678,3.325,1.711,163,23,57],
    ...f.inkViews,
    sleepout:[2.694,-1.196,1.58,-7.7,14.5,72],
    lightwell:[-.729,-2.143,1.538,156,-21,77],
    nightshift:[2.673,15.273,.087,11.5,-11.56,62],
    marketwindow:[1.279,3.225,2.114,181,15,68],
    backstair:[-4.938,-1.731,-2.51,0,-10,75]
  };
  for(const [key,[u,v,h,yaw,pitch,fov]] of Object.entries(views)){
    const [x,z]=f.at(u,v);
    const shot=w.shotsExtra[key]={x,z,y:f.y+h,yaw:f.a*180/PI+yaw,pitch,fov,dist:0,mood:'night',indoor:true};
    w.walkSpots.push(shot);
    if(!f.keys.includes(key))f.looks.push({id:key,key});
  }
  f.route=[[-4.782,landing],[-2.189,landing],[-.585,-3.508]];
  f.upperFloor=0;
  f.upperRoute=[[-4.938,5.789,floor],[-4.938,-7.342,floor],[-4.129,-7.489,floor],[-3.426,-7.464,floor+.495],
    [first,-7.371,floor+.495],[first,foot,floor+.495],[first,bend,turn],[first-.17,-10.29,turn],
    [second+.285,-10.42,turn],[second,-9.42,turn],[second,bend+.394,turn+.362],[second,top,0],[-4.938,-4.066,0],...f.route,
    [-.512,-1.928],[.007,-.327],[.717,1.063],[1.811,1.827]];
  f.lights=new Float32Array(K.lamps);
  delete f.mark;
  w.places.push([f.title,...f.at(second,4.309),'switchflat']);
  w.interiors.push(f);
}

export function underHome(w,batches,start){
  const f=plot(w);
  if(!f)return start;
  const S={type:'home',biome:'under',H:ceiling,frontEdge:4.157,accent:jade,wall:plaster,offset:-side,variant:0,flip:1};
  Object.assign(f,{type:S.type,title:'Switchyard · Signwriter’s flat',layout:'First floor above arcade repair',
    keys:['switchflat','frontroom','wok'],looks:[],volume:{center:(front+back)*.5,w:side*2,back,H:ceiling,d:front-back}});
  register(f,'under',f.title,S);
  const [x,z]=f.at(-side,landing);
  Object.assign(f.property,{x,z,housing:['Signwriter’s flat','Rent'],
    note:'Market-facing workstation above Switchyard · private stair through the service lane'});
  Object.assign(f.property.fixtures[0],{x,z});
  const K=kit(f,27,S);
  const [cx,cz]=f.at(0,(front+back)/2),prev=w.cameraRadius;
  const interior=roomEnvelope(frame(cx,f.y,cz,f.a),side*2,front-back,ceiling);
  w.cameraRadius=p=>Math.min(interior(p),prev?.(p)??.72);
  access(f,K);structure(f,K);paintRoom(f,K);living(f,K);galley(f,K);bath(f,K);bedroom(f,K);operator(f,K);hall(f,K);
  K.point(-2.409,2.733,-1.009,5.459,[.686,.881,1],2.257);
  K.point(-.513,2.51,-4.845,5.79,[1,.693,.41],3.042);
  K.point(2.743,2.721,-3.087,5.038,[1,.642,.461],2.81);
  K.point(.468,2.91,2.175,5.986,[1,.737,.52],3.449);
  occupy(w,f,K);
  for(const {mesh,near,rows} of K.groups.values()){
    w.draws.push({mesh,near,first:start/12,count:rows.length/12,x:f.x,y:f.y,z:f.z,r:13.12,tenant:true});
    batches.push(rows);start+=rows.length;
  }
  return start;
}

// Ink on acrylic. A brush stroke has a broad shoulder, guiding edge and
// tapered release. Reuse the glyphs on samples and on the two window signs.
function lettering(){
  if(MESH.inBrushNorth)return;
  const glyphs={
    North:[[.335,.061,.347,.943],[.056,.631,.354,.649],[.057,.168,.344,.326],
      [.593,.955,.58,.132],[.585,.158,.681,.071],[.654,.07,.914,.079],[.909,.072,.934,.262],[.949,.763,.586,.505]],
    Mouth:[[.112,.85,.146,.078],[.089,.827,.862,.846],[.846,.884,.806,.081],[.111,.158,.836,.166]],
    Hill:[[.478,.94,.493,.169],[.116,.653,.116,.049],[.123,.142,.87,.159],[.875,.73,.858,.056]],
    Enter:[[.273,.921,.484,.825],[.451,.881,.631,.441],[.601,.483,.773,.228],[.754,.244,.947,.121],
      [.467,.705,.33,.343],[.356,.382,.074,.075]],
    Exit:[[.48,.973,.477,.111],[.156,.822,.149,.487],[.157,.532,.825,.541],[.816,.836,.806,.5],
      [.1,.391,.116,.052],[.118,.114,.873,.127],[.875,.416,.868,.061]]
  };
  for(const [name,lines] of Object.entries(glyphs)){
    const F=[];
    for(const [x,y,X,Y] of lines){
      const r=.055/Math.hypot(X-x,Y-y),a=r*(Y-y),b=r*(x-X);
      const point=(t,s)=>[x-.5+(X-x)*t+s*a,y+(Y-y)*t+s*b,0];
      F.push({P:[point(0,1),point(.961,.881),point(1,-.548),point(.042,-.997)],N:Array(4).fill([0,0,1])});
    }
    lay('inBrush'+name,F);
  }
}

function paintRoom(f,K){
  const {b,emit,cyl,lit}=K;
  lettering();
  // Local jobs for the market. 北口, 山口, 入口 and 出口.
  function sample(x,y,z,w,a,name){
    const c=cos(a),s=sin(a);
    b(x,y,z,w,w*.492,.021,paper,china,a);
    for(const q of [-1,1]){
      const d=q*w*.225,k=x+c*d+s*.012,t=z-s*d+c*.012;
      emit('inBrush'+(q<0?name:'Mouth'),k,y+w*.052,t,w*.363,w*.399,.002,
        name==='Hill'||name==='Enter'?blue:rose,linen,a,0,75);
    }
  }
  // Display rail returning from the window. The worktop aligns with the
  // sill. Two sample panels are flipped toward the market, others face in.
  for(const y of [1.219,1.767,2.349]){
    b(-3.916,y,1.987,.184,.038,3.591,walnut);
    for(const v of [.519,1.945,3.423])b(-3.963,y-.165,v,.094,.177,.04,bronze,brass);
  }
  for(let i=0;i<4;i++){
    const z=.669+i*.841;
    sample(-3.893,1.26,z,.749,PI/2,['Hill','North','Enter','Exit'][i]);
    if(i<3)sample(-3.883,1.807,z,.706,PI/2,['Exit','Hill','North'][i]);
  }
  sample(-2.968,1.244,4.052,.88,0,'North');
  sample(-2.016,1.244,4.052,.832,0,'Hill');
  for(const z of [2.652,3.678]){
    b(-3.592,.019,z,.701,.695,.055,jade);
    b(-3.551,.119,z,.69,.062,.073,oak);
  }
  b(-3.558,.707,3.159,.888,.072,1.377,oak);
  b(-3.553,.78,3.217,.688,.013,.747,cream,china);
  b(-3.519,.798,3.568,.813,.026,.052,bronze,brass,-.103);
  for(let i=0;i<4;i++){
    const x=-3.841+i*.145;
    cyl(x,.779,2.642,.122,.116,ink);
    cyl(x,.894,2.642,.095,.009,[rose,blue,cream,jade][i],china);
    if(i<2)continue;
    for(let k=0;k<3;k++){
      const v=2.619+k*.025;
      cyl(x,.905,v,.014,.241+.015*k,honey,wood);
      cyl(x,1.133+.015*k,v,.018,.047,ink);
    }
  }
  b(-3.71,2.498,2.443,.531,.093,1.7,jade,metal);
  lit(-3.715,2.482,2.434,.254,.02,1.526,[.875,.97,1],2.113);
  f.mark('lettering bench',-3.317,3.217,.807);
}

function living(f,K){
  const {b,emit,lit,cyl}=K;
  // Daybed with three loose seat pads, contrast piping and a spill of
  // bright upholstery against the dark wood of the sign rack.
  b(-3.398,.163,1.137,.856,.168,2.296,cocoa);
  for(const z of [.109,2.183]){
    for(const x of [-3.699,-3.083])b(x,.018,z,.08,.608,.091,walnut);
    b(-3.392,.602,z,.884,.062,.133,oak);
  }
  for(let j=0;j<3;j++){
    const z=.475+j*.656;
    emit('inSeat',-3.369,.321,z,.845,.16,.64,teal,linen);
    emit('inSeat',-3.701,.465,z,.181,.533,.662,jade,linen);
  }
  emit('inSeat',-3.491,.479,1.75,.218,.389,.416,ochre,linen,-.339);
  emit('inSeat',-3.452,.484,.459,.233,.451,.424,rose,linen,.192);
  b(-2.172,.022,1.228,2.573,.014,2.179,plum,linen);
  for(const q of [-1,1]){
    b(-2.172+q*1.115,.036,1.228,.04,.004,2.094,oak,linen);
    for(let i=0;i<4;i++)b(-2.172,.036,1.228+q*(.784+i*.078),2.084,.006,.029,i%2?clay:cream,linen);
  }
  for(const [x,y,z,r] of [[-1.986,.409,.873,.944],[-1.892,.312,1.635,.663]]){
    cyl(x,.04,z,.44,.024,bronze,brass);cyl(x,.055,z,.153,y-.065,cocoa,wood);
    emit('inStool',x,y-.043,z,r,.061,r,r>.7?oak:jade,wood);
  }
  K.mug(-1.897,.427,.691,cream);
  emit('inDish',-2.099,.427,.998,.367,.097,.367,plaster,china);
  for(let i=0;i<3;i++)emit('inStool',-2.098+.078*sin(i*2.09),.489,.998+.069*cos(i*2.09),.116,.114,.11,i===1?rust:ochre,china);
  b(-1.91,.336,1.605,.312,.067,.249,blue,linen,-.21);
  // A suspended three-blade fan and period porcelain pendants.
  cyl(-.461,3.506,1.451,.058,.876,steel);
  cyl(-.461,3.461,1.451,.329,.219,jade,metal);
  for(let i=0;i<3;i++){
    const a=i*2*PI/3+.447;
    emit('inSeat',-.461+.488*sin(a),3.553,1.451+.488*cos(a),.179,.035,.762,oak,wood,a);
  }
  K.pendant(-1.971,2.239,.843,4.682,0);
  // A fold-down bench for hand laundry directly under the vented shaft.
  b(-3.589,.063,-1.197,.729,.759,1.146,jadeite,metal);
  b(-3.575,.82,-1.184,.807,.043,1.21,cream,stone);
  for(const z of [-1.573,-.85])b(-3.209,.11,z,.034,.654,.452,mist,metal);
  for(let i=0;i<3;i++)emit('inSeat',-3.42,.862+i*.083,-1.167,.483,.088,.628,[teal,cream,plum][i],linen);
  b(-2.948,2.566,-.756,1.678,.033,.043,steel,metal);
  for(const q of [-1,1])b(-2.948+q*.811,2.578,-.756,.02,2.318,.02,steel,metal);
  for(let i=0;i<3;i++){
    const x=-3.468+.533*i,h=[.842,.528,1.014][i];
    emit('inSeat',x,2.577-h,-.766,.429,h+.02,.078,[jadeite,clay,cream][i],linen);
    for(const q of [-1,1]){
      b(x+q*.151,2.539,-.775,.027,.111,.112,oak);
      b(x,2.658-h+q*.031,-.711,.424,.015,.01,teal,linen);
    }
  }
  b(-3.997,1.293,-1.681,.052,.313,.211,steel,metal);
  lit(-3.962,1.479,-1.68,.023,.034,.159,aqua,1.43);
  f.mark('drying rail',-2.738,-.756,2.568);
}

// Services share the rear stack. Thin glazed splashback, stainless prep
// sink, induction ring under a vented hood and compact undercounter oven.
function galley(f,K){
  const {b,cyl,emit,lit}=K;
  b(-.184,.021,-6.047,2.681,.128,.58,ink,metal);
  b(-.187,.148,-6.047,2.757,.688,.663,jade);
  for(let j=0;j<4;j++){
    const x=-1.223+j*.687;
    if(j===2){
      b(x,.161,-5.698,.65,.663,.066,ink,metal);
      b(x,.211,-5.657,.541,.37,.019,slate,china);
      b(x,.676,-5.62,.454,.039,.064,steel,metal);
      lit(x+.104,.724,-5.661,.114,.054,.015,lemon,1.295);
    }else{
      b(x,.154,-5.699,.678,.678,.047,jadeite);
      b(x,.747,-5.659,.176,.027,.082,bronze,brass);
    }
  }
  b(-.185,.832,-6.03,2.794,.074,.77,cream,stone);
  b(-.195,.908,-6.347,2.835,1.283,.154,teal,tile|192);
  b(-.176,1.018,-6.261,2.795,.061,.019,ochre,china);
  b(-1.107,.904,-5.935,.719,.037,.47,steel,metal);
  b(-1.107,.941,-5.936,.635,.004,.39,slate,metal);
  cyl(-1.336,.905,-6.196,.034,.376,steel);
  b(-1.331,1.261,-6.066,.036,.033,.29,steel,metal);
  cyl(-1.33,1.182,-5.932,.048,.094,steel);
  // Wok and a riveted handle. A backsplash rail keeps the ladles
  // within reach of the hob, separate from the draining shelf.
  b(.135,.905,-5.989,.658,.036,.594,ink,metal);
  cyl(.135,.941,-5.999,.386,.013,steel);
  emit('inDish',.135,.956,-5.99,.436,.178,.436,ink,metal);
  b(-.195,1.084,-5.928,.337,.039,.058,walnut,wood,.244);
  b(.153,1.883,-6.026,.856,.161,.666,steel,metal);
  b(.152,2.044,-6.143,.393,1.073,.384,slate,metal);
  lit(.153,1.867,-5.814,.661,.022,.063,lamp,2.592);
  for(let j=0;j<6;j++)b(-.107+j*.104,1.875,-6.109,.048,.013,.335,ink,metal);
  b(-.828,1.64,-6.136,1.274,.042,.053,steel,metal);
  for(let i=0;i<4;i++){
    const x=-.763+i*.143;
    cyl(x,1.313,-6.127,.018,.341,i<2?bronze:steel);
    emit('inStool',x,1.202,-6.119,.117,.147,.043,i<2?honey:steel,i<2?wood:metal);
  }
  for(const [x,w] of [[-1.001,1.067],[.895,.599]]){
    b(x,1.865,-6.165,w,.822,.395,oak);
    for(const q of [-1,1]){
      b(x+q*w*.25,1.881,-5.953,w*.5-.017,.788,.037,honey);
      b(x+q*.057,1.952,-5.912,.025,.131,.044,bronze,brass);
    }
    lit(x,1.852,-6.07,w*.883,.018,.081,lamp,2.371);
  }
  // Lidded rice cooker, condiment jars, cup and narrow refrigerator.
  emit('inPot',.886,.908,-5.939,.339,.228,.339,porcelain,china);
  emit('inStool',.886,1.121,-5.939,.343,.076,.343,cream,china);
  b(.889,1.187,-5.939,.14,.044,.041,jade,metal);
  for(let i=0;i<2;i++)K.bottle(.556+i*.137,.908,-6.127,plum,.77+i*.16);
  K.mug(-.584,.909,-5.904,teal);
  b(1.478,.036,-6.031,.547,1.752,.732,steel,metal);
  for(const [y,h] of [[.045,.99],[1.059,.718]]){
    emit('inSeat',1.477,y,-5.617,.549,h,.124,cream,metal);
    b(1.307,y+.147,-5.532,.038,h*.622,.081,teal,metal);
  }
  b(1.552,1.244,-5.541,.168,.271,.013,paper,linen);
  b(1.559,1.478,-5.528,.071,.063,.023,rose,china);
  b(-.141,2.978,-4.907,2.418,.134,.187,jade,metal);
  lit(-.142,2.953,-4.906,2.231,.031,.115,cream,2.37);
  f.mark('kitchen',.136,-5.849,1.032);
  f.mark('washing sink',-1.112,-5.869,.944);
}

function bath(f,K){
  const {b,cyl,emit,lit}=K;
  b(-2.815,.019,-5.559,2.333,.043,1.687,jadeite,tile|128);
  b(-1.61,.021,-5.542,.118,3.109,1.767,plaster,tile);
  b(-2.813,.058,-6.385,2.286,2.24,.062,teal,tile|128);
  b(-3.551,.023,-4.72,.919,3.109,.106,teal,tile);
  b(-2.403,2.177,-4.72,1.362,.935,.107,jade,tile);
  for(let j=0;j<7;j++)b(-2.385,2.394+j*.086,-4.651,1.116,.044,.034,mist,metal);
  b(-1.689,.024,-4.723,.069,2.257,.204,walnut);
  b(-3.576,.069,-4.626,.841,2.108,.066,cocoa);
  for(const y of [.151,1.172])b(-3.568,y,-4.589,.671,.892,.028,jadeite,china);
  b(-3.263,.917,-4.55,.051,.291,.064,bronze,brass);
  // Shower mixer, wall riser and drain. Cistern and corner washbasin
  // stay on the same supply wall, with a raised sill facing the passage.
  b(-3.894,1.084,-5.421,.142,.123,.361,steel,metal);
  cyl(-3.88,1.193,-5.419,.029,1.026,steel);
  b(-3.724,2.181,-5.419,.359,.033,.037,steel,metal);
  cyl(-3.561,2.153,-5.417,.17,.041,steel);
  b(-3.779,.062,-5.402,.11,.008,1.093,steel,metal);
  b(-3.071,.064,-6.114,.466,.841,.244,porcelain,china);
  emit('inStool',-3.073,.066,-5.872,.414,.363,.578,porcelain,china);
  emit('inStool',-3.073,.422,-5.872,.428,.042,.605,cream,china);
  b(-2.122,.589,-6.154,.763,.274,.381,oak);
  emit('inDish',-2.152,.858,-6.099,.522,.127,.424,porcelain,china);
  cyl(-1.891,.867,-6.226,.022,.284,steel);
  b(-1.982,1.12,-6.216,.193,.038,.043,steel,metal);
  b(-2.163,1.22,-6.313,.721,.855,.065,walnut);
  b(-2.163,1.257,-6.276,.646,.778,.028,mist,metal);
  lit(-2.162,2.084,-6.242,.642,.048,.077,[.813,.971,1],2.147);
  f.mark('washroom',-2.184,-5.961,.878);
}

function bedroom(f,K){
  const {b,emit,lit}=K;
  // A sliding inner screen with a ventilating transom over the opening.
  // The headboard wall is shared with the galley.
  b(1.844,.02,-4.406,.142,3.093,4.035,oak);
  b(1.844,2.278,-1.254,.139,.842,2.281,cocoa);
  for(let i=0;i<10;i++)b(1.775,2.408,-2.278+i*.218,.055,.589,.046,oak);
  b(2.92,.021,-.139,2.165,3.104,.123,walnut);
  b(2.917,.724,-.059,1.783,2.097,.075,teal);
  for(let j=0;j<8;j++)b(1.772,.021,-2.447-j*.091,.136,2.267,.059,cocoa);
  for(let j=0;j<3;j++)b(2.314+j*.574,.025,-.211,.503,2.14,.087,oak);
  b(3.146,.072,-4.521,1.55,.289,2.263,walnut);
  emit('inSeat',3.146,.358,-4.521,1.562,.244,2.212,cream,linen);
  emit('inSeat',3.146,.578,-4.192,1.598,.131,1.664,teal,linen);
  emit('inSeat',3.146,.692,-4.902,1.557,.084,.291,jadeite,linen);
  emit('inSeat',3.146,.646,-3.772,1.632,.089,.489,ochre,linen);
  b(3.146,.02,-5.688,1.699,1.216,.108,honey);
  for(const q of [-1,1]){
    emit('inSeat',3.146+q*.378,.576,-5.303,.653,.157,.432,plaster,linen,q*.092);
    emit('inSeat',3.146+q*.398,.721,-5.269,.629,.124,.417,cream,linen,q*.094);
  }
  b(2.19,.637,-5.371,.463,.057,.491,oak);
  b(2.156,1.113,-5.616,.187,.229,.171,bronze,brass);
  emit('inShade',2.172,1.116,-5.446,.324,.271,.324,plum,metal);
  lit(2.172,1.118,-5.446,.311,.016,.311,lamp,2.099);
  // Narrow linen cupboard and a suitcase off the floor for dry storage.
  b(3.759,.029,-1.696,.447,2.381,1.829,jade);
  for(const z of [-2.126,-1.242]){
    b(3.517,.079,z,.049,2.267,.853,jadeite);
    b(3.468,.877,z,.075,.314,.032,bronze,brass);
  }
  emit('inSeat',3.697,2.41,-1.831,.49,.358,1.034,plum,linen);
  for(const z of [-2.157,-1.473])b(3.45,2.417,z,.028,.328,.039,bronze,brass);
  K.pendant(2.646,2.535,-2.312,4.345,1);
  // A full-depth storage coffer closes the gap behind the headboard.
  // Two old colour studies use the brushes of the workbench. The little
  // side fan is protected by a slotted face on a wall arm.
  b(3.056,.023,-6.066,1.871,1.129,.658,jade);
  b(3.051,1.15,-6.066,1.902,.077,.677,oak);
  for(let i=0;i<2;i++){
    const u=2.607+.825*i;
    b(u,1.546,-6.387,.73,1.012,.057,cocoa);
    b(u,1.58,-6.351,.673,.946,.023,paper,linen);
    emit('inBrush'+(i?'Hill':'North'),u,1.932,-6.328,.501,.471,.006,i?teal:rose,linen);
    for(let j=0;j<4;j++)b(u-.177+.118*j,1.689,-6.328,.101,.127,.012,
      (i?[teal,jade,green,jadeite]:[plum,rose,clay,ochre])[j],linen);
  }
  for(let i=0;i<3;i++)b(3.591,1.229+i*.057,-5.992,.401,.054,.279,
    [plum,cream,teal][i],linen,i*.05);
  K.bottle(2.662,1.227,-6.026,green,1.105);
  b(3.971,1.708,-4.204,.081,.499,.177,steel,metal);
  b(3.897,1.936,-4.202,.226,.061,.068,bronze,brass);
  emit('inSeat',3.807,1.776,-4.221,.218,.536,.529,jade,metal);
  emit('inSeat',3.683,1.815,-4.22,.045,.458,.471,jadeite,metal);
  for(let i=-3;i<=3;i++)b(3.654,2.043+i*.055,-4.221,.017,.023,.428-.016*i*i,slate,metal);
  b(2.019,1.161,-3.97,.217,.051,1.574,oak);
  for(let i=0;i<5;i++){
    const z=-4.581+i*.093;
    b(2.031,1.214,z,.216,.235+i*.014,.078,[cream,plum,teal,cocoa,clay][i],linen);
    b(2.144,1.36,z,.012,.025,.063,bronze,brass);
  }
  for(const z of [-4.523,-3.37])b(1.984,1.042,z,.117,.124,.047,steel,metal);
  for(let j=0;j<3;j++)b(3.142,.735,-3.893+j*.049,1.527,.007,.017,j%2?plum:cream,linen);
  f.mark('sleeping alcove',3.073,-4.57,.688);
}

function operator(f,K){
  const {b,emit,cyl,lit}=K;
  // A transfer opening between the transom mullions, within reach of the
  // desk. The landing tray projects beyond the sign and the old air unit.
  const x=.239;
  b(x,1.232,4.329,1.197,.046,.949,steel,metal);
  for(const u of [x-.536,x+.536]){
    b(u,1.287,4.582,.069,.124,.373,jade,metal);
    lit(u,1.404,4.571,.054,.016,.246,aqua,1.844);
  }
  b(x,1.279,4.379,.297,.157,.261,clay);
  b(x,1.426,4.376,.113,.017,.281,paper,linen);
  f.mark('delivery hatch',x,4.648,1.283);
  // The display arm leaves the centre of the writing table open.
  const seat=1.548;
  b(1.683,.736,3.581,2.986,.073,.863,oak);
  b(1.686,.683,3.617,2.779,.063,.452,slate,metal);
  for(const u of [.512,2.822]){
    b(u,.031,3.592,.111,.046,.687,steel,metal);
    b(u,.076,3.577,.102,.635,.12,jade,metal);
    b(u,.334,3.577,.116,.216,.149,bronze,brass);
  }
  signwriterDesk(f,K);
  signProof(f,K);
  for(let j=0;j<5;j++){
    const a=2*PI*j/5;
    b(seat+.137*sin(a),.117,2.601+.137*cos(a),.048,.038,.308,steel,metal,a);
    cyl(seat+.275*sin(a),.021,2.601+.275*cos(a),.068,.097,ink);
  }
  cyl(seat,.141,2.601,.091,.322,steel);
  emit('inSeat',seat,.454,2.601,.549,.121,.549,jade,linen);
  emit('inSeat',seat,.564,2.353,.538,.571,.107,teal,linen);
  for(const q of [-1,1]){
    b(seat+q*.285,.476,2.598,.033,.253,.053,steel,metal);
    b(seat+q*.285,.729,2.597,.078,.043,.291,ink,metal);
  }
  // Ventilated battery cabinet and replaceable packs, safely separated
  // from the wet counter and the open paint, on the desk return.
  b(3.628,.036,2.821,.673,1.843,1.603,slate,metal);
  for(let i=0;i<3;i++){
    const z=2.291+i*.531;
    b(3.279,.108,z,.077,1.683,.513,jade,metal);
    for(let j=0;j<5;j++)b(3.237,.296+j*.043,z,.014,.021,.34,ink,metal);
    for(const y of [.672,1.214]){
      b(3.218,y,z,.129,.314,.341,ink,metal);
      b(3.164,y+.049,z,.099,.223,.263,i===2?mist:slate,metal);
      lit(3.107,y+.196,z,.015,.016,.141,i===2?lemon:aqua,1.533);
    }
  }
  b(3.579,1.906,2.769,.796,.064,1.709,walnut);
  K.plant(3.557,1.969,2.364,1.083,blue);
  // Task light with a wide diffuser, paper log and spare cable reels.
  cyl(2.997,.812,3.754,.19,.056,bronze,brass);
  cyl(2.997,.856,3.754,.023,.851,steel);
  b(2.838,1.678,3.754,.339,.046,.041,steel,metal);
  emit('inShade',2.691,1.556,3.747,.251,.192,.251,plum,metal);
  lit(2.69,1.552,3.747,.183,.021,.168,lemon,2.522);
  for(let j=0;j<3;j++)b(2.758,.812+.022*j,3.865,.383,.021,.197,[ink,paper,clay][j],linen,j*.063);
  f.mark('workstation',seat,3.305,.866);
  f.mark('equipment locker',3.231,2.311,1.336);
}

function hall(f,K){
  const {b,emit,cyl,lit}=K;
  // Mail pocket, footwear ledge and a sample by the writing desk pay
  // the same colours back into the hall. Keep the centre of the floor free.
  b(1.668,.043,-4.414,.153,2.397,1.814,walnut);
  b(1.575,.662,-4.431,.074,1.654,1.601,teal);
  for(const y of [.165,.452]){
    b(1.469,y,-4.428,.477,.046,1.638,oak);
    for(let i=0;i<2;i++){
      const v=-4.83+i*.413;
      if(y>.3){
        b(1.376,y+.049,v,.224,.113,.298,clay);
        b(1.256,y+.065,v,.025,.046,.111,paper,linen);
      }else{
        for(const z of [v-.065,v+.065])emit('inSeat',1.411,y+.049,z,.298,.093,.114,i?jade:plum,linen);
      }
    }
  }
  for(let i=0;i<3;i++){
    const v=-4.953+.471*i;
    b(1.496,.842,v,.111,.246,.396,jade,metal);
    b(1.492,1.087,v,.069,.163,.347,i===1?plaster:paper,linen);
    b(1.43,1.024,v,.012,.031,.263,bronze,brass);
    b(1.537,1.48,v,.023,.479,.396,paper,linen);
    emit('inBrush'+['Hill','North','Enter'][i],1.519,1.552,v,.32,.347,.002,
      i===1?rose:blue,linen,-PI/2);
  }
  b(1.412,2.004,-4.474,.247,.087,1.429,slate,metal);
  lit(1.413,1.982,-4.472,.137,.026,1.367,lamp,2.07);
  // Cement-tile field at the entrance, inset into a darker border.
  b(-2.548,.019,landing,2.691,.007,1.374,slate,tile);
  for(let i=0;i<8;i++)for(let j=0;j<4;j++){
    const x=-3.678+.323*i,z=landing+(j-1.5)*.322;
    b(x,.026,z,.319,.006,.319,cream,tile);
    b(x,.032,z,.186,.005,.186,(i+j)%2?jade:clay,tile,PI/4);
    b(x,.037,z,.063,.003,.063,cream,tile);
  }
  b(-1.017,.05,3.901,.752,1.192,.273,cocoa);
  for(const y of [.104,.437,.777]){
    b(-1.017,y,3.741,.636,.239,.181,jadeite);
    b(-1.017,y+.11,3.631,.123,.038,.078,bronze,brass);
  }
  cyl(-1.021,1.241,3.917,.327,.127,bronze,brass);
  emit('cyl',-1.021,1.371,3.917,.285,.491,.285,lemon,7,0,2.265);
  cyl(-1.021,1.863,3.917,.315,.057,jade);
  for(let j=0;j<6;j++){
    const a=j*PI/3;
    cyl(-1.021+.144*sin(a),1.368,3.917+.144*cos(a),.011,.497,cocoa,wood);
  }
  f.mark('incoming mail',1.407,-4.443,1.1);
}
