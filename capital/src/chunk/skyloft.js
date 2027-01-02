// A corner residence inside a real occupied tower. Coordinates below are in
// the original block frame so both windows look out into the generated city.
import {wood,parquet,metal,brass,linen,china,tile,stone,ink,paper,porcelain,
  rust,honey,bronze,blue,steel,green,mist,walnut,lamp,shade,kit} from './room-kit.js';
import {joinery,privateRooms,skylineTrim,towerBays} from './loft-fixtures.js';
import {frame} from './room-sites.js';
import {MESH,lay} from '../meshes.js';

const {sin,cos,PI}=Math;
function made(){
  if(MESH.inPebble)return;
  // Lacquered free-form occasional tables and a wall-mounted canopy return.
  const F=[],shape=(a,r,y)=>{
    const k=r*(.451+.042*cos(3*a+.335)+.016*cos(5*a));
    return [k*sin(a),y,k*cos(a)];
  };
  const rings=[[.006,0],[.871,0],[.951,.038],[1,.149],[1,.82],[.956,.97],[.83,1],[.006,1]];
  for(let j=1;j<rings.length;j++)for(let i=0;i<40;i++){
    const a=2*PI*i/40,b=2*PI*(i+1)/40,p=rings[j-1],q=rings[j];
    const n=t=>{
      const x=q[1]-p[1],y=p[0]-q[0],r=Math.hypot(x,y);
      return [sin(t)*x/r,y/r,cos(t)*x/r];
    };
    F.push({P:[shape(a,...p),shape(b,...p),shape(b,...q),shape(a,...q)],N:[n(a),n(b),n(b),n(a)]});
  }
  lay('inPebble',F);
  const curve=[];
  for(let i=0;i<20;i++){
    const a=i*PI/40,b=(i+1)*PI/40;
    const at=(x,t)=>[x,sin(t),cos(t)-.5];
    const n=t=>[0,-sin(t),-cos(t)];
    const P=[at(-.5,a),at(-.5,b),at(.5,b),at(.5,a)],N=[n(a),n(b),n(b),n(a)];
    curve.push({P,N},{P:P.slice().reverse(),N:N.slice().reverse().map(v=>v.map(x=>-x))});
  }
  lay('inCove',curve);
}
export function skyloft(world,f,S,parent){
  if(S.biome!=='towers'||f.type!=='home'||!f.host)return;
  const D=world.data,L=12,B=12,H=3.714,Z=0;
  // Find the shaft above this particular podium. Choose a corner where
  // neither a wing nor an elevated street crosses the apartment or its view.
  const shafts=[];
  const boxes=[];
  for(const batch of world.draws){
    if(batch.mesh!=='box'||batch.tenant||batch.mover)continue;
    for(let i=batch.first*12;i<(batch.first+batch.count)*12;i+=12){
      if(D[i+1]+D[i+5]<f.y+90||D[i+1]>f.y+430)continue;
      const dx=f.x-D[i],dz=f.z-D[i+2],a=D[i+3],w=D[i+4],d=D[i+6];
      if(Math.hypot(dx,dz)>104+(w+d)*.5)continue;
      boxes.push(i);
      if(D[i+5]<170||D[i+1]>f.y+34||Math.min(w,d)<22||
        Math.abs(dx*cos(a)-dz*sin(a))>=w*.5+29||Math.abs(dx*sin(a)+dz*cos(a))>=d*.5+29)continue;
      shafts.push(i);
    }
  }
  let best=null;
  for(const i of shafts){
    const top=D[i+1]+D[i+5],base=D[i+1];
    for(const floor of [36,29,43,23,78,80,84,92,101])for(let j=0;j<4;j++){
      const y=base+floor*3.82,Y=y-f.y;
      if(y+H+4>=top)continue;
      const a=D[i+3]+PI/2*j,w=D[i+(j%2?6:4)],d=D[i+(j%2?4:6)];
      const [x,z]=frame(D[i],y,D[i+2],a).at((w-L)*.5,(d-B)*.5);
      const site=frame(x,f.y,z,a);
      let score=-floor*.003-Math.hypot(f.x-x,f.z-z)*.002;
      for(const k of boxes){
        if(k===i||D[k+1]+D[k+5]<y-.34||D[k+1]>y+H+.64)continue;
        const [u,v]=site.local(D[k],D[k+2]);
        const c=Math.abs(cos(a-D[k+3])),sn=Math.abs(sin(a-D[k+3]));
        const dx=Math.abs(u)-.5*(D[k+4]*c+D[k+6]*sn);
        const dz=Math.abs(v)-.5*(D[k+4]*sn+D[k+6]*c);
        if(dx<6.01&&dz<6.01){score=-Infinity;break;}
        if(u>0||v>0)score-=1/Math.max(1,dx,dz);
      }
      if(!best||score>best.score)best={site,Y,w,d,score,i,top,base};
    }
  }
  if(!best||!Number.isFinite(best.score))return;
  const {site,Y,w,d,i,top,base}=best;
  const seed=D[i+11],mat=D[i+7],color=Array.from(D.slice(i+8,i+11));
  // Keep both unoccupied wings and the full shaft below and above the cut.
  // Emit each part with its own culling bounds, separate from the lobby.
  const floor=Y-.203, ceiling=Y+H+.364;
  D[i+1]=f.y+ceiling;D[i+5]=top-D[i+1];
  const upper=kit(site,43,{...S,H:ceiling+.34,frontEdge:6});
  const wall=(x,y,z,w,h,d)=>upper.b(x,y,z,w,h,d,color,mat,0,seed,4200);
  wall((L-w)/2,base-f.y,(B-d)/2,w,f.y+floor-base,d);
  // Reopen only the surveyed occupied slice. A procedurally chosen
  // apartment in a different tower keeps its original enclosed entrance.
  const landing=Math.abs(f.host.seed-.771420777)<1e-7&&Math.abs(site.x+19.246)<.002&&
    Math.abs(site.z-6731.507)<.002&&w>55&&d>48&&Math.abs(Y+f.y-base-80*3.82)<.01;
  if(landing){
    wall((L-w)/2,floor,(6-d-36)/2,w,ceiling-floor,d-42);
    wall((6-w-38)/2,floor,-21,w-44,ceiling-floor,30);
    // The neighbouring wing overlaps the corner tower. Step just this
    // level back to the rear of the reading room, retaining both shafts
    // above and below. The sill outside becomes a narrow sky terrace.
    for(const k of boxes){
      const [x,z]=site.local(D[k],D[k+2]),W=D[k+4],Z=D[k+6],low=D[k+1]-f.y,high=low+D[k+5];
      if(Math.abs(x+4.282)>.006||Math.abs(z+38.985)>.006||Math.abs(W-35.988)>.006||
        Math.abs(Z-32.132)>.006||Math.abs(site.a-D[k+3])>1e-6||low>=floor||high<=ceiling)continue;
      const pier=(v,y,h,d)=>upper.b(x,y,v,W,h,d,Array.from(D.slice(k+8,k+11)),D[k+7],0,D[k+11],4200);
      D[k+1]=f.y+ceiling;D[k+5]=high-ceiling;
      pier(z,low,floor-low,Z);
      const back=z-Z*.5;
      pier((back-26.18)*.5,floor,ceiling-floor,-26.18-back);
      const edge=x+W/2;
      upper.b((edge+6)/2,floor,-24.55,edge-6,Y-floor,3.266,steel,stone,0,.751,4200);
    }
    // Preserve the curtain wall above and below the new reading-room bay.
    for(const [a,b] of [[-36,-26],[-17.5,-6]])wall(5.92,floor,(a+b)/2,.16,ceiling-floor,b-a);
  }else wall((L-w)/2,floor,-d/2,w,ceiling-floor,d-B);
  wall(-w/2,floor,0,w-L,ceiling-floor,B);
  const K=upper;
  made();
  const {b,cyl,emit,lit,roll,pick}=K;
  const block=(x,y,z,...args)=>b(x,Y+y,Z+z,...args);
  const object=(mesh,x,y,z,...args)=>emit(mesh,x,Y+y,Z+z,...args);
  const pendant=(x,y,z,...args)=>K.pendant(x,Y+y,Z+z,Y+H,...args);
  const glow=(x,y,z,...args)=>lit(x,Y+y,Z+z,...args);
  const u=L/2-.155,v=B/2-.155;
  block(0,-.203,0,L,.203,B,[.418,.246,.129],parquet);
  block(0,H,0,L,.217,B,paper,stone);
  block(0,H+.217,0,L,.147,B,ink,metal);
  block(-u,0,0,.233,H,B,paper,stone);
  if(landing){
    for(const [a,b] of [[-6,-.45],[.976,6]])block((a+b)/2,0,-v,b-a,H,.226,shade(paper,.823),stone);
    block(.263,2.43,-v,1.426,H-2.43,.226,shade(paper,.823),stone);
  }else block(0,0,-v,L,H,.226,shade(paper,.823),stone);
  for(const q of [-1,1]){
    block(0,q===1?H-.222:0,v,L,.236,.254,ink,metal);
    block(u,q===1?H-.222:0,-.144,.247,.236,B-.288,ink,metal);
  }
  for(let j=0;j<=8;j++){
    const t=(j-4)*.25;
    block(u*t,0,v,.072,H,.117,ink,metal);
    block(u,0,v*t,.128,H,.074,ink,metal);
    object('inCove',u*t,H-.884,v-.506,.071,.866,.936,ink,metal);
  }
  for(let j=1;j<=3;j++){
    const t=PI*j/8;
    block(0,H-.884+.866*sin(t),v-.974+.936*cos(t),L,.047,.061,ink,metal);
  }
  // Rear bedroom, wardrobe, bathroom and entrance core.
  block(-2.776,0,-1.623,5.927,H,.164,walnut);
  block(.111,2.347,-1.623,3.52,H-2.347,.198,paper,stone);
  block(2.861,0,-1.623,1.91,H,.223,paper,stone);
  block(1.874,0,-3.645,.168,H,4.026,paper,stone);
  for(let j=0;j<5;j++){
    const x=-5.173+.612*j;
    block(x,.096,-v+.449,.609,2.763,.641,walnut);
    block(x+.186,1.047,-v+.799,.029,.547,.048,bronze,brass);
  }
  const fittings={K,Y,block,object,glow,pendant,H};
  const plum=[.334,.132,.161];
  joinery(fittings);
  privateRooms(fittings);
  skylineTrim(fittings);
  towerBays(fittings,top-(f.y+Y));
  // Three seat sections and chaise share a rounded silhouette. Individual
  // piping strips, cushion corners and folded blanket remain separate meshes.
  const pool=[.124,.312,.376],clay=[.652,.142,.063],lemon=[.711,.431,.083];
  block(1.965,.009,1.616,4.794,.017,4.574,[.699,.583,.408],linen);
  for(let j=0;j<21;j++){
    const x=(j%5)*.866+.226,z=Math.floor(j/5)*.93-.089;
    object('inPebble',x,.027+j*.00011,z,.771,.007,.728,pick([clay,plum,pool,green,lemon]),linen,roll()*3);
  }
  for(let j=0;j<3;j++){
    const x=.701+j*1.176;
    object('inSeat',x,.099,.348,1.194,.331,1.156,pool,linen);
    object('inSeat',x,.378,.348,1.169,.169,1.073,shade(pool,1.173),linen);
    object('inSeat',x,.336,-.152,1.196,.611,.376,pool,linen);
    object('inPillow',x-.197,.552,.189,.495,.424,.243,[clay,lemon,mist][j],linen,j*.273);
  }
  object('inSeat',3.041,.103,1.415,1.195,.418,1.162,pool,linen);
  for(const [mesh,dye] of [['inTwill',paper],['inStripe',clay]])
    object(mesh,3.045,.115,1.461,.837,.467,1.223,dye,linen);
  for(const [x,z,c,y] of [[1.275,2.043,lemon,.417],[1.868,2.634,clay,.271]]){
    object('inPebble',x,.036,z,1.549,y,1.181,c,china,.521);
    K.mug(x,Y+y+.037,Z+z);
  }
  K.plant(4.829,Y,Z+4.78,1.856,blue);
  // The window desk has a local terminal, parked controller and charger.
  block(5.201,.724,.761,.778,.063,2.611,walnut);
  for(const q of [-1,1])block(5.214,.032,.761+q*1.143,.637,.713,.089,ink,metal);
  object('inSeat',4.422,.431,.811,.596,.081,.545,clay,linen);
  object('inSeat',4.138,.482,.811,.112,.258,.563,clay,linen);
  cyl(4.422,Y,Z+.811,.064,.435,steel);
  cyl(4.422,Y,Z+.811,.472,.046,ink);
  block(5.217,.79,.742,.076,.524,.063,ink,metal);
  block(5.21,1.011,.742,.081,.564,1.035,ink,metal);
  object('inSeat',5.129,.792,1.488,.185,.063,.29,ink,metal);
  for(const q of [-1,1])cyl(5.115,Y+.849,Z+1.49+q*.073,.039,.044,steel);
  K.mug(4.948,Y+.788,Z-.241,clay);

  // Coffee table with an open atlas and hand-thrown vase.
  for(const q of [-1,1]){
    block(1.554+q*.093,.461,1.984,.181,.022,.271,paper,linen);
    block(1.554+q*.093,.485,1.945,.142,.004,.134,q===1?pool:plum,linen);
    for(let j=0;j<4;j++)block(1.554+q*.093,.485,2.037+j*.018,.125,.004,.005,ink,linen);
  }
  object('inJar',1.675,.312,2.788,.217,.244,.217,plum,china);
  for(let j=0;j<9;j++){
    const t=j*2.397,x=1.675+sin(t)*.071,z=2.788+cos(t)*.071,y=.584+.11*roll();
    cyl(x,Y+.493,Z+z,.009,y-.493,green);
    object('inPillow',x,y,z,.096,.099,.086,pick([clay,lemon,paper]),linen,t);
  }
  K.print(2.955,Y+1.094,Z-1.461,1.473,1.432,clay);
  K.print(-2.038,Y+1.267,Z-1.495,1.934,1.331,blue);
  object('inSeat',1.961,.034,v-.671,2.835,.479,.843,clay,linen);
  for(let i=0;i<8;i++)K.books(1.181+i*.179,Y+.518,Z+v-.663,2);
  // A drone can identify the service window from outside by the amber
  // jambs. The fixed tray, call plate and internal receiving shelf share a
  // single bay. Nothing spawns or transfers when a camera arrives.
  const port=-1.5*u/4;
  const rail=port+.642;
  for(const q of [-1,1]){
    block(port+q*.643,.228,v,.074,1.667,.257,bronze,brass);
    glow(port+.643*q,.537,v+.136,.038,1.106,.034,lamp,2.761);
    block(port+.528*q,.29,v+.297,.081,.475,.512,ink,metal);
    block(port+.518*q,.732,v+.479,.113,.07,.911,bronze,brass);
    block(port+.439*q,.832,v+.512,.04,.039,.682,paper,stone);
  }
  block(port,.245,v,1.214,.536,.254,blue,metal);
  block(port,.795,v+.207,1.204,.048,1.484,steel,metal);
  block(port,1.879,v+.362,1.541,.094,1.001,ink,metal);
  glow(port,1.842,v+.793,1.323,.046,.053,lamp,2.194);
  block(rail-.16,1.094,v+.113,.182,.346,.064,ink,metal);
  glow(rail-.16,1.265,v+.15,.086,.089,.033,[.046,.814,.419],1.921);
  // Match the lower dispatch shelf's 36 × 32 × 26 cm parcel. Static
  // examples of both ends of the route, with the label facing the courier.
  const pack=v-.297;
  block(port,.846,pack,.36,.26,.32,[.518,.311,.144],linen);
  block(port,1.105,pack,.061,.006,.322,[.347,.182,.061],linen);
  block(port,.994,pack+.162,.061,.114,.007,[.347,.182,.061],linen);
  block(port-.056,.88,pack+.162,.182,.096,.008,porcelain,linen);
  for(let j=0;j<10;j++)block(port-.133+j*.016,.907,pack+.168,.005+(j%3)*.003,.049,.004,ink,linen);
  for(let i=0;i<11;i++){
    const t=v-.064+i*.084;
    object('disc',port,.841,t,.048,.048,.753,mist,metal,PI/2);
  }
  block(port,.723,v+.951,1.204,.107,.071,ink,metal);
  for(const q of [-1,1]){
    glow(port+.483*q,.763,v+.996,.168,.027,.019,[.153,.789,.647],1.81);
    block(port+.488*q,.847,v+.371,.079,.069,.995,[.774,.472,.081],metal);
    block(port+.608*q,1.91,v+.084,.031,.089,.291,steel,metal);
  }
  block(port+.482,1.151,v+.161,.147,.076,.023,steel,metal);
  glow(port+.482,1.203,v+.181,.102,.012,.011,[.035,.814,.419],1.676);
  block(port,1.956,v+.596,.41,.122,.484,steel,metal);
  block(port,1.978,v+.857,.368,.094,.037,ink,metal);
  object('disc',port,1.986,v+.884,.074,.074,.022,blue,china);
  glow(port+.133,2.016,v+.885,.031,.021,.011,lamp,1.512);
  // The matching rear door, trim and illuminated destination plate give
  // the upper residence an interior entrance on the lift-core side.
  if(!landing){
  block(.263,.009,-v+.171,1.281,2.279,.124,ink,metal);
  block(.263,.045,-v+.248,1.143,2.164,.061,walnut);
  block(.665,.949,-v+.313,.189,.046,.068,bronze,brass);
  for(let k=0;k<4;k++)glow(.061+.13*k,2.344,-v+.207,.078,.084,.047,lamp,1.472);
  }
  const local=(u,v)=>f.local(...site.at(u,v));
  f.mark('sky delivery tray',...local(port,v+.481),Y+.844);
  f.mark('upper entrance',...local(.263,-v+.32),Y+.038);
  f.mark('skyline window',...local(2.7,Z+v-.853),Y+1.391);
  f.mark('window workstation',...local(5.013,Z+.763),Y+.799);
  const eye=(u,v,y,yaw,pitch,fov)=>[...local(u,v),Y+y,yaw+(site.a-f.a)*180/PI,pitch,fov];
  f.special={...f.special,loft:eye(.48,4.061,1.632,-62,10,67),
    landing:eye(port-1.608,v+5.714,2.513, -14,10,71),
    windowdesk:eye(4.279,1.326,1.497,-66,14,76),
    entryhall:eye(.333,-4.595,1.65,189,4,74),
    bedroom:eye(-1.387,-3.607,1.543,98,13,78),
    ensuite:eye(4.628,-1.893,1.613,25,16,75),
    cooktop:eye(-1.187,3.826,1.609,52,14,68),
    kitchen:eye(2.77,4.124,1.641,43,8,79),overlook:eye(4.914,2.17,1.803,263,17,64)};
  f.upperFloor=Y;
  // This separate preview begins inside the upper door. It does not fly
  // through the shell from the ground-floor reception or simulate a lift.
  f.upperRoute=[[.333,-4.595],[.744,-3.985],[.763,-3.211],[.849,-2.629],[.954,-2.21],[.993,-1.08],
    [.626,-.915],[-.272,-.742],[-.677,-.351],[-.773,1.608],
    [-.607,3.353],[-.277,3.791],[1.761,4.082],[3.584,3.705],
    [4.056,3.019],[4.102,1.862]].map(([x,z])=>local(x,z));
  f.mark('island sink',...local(-3.34,.47),Y+.786);
  f.mark('induction hob',...local(-5.27,1.55),Y+.997);
  f.mark('washbasin',...local(2.487,-3.039),Y+1.06);
  f.mark('linen return',...local(-3.61,-3.35),Y+.754);
  world.skyBay={site,port,Y,base,top,w,d,landing};
  f.property.upper={floorHeight:Y,entry:site.at(.263,-v+.32),delivery:site.at(port,v+.481)};

  for(const [k,g] of upper.groups){
    const structural=g.near===4200;
    g.bounds=structural?{x:D[i],y:(f.y+ceiling+base)/2,z:D[i+2],r:Math.hypot(w,d,Y)/2+8}:
      {x:site.x,y:f.y+Y+H*.5,z:site.z,r:11.5};
    parent.groups.set('loft-'+k,g);
  }
  f.property.note='Corner residence · '+Math.round(L*B)+' m² · '+Math.round(Y)+' m above entry';
  const zone=kit(site,44,S);
  for(let q of [-1,1])for(let r of [-1,1])zone.point(2.611*q,Y+2.971,Z+2.874*r,7.57,r===1?lamp:paper,14.627);
  (world.lampZones??=[]).push({x:site.x,y:f.y+Y+1.565,z:site.z,lights:new Float32Array(zone.lamps)});
}
