// City seed 8. Add the street before threadWorkroom, then install the
// dusk lights before the nearest-room lamp allocation. Local +v faces the lane.
import {MESH,lay} from '../meshes.js';
import {quad,tube} from './under-base.js';
import {kit,metal,wood,linen,brass,stone,glow,bronze,ink,paper,steel,walnut,honey} from './room-kit.js';

const lease='city-tailor-1951-68826';
const {abs,PI,cos,sin}=Math;
const coral=[.798,.105,.031],tea=[.035,.174,.152],cream=[.92,.767,.489],
  burgundy=[.283,.029,.027],light=[1,.677,.365],blue=[.039,.091,.176];

function dies(){
  if(MESH.concertNote)return;
  const note=[],canvas=[];
  tube(note,[[-.124,.134,0],[-.124,.624,0],[.255,.726,0],[.255,.228,0]],.024,7);
  tube(note,[[-.124,.54,0],[.255,.64,0]],.028,7);
  for(const [x,y] of [[-.197,.12],[.181,.217]])
    tube(note,Array.from({length:21},(_,j)=>{
      const a=PI*j/10;
      return [x+.086*cos(a),y+.029*cos(a)+.053*sin(a),0];
    }),.038,7,true);
  lay('concertNote',note);
  // One stitched panel of an awning. Each fold descends to a rounded
  // valance. The side and underside are visible from the lane and desk.
  function at(u,t){
    const sag=.035*sin(u*PI);
    if(t===2)return [u-.5,.112-.11*sin(u*PI),.5];
    return [u-.5,1-t*.816-sag,t-.5];
  }
  for(let j=0;j<2;j++)for(let i=0;i<8;i++){
    const u=i/8,v=u+.125;
    const panel=[at(u,j),at(v,j),at(v,j+1),at(u,j+1)];
    for(const s of [-1,1])quad(canvas,panel,[0,s,s]);
  }
  lay('concertShade',canvas);
}

// Projecting enamel tag. The same double note is on the order slip
// beside the coral jacket, on the blade and over the collection locker.
function marker({b,emit},u,y,v,s){
  b(u,y,v,.107,.963*s,.731*s,burgundy,metal);
  for(const q of [-1,1]){
    emit('concertNote',u+q*.081,y+.097*s,v,s,s,.86,light,glow,q*PI/2,2.13,148);
    b(u,y+.033*s,v+q*.338*s,.126,.889*s,.023,bronze,brass);
  }
  for(const h of [y,y+.94*s])b(u,h,v,.13,.031,.757*s,bronze,brass);
}

function display({b,cyl,emit},x,z,a,dye){
  cyl(x,.216,z,.473,.039,ink);
  cyl(x,.255,z,.035,1.022,bronze,brass);
  emit('inFittingCurtain',x,.86,z,.416,.462,.172,dye,linen,a);
  for(const [mesh,c] of [['inBlazer',dye],['inRevers',cream],['inShirt',paper]])
    emit(mesh,x,1.204,z,.721,.906,.323,c,linen,a);
  cyl(x,2.103,z,.136,.087,paper,linen);
  cyl(x,2.19,z,.115,.046,walnut,wood);
  const at=(u,v)=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)];
  const [u,v]=at(.184,.153);
  b(u,1.699,v,.018,.172,.018,bronze,brass,a);
  b(u,1.598,v,.132,.181,.019,paper,linen,a);
  emit('concertNote',u+.014*sin(a),1.614,v+.014*cos(a),.161,.174,.1,burgundy,metal,a);
}

function west(K,x,width,front){
  const {b,emit,lit,point}=K,left=x-width*.5,right=x+width*.5;
  // The body behind the new 2.84 m reveal remains solid. Keep the entire
  // showroom within the previous street wall. Open the corner to the road.
  const mid=front-1.42;
  b(x,-.09,mid,width,.099,2.84,[.412,.376,.292],stone);
  b(x,3.126,mid,width,.984,2.84,[.676,.57,.447],stone|192);
  b(x,.009,front-2.819,width,3.117,.042,tea,wood);
  b(right-.129,.009,mid,.258,3.117,2.792,tea,stone);
  b(x,2.876,front-.101,width,.25,.202,tea,metal);
  for(const u of [left+.105,-31.087,-26.729,-22.056,right-.126]){
    b(u,.009,front-.111,.206,2.867,.221,tea,metal);
    b(u,.009,front-.111,.246,.239,.246,steel,metal);
    for(const h of [.248,2.78])b(u,h,front-.111,.231,.039,.237,bronze,brass);
  }
  // Road-facing display with two dressed forms and a wrap-around sill.
  b(-33.679,.009,2.16,5.148,.207,2.861,walnut);
  b(-33.679,.175,3.59,5.148,.027,.02,bronze,brass);
  display(K,-35.339,2.492,-.789,coral);
  display(K,-34.808,1.486,-.91,blue);
  b(-33.418,.216,2.063,.123,2.575,2.557,honey);
  b(-33.506,.404,2.051,.056,2.198,2.254,tea,wood);
  emit('threadShears',-33.566,2.273,2.081,1.56,1.31,1,cream,brass,-PI/2);
  for(let j=0;j<5;j++){
    const z=1.289+.378*j;
    b(-33.548,.751,z,.04,1.094,.332,[blue,paper,coral,burgundy,cream][j],linen);
    b(-33.574,1.756,z,.022,.046,.254,bronze,brass);
  }
  for(let j=0;j<5;j++)emit('inClothRoll',-32.93+j*.357,.216,2.477,.327,
    1.343+.172*(j%3),.327,[cream,burgundy,honey,tea,coral][j],linen);
  // Open work counter, staff aisle behind. Shelf edges carry the next
  // order. A high return at the east end screens the cutting table.
  b(-28.934,.009,3.057,3.941,.941,.824,tea,wood);
  b(-28.934,.95,3.057,4.045,.084,.982,honey);
  b(-28.934,.849,3.472,3.896,.029,.034,bronze,brass);
  for(const h of [1.117,1.616,2.138]){
    b(-28.965,h,1.051,3.82,.06,.477,honey);
    for(let j=0;j<6;j++)emit('inFold',-30.475+j*.57,h+.06,1.074,.528,.19,.406,
      [paper,coral,tea,burgundy,blue,cream][(j+Math.round(h*6))%6],linen);
  }
  for(let j=0;j<3;j++)emit('inFold',-30.317,1.034+j*.089,3.098,.623,.093,.448,
    [tea,paper,coral][j],linen,.042*j);
  b(-28.464,1.034,3.069,1.087,.026,.618,burgundy,linen);
  b(-28.489,1.06,3.109,.451,.011,.344,paper,linen,.092);
  b(-24.399,.009,2.881,4.427,.723,1.216,walnut);
  b(-24.399,.732,2.881,4.443,.074,1.216,honey);
  for(let j=0;j<4;j++){
    const u=-25.9+j*1.011;
    b(u,2.443,1.134,.042,.683,.042,bronze,brass);
    emit('threadCotton',u,2.451,1.134,.917,1.542,1.2,[cream,blue,coral,tea][j],linen);
    b(u,2.436,1.134,.955,.037,.04,bronze,brass);
  }
  for(let j=0;j<2;j++)emit('inFold',-25.743,.806+j*.121,2.782,.749,.128,.551,
    j?paper:blue,linen,-.119*j);
  b(-20.443,.009,1.644,2.959,2.871,.072,tea,metal);
  emit('threadShutter',-20.421,.009,1.703,2.496,2.63,1,steel,metal);
  b(-20.421,.009,1.716,2.571,.08,.08,ink,metal);
  // Warm practicals inside the bays. The western glow reaches the footpath.
  for(const [u,v,power] of [[-35.457,3.239,15],[-32.309,3.344,9],[-28.828,3.341,14],[-24.193,3.287,11]]){
    b(u,3.021,v,1.452,.105,.223,bronze,brass);
    lit(u,2.971,v,1.321,.05,.167,light,2.37);
    point(u,2.872,v,4.641,light,power);
  }
  for(const u of [-35.082,-30.932]){
    b(u,3.111,4.14,.076,.083,1.304,ink,metal);
    for(const v of [3.925,4.643])b(u,3.021,v,.031,.093,.03,bronze,brass);
  }
  marker(K,-35.082,2.125,4.287,.942);
  b(-30.932,1.951,4.281,.112,1.075,.686,burgundy,metal);
  for(const q of [-1,1])emit('threadType',-30.932+.082*q,1.951,4.281,1,1,1,light,glow,q*PI/2,1.811,148);
}

function shade(K){
  const {b,emit,lit,point}=K;
  const x=-5.398,span=2.495;
  // Upper shade is attached to the lintel. Keep the sash and the angle
  // to the opposite garment rail clear below the scalloped front seam.
  for(const q of [-1,1]){
    b(x+q*1.214,6.574,4.362,.036,.041,1.541,bronze,brass);
    b(x+q*1.214,6.574,3.679,.052,.562,.066,bronze,brass);
  }
  b(x,7.025,3.665,span+.082,.111,.153,burgundy,metal);
  for(let j=0;j<9;j++)emit('concertShade',x+span*(j-4)/9,6.471,4.395,span/9,.655,1.45,
    j===1||j===7?cream:j%2?burgundy:coral,linen,0,.42,148);
  b(x,6.57,5.12,span,.041,.041,bronze,brass);
  b(x,6.541,4.874,span-.042,.049,.091,burgundy,metal);
  lit(x,6.518,4.874,span-.111,.027,.057,light,2.359);
  point(x,6.439,4.787,3.696,light,9.544);
  // Woven edge markers visible from above. Keep the roof drainage clear.
  for(const s of [-1,1]){
    const u=x+s*1.159;
    b(u,6.581,5.117,.091,.055,.084,bronze,brass);
    lit(u,6.636,5.117,.077,.043,.079,light,1.543);
  }
  b(x,3.541,5.61,span,.198,.045,coral,linen);
  for(const q of [-1,1])b(x+q*.887,3.541,5.643,.266,.198,.023,cream,linen);
  lit(x,3.503,5.625,span,.036,.046,light,1.92);
  // A lamp hanging below the existing sign bracket lights the stair turn.
  b(-5.97,2.32,5.082,.181,.035,.653,bronze,brass);
  lit(-5.97,2.298,5.082,.153,.026,.601,light,2.13);
  point(-6.13,2.251,5.271,4.633,light,9.213);
  // A second ticket identifies the after-hours hatch, beyond the intake.
  for(const v of [4.736,5.371])b(4.444,3.342,v,.038,.299,.038,bronze,brass);
  marker(K,4.444,2.358,5.059,1.026);
  lit(4.444,2.335,5.059,.082,.027,.654,light,1.95);
  point(4.444,2.263,4.835,3.962,light,6.563);
}

// Survey the neighbouring bays before making any change to the street.
function fittings(w,f){
  const D=w.data,awnings=[],frames=[],fins=[];
  for(const {mesh,first,count,mover} of w.draws){
    if(mover||!['inAwning','evStone','evFin'].includes(mesh))continue;
    for(let i=12*first;i<12*(first+count);i+=12){
      if(abs(D[i]-f.x)>23||abs(D[i+2]-f.z)>14)continue;
      const [x,v]=f.local(D[i],D[i+2]),h=D[i+1]-f.y;
      if(mesh==='inAwning'&&abs(h-2.224)<.004&&abs(v-8.843)<.015&&abs(D[i+6]-1.647)<.002&&
        x>6.86&&x<9.7)awnings.push({x,i});
      if(mesh==='evStone'&&abs(v-3.7)<.002&&abs(x)<5&&abs(D[i+4]-2.138)<.002&&
        abs(D[i+5]-2.69)<.002&&h>10.90&&h<27.41)frames.push({x,h});
      if(mesh==='evFin'&&abs(h-4.11)<.002&&abs(v-3.839)<.002&&abs(D[i+5]-62.4)<.002&&
        abs(D[i+4]-.188)<.002&&x>-18.3&&x< -7.74)fins.push(x);
    }
  }
  if(awnings.length!==15||frames.length!==24||fins.length!==6)return;
  return {awnings:awnings.sort((a,b)=>a.x-b.x),frames:frames.sort((a,b)=>a.h-b.h||a.x-b.x),fins:fins.sort((a,b)=>a-b)};
}

function elevation({b,emit,cyl,plant},w,{awnings,frames,fins}){
  // The opposite vendor has one indigo tarpaulin with a sea-green binding.
  awnings.forEach(({i},j)=>w.data.set(j===0||j===14?tea:[.053,.132,.219],i+8));
  // Bronze fins reflect the strip glazing of the neighbouring office.
  // Fit the lower office bays with external dark woven screens. These
  // match the actual 2.10 m bays and stop clear of each floor band.
  for(let j=1;j<fins.length;j++){
    const x=(fins[j]+fins[j-1])/2;
    for(let i=0;i<9;i++){
      const y=4.11+3.9*i;
      b(x,y+.091,3.621,1.274,3.721,.051,[.041,.061,.071],metal);
      b(x,y+.092,3.651,.041,3.718,.022,steel,metal);
      if((i+j)%4===1)b(x,y+2.749,3.655,1.27,.044,.027,bronze,brass);
    }
  }
  // Each sill has a different job. Carry every projecting shelf on
  // brackets rooted in the masonry below the existing stepped trim.
  function ledge(i,w,d,c){
    const {x,h}=frames[i],y=h-.077;
    for(const q of [-1,1]){
      const u=x+q*(w/2-.238);
      b(u,y-.49,3.65,.095,.49,.125,steel,metal);
      b(u,y-.085,3.67+d/2,.08,.085,d,steel,metal);
    }
    b(x,y,3.6+d/2,w,.075,d,c,metal);
    b(x,y+.071,3.596+d,w,.078,.042,bronze,brass);
    return [x,y+.075,3.6+d];
  }
  // A vented condenser on runners, outdoor drain and a short service riser.
  const [u,y,v]=ledge(1,2.19,1.101,steel);
  for(const q of [-1,1])b(u+q*.446,y,v-.413,.084,.094,.632,ink,metal);
  b(u,y+.094,v-.404,1.378,.766,.582,paper,metal);
  emit('disc',u-.196,y+.161,v-.095,.647,.647,.038,ink,metal);
  for(let j=0;j<7;j++)b(u-.196,y+.245+.078*j,v-.063,.574,.019,.028,steel,metal);
  cyl(u+.826,y,v-.31,.061,1.403,steel);
  b(u+.826,y+1.35,v-.69,.06,.06,.817,steel,metal);
  // A projecting laundry rack under a translucent green rain hood.
  const [a,h,z]=ledge(10,3.404,1.438,tea);
  for(const q of [-1,1]){
    b(a+q*1.605,h,z-.132,.056,2.16,.059,steel,metal);
    b(a+q*1.605,h+2.154,z-.774,.076,.065,1.338,steel,metal);
  }
  b(a,h+2.214,z-.71,3.366,.064,1.492,tea,metal);
  b(a,h+1.741,z-.132,3.22,.041,.04,bronze,brass);
  for(const [dx,size,col] of [[-1.15,.642,paper],[-.567,.434,blue],[.041,.594,cream],[.877,.85,[.222,.465,.448]]])
    emit('threadCotton',a+dx,h+1.755,z-.132,size,.67+size*.79,1.32,col,linen);
  // Two window gardens step across the upper facade. A timber sun screen
  // shelters the deeper one.
  for(const [j,width,d,colors] of [[15,2.81,1.124,[tea,cream,burgundy]],[16,3.126,1.474,[tea,honey,paper,tea]]]){
    const [cx,H,V]=ledge(j,width,d,[.258,.356,.346]);
    for(const q of [-1,1]){
      b(cx+q*(width/2-.04),H,V-.059,.058,.624,.062,tea,metal);
      b(cx+q*(width/2-.04),H+.572,V-.522,.058,.052,1.054,tea,metal);
    }
    b(cx,H+.574,V-.059,width,.05,.059,tea,metal);
    for(const [k,c] of colors.entries()){
      const x=cx+(k-(colors.length-1)/2)*.695;
      plant(x,H,V-.497,[.81,1.18,.709,.953][k],c);
    }
  }
  const roof=frames[20];
  for(const q of [-1,1])b(roof.x+q*1.185,roof.h-.258,4.18,.078,.189,1.171,bronze,brass);
  for(let j=0;j<8;j++)b(roof.x,roof.h-.07,3.663+j*.147,2.633,.053,.108,honey,wood);
  // Full-height, partly drawn reed blinds between the upper jambs.
  // Vary the fall of each blind without displacing a single stone frame.
  for(const [j,fall] of [[1,1.931],[5,1.524],[11,.956],[17,.571],[20,2.12],[23,1.273]]){
    const {x,h}=frames[j];
    b(x,h+2.306-fall,3.667,1.544,fall,.051,[.467,.315,.166],linen);
    for(const q of [-1,1])b(x+.627*q,h+2.306-fall,3.702,.025,fall,.023,walnut);
    b(x,h+2.278-fall,3.68,1.55,.049,.07,honey);
    b(x,h+2.303,3.649,1.554,.066,.135,bronze,brass);
  }
}

function practicals({point,b,lit}){
  // Reuse the real housings over the two shutters, breakfast stall, east
  // workshop, ticket counter and tea seller. All six bays face the paving.
  const white=[.802,.915,1];
  for(const [u,y,v,r,col,power] of [
    [-31.857,2.391,8.791,4.23,white,8.213],[-19.783,2.371,8.848,4.53,light,10.25],
    [-13.148,2.385,4.382,3.661,light,4.848],[3.027,2.388,8.956,4.24,white,8.56],
    [8.93,2.186,8.763,4.33,light,9.447],[15.164,2.191,9.235,4.58,light,11.74]
  ])point(u,y,v,r,col,power);
  // A sheltered light below the existing landing catches the turning tread.
  b(-11.23,3.334,7.447,.832,.088,.229,ink,metal);
  lit(-11.23,3.311,7.447,.752,.026,.153,[1,.785,.514],1.99);
  point(-11.23,3.197,7.413,5.456,[1,.785,.514],17.4);
  // Light the cloth from above, leaving it opaque from the operator's seat.
  for(const q of [-1,1]){
    const x=-5.398+q*.72;
    b(x,7.808,3.974,.056,.067,.79,burgundy,metal);
    b(x,7.694,4.309,.281,.125,.19,tea,metal);
    lit(x,7.672,4.309,.238,.027,.153,light,1.58);
    point(x,7.581,4.309,2.39,[1,.768,.542],5.05);
  }
  // Pendant and opal table lamp in the living room. A recessed curtain
  // wash brings the rug, sofa and workstation into one pool of light.
  point(.921,5.982,-.925,3.624,[1,.659,.336],10.28);
  point(-.97,5.128,-1.232,2.264,[1,.49,.207],3.73);
  b(-2.74,6.721,1.382,1.646,.086,.278,honey);
  lit(-2.74,6.688,1.382,1.593,.038,.216,light,1.874);
  point(-2.74,6.583,1.382,4.892,[1,.652,.341],19.8);
}

// The four exterior cameras reviewed with the original desk. Keep both
// moods at precisely the same eye, including the 40 m overhead view.
function laneViews(shots){
  for(const mood of ['day','night'])for(const [name,x,y,z,yaw,pitch,fov] of [
    ['laneBot',181.447658,11.14,6885.882564,-76.276577,-9,74],
    ['laneRoad',155.704811,11.55,6887.638345,-91.276577,-6,72],
    ['laneAir',194.881032,18.53,6885.9767,50.723423,27,71],
    ['lane40',191.481936,50.19,6887.220827,20.723423,83,33]
  ])shots[name+'-'+mood]={x,y,z,dist:0,yaw,pitch,fov,mood,indoor:false};
}

// The existing nearest-interior allocator reserves its largest lighting
// table once. Place the same shared dusk lamps at the end of each table
// after the B4 daylight pair and all original active-room slots. Changing
// rooms cannot overwrite the street during a sky transition.
export function threadDusk(w){
  const street=w.threadLane?.street;
  if(!street?.practicals||street.dusk||!w.threadLane.workroom)return;
  laneViews(w.shotsExtra);
  const rooms=w.interiors.concat(w.lampZones||[]),power=street.practicals;
  const old=Math.max(...rooms.map(r=>r.lights.length)),base=w.lights.byteLength+old*4;
  const buffer=new Float32Array(power);
  for(const room of rooms){
    const next=new Float32Array(old+buffer.length);
    next.set(room.lights);
    for(let i=room.lights.length;i<old;i+=12)next.set([0,-900,0,1,0,0,0,1,0,-1,0,-2],i);
    next.set(buffer,old);room.lights=next;
  }
  const air=w.air,lamps=w.lamps;
  let sky=.55,last;
  w.air=(S,...args)=>{air?.(S,...args);sky=S.sky;};
  w.lamps=(eye,write)=>{
    lamps?.(eye,write);
    const fade=Math.max(0,Math.min(1,(1.75-sky)/1.2));
    if(last===fade)return;
    last=fade;
    for(let i=0;i<buffer.length;i+=12)for(let j=i+4;j<i+7;j++)buffer[j]=fade*power[j];
    for(const r of rooms)r.lights.set(buffer,old);
    write(base,buffer);
  };
  street.dusk={base,count:buffer.length/12};
}

export function threadStreet(w,revision=true){
  const seed=w.seed??new URLSearchParams(globalThis.location?.search||'').get('seed')??8;
  if(+seed!==8||w.threadLane?.shop!==lease||w.threadLane.street)return;
  const f=w.interiors?.find(o=>o.property.id===lease),D=w.data;
  if(!f?.pickup||!f?.intake||!MESH.threadType||!MESH.threadShutter)return;
  const hosts=[];
  for(const d of w.draws){
    if(d.mover||d.tenant||d.mesh!=='box')continue;
    for(let i=d.first*12;i<(d.first+d.count)*12;i+=12){
      if(abs(D[i+4]-17.41)>.003||abs(D[i+5]-4.2)>.003||abs(D[i+6]-11.154)>.003)continue;
      const [x,z]=f.local(D[i],D[i+2]);
      if(abs(x+27.558)<.005&&abs(z+1.977)<.005&&abs(D[i+3]-f.a)<.001&&abs(D[i+1]-f.y+.09)<.003)
        hosts.push({x,z,i});
    }
  }
  if(hosts.length!==1)return;
  const survey=revision&&fittings(w,f);
  if(revision&&!survey)return;
  dies();
  const {x,z,i}=hosts[0],a=kit(f,171,{H:-1}),b=kit(f,172,{H:-1});
  west(a,x,D[i+4],z+D[i+6]*.5);shade(b);
  [D[i],D[i+2]]=f.at(x,z-1.42);
  D[i+6]-=2.84;
  const high=kit(f,173,{H:-1}),night=kit(f,174,{H:-1});
  if(survey){elevation(high,w,survey);practicals(night);}
  const first=D.length/12,lamps=w.lights.length/12,groups=[];
  for(const [kit,u,r,y] of [[a,x,11,3],[b,-1,9,3],[high,-6,24,22],[night,-7,9,4]]){
    const [x,z]=f.at(u,3.84);
    for(const group of kit.groups.values())groups.push({...group,x,z,r,y});
  }
  const data=new Float32Array(D.length+groups.reduce((n,g)=>n+g.rows.length,0));
  data.set(D);
  let cursor=D.length;
  for(const {x,z,r,y,rows,near,mesh} of groups){
    data.set(rows,cursor);
    w.draws.push({x,y:f.y+y,z,r,tenant:true,mesh,near,first:cursor/12,count:rows.length/12});
    cursor+=rows.length;
  }
  w.data=data;w.copies=data.length/12;
  // Preserve the previous lights and their upload offsets. The workroom's
  // daylight patch and the active-room range follow these fixed lamps.
  w.lights=new Float32Array([...w.lights,...a.lamps,...b.lamps]);
  w.threadLane.street={host:i/12,first,count:w.copies-first,lamps,n:w.lights.length/12-lamps};
  if(survey)w.threadLane.street.practicals=night.lamps;
}
