// Folio. A public bindery with a caretaker's flat above the west park path.
// The rear of the commercial arcade faces the stair return. The pond lies
// through the larger windows on the right. +v opens to the existing path.
import {lay,MESH} from '../meshes.js';
import {roomEnvelope} from '../room-camera.js';
import {folioLaunch} from './folio-launch.js';
import {frame} from './room-sites.js';
import {register} from './property.js';
import {stairs} from './public-halls.js';
import {kit,wood,parquet,stone,metal,tile,china,brass,linen,shade,bronze,ink,blue,
  walnut,paper,steel,mist,porcelain,rust,honey,green,lamp} from './room-kit.js';
const {PI,sin,cos,hypot}=Math;
const U=3.26,R=6.243,side=5.22,end=4.31,entry=-.973,flight=-3.904,start=2.747,run=4.648,top=start-run;
const pale=[.602,.57,.477],chalk=[.875,.837,.724],granite=[.172,.179,.201],
 basalt=[.077,.081,.094],slate=[.085,.122,.153],copper=[.389,.205,.094],
 oak=[.464,.272,.132],birch=[.682,.478,.282],umber=[.283,.117,.048],
 oxblood=[.302,.037,.024],jade=[.019,.186,.151],indigo=[.068,.109,.216],
 fabric=[.204,.281,.298],marigold=[.777,.409,.075],mulberry=[.38,.086,.138],
 peat=[.051,.037,.026],leaf=[.113,.218,.091];

// Hangul 제본 (bookbinding). Extrude the simple strokes once for both
// faces of the hanging blade and the smaller brass impression at the desk.
function binderySeal(){
  if(MESH.inBindery)return;
  const strokes=[];
  function line(u,y,v,h,d=.031){
    const x=v-u,z=h-y,L=hypot(x,z),a=d*z/L,b=-d*x/L;
    const p=(s,q)=>[u+a*s-.5,y+b*s,q],r=(s,q)=>[v+a*s-.5,h+b*s,q];
    const face=(A,B,C,D,N)=>strokes.push({P:[A,B,C,D],N:Array(4).fill(N)});
    face(p(1,.5),r(1,.5),r(-1,.5),p(-1,.5),[0,0,1]);
    face(r(1,-.5),p(1,-.5),p(-1,-.5),r(-1,-.5),[0,0,-1]);
    for(const s of [-1,1]){
      face(p(s,-.5*s),r(s,-.5*s),r(s,.5*s),p(s,.5*s),[s*z/L,-s*x/L,0]);
      const cap=s>0?r:p;
      face(cap(1,.5*s),cap(1,-.5*s),cap(-1,-.5*s),cap(-1,.5*s),[s*x/L,s*z/L,0]);
    }
  }
  line(.099,.925,.465,.925);
  line(.298,.929,.294,.776);
  line(.294,.787,.096,.627);
  line(.29,.786,.47,.638);
  line(.437,.797,.668,.797);
  line(.644,.573,.644,.967);
  line(.853,.545,.853,.985);
  line(.264,.486,.264,.344);
  line(.739,.485,.739,.345);
  line(.276,.423,.741,.423,.023);
  line(.236,.343,.767,.343,.023);
  line(.494,.339,.494,.249);
  line(.105,.239,.898,.239,.025);
  line(.244,.154,.244,.043);
  line(.213,.046,.817,.046,.024);
  lay('inBindery',strokes);
}

// Horizontal runs take clear jamb and head coordinates. Edges, mullions
// and sills are shared by the interior and exterior, including both returns.
function wall(K,y,axis,q,apertures){
  const {b}=K,L=axis?end:side-.226,D=axis?side-.113:end-.113;
  const height=y?R-U:U-.192,clad=y?slate:granite;
  function rect(u,k,w,h,d,c,m=stone,o=0){
    if(w<.001||h<.001)return;
    const t=q*(D+o);
    b(axis?t:u,y+k,axis?u:t,axis?d:w,h,axis?w:d,c,m);
  }
  let cursor=-L;
  const pier=(a,h,s,r)=>{
    rect((a+h)/2,s,h-a,r,.226,clad);
    rect((a+h)/2,s+.002,h-a-.006,r-.004,.03,pale,stone,-.115);
  };
  for(const [a,d,lo,hi,count] of apertures){
    const width=d-a,mid=(a+d)/2;
    pier(cursor,a,0,height);pier(a,d,0,lo);pier(a,d,hi,height-hi);
    cursor=d;
    for(const e of [a,d])rect(e,lo,.082,hi-lo,.271,ink,metal);
    rect(mid,hi-.047,width,.069,.284,ink,metal);
    if(lo){
      rect(mid,lo-.027,width,.063,.282,ink,metal);
      rect(mid,lo-.074,width+.207,.071,.393,y?mist:basalt,stone,.013);
      const bar=hi-.324;
      rect(mid,bar,width,.041,.076,steel,metal);
      for(let i=1;i<count;i++)rect(a+width*i/count,lo,.049,hi-lo,.093,ink,metal);
      // Slatted privacy blinds on the apartment's street return.
      if(y&&axis===0&&q===1&&a<0)for(let j=0;j<6;j++)
        rect(mid,hi-.109-j*.081,width-.086,.064,.076,oak,wood,-.14);
    }
  }
  pier(cursor,L,0,height);
}

function shell(f,K){
  const {b,lit,emit,cyl}=K;
  b(0,-.685,0,10.44,.685,8.62,[.295,.284,.255],tile|64);
  // Flight and landing are a true void through the upper slab.
  b(1.237,U-.192,0,7.966,.192,8.62,birch,parquet);
  b(flight-.079,U-.192,(top-end)/2,2.474,.192,end+top,basalt,tile);
  b(flight-.079,U-.192,(start+end)/2,2.474,.192,end-start,basalt,tile);
  b(-2.743,0,0,.162,U,8.184,pale,stone);
  b(-2.743,U,1.146,.162,R-U,5.884,pale,stone);
  b(-2.743,U+2.424,-2.943,.162,R-U-2.424,2.296,pale,stone);
  stairs(f,K,flight,0,start,2.006,U,run,-1);
  wall(K,0,0,1,[[-4.865,-2.937,0,2.389],[-1.934,-.012,0,2.52],[.437,4.566,.484,2.524,4]]);
  wall(K,0,0,-1,[[-2.215,.756,1.394,2.49,3],[2.017,4.529,1.736,2.49,2]]);
  wall(K,0,1,1,[[-3.685,-1.026,.972,2.51,3],[-.496,3.559,1.243,2.51,4]]);
  wall(K,0,1,-1,[[-3.251,-1.444,1.509,2.663,2],[.538,2.948,1.785,2.662,2]]);
  wall(K,U,0,1,[[-4.728,-3.06,1.201,2.463,2],[-2.289,-.272,1.244,2.464,2],
    [.529,2.459,.836,2.464,2],[3.303,4.631,.816,2.464,1]]);
  wall(K,U,0,-1,[[-4.621,-3.006,.843,2.399,2],[-.863,.683,1.264,2.384,2],
    [1.966,4.54,.621,2.399,3]]);
  wall(K,U,1,1,[[-3.716,-.624,.715,2.484,3],[-.316,3.72,.722,2.484,4]]);
  wall(K,U,1,-1,[[-3.699,-2.483,.881,2.343,1],[-1.813,-.474,1.046,2.351,2],
    [.971,3.499,.852,2.326,3]]);
  // Long stone drips frame the darker domestic return. The canopy covers
  // parcels and the private shoe step without covering the crossing lamp.
  for(const q of [-1,1]){
    b(0,U-.201,q*4.326,10.641,.297,.197,basalt,stone);
    b(q*5.237,U-.201,0,.188,.297,8.469,basalt,stone);
    b(q*5.238,R+.181,0,.169,.383,8.688,slate,metal);
    b(q*5.238,R+.561,0,.211,.046,8.739,mist,metal);
    b(0,R+.181,q*4.227,10.315,.383,.169,slate,metal);
    b(0,R+.561,q*4.227,10.365,.046,.211,mist,metal);
  }
  b(0,R,0,10.612,.188,8.69,granite,stone);
  for(const x of [-2.513,.109,2.827,4.871]){
    for(let i=-1;i<=1;i++)b(x+i*.106,U+.09,4.344,.068,R-U-.067,.107,steel,metal);
  }
  b(0,2.818,4.906,10.393,.154,1.389,slate,metal);
  b(0,2.803,5.594,10.432,.207,.076,copper,brass);
  for(let i=0;i<6;i++){
    const x=-4.9+1.961*i;
    b(x,2.668,4.894,.083,.157,1.29,basalt,metal);
    if(i<5)lit(x+.982,2.799,5.34,1.352,.025,.064,lamp,2.247);
  }
  // Front walk. Existing park path y=10.174, high point under slab 10.288.
  // Two ramps allow a service trolley to miss the existing marker light.
  b(0,-.449,4.579,10.437,.448,.542,granite,stone);
  for(const [x,w] of [[flight,1.864],[entry,2.413]]){
    b(x,-.59,5.755,w-.022,.379,1.818,basalt,stone);
    emit('inRamp',x,-.212,5.824,w,.212,1.957,granite,stone);
    b(x,-.011,4.269,w,.019,.184,bronze,brass);
  }
  for(const x of [-5.057,4.991]){
    cyl(x,.016,4.441,.097,R+.376,steel);
    for(let j=0;j<4;j++)b(x,.253+1.934*j,4.39,.146,.044,.226,basalt,metal);
  }
  b(2.827,3.762,4.771,.083,.083,1.097,bronze,brass);
  b(2.827,5.462,4.771,.083,.083,1.097,bronze,brass);
  b(2.827,3.585,5.227,.153,2.098,.907,oxblood,metal);
  for(const q of [-1,1]){
    b(2.827,4.621+.943*q,5.227,.163,.029,.883,copper,brass);
    emit('inBindery',2.827+q*.081,3.898,5.222,.705,1.407,.022,chalk,china,q*PI/2);
  }
  b(-2.322,.023,4.35,.467,2.719,.186,oak);
  for(let i=-1;i<=1;i++)b(-2.322+i*.123,.036,4.447,.057,2.684,.043,umber);
  b(-2.322,1.426,4.493,.47,.822,.086,oxblood,metal);
  emit('inBindery',-2.322,1.509,4.547,.339,.639,.024,paper,china);
  b(flight,2.438,4.382,1.993,.211,.143,ink,metal);
  lit(flight,2.417,4.433,.821,.029,.083,lamp,2.372);
  // A rain garden catches runoff at the book window. The bench and
  // planter share the same plinth, off both ramps and the pedestrian path.
  b(2.749,-.683,5.281,4.626,.709,.859,basalt,stone);
  b(2.749,.025,5.282,4.689,.078,.905,granite,stone);
  for(let j=0;j<5;j++)b(1.592,.103,5.051+j*.109,2.17,.062,.099,oak);
  b(3.936,.103,5.271,2.205,.161,.843,slate,metal);
  b(3.936,.264,5.271,2.139,.023,.786,peat,stone);
  for(let j=0;j<8;j++){
    const u=3.067+.251*j,v=5.282+.137*cos(j*3.14);
    for(let k=0;k<5;k++){
      const a=k*1.257+j*2.41,l=.341+.096*((j+k*2)%3);
      emit('inBlade',u+sin(a)*.123,.284,v+cos(a)*.123,.136,l,.309,k%2?green:leaf,8192+15,a);
    }
  }
}

function visits(w,f){
  f.route=[[entry,7.96],[entry,5.043],[entry,3.318],[entry,1.58],[entry,-2.185]];
  f.upperFloor=U;
  f.upperRoute=[[flight,7.96,0],[flight,start,0],[flight,top,U],[flight,-2.692,U],
    [-2.657,-2.648,U],[-1.879,-2.559,U],[.228,-2.474,U],[.291,-.327,U],[1.328,.36,U],[2.153,1.729,U]];
  const views={
    rwinside:[3.967,3.164,4.83,180,14,67],
    rwpad:[3.967,5.157,4.76,180,5,82],
    rwhood:[5.41,7.936,5.052,27,8,57],
    rwlip:[3.967,3.717,4.928,180,26,55],
    folio:[entry,7.96,1.65,0,-7,77],
    bindery:[entry,3.31,1.536,-23,7,81],
    presses:[.337,-2.185,1.559,-84,7,56],
    entryhall:[flight,7.96,1.65,0,-7,71],
    windowdesk:[2.153,1.729,U+1.65,-90,12,76],
    desk:[2.68,1.717,U+1.443,-90,11,56],
    folioflat:[1.532,.227,U+1.534,-16,11,84],
    ondol:[1.668,2.291,U+1.461,87,10,72],
    paperlane:[-10.132,11.73,2.05,-41,-6.7,59],
    pondfront:[17.98,15.95,3.02,48.55,-5,52],
    parkroof:[32.38,49.15,32.12,33.9,25,54]
  };
  f.looks=[];
  for(const [key,[u,v,h,yaw,pitch,fov]] of Object.entries(views)){
    const [x,z]=f.at(u,v);
    const shot=w.shotsExtra[key]={x,z,y:f.y+h,yaw:180+yaw,pitch,fov,dist:0,mood:'day',indoor:true};
    w.walkSpots.push(shot);
    if(!f.keys.includes(key))f.looks.push({id:key,key,label:({rwinside:'Launch window',rwpad:'Parcel tray',rwhood:'Rain hood',rwlip:'Launch guides'})[key]});
  }
}

export function monumentHome(w,batches,startIndex){
  const f=frame(-75.62,10.38,6791.15,PI);
  const S={biome:'monument',type:'home',flip:1,variant:1,offset:entry,accent:jade,
    wall:pale,H:R,frontEdge:4.068};
  Object.assign(f,{type:'home',title:'Folio · Park bindery',layout:'upper flat over a bindery',
    volume:{center:0,w:2*side,H:R+.827,back:-end},keys:['folio','bindery','presses']});
  register(f,'monument',f.title,S);
  f.property.housing=['Caretaker flat','Rent'];
  f.property.note='Ledger conservation below · pond-facing desk above';
  const K=kit(f,1,S);
  binderySeal();
  shell(f,K);
  plantRoom(K);
  workshop(f,K);
  flat(f,K);
  folioLaunch(K,f);
  // Extend the indoor near-plane envelope to the tip of the window shelf.
  const prior=w.cameraRadius,clip=roomEnvelope(f,10.74,11.68,R);
  w.cameraRadius=p=>Math.min(clip(p),prior?.(p)??.72);
  function lights(y,target){
    for(const u of [-1.407,3.263])for(const v of [-2.154,2.274]){
      const clean=v<0&&!y;
      target.point(u,y+2.627,v,5.421,clean?[.843,.918,1]:[1,.784,.566],y?2.597:3.216);
    }
    return new Float32Array(target.lamps);
  }
  f.lights=lights(0,K);
  (w.lampZones??=[]).push({x:f.x,y:f.y+U,z:f.z,volume:f.volume,local:f.local,
    lights:lights(U,kit(f,2,S))});
  visits(w,f);
  delete f.mark;
  w.places.push([f.title,...f.at(entry,4.953),'folio']);
  w.interiors.push(f);
  for(const {mesh,near,rows} of K.groups.values()){
    w.draws.push({mesh,near,first:startIndex/12,count:rows.length/12,x:f.x,y:f.y+2,z:f.z,r:10,tenant:true});
    batches.push(rows);startIndex+=rows.length;
  }
  return startIndex;
}

// A hardwood standing press. The crosshead, handwheel, threaded spindle,
// follower and cauls are centred over the actual stack of ledger sections.
function screw(){
  if(MESH.inFolioThread)return;
  const F=[],sides=11,count=7*sides;
  const at=(j,r,h)=>[r*sin(j*2*PI/sides),.076+j/(count+11)+h,r*cos(j*2*PI/sides)];
  for(let i=0;i<count;i++)for(const s of [-1,1]){
    const p=at(i,.497,0),q=at(i+1,.497,0),u=at(i,.371,s*.055),v=at(i+1,.371,s*.055);
    const normal=j=>[.447*sin(j*2*PI/sides),.894*s,.447*cos(j*2*PI/sides)];
    const n=normal(i),m=normal(i+1);
    F.push({P:s>0?[p,q,v,u]:[u,v,q,p],N:[n,m,m,n]});
  }
  lay('inFolioThread',F);
}
function press(f,K,x,z){
  const a=-1.188;
  const X=(u,v)=>x+(u-x)*cos(a)+(v-z)*sin(a),Z=(u,v)=>z+(v-z)*cos(a)-(u-x)*sin(a);
  function emit(mesh,u,y,v,w,h,d,c,m,r=0){
    K.emit(mesh,X(u,v),y,Z(u,v),w,h,d,c,m,r+a);
  }
  const b=(...args)=>emit('box',...args);
  const cyl=(u,y,v,...args)=>K.cyl(X(u,v),y,Z(u,v),...args);
  screw();
  for(const q of [-1,1]){
    const u=x+.62*q;
    b(u,.009,z,.264,.138,1.229,walnut);
    b(u,.144,z,.191,2.368,.279,umber);
    for(const h of [.226,.674,2.159,2.373]){
      b(u,h,z,.198,.076,.297,copper,brass);
      b(u,h+.011,z+.151,.052,.052,.024,steel,metal);
    }
    b(x,.661,z+.326*q,1.491,.184,.115,walnut);
    b(x,.194,z+.252*q,1.355,.103,.082,oak);
  }
  b(x,.829,z,1.466,.092,.901,oak);
  b(x,.288,z,1.191,.042,.602,walnut);
  for(let k=0;k<4;k++)b(x,.328+k*.061,z,.814,.059,.572,k%2?oak:birch,wood,k*.023);
  b(x,2.034,z,1.543,.382,.303,umber);
  b(x,2.064,z+.157,.694,.23,.034,walnut);
  emit('inBindery',x,2.079,z+.184,.124,.201,.014,bronze,brass);
  b(x,1.952,z,.261,.133,.216,jade,metal);
  cyl(x,1.343,z,.074,.702,steel);
  emit('inFolioThread',x,1.546,z,.106,.443,.106,bronze,brass);
  emit('inHoop',x,1.548,z,.877,.065,.877,jade,metal);
  for(let k=0;k<3;k++)b(x,1.565,z,.041,.033,.852,jade,metal,k*PI/3);
  cyl(x,1.528,z,.167,.117,jade);
  cyl(x+.416,1.573,z,.047,.118,bronze,brass);
  cyl(x+.416,1.689,z,.068,.132,walnut,wood);
  cyl(x,1.394,z,.211,.068,jade);
  b(x,1.32,z,.897,.079,.56,ink,metal);
  for(let i=0;i<4;i++){
    const h=.919+i*.1;
    b(x,h,z,.813,.032,.542,oak);
    for(let q of [-1,1]){
      const u=x+q*.173;
      b(u,h+.032,z,.304,.068,.445,i===0?paper:chalk,linen);
      b(u,h+.058,z+.224,.306,.004,.005,umber,linen);
    }
  }
  b(x,2.813,z-.267,1.394,.064,.184,steel,metal);
  K.b(X(x,z-.267),2.801,Z(x,z-.267),1.305,.022,.132,[.869,.956,1],7,a,3.416,190);
  for(const s of [-1,1])b(x+.531*s,2.856,z-.267,.026,.218,.025,steel,metal);
  f.mark('ledger press',X(x,z+.428),Z(x,z+.428),1.139);
}

function stitches(f,K){
  const {b,cyl,emit,lit}=K,x=1.393,z=-.576;
  for(const q of [-1,1]){
    b(x+q*.878,0,z,.073,.853,.871,walnut);
    b(x+q*.878,.069,z,.174,.078,1.037,umber);
  }
  b(x,.236,z,1.741,.116,.086,walnut);
  b(x,.842,z,2.119,.076,1.026,oak);
  b(x,.918,z,.953,.038,.704,birch);
  for(const q of [-1,1]){
    cyl(x+.406*q,.955,z,.032,.644,walnut,wood);
    cyl(x+.406*q,1.484,z,.058,.039,bronze,brass);
  }
  b(x,1.44,z,.919,.049,.053,oak);
  for(let i=-2;i<=2;i++)b(x+.126*i,.957,z,.006,.502,.009,paper,linen);
  for(let i=0;i<6;i++){
    const y=.959+i*.022;
    b(x,y,z+.136,.662,.021,.261,i===0?oxblood:i%2?paper:chalk,linen,i*.003);
    for(let k=-2;k<=2;k++)b(x+.126*k,y,z+.005,.016,.016,.012,marigold,linen);
  }
  for(let j=0;j<4;j++){
    const u=x-.677-.146*(j%2),v=z+.058-.182*(j>>1);
    cyl(u,.921,v,.074,.184,birch);
    cyl(u,.938,v,.101,.139,[rust,indigo,paper,jade][j],linen);
  }
  b(x+.663,.918,z+.195,.303,.038,.452,oxblood,linen,.152);
  b(x+.666,.956,z+.168,.157,.006,.098,bronze,brass,.152);
  K.stool(x,z-1.027,.48);
  b(x,2.317,z,1.583,.119,.231,slate,metal);
  lit(x,2.306,z,1.441,.019,.183,lamp,2.434);
  for(const s of [-1,1])b(x+s*.617,2.425,z,.014,.65,.014,ink,metal);
  f.mark('sewing frame',x,z+.372,1.061);
}

function folios({b},x,y,z,count){
  for(let j=0;j<count;j++){
    const t=y+j*.068,a=.061*sin(71*x+j*7.2),tint=[jade,indigo,umber,oxblood,marigold][j%5];
    b(x,t,z,.395,.068,.304,tint,linen,a);
    b(x+.012,t+.009,z+.011,.373,.049,.294,paper,linen,a);
  }
}

function workshop(f,K){
  const {b,cyl,emit,lit}=K;
  press(f,K,3.647,-2.634);
  stitches(f,K);
  // Slotted drawers of sheet stock along the back wall. A pile of folded
  // signatures, waste trimmings and two gauged sample strips sit on top.
  b(-.195,.027,-3.673,4.609,.897,.789,slate,metal);
  for(let i=0;i<3;i++){
    const x=-1.728+i*1.52;
    for(let j=0;j<6;j++){
      const y=.123+j*.129;
      b(x,y,-3.264,1.494,.116,.037,steel,metal);
      for(const q of [-1,1])b(x+.42*q,y+.063,-3.224,.19,.026,.057,bronze,brass);
      b(x,y+.034,-3.244,.183,.052,.007,paper,linen);
    }
    b(x,.921,-3.647,1.526,.049,.887,oak);
    if(i===0)folios(K,x,.97,-3.636,5);
    else for(let k=0;k<=i;k++)b(x+i*.011,.968+k*.046,-3.679,1.079,.044,.631,k%2?clayStock:paper,linen,.029*k);
  }
  f.mark('flat paper drawers',-.196,-3.196,.961);
  // The handover counter leads from finished work to the ticket rail.
  b(.798,.017,2.468,1.283,.83,2.451,jade);
  b(.788,.848,2.467,1.391,.076,2.542,birch);
  for(let i=0;i<14;i++)b(.137,.103,1.391+i*.164,.062,.719,.063,walnut);
  b(.797,.291,3.702,1.256,.487,.048,umber);
  emit('inBindery',.796,.338,3.749,.215,.393,.025,bronze,brass);
  folios(K,.671,.924,2.962,3);
  b(.715,.924,2.166,.571,.016,.449,slate,linen);
  b(.731,.941,2.173,.337,.014,.377,paper,linen,-.074);
  for(let k=0;k<5;k++)b(.746,.956,2.243-k*.047,.201,.005,.013,ink,linen);
  b(.475,.941,2.159,.022,.023,.333,bronze,brass,.081);
  b(1.006,.924,1.639,.415,.04,.316,ink,metal);
  b(1.009,.959,1.604,.089,.233,.109,steel,metal);
  b(1.009,1.051,1.592,.496,.314,.064,ink,metal);
  lit(1.009,1.069,1.626,.461,.269,.011,[.109,.299,.266],1.543);
  f.mark('intake and collection',.184,2.163,.928);
  display(f,K);
}
const clayStock=[.536,.277,.119];

function display(f,K){
  const {b,emit,lit,cyl}=K;
  // Open books in the low window recess, the cover cloth display behind.
  b(3.26,.023,3.696,2.988,.719,.744,basalt,metal);
  b(3.26,.742,3.696,3.012,.053,.781,oak);
  for(let j=0;j<7;j++){
    const x=2.061+j*.394,colour=[indigo,jade,oxblood,umber,marigold,green,slate][j],h=.48+.069*(j%3);
    b(x,.795,3.695,.31,h,.108,colour,linen);
    b(x,.804,3.696,.284,h-.018,.117,shade(colour,1.23),linen);
    b(x-.073,.795+h*.54,3.756,.089,.191,.008,paper,linen);
    b(x-.1,.811+h*.54,3.763,.014,.153,.008,walnut,linen);
    for(let k=0;k<3;k++)b(x+.122,.863+k*h*.327,3.757,.047,.015,.012,bronze,brass);
  }
  for(let j=0;j<3;j++){
    const y=.311+j*.297;
    b(4.668,y,.708,.611,.056,3.109,oak);
    for(let k=0;k<4;k++){
      const z=-.421+k*.757;
      b(4.663,y+.058,z,.53,.219,.681,j%2?walnut:slate);
      b(4.392,y+.147,z,.015,.063,.171,paper,linen);
    }
  }
  for(const z of [-.812,2.222])b(4.659,.013,z,.647,1.15,.068,walnut);
  for(let j=0;j<7;j++)cyl(4.666,.961,1.967-j*.233,.152,.547+.124*(j%4),[oxblood,paper,walnut,jade,indigo,birch,marigold][j],linen);
  lit(3.221,2.773,3.431,2.579,.028,.072,lamp,2.316);
  b(3.221,2.799,3.431,2.651,.105,.149,metalShade,metal);
  for(const q of [-1,1])b(3.221+q*1.061,2.903,3.431,.027,.166,.029,steel,metal);
  f.mark('book cloth',4.377,1.39,1.152);
}
const metalShade=[.1,.092,.074];

function plantRoom({b,cyl,emit,lit}){
  // Rain screen, recessed parcel door and ribbed service return below a
  // dark gravel roof with duct caps, compressor cages and paired drains.
  for(let i=0;i<15;i++){
    const z=3.807-i*.537;
    b(-5.244,.182,z,.079,1.239,.043,basalt,stone);
  }
  b(-5.26,.087,0,.102,.155,8.598,basalt,stone);
  b(-5.255,1.396,0,.093,.113,8.544,slate,metal);
  b(-5.24,1.47,-.473,.057,1.121,1.864,basalt,metal);
  for(let j=0;j<8;j++)b(-5.275,1.536+.13*j,-.473,.058,.064,1.702,steel,metal);
  for(let s of [-1,1])b(-5.328,1.573,-.473+s*.741,.068,.945,.074,ink,metal);
  b(-5.22,U+.847,-3.129,.349,.698,.993,ink,metal);
  for(const q of [-1,1]){
    b(-5.22+q*.191,U+.889,-3.129,.061,.596,.891,slate,metal);
    b(-5.22+q*.233,U+1.285,-3.129,.048,.049,.342,copper,brass);
  }
  b(-5.659,U+.806,-3.129,.85,.061,1.076,steel,metal);
  for(const z of [-3.462,-2.796])b(-5.465,U+.627,z,.603,.181,.062,ink,metal);
  lit(-5.461,U+1.338,-2.812,.027,.039,.048,[.129,.915,.599],1.739);
  for(const q of [-1,1]){
    const z=1.373*q;
    b(-3.633,R+.193,z,1.518,.163,1.262,basalt,stone);
    b(-3.633,R+.355,z,1.461,.921,1.163,steel,metal);
    cyl(-3.633,R+1.276,z,.952,.022,ink);
    for(let j=-4;j<=4;j++)b(-3.633+j*.089,R+1.296,z,.024,.021,.768-.025*Math.abs(j),mist,metal);
    for(let j=0;j<8;j++)b(-3.633,R+.421+j*.105,z+.586,1.133,.041,.029,ink,metal);
    b(-2.161,R+.261,z,1.536,.223,.351,mist,metal);
    b(-1.436,R+.176,z,.397,.284,.391,steel,metal);
    for(let j=0;j<3;j++){
      const x=.373+1.527*j;
      b(x,R+.197,z,1.413,.217,1.941,steel,metal);
      b(x,R+.408,z,1.347,.023,1.847,slate,china);
      for(let i=0;i<5;i++)b(x,R+.43,z-.62+.311*i,1.345,.005,.016,mist,metal);
    }
  }
  // A shallow slat wall stores paper samples away from the rainy glazing.
  b(-2.593,.706,.19,.124,1.835,4.479,walnut);
  for(let j=0;j<8;j++)b(-2.509,.759+j*.238,.19,.095,.036,4.397,oak);
  for(let j=0;j<7;j++){
    const z=1.876-j*.554;
    b(-2.412,1.387,z,.039,.887,.448,ink,metal);
    for(let k=0;k<4;k++){
      const c=[jade,oxblood,marigold,indigo,umber,mist,honey][j];
      b(-2.382+k*.009,1.427+k*.151,z,.015,.267,.404,shade(c,.69+k*.142),linen);
    }
    b(-2.371,2.233,z,.097,.08,.129,bronze,brass);
    b(-2.382,1.181,z,.018,.117,.218,paper,linen);
  }
  b(-2.414,2.471,.19,.341,.079,4.512,slate,metal);
  lit(-2.326,2.457,.19,.093,.023,4.317,lamp,2.229);
}

function kitchen(f,K){
  const {b,cyl,emit,lit}=K;
  // One undercounter washer and a two-ring hob share a plumbed working
  // run. Cabinet widths are multiples of 600 mm. A tall fridge caps the row.
  const z=-3.745;
  b(.296,U+.791,-4.052,2.997,.459,.054,[.368,.409,.381],tile);
  b(.302,U,z,2.977,.096,.486,basalt,metal);
  for(let j=0;j<5;j++){
    const x=-.898+j*.6;
    b(x,U+.092,z,.594,.764,.587,j===0?chalk:oak,j===0?metal:wood);
    if(!j){
      emit('disc',x,U+.167,-3.437,.443,.443,.037,steel,metal);
      emit('disc',x,U+.212,-3.422,.353,.353,.046,ink,china);
      b(x,U+.713,-3.44,.498,.074,.027,slate,metal);
      lit(x+.11,U+.739,-3.422,.161,.021,.013,[.456,.814,.793],1.322);
    }else{
      b(x,U+.118,-3.436,.568,.708,.032,birch);
      b(x,U+.73,-3.404,.244,.027,.047,bronze,brass);
    }
  }
  // Keep the high window open above the sink. Only the return is deep enough
  // for a plate shelf and task light.
  for(let i=0;i<2;i++){
    const h=U+1.427+i*.384;
    b(-1.046,h,-3.929,.293,.039,.315,birch);
    for(let k=0;k<3;k++)cyl(-1.046,h+.041+k*.029,-3.926,.206,.028,k?paper:jade,china);
  }
  b(.302,U+.854,z,3.063,.057,.665,chalk,stone);
  b(.01,U+.903,z,.726,.032,.491,steel,metal);
  b(.01,U+.932,z,.624,.009,.393,slate,metal);
  cyl(-.277,U+.937,-3.941,.033,.351,mist);
  b(-.165,U+1.266,-3.941,.259,.032,.037,mist,metal);
  cyl(-.046,U+1.209,-3.941,.035,.062,mist);
  b(1.17,U+.909,z,.839,.022,.52,ink,metal);
  for(let i=0;i<2;i++){
    cyl(.984+i*.376,U+.931,z,.284,.018,steel);
    cyl(.984+i*.376,U+.949,z,.247,.005,ink);
  }
  cyl(1.359,U+.952,z,.227,.119,jade,china);
  cyl(1.359,U+1.072,z,.249,.031,copper,brass);
  cyl(1.359,U+1.103,z,.061,.028,walnut,wood);
  b(1.208,U+1.713,z,.85,.116,.586,slate,metal);
  b(1.193,U+1.822,-3.867,.338,R-U-1.822,.332,steel,metal);
  lit(1.208,U+1.697,-3.623,.749,.023,.074,lamp,2.326);
  b(-1.559,U,-3.795,.681,1.921,.551,mist,metal);
  for(const [y,h] of [[.083,.594],[.69,1.184]]){
    b(-1.559,U+y,-3.498,.68,h,.051,porcelain,metal);
    b(-1.829,U+y+.083,-3.457,.039,h*.62,.062,steel,metal);
  }
  f.mark('tea kitchen',.282,-3.382,U+.911);
}

function living(K){
  const {b,cyl,emit,lit}=K;
  const x=3.114,z=-1.873;
  // A low window seat wraps the pond corner. A book is open on the tea
  // table under a paper lantern. The aisle to the desk stays to its left.
  for(const [a,d,w,l] of [[3.477,-3.411,2.88,1.044],[4.373,-1.76,1.079,2.278]]){
    b(a,U+.016,d,w,.293,l,oak);
    emit('inSeat',a,U+.312,d,w-.067,.179,l-.066,paper,linen);
  }
  for(let j=0;j<3;j++)emit('inPillow',2.56+j*.857,U+.458,-3.713,.81,.454,.296,fabric,linen,j*.01);
  for(let j=0;j<2;j++)emit('inPillow',4.684,U+.457,-2.31+j*1.051,.274,.47,.98,fabric,linen);
  emit('inPillow',2.307,U+.482,-3.394,.433,.418,.269,oxblood,linen,.319);
  emit('inPillow',4.241,U+.482,-1.117,.288,.392,.473,marigold,linen,-.493);
  b(x,U+.001,z,1.661,.012,1.936,indigo,linen);
  for(const q of [-1,1])for(let j=0;j<4;j++)
    b(x,U+.013,z+q*(.917-j*.051),1.641,.006,.034,j===1?marigold:paper,linen);
  cyl(x,U+.019,z,.479,.049,walnut,wood);
  cyl(x,U+.069,z,.109,.345,bronze,brass);
  cyl(x,U+.411,z,.89,.067,oak,wood);
  b(x,U+.478,z-.077,.493,.036,.302,oxblood,linen);
  for(const q of [-1,1]){
    b(x+.119*q,U+.512,z-.077,.228,.019,.285,chalk,linen);
    for(let i=0;i<6;i++)b(x+.119*q,U+.532,z-.182+.031*i,.17,.002,.012,granite,linen);
  }
  K.mug(x+.149,U+.477,z+.189,jade);
  cyl(x,U+2.247,z,.017,.747,ink);
  emit('inShade',x,U+2.019,z,.629,.316,.629,paper,linen);
  lit(x,U+2.006,z,.397,.033,.374,lamp,3.368);
}

function sleep(f,K){
  const {b,cyl,lit,emit}=K,x=-1.412,z=2.481;
  // Warm timber platform with a recessed, low mattress in the front room.
  // A translucent screen stacks to one side of the opening to the study.
  b(-1.098,U,.729,3.188,R-U,.117,pale,stone);
  b(.436,U,.939,.149,R-U,.502,pale,stone);
  b(.436,U,3.876,.149,R-U,.444,pale,stone);
  b(.436,U+2.196,2.422,.149,R-U-2.196,2.47,pale,stone);
  b(.441,U+2.134,2.421,.19,.094,2.619,walnut);
  for(const q of [-1,1]){
    const v=q<0?1.419:3.529;
    b(.391,U+.055,v,.053,2.086,.581,paper,linen);
    for(const i of [-1,0,1])b(.427,U+.051,v+i*.269,.027,2.097,.027,oak);
    for(let i=0;i<6;i++)b(.428,U+.102+i*.391,v,.031,.026,.563,oak);
  }
  b(x,U+.004,z,2.357,.162,1.821,birch);
  b(x,U+.166,z,2.206,.036,1.7,walnut);
  emit('inSeat',x,U+.194,z,2.062,.193,1.569,chalk,linen);
  emit('inSeat',x+.245,U+.361,z,1.576,.156,1.614,fabric,linen);
  for(const q of [-1,1]){
    emit('inPillow',x-.692,U+.382,z+.379*q,.491,.183,.712,paper,linen,.078*q);
    b(x+.127,U+.509,z+q*.718,1.416,.012,.032,paper,linen);
  }
  b(x+.794,U+.509,z,.316,.043,1.55,mulberry,linen);
  b(-2.528,U+.045,z,.239,.829,2.781,oak);
  b(-2.452,U+.841,z,.346,.057,2.827,birch);
  cyl(-2.409,U+.899,z+.961,.159,.039,copper);
  cyl(-2.409,U+.938,z+.961,.024,.272,bronze);
  emit('inShade',-2.409,U+1.14,z+.961,.267,.176,.267,oxblood,linen);
  lit(-2.409,U+1.127,z+.961,.228,.021,.224,lamp,1.956);
  K.print(-2.369,U+1.187,z,1.379,.854,mulberry,PI/2,2);
  b(-1.113,U+.006,.996,1.973,.502,.398,oak);
  folios(K,-1.536,U+.508,.981,4);
  b(-.038,U+.002,z,.433,.014,1.668,oxblood,linen);
  f.mark('sleeping platform',x+.899,z,U+.523);
}

function bathroom(f,K){
  const {b,emit,cyl,lit}=K;
  // Wet room off the short gallery, with a recessed tray, linear drain,
  // thermostatic hand shower, concealed cistern and small mirrored cabinet.
  b(-1.731,U,-1.678,1.888,R-U,.129,pale,stone);
  b(-.812,U,-1.443,.127,R-U,.527,pale,stone);
  b(-.812,U,.283,.128,R-U,.861,pale,stone);
  b(-.812,U+2.169,-.667,.131,R-U-2.169,1.091,pale,stone);
  b(-.73,U+.053,.349,.067,2.097,.97,oak);
  b(-.674,U+.96,-.044,.052,.224,.048,copper,brass);
  b(-1.76,U+.001,-.486,1.759,.019,2.279,[.217,.243,.268],tile);
  b(-2.191,U+.019,.116,.836,.035,1.035,pale,tile);
  b(-2.597,U+.048,.106,.043,2.141,1.09,shade(jade,.68),tile);
  b(-2.172,U+.056,.503,.677,.009,.064,steel,metal);
  cyl(-2.516,U+.806,.221,.028,1.224,mist);
  b(-2.334,U+2.018,.221,.386,.035,.037,mist,metal);
  cyl(-2.159,U+1.972,.221,.173,.054,steel);
  b(-2.501,U+.958,.221,.114,.051,.297,mist,metal);
  b(-1.752,U+.047,.318,.065,1.864,.666,[.189,.316,.314],tile);
  b(-2.463,U+.192,-1.187,.298,.639,.478,chalk,china);
  emit('inSeat',-2.097,U+.023,-1.187,.567,.376,.427,porcelain,china);
  emit('inSeat',-2.071,U+.394,-1.187,.574,.047,.429,chalk,china);
  b(-1.335,U+.254,-1.399,.636,.522,.393,oak);
  b(-1.335,U+.774,-1.399,.679,.083,.436,porcelain,china);
  b(-1.335,U+.856,-1.373,.506,.016,.286,mist,metal);
  cyl(-1.337,U+.86,-1.562,.042,.174,steel);
  b(-1.337,U+1.016,-1.487,.048,.038,.149,steel,metal);
  b(-1.323,U+1.183,-1.573,.684,.704,.063,mist,metal);
  lit(-1.337,U+1.898,-1.522,.639,.031,.092,lamp,2.072);
  f.mark('washroom',-1.354,-1.156,U+.828);
}

function commandDesk(f,K){
  const {b,cyl,emit,lit}=K,z=1.703,x=4.448;
  // Two tilting displays follow the width of the real window. Face 64
  // reads the building register, including the nearby Exchange.
  b(x,U+.731,z,.932,.061,2.684,birch);
  for(const q of [-1,1]){
    const v=z+q*.428,a=-PI/2-q*.123;
    b(x,U+.008,z+q*1.133,.746,.711,.185,oak);
    b(x,U+.791,v,.179,.032,.258,steel,metal);
    b(x+.066,U+.821,v,.043,.451,.048,slate,metal);
    b(x+.062,U+.984,v,.797,.441,.067,ink,metal,a);
    b(x+.062+.038*sin(a),U+.998,v+.038*cos(a),.763,.412,.012,
      q>0?jade:marigold,71,a,q>0?65:64,74);
    lit(x+.01,U+.987,v+.314,.013,.007,.027,[.22,.87,.615],1.807);
    const u=x-.206,d=z+q*.549;
    b(u,U+.792,d,.209,.051,.24,slate,metal);
    cyl(u,U+.842,d,.037,.12,bronze);
    emit('inStool',u,U+.953,d,.071,.078,.085,q===1?oxblood:jade,metal);
  }
  b(x-.223,U+.792,z,.237,.037,.634,slate,metal);
  for(let i=0;i<4;i++)for(let j=0;j<12;j++){
    b(x-.312+i*.053,U+.83,z+(j-5.5)*.049,.041,.016,.041,j<2?marigold:mist,china);
  }
  b(x+.047,U+.027,z-.856,.598,.567,.249,slate,metal);
  for(let j=0;j<6;j++)b(x-.254,U+.112+j*.071,z-.856,.009,.026,.199,ink,metal);
  folios(K,x,U+.792,z+1.053,2);
  K.mug(x-.169,U+.792,z-1.024,jade);
  // Swivel chair and task light.
  const seat=3.546;
  for(let i=0;i<5;i++){
    const a=i*2*PI/5;
    b(seat+.137*sin(a),U+.067,z+.137*cos(a),.046,.043,.315,ink,metal,a);
    cyl(seat+.28*sin(a),U+.009,z+.28*cos(a),.058,.062,steel);
  }
  cyl(seat,U+.104,z,.079,.321,steel);
  emit('inSeat',seat,U+.409,z,.489,.121,.556,slate,linen);
  emit('inSeat',seat-.214,U+.495,z,.103,.478,.516,jade,linen);
  cyl(4.629,U+.791,.578,.213,.041,copper,brass);
  cyl(4.629,U+.831,.578,.022,.684,steel);
  b(4.493,U+1.48,.578,.291,.047,.066,bronze,brass);
  emit('inShade',4.331,U+1.342,.578,.26,.166,.26,oxblood,metal);
  lit(4.331,U+1.336,.578,.178,.019,.169,lamp,2.379);
  f.mark('workstation',x-.183,z,U+.827);
  f.mark('equipment locker',x-.26,z-.856,U+.379);
}

function flat(f,K){
  kitchen(f,K);
  living(K);
  bathroom(f,K);
  sleep(f,K);
  commandDesk(f,K);
  f.mark('delivery hatch',-5.583,-3.129,U+.865);
}
