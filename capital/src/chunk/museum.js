// Ministry Walk, east face of the square's colonnade. Dimensions in metres.
// The plan wraps the exhibition around a double-height armillary court.
// The stair galleries, restoration tables and solar relay are original.
// See chunk/audit/art-direction.md for the architectural studies.
import { MESH, lay } from '../meshes.js';
import { frame } from './room-sites.js';
import { roomMeshes } from './room-mesh.js';
import { kit, stone, wood, metal, brass, linen, china, parquet, tile, glow,
  walnut, honey, steel, paper, ink, bronze, lamp, rust, shade } from './room-kit.js';

const {sin,cos,PI,hypot}=Math;
const marble=[.61,.55,.428], chalk=[.74,.697,.603], ash=[.254,.246,.218],
  jade=[.059,.176,.151], basalt=[.068,.077,.073], blue=[.027,.066,.136],
  red=[.366,.056,.036], gold=[.768,.473,.155], cool=[.483,.735,.752];
const signs=[-1,1], floor=.051, step=5.12, angle=PI/2;
const site=frame(418.12,floor,202,angle);
const at=(u,v,y)=>{const [x,z]=site.at(u,v);return [x,floor+y,z];};

function models(){
  roomMeshes();
  if(MESH.muRoof)return;
  // Extruded section with open crown. Fold a weathering lip back at the
  // clerestory and close the two ends of each shell with a real reveal.
  const face=(F,a,b,c,d)=>{
    const u=b.map((v,i)=>v-a[i]), v=d.map((v,i)=>v-a[i]);
    const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const m=hypot(...n);
    if(m>1e-7)F.push({P:[a,b,c,d],N:Array(4).fill(n.map(e=>e/m))});
  };
  const shell=[];
  for(const q of signs){
    const profile=i=>{
      const t=i*1.505/30;
      return [[q*.5*cos(t),sin(t)],[q*.491*cos(t),.955*sin(t)]];
    };
    const point=(i,d,z)=>[...profile(i)[d],z*.5];
    for(let i=0;i<30;i++){
      const outer=point(i,0,q),next=point(i+1,0,q);
      const inner=point(i,1,q),prev=point(i+1,1,q);
      const A=point(i,0,-q),B=point(i+1,0,-q);
      const C=point(i,1,-q),D=point(i+1,1,-q);
      face(shell,outer,A,B,next);face(shell,inner,prev,D,C);
      face(shell,outer,next,prev,inner);face(shell,C,D,B,A);
      if(!i)face(shell,outer,inner,C,A);
      if(i===29)face(shell,prev,next,B,D);
    }
  }
  lay('muRoof',shell);
  // Thin folded underside of the pendant daylight reflectors.
  const baffle=[];
  for(const s of signs)for(let j=0;j<8;j++){
    const P=(i,z)=>[s*i/16,.048+.962*(i/8)**1.56,z*.5];
    const a=P(j,-s),b=P(j+1,-s),c=P(j+1,s),d=P(j,s);
    face(baffle,a,b,c,d);face(baffle,d,c,b,a);
  }
  lay('muBaffle',baffle);
  const globe=[],sphere=(i,j)=>{
    const a=i*PI/24,b=(j/24-.5)*(PI-.001);
    return [.5*sin(a)*cos(b),.5+.5*sin(b),.5*cos(a)*cos(b)];
  };
  for(let j=0;j<24;j++)for(let i=0;i<48;i++){
    const P=[sphere(i,j),sphere(i+1,j),sphere(i+1,j+1),sphere(i,j+1)];
    globe.push({P,N:P.map(([x,y,z])=>[x*2,y*2-1,z*2])});
  }
  lay('muGlobe',globe);
  // The brass instrument is built from three tilted, nested meridians.
  // Their centres coincide. The mounting pin passes through the two poles.
  for(const [key,slope] of [['muOrbit',.39],['muEquator',1.21]]){
    const F=[], n=96;
    const pt=(i,j)=>{
      const a=2*PI*i/n,r=j<2?.5:.477,b=j===0||j===3?.009:-.009;
      const y=r*cos(a);
      return [r*sin(a),.5+y*cos(slope)-b*sin(slope),y*sin(slope)+b*cos(slope)];
    };
    for(let i=0;i<n;i++)for(let j=0;j<4;j++){
      const k=(j+1)%4;
      face(F,pt(i,j),pt(i,k),pt(i+1,k),pt(i+1,j));
    }
    lay(key,F);
  }
  // A solid rectangular sloping rail which follows the stair pitch.
  const A=[],p=(x,y,z)=>[x*.5,y-z*.5+.5,z*.5];
  for(const q of signs){
    face(A,p(q,0,q),p(q,0,-q),p(q,.016,-q),p(q,.016,q));
    face(A,p(-q,0,q),p(q,0,q),p(q,.016,q),p(-q,.016,q));
  }
  face(A,p(-1,0,-1),p(1,0,-1),p(1,0,1),p(-1,0,1));
  face(A,p(-1,.016,1),p(1,.016,1),p(1,.016,-1),p(-1,.016,-1));
  lay('muRail',A);
}

function hall(K){
  const {b,emit,cyl,lit}=K;
  // The front court ends just short of the existing ministry kerb. Ground
  // passes through the portal at a constant level from the public apron.
  b(0,-.196,4.93,64,.196,49.86,ash,stone);
  // Continue the flush path over the existing raised avenue kerb.
  emit('inRamp',0,-floor,30.196,6.053,.124,.938,ash,stone,PI);
  emit('inRamp',0,.024-floor,32.264,6.053,.099,.849,ash,stone);
  b(0,0,0,27.98,.026,39.65,marble,tile);
  b(0,0,-19.69,64,10.45,.57,basalt,stone);
  for(const q of signs){
    b(23*q,0,0,17.99,.026,39.65,shade(honey,.86),parquet);
    b(31.731*q,0,0,.534,9.54,39.95,marble,stone);
    b(23*q,0,19.686,17.98,9.61,.622,marble,stone);
    b(14*q,8.902,0,.504,1.71,40,marble,stone);
    // Deep piers carry the common springing line. Open bays lead to
    // the adjacent wings on both floors, even next to the stair landing.
    for(let j=0;j<=6;j++){
      const z=19.46-j*6.48;
      b(q*14,0,z,.76,10.043,.934,marble,stone);
      b(q*14,0,z,1.015,.525,1.17,basalt,stone);
      b(q*14,9.291,z,1.157,.449,1.285,bronze,brass);
      b(q*14,9.745,z,1.344,.717,1.399,chalk,stone);
      b(q*13.608,1.203,z,.061,7.592,.195,bronze,brass);
      if(j<6){
        emit('inArch',14*q,7.154,z-3.24,6.484,1.844,.664,chalk,stone,angle);
        b(q*31.446,0,z,.267,9.668,.61,ash,stone);
        b(q*32.008,-.009,z,.29,9.772,.903,ash,stone);
      }
    }
    // Main facade, alternating travertine pilasters and recessed bronze panels.
    for(let i=0;i<4;i++){
      const x=q*(16.42+i*4.38);
      b(x,1.176,20.027,3.644,7.248,.144,jade,metal);
      b(x,.803,20.139,3.96,.415,.488,ash,stone);
      b(x,8.366,20.11,3.91,.305,.396,bronze,brass);
      for(let j=-3;j<=3;j++){
        const h=2.457+3.07*(1-Math.abs(j)/3)+.946*(i%2);
        b(x+j*.442,1.431,20.16,.101,h,.214,j%2===0?bronze:gold,brass);
      }
      emit('disc',x,6.241-.251*(i%2),20.312,1.413,1.413,.074,red,linen);
      emit('ring',x,6.421-.251*(i%2),20.401,1.051,1.051,.093,gold,brass);
    }
    b(22.94*q,0,20.05,18.102,.839,.651,basalt,stone);
    b(23*q,9.066,20.09,18.302,.665,.836,marble,stone);
    b(23*q,9.626,20.535,18.302,.116,.159,bronze,brass);
    // The full width of the outer portals opens to a 6.8 m clear door.
    b(q*8.7,0,18.831,10.6,5.761,.61,jade,metal);
    for(let j=0;j<6;j++)b(q*(3.473+j*1.959),.12,19.207,.105,5.407,.183,bronze,brass);
    for(let j=0;j<3;j++){
      const x=q*(4.564+j*4.671);
      b(x,0,22.791,1.044,9.997,1.196,marble,stone);
      b(x,0,22.791,1.321,.683,1.475,basalt,stone);
      b(x,9.372,22.791,1.471,.745,1.714,bronze,brass);
      b(x-.518*q,.772,23.151,.092,8.558,.184,gold,brass);
      if(j===1){
        b(x,1.618,23.506,2.742,6.109,.121,red,linen);
        for(const sign of signs)b(x+sign*1.241,1.867,23.582,.046,5.606,.039,gold,brass);
        emit('ring',x,4.481,23.616,1.772,1.772,.095,gold,brass);
        emit('disc',x,5.033,23.706,.671,.671,.061,marble,stone);
        b(x,2.324,23.643,.078,2.052,.075,gold,brass);
        b(x,7.768,23.449,3.076,.073,.115,bronze,brass);
      }
    }
    for(let j=0;j<=6;j++){
      const x=q*(.926+j*1.981);
      b(x,5.879,18.802,.135,4.782,.245,bronze,brass);
    }
    b(q*3.364,0,19.031,.204,5.031,.811,bronze,brass);
    lit(q*3.207,.035,19.171,.071,4.835,.478,lamp,2.625);
    b(q*3.119,.013,24.82,.079,.018,10.185,bronze,brass);
    b(q*3.216,.013,24.82,.025,.019,10.185,bronze,brass);
    b(q*6.446,.026,.121,.119,.017,39.131,bronze,brass);
    for(let j=0;j<8;j++)b(q*(4.08+3.632*j),0,28.246,3.603,.018,.271,basalt,stone);
  }
  b(0,4.988,18.892,28,.993,.673,marble,stone);
  b(0,8.281,18.798,28,.126,.292,bronze,brass);
  b(0,10.128,18.937,28,.488,.646,basalt,stone);
  b(0,9.955,22.813,29.143,.726,1.493,marble,stone);
  b(0,9.941,22.955,29.205,.177,1.324,gold,brass);
  b(0,4.792,20.938,8.734,.331,5.978,basalt,stone);
  b(0,5.121,23.669,8.741,1.223,.531,jade,metal);
  lit(0,4.754,23.311,7.514,.043,.188,lamp,3.67);
  title(K);
  for(const [x,w,y,h,depth,v] of [[0,28,10.428,6.961,43.978,2.065],[-23,18,9.61,3.976,40.716,.322],[23,18,9.61,3.976,40.716,.322]]){
    emit('muRoof',x,y,v,w,h,depth,marble,stone,0,.684,2400);
    const end=v+depth*.5;
    for(let i=0;i<7;i++){
      const z=19.46-i*6.48;
      emit('muRoof',x,y-.102,z,w-.39,h-.174,.337,bronze,brass);
      for(const q of signs)b(x+q*(w*.5-.244),y-.302,z,.557,.409,.46,bronze,brass);
      if(i>0){
        for(const q of signs)cyl(x+q*w*.024,y+h-.937,z,.043,.881,steel);
        b(x,y+h-.957,z,w*.097,.081,.293,steel,metal);
      }
    }
    // Ridge slots admit the sky. Twin metal baffles catch direct light.
    emit('muBaffle',x,y+h-1.084,v,.129*w,.611,depth-.299,steel,metal);
    for(const q of signs){
      lit(x+q*w*.017,y+h-1.054,v,w*.012,.049,depth-.316,lamp,1.1);
      b(x+q*w*.0328,y+h-.126,v,.153,.241,depth+.016,bronze,brass);
    }
    // Fanlight framing follows the ellipse of the occupied space.
    for(let i=-7;i<=7;i++){
      const u=i*w/16, H=h*.937*Math.sqrt(1-(i/7.87)**2);
      b(x+u,y,end-.468,.112,H,.255,bronze,brass);
    }
    b(x,y-.057,end-.459,w,.238,.476,bronze,brass);
  }
}
function title(K){
  // Extruded metal letters cast their own shadow. Scale is tied to the door.
  const letters={
    M:[[0,0,0,1],[0,1,.5,.39],[.5,.39,1,1],[1,1,1,0]],
    U:[[0,1,0,.17],[0,.17,.17,0],[.17,0,.83,0],[.83,0,1,.17],[1,.17,1,1]],
    S:[[1,1,0,1],[0,1,0,.5],[0,.5,1,.5],[1,.5,1,0],[1,0,0,0]],
    E:[[0,0,0,1],[0,1,1,1],[0,.5,.79,.5],[0,0,1,0]]
  };
  const F=[];
  for(const [i,c] of [...'MUSEUM'].entries())for(const [x,y,u,v] of letters[c]){
    const a=(i-2.5)/6, dx=(u-x)*.097,dy=(v-y),l=hypot(dx*7.967,dy),r=-dy*.0054/l,t=dx*7.967*.043/l;
    const P=(s,q,z)=>[a+(x-.5)*.097+dx*s+q*r,y+dy*s+q*t,z];
    const pts=[P(0,-1,.5),P(1,-1,.5),P(1,1,.5),P(0,1,.5)];
    F.push({P:pts,N:Array(4).fill([0,0,1])});
    for(let k=0;k<4;k++){
      const p=pts[k],q=pts[(k+1)%4],n=hypot(q[1]-p[1],p[0]-q[0]);
      F.push({P:[p,[p[0],p[1],-.5],[q[0],q[1],-.5],q],N:Array(4).fill([(q[1]-p[1])/n,(p[0]-q[0])/n,0])});
    }
  }
  if(!MESH.muTitle)lay('muTitle',F);
  K.emit('muTitle',0,5.319,23.992,6.49,.815,.151,gold,brass);
}

// The stands and parade retain fixed foot positions. Measure the actual
// roots once, after paths have been cut through the crowd. With widths
// and depths below 1 m and heights below 2 m, even the tallest hand
// (1.60 + .03 before scaling and .94..1.06 height variation) stays below
// 4 m. Leave 2 m in either horizontal direction for rotation and sway.
function crowdBounds({chunks,data}){
  for(const c of chunks||[]){
    let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
    let upright=true;
    for(let j=c.first*12,end=j+c.count*12;j<end;j+=12){
      if(data[j+7]!==22 || Math.abs(data[j+4])>1 || Math.abs(data[j+5])>2 || Math.abs(data[j+6])>1){
        x0=Infinity;break;
      }
      if(data[j+5]<0)upright=false;
      const x=data[j],y=data[j+1],z=data[j+2];
      x0=Math.min(x0,x);y0=Math.min(y0,y);z0=Math.min(z0,z);
      x1=Math.max(x1,x);y1=Math.max(y1,y);z1=Math.max(z1,z);
    }
    if(Number.isFinite(x0))c.shadowBox={x:(x0+x1)*.5,y:(y0+y1)*.5,z:(z0+z1)*.5,
      rx:(x1-x0)*.5+2,ry:(y1-y0)*.5+4,rz:(z1-z0)*.5+2,
      bottom:upright?y0:y0-4};
  }
}

// The solid stone ministry slabs in square.js are 12 m thick. Use
// only the interior of the central section as a screen. Fail open if a
// wall is removed, a passage is cut, or a layer has a distance limit.
export function ministryScreen({draws,data}){
  let sides=0;
  for(const d of draws){
    if(d.mesh!=='box'||d.r||d.near||d.live!==undefined||d.mover)continue;
    for(let i=d.first*12,end=i+d.count*12;i<end;i+=12){
      if(Math.abs(data[i])===392 && data[i+1]===0 && data[i+2]===152 && data[i+3]===0 &&
         data[i+4]===12 && data[i+5]===58 && data[i+6]===652 && data[i+7]===1)
        sides|=data[i]>0?1:2;
    }
  }
  if(!sides)return;
  // Perspective image of a box on a plane between it and the eye is
  // convex. Test the y/z extremes on both x faces, with a 10 cm inset.
  return (chunk,x,y,z)=>{
    const b=chunk.shadowBox,s=x<0?-1:1,eye=x*s;
    if(!b||eye<399||!(sides&(s===1?1:2)))return false;
    const centre=b.x*s;
    if(centre+b.rx>385)return false;
    const t0=(eye-392)/(eye-centre+b.rx),t1=(eye-392)/(eye-centre-b.rx);
    const bottom=b.bottom-y,top=b.y+b.ry-y,left=b.z-b.rz-z,right=b.z+b.rz-z;
    return y+bottom*(bottom<0?t1:t0)>.1 && y+top*(top>0?t1:t0)<57.9 &&
      z+left*(left<0?t1:t0)>-173.9 && z+right*(right>0?t1:t0)<477.9;
  };
}

export function museum(world){
  if(world.shotsExtra?.museum)return;
  crowdBounds(world);
  world.crowdOccluded=ministryScreen(world);
  models();
  const K=kit(site,44,{H:18,accent:jade});
  hall(K);promenade(K);instrument(K);galleries(K);studio(K);
  const shots=world.shotsExtra??={};
  const places=world.places??=[];
  function stop(key,name,u,v,y,yaw,pitch,fov){
    const [x,h,z]=at(u,v,y);
    shots[key]={x,y:h,z,dist:0,yaw:90+yaw,pitch,fov,mood:'day',indoor:v<19.54};
    places.push([name,x,z,key]);
  }
  stop('museum','Museum of Flight',6.41,54.61,4.25,10,-6,61);
  stop('exhibition','Armillary court',.233,14.9,1.809,1,-11,78);
  stop('orbit','Orbital bridge',-3.35,-11.436,6.765,-158,2,76);
  stop('collection','Vessel gallery',-19.67,11.028,1.571,32,-5,81);
  stop('conservation','Conservation studio',1.12,-15.247,1.583,-75,8,78);
  stop('relay','Pioneer relay',19.314,11.861,1.74,-23,-6,74);
  const spots=world.walkSpots??=[],zones=world.lampZones??=[];
  for(const u of [-23,0,23])for(const v of [-12,1,14]){
    const [x,y,z]=at(u,v,1.62),lights=[];
    spots.push({x,y,z});
    for(const s of signs)for(const q of signs){
      const back=v===-12&&q<0;
      const p=at(u+s*(u?4.79:5.94),v+q*(v===14?3.5:4.067),back?4.071:u?7.471:9.2);
      const tint=q<0?[.859,.899,1]:lamp;
      lights.push(...p,back?8:14,...shade(tint,back?33:u?77:144),.74,0,-1,0,-.72);
    }
    zones.push({x,y,z,lights:new Float32Array(lights)});
  }
  const batches=[],base=world.data.length;let n=base;
  for(const {mesh,near,rows} of K.groups.values()){
    // The shared kit assumes a shop sign at 3.6 m depth. The museum's
    // indoor light volume instead spans the entire court and both wings.
    for(let i=0;i<rows.length;i+=12){
      if(!(rows[i+7]&8192))continue;
      const [u,v]=site.local(rows[i],rows[i+2]);
      const inside=Math.abs(u)<31.45&&v<18.64&&rows[i+1]-floor<10.2;
      rows[i+7]=(rows[i+7]&~16384)|(inside?16384:0);
    }
    // A 45 m sun map can graze one end of the gallery while missing
    // several dozen intricate vessels at the other end. Keep eye LODs intact.
    world.draws.push({mesh,near,first:n/12,count:rows.length/12,x:site.x,y:8,z:site.z,r:47,splitShadow:true});
    batches.push(rows); n+=rows.length;
  }
  const data=new Float32Array(n);
  data.set(world.data);
  let k=world.data.length;
  for(const rows of batches){data.set(rows,k);k+=rows.length;}
  world.data=data; world.copies=n/12;
  world.museum={title:'Museum of Flight',...site,upper:step,count:(n-base)/12,
    routes:{
      conservation:[[0,33.21],[0,9],[7.42,5],[7.821,-10.88],[0,-11],[0,-15],[1.12,-15.25]],
      collection:[[-.21,11.32],[-2,9.84],[-14,9.84],[-16.26,9.69],[-16.26,1.81],[-29.23,1.81],[-29.23,-6.74],[-16.331,-6.74],[-16.331,-9.94],[-10.41,-10.41],[0,-11.41]],
      relay:[[0,10],[14,9.46],[16.292,9.46],[16.292,-10.469],[0,-10.469]],
      orbit:[[0,7.5],[-10.553,6],[-10.553,-11.234],[10.55,-11.234],[10.55,6],[0,7.5]],
      upper:[[-26.55,-11.25],[26.36,-11.25]]
    }};
}

function promenade(K){
  const {b,cyl,emit,lit}=K;
  // One slab forms the rear bridge and two upper galleries. Main stairs rise
  // away from the door. The opening in each railing matches the real landing.
  b(0,step-.448,-13.574,63.24,.448,11.746,marble,stone);
  b(0,step-.391,-7.667,63.379,.287,.143,jade,metal);
  b(0,step-.436,-7.557,63.249,.061,.09,bronze,brass);
  function guard(start,end){
    const span=end-start;
    b((start+end)/2,step,-7.824,span,.162,.152,jade,metal);
    b((start+end)/2,step+1.088,-7.824,span,.089,.13,honey,wood);
    for(let i=0;i<=Math.ceil(span/1.48);i++){
      const x=start+span*i/Math.ceil(span/1.48);
      b(x,step+.103,-7.824,.062,1.001,.078,bronze,brass);
    }
    for(let j=0;j<3;j++)b((start+end)/2,step+.331+j*.262,-7.824,span,.03,.048,bronze,brass);
  }
  guard(-8.557,8.557);guard(-31.445,-12.547);guard(12.547,31.445);
  for(const s of signs){
    const x=10.55*s;
    emit('stair',x,.026,-2.214,10.974,step-.026,3.961,ash,stone,angle);
    for(const q of signs){
      const u=x+1.971*q;
      for(let k=0;k<=8;k++){
        const z=3.273-k*10.974/8;
        b(u,k*5.094/8+.018,z,.097,1.117,.094,bronze,brass);
      }
      for(const y of [.179,.762,1.064])emit('muRail',u,y,-2.214,.119,5.094,10.974,y>1?honey:bronze,y>1?wood:brass);
    }
    // Recessed lights in the outside stringer face the treads.
    for(let j=0;j<8;j++){
      const y=.026+(j+.5)*(step-.026)/8;
      b(x-s*1.998,y-.282,2.59-j*1.372,.102,.327,.418,basalt,metal);
      lit(x-s*2.052,y-.165,2.59-j*1.372,.02,.081,.232,lamp,3.2);
    }
    // Fluted gallery screens carry the bridge. Keep the central corridor
    // free under the crossing and divide the conservation bays on the right.
    for(const j of [0,1,2]){
      const X=s*(6.458+j*11.982);
      emit('inColumn',X,.026,-8.923,1.131,step-.474,1.131,marble,stone);
      cyl(X,.531,-8.923,.883,.093,bronze,brass);
    }
    b(s*11.541,.026,-16.751,.26,4.646,5.39,jade,metal);
    b(s*7.031,.026,-13.909,9.272,.953,.272,marble,stone);
    b(s*7.031,.981,-13.909,9.399,.122,.367,honey,wood);
    b(s*7.031,3.148,-13.909,9.272,1.524,.272,jade,metal);
    for(let i=0;i<=4;i++)b(s*(2.426+i*2.266),1.054,-13.909,.081,2.111,.207,bronze,brass);
    b(s*2.416,.026,-13.909,.152,3.18,.292,bronze,brass);
    // Upper galleries display a relief map of the original launch corridors.
    for(let i=0;i<3;i++)mural(K,s*(7.876+i*9.322),step+1.014,-19.328,6.461,2.965,i+(s>0?0:3));
    for(let i=0;i<2;i++){
      const X=s*(5.015+16.882*i);
      seat(K,X,step,-14.31,3.496);
      pendant(K,X,8.938,-14.31,2.16,i?13.178:16.661);
    }
    // Ticket and information counter with lifted writing shelf, readers and
    // two recessed map drawers. The opposite side has a checkroom and bench.
    const X=s*8.637;
    if(s<0){
      b(X,.026,13.518,6.263,1.061,1.115,jade,metal);
      b(X,1.087,13.518,6.414,.111,1.248,marble,stone);
      for(let i=0;i<29;i++)b(X+(i-14)*.207,.117,14.093,.063,.896,.057,bronze,brass);
      for(const q of signs){
        K.screen(X+1.711*q,1.201,13.623,.89);
        b(X+1.711*q,1.203,13.973,.57,.038,.256,bronze,brass);
        K.stool(X+1.704*q,12.47,.578,.533);
      }
      K.books(X-.486,1.202,13.77,10);
      b(X,2.466,13.574,5.381,.243,.428,ink,metal);
      lit(X,2.445,13.573,5.267,.028,.306,lamp,3.282);
      for(const q of signs)cyl(X+q*2.445,2.672,13.574,.039,2.409,steel);
      b(X,4.999,16.263,5.323,.236,5.101,bronze,brass);
    }else{
      seat(K,X,.026,11.133,4.728);
      b(X,.026,17.973,7.051,2.759,.739,basalt,metal);
      for(let j=0;j<3;j++)for(let i=0;i<11;i++){
        const x=X+(i-5)*.629,y=.128+j*.852;
        b(x,y,17.563,.612,.834,.123,i%2?jade:shade(jade,1.17),metal);
        b(x+.189,y+.455,17.473,.079,.121,.078,bronze,brass);
      }
      b(X,2.785,17.93,7.229,.114,.944,marble,stone);
    }
  }
  b(0,3.147,-13.909,4.848,1.524,.272,jade,metal);
  b(0,3.031,-13.678,4.991,.152,.347,bronze,brass);
  lit(0,2.982,-13.689,4.541,.066,.13,lamp,2.35);
  mural(K,0,step+.611,-19.319,6.694,3.86,6);
  for(const s of signs){
    b(5.042*s,5.962,-19.233,.826,4.42,.179,gold,brass);
    for(let j=-5;j<=5;j++){
      const x=(j*.273+3.22)*s, h=3.196+2.27*cos(.627*j);
      b(x,10.176,-19.074,.147,h,.317,bronze,brass);
    }
  }
  emit('ring',0,10.611,-18.821,4.416,4.416,.223,gold,brass);
  emit('disc',0,11.376,-18.738,2.886,2.886,.261,jade,metal);
}
function seat(K,x,y,z,w){
  const {b,emit}=K;
  for(const s of signs)b(x+s*w*.358,y,z,.221,.429,.738,basalt,metal);
  b(x,y+.396,z,w,.096,.876,honey,wood);
  emit('inSeat',x,y+.491,z,w-.125,.113,.741,jade,linen);
}
function pendant(K,x,y,z,d,roof){
  K.cyl(x,y+.181,z,.041,roof-y-.181,ink,metal);
  K.emit('inHoop',x,y,z,d,.221,d,bronze,brass);
  K.emit('cyl',x,y+.039,z,d-.071,.071,d-.071,lamp,glow,0,2.8,190);
  for(const q of signs)K.b(x+q*.25*d,y+.117,z,d*.512,.069,.061,brassTone,brass);
}
const brassTone=shade(bronze,.717);

function mural(K,x,y,z,w,h,j){
  const {b,emit}=K;
  // Layered relief panels. All silhouettes use the same module as the
  // district towers, individually sized to fit their recessed frame.
  const sky=[jade,rust,blue,ash,red,steel,ink][j%7];
  b(x,y,z,w,h,.14,bronze,brass);
  b(x,y+.073,z+.089,w-.15,h-.146,.071,marble,stone);
  b(x,y+.181,z+.131,w-.361,h-.362,.04,sky,linen);
  emit('disc',x+.173*w*cos(j*1.936),y+.461*h,z+.171,.338*h,.338*h,.064,gold,brass);
  for(let i=0;i<17;i++){
    const a=(.56+.437*sin(i*7.124+j*12.832))*(.72+.27*cos(i*2.24+j*5.536));
    const u=x+(i-8)*(w-.443)/17, H=(h-.522)*(.103+.596*a);
    b(u,y+.21,z+.222,(w-.454)/17-.012,H,.132,j%3===1?basalt:jade,metal);
    if(i%4===j%4)b(u,y+.211,z+.302,.035,.741*H,.037,gold,brass);
  }
  b(x+w*.478,y-.205,z+.048,.312,.152,.096,paper,linen);
}

function instrument(K){
  const {b,emit,cyl,lit}=K;
  const z=-1.25;
  for(const [diameter,y,h,color,m] of [[10.687,.028,.125,basalt,stone],[9.933,.153,.126,bronze,brass],[9.681,.279,.215,jade,stone],[8.965,.494,.225,marble,stone],[5.826,.719,.34,basalt,stone],[5.173,1.059,.089,gold,brass]])cyl(0,y,z,diameter,h,color,m);
  const ring=(d,y,h,c,m)=>emit('inHoop',0,y,z,d,h,d,c,m);
  ring(13.24,.029,.014,bronze,brass);ring(9.32,.492,.021,gold,brass);
  for(let j=0;j<60;j++){
    const a=PI*j/30,major=j%5===0,x=5.82*sin(a),v=z+5.82*cos(a);
    b(x,.028,v,major?.118:.048,.018,major?.703:.338,bronze,brass,a);
    if(major){
      cyl(x,.046,v,.171,.87,ink);
      cyl(x,.916,v,.218,.068,gold,brass);
      b(x,.987,v,.519,.095,.281,jade,metal,a);
      b(x,1.086,v,.446,.013,.218,paper,linen,a);
    }
  }
  emit('frust',0,1.148,z,3.717,1.055,3.717,jade,stone);
  cyl(0,2.201,z,2.819,.24,bronze,brass);
  cyl(0,2.441,z,1.971,.399,gold,brass);
  for(const q of signs){
    b(q*4.094,.717,z,.673,6.161,.969,basalt,metal);
    b(q*4.094,.717,z+.514,.225,5.596,.079,bronze,brass);
    cyl(q*4.094,.716,z,1.184,.381,bronze,brass);
    emit('disc',q*4.094,6.412,z,1.041,1.041,.987,gold,brass,angle);
  }
  const h=6.942;
  emit('ring',0,h-4.336,z,8.672,8.672,.297,bronze,brass);
  emit('muOrbit',0,h-3.854,z,7.708,7.708,7.708,gold,brass,.951);
  emit('muOrbit',0,h-3.427,z,6.854,6.854,6.854,steel,metal,-.808);
  emit('muEquator',0,h-3.181,z,6.362,6.362,6.362,bronze,brass,.746);
  for(let j=0;j<24;j++){
    const a=PI*j/12;
    emit('disc',3.95*sin(a),h+3.95*cos(a)-.064,z+.163,.129,.129,.074,gold,brass);
  }
  cyl(0,h-4.328,z,.156,8.656,gold,brass);
  emit('disc',0,h-.119,z,.238,.238,8.636,bronze,brass,angle);
  // Globe, geodetic parallels and a probe on a slender radial boom.
  emit('muGlobe',0,h-1.472,z,2.944,2.944,2.944,blue,metal);
  for(let i=-3;i<=3;i++)ring(3.021*Math.sqrt(1-(i/4)**2),h-.039+i*.367,.078,gold,brass);
  for(let j=0;j<3;j++)emit('ring',0,h-1.474,z,3.164,2.948,.079,bronze,brass,PI*j/3);
  b(0,h-.044,z+.986,.084,.087,2.841,bronze,brass);
  emit('muGlobe',0,h-.297,z+2.42,.594,.594,.594,red,china);
  for(const s of signs)lit(s*1.984,.781,z+1.736,.818,.081,.177,lamp,2.814);
}

function galleries(K){
  const {b,cyl,emit,lit}=K;
  function sign(x,y,z,w,c){
    b(x,y,z,w,.444,.083,c,metal);
    for(let i=0;i<3;i++)b(x-.051,y+.091*i+.077,z+.051,w*(.53+.097*i),.029,.016,paper,linen);
  }
  function lampRail(x,z,y,w){
    b(x,y,z,w,.14,.201,steel,metal);
    lit(x,y-.024,z,w-.081,.033,.103,lamp,2.382);
  }
  for(const s of signs){
    const x=23*s;
    for(let j=0;j<4;j++){
      const z=15-j*6.163;
      // Independent tracks follow the high wing roofs. Shorter wall washers
      // land above the edge displays, with their own mounting drops.
      lampRail(x,z,8.142,11.37);
      for(const q of signs)cyl(x+q*4.996,8.271,z,.041,4.46,steel);
      const u=31.264*s;
      b(u,.152,z,.373,5.436,4.681,j%2?jade:basalt,metal);
      b(31.038*s,.876,z,.114,4.271,4.306,bronze,brass);
      b(30.931*s,.948,z,.135,4.132,4.129,chalk,stone);
      emit('disc',s*30.794,2.532,z,1.44,1.44,.176,j%2?rust:gold,brass,angle);
      for(let i=-4;i<=4;i++){
        const h=.818+.737*(1+cos(i*.731+j*3.133));
        b(30.766*s,1.163,z+.393*i,.217,h,.333,(i+j)%2?jade:blue,metal);
      }
      b(30.534*s,.026,z,1.031,.408,4.159,basalt,stone);
    }
    b(x,.027,-19.126,16.843,4.629,.51,jade,metal);
    for(let i=0;i<4;i++){
      const X=x+(i-1.5)*3.894;
      mural(K,X,1.097,-18.802,3.641,2.341,i+(s<0?2:0));
      lampRail(X,-17.459,4.478,2.837);
    }
    seat(K,x,.027,-14.355,5.218);
    for(let j=-1;j<=1;j++){
      const u=x+j*4.97;
      b(u,.026,18.71,4.538,5.829,.398,jade,metal);
      emit('inArch',u,3.746,18.449,4.427,1.913,.228,marble,stone);
      for(const q of signs)b(u+q*2.095,.026,18.432,.213,3.763,.242,marble,stone);
      emit('disc',u,1.685,18.296,2.599,2.599,.17,bronze,brass);
      emit('disc',u,1.798,18.21,2.382,2.382,.15,blue,metal);
      emit('ring',u,2.069,18.1,1.845,1.845,.088,gold,brass);
      emit('disc',u+.491*j,2.627,18.024,.697,.697,.08,s>0?red:marble,china);
      sign(u,.726,18.419,1.374,bronze);
    }
    // Continue the exterior detail into the returns along the colonnade.
    for(let j=0;j<6;j++){
      const z=16.207-j*6.48;
      b(s*32.096,.033,z,.453,.651,6.481,basalt,stone);
      b(s*32.013,7.323,z,.404,.431,6.481,ash,stone);
      b(s*32.092,1.409,z,.162,5.117,4.106,jade,metal);
      for(let i=-2;i<=2;i++)b(s*32.234,1.243,z+i*.721,.141,5.475,.116,bronze,brass);
    }
  }
  // Ceramic heat shields and laboratory vessels from the early flight era.
  // On the two low islands, a clear path encircles each family of exhibits.
  for(let j=0;j<2;j++){
    const z=7.163-j*10.343;
    b(-23,.026,z,10.371,.164,3.553,basalt,stone);
    b(-23,.19,z,10.127,.124,3.381,bronze,brass);
    for(let i=-1;i<=1;i++){
      const x=-23+i*3.288,h=.842+.174*(i+1);
      b(x,.314,z,2.711,h,2.206,j?jade:marble,stone);
      b(x,h+.314,z,2.839,.109,2.346,j?bronze:basalt,metal);
      if(j===0){
        const d=[1.341,1.636,1.024][i+1],H=[1.561,2.782,1.947][i+1],color=[red,blue,jade][i+1];
        emit('inJar',x,h+.424,z,d,H,d,color,china);
        cyl(x,h+.424+H*.448,z,d*1.012,.115,gold,brass);
        cyl(x,h+.424+H*.341,z,d*.958,.036,bronze,brass);
        for(const q of signs)emit('ring',x+q*d*.463,h+.424+H*.319,z,d*.365,H*.417,.141,bronze,brass);
      }else{
        const d=1.915-.121*i;
        emit('portal',x,h+.472,z,d,d,.746,bronze,brass);
        emit('disc',x,h+.552,z,d-.161,d-.161,.571,i===1?jade:blue,china);
        emit('ring',x,h+.824,z+.284,d-.697,d-.697,.127,marble,china);
        for(let k=0;k<8;k++){
          const a=k*PI/4;
          emit('disc',x+sin(a)*.613,h+.424+d*.506+cos(a)*.614,z+.402,.116,.116,.073,gold,brass);
        }
      }
      sign(x,.604,z+1.154,.946,ash);
    }
  }
  for(const q of signs){
    seat(K,-23+q*2.514,.026,12.377,3.736);
    seat(K,23+q*2.621,.026,14.522,4.021);
  }
  // Full scale communications payload. It hangs from four cables attached
  // to the roof tracks. The floor beneath is a separate inspection display.
  const x=23,z=2.284;
  for(const q of signs){
    b(x,9.101,z+q*.983,9.362,.235,.228,bronze,brass);
    for(const s of signs){
      cyl(x+s*4.237,9.336,z+q*.983,.073,4.064,steel);
      cyl(x+s*.937,5.298,z+q*.983,.045,3.809,bronze);
    }
    const u=x+q*4.138;
    b(u,4.142,z,5.432,.198,.236,bronze,brass);
    b(u,3.108,z,4.364,2.431,.098,basalt,metal);
    for(let j=0;j<3;j++)for(let i=0;i<6;i++){
      const t=u+.708*(i-2.5),y=3.151+.781*j;
      b(t,y,z,.671,.738,.133,i%3===0?blue:[.044,.103,.217],metal);
      for(const k of signs)b(t,y+.363,z+.067*k,.658,.017,.014,steel,metal);
    }
    b(u,3.042,z,4.441,.093,.127,steel,metal);
    b(u,5.509,z,4.441,.093,.127,steel,metal);
  }
  emit('octa',x,3.397,z,2.884,1.927,2.884,bronze,brass);
  for(let i=0;i<8;i++){
    const a=i*PI/4;
    b(x+sin(a)*1.476,3.517,z+cos(a)*1.476,1.063,1.71,.159,i%3?gold:chalk,i%3?brass:metal,a);
  }
  cyl(x,5.323,z,2.718,.102,steel);
  cyl(x,5.426,z,1.043,.362,basalt);
  emit('inDish',x,5.791,z,3.792,1.219,3.792,chalk,metal);
  cyl(x,5.796,z,.083,1.728,bronze,brass);
  cyl(x,7.463,z,.436,.196,bronze,brass);
  emit('disc',x,3.704,z+1.632,1.051,1.051,.286,basalt,metal);
  emit('portal',x,3.791,z+1.798,.884,.884,.199,steel,metal);
  emit('disc',x,3.898,z+1.845,.673,.673,.122,blue,metal);
  for(const q of signs)for(const s of signs){
    const u=x+q*.689,v=z+.687*s;
    cyl(u,3.106,v,.433,.364,steel);
    emit('frust',u,2.685,v,.791,.433,.791,basalt,metal);
  }
  cyl(x,.026,z,9.438,.151,basalt,stone);
  emit('inHoop',x,.179,z,9.196,.056,9.196,gold,brass);
  for(let j=0;j<16;j++){
    const a=j*PI/8;
    b(x+sin(a)*4.027,.18,z+cos(a)*4.027,.047,.014,.418,marble,stone,a);
  }
  for(const q of signs){
    const u=x+q*2.762;
    b(u,.026,8.272,3.603,.918,.832,jade,metal);
    b(u,.944,8.272,3.721,.122,.94,marble,stone);
    K.screen(u,1.067,8.272,1.159);
    sign(u,.288,8.707,1.762,bronze);
  }
}
function studio(K){
  const {b,cyl,emit,lit}=K;
  for(const s of signs){
    const u=s*6.669;
    b(u,.026,-18.828,8.806,3.969,.687,ink,metal);
    for(let i=0;i<6;i++){
      const y=.227+.605*i;
      b(u,y,-18.432,8.644,.053,.658,honey,wood);
      for(let j=0;j<9;j++){
        const x=u+(j-4)*.897;
        if((i+j)%7===0)continue;
        if(s<0){
          b(x,y+.061,-18.365,.788,.441,.43,(j+i)%2?jade:steel,metal);
          b(x+.024,y+.292,-18.121,.298,.091,.071,paper,linen);
        }else{
          const d=.304+.291*K.roll();
          emit('inJar',x,y+.055,-18.426,d,.437,d,K.pick([jade,red,blue,marble]),china);
        }
      }
    }
    b(u,4.145,-16.382,6.756,.216,.476,basalt,metal);
    for(const q of signs)cyl(u+q*2.926,4.358,-16.382,.048,.32,steel);
    lit(u,4.112,-16.382,6.482,.047,.331,lamp,2.561);
    b(u,.803,-16.031,6.801,.113,1.208,honey,wood);
    for(let q=-1;q<=1;q++){
      const x=u+q*2.608;
      b(x,.028,-16.031,.234,.779,1.006,steel,metal);
      b(x,.918,-16.031,1.713,.018,.883,jade,linen);
      if(s>0){
        emit('inJar',x,.94,-16.042,.514,.755,.514,red,china);
        for(let k=-1;k<=1;k++)b(x+.567+k*.074,.938,-16.002,.033,.02,.453,honey,wood,k*.092);
        cyl(x-.78,.921,-16.33,.194,.057,basalt);
        cyl(x-.78,.974,-16.33,.047,.837,ink);
        b(x-.544,1.748,-16.33,.55,.069,.089,steel,metal);
        lit(x-.307,1.686,-16.33,.141,.062,.154,lamp,3.268);
      }else{
        b(x,.938,-16.031,.713,.477,.598,walnut,wood);
        for(const r of signs)b(x+.231*r,.938,-16.031,.058,.496,.633,bronze,metal);
      }
    }
  }
}
