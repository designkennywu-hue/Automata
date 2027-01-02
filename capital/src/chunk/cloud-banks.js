// A connector along the near floodplain. The paths and planted rooms draw
// from Bishan–Ang Mo Kio Park, the timber lookout from Alexandra Canal.
// https://www.dreiseitlconsulting.com/bishan-ang-mo-kio-park
// https://www.pub.gov.sg/-/media/PUB/Gallery/Alexandra-Canal/Alexandra_Canal_2.jpg
import {channel} from './cloud-land.js';
import {lay} from '../meshes.js';
const {abs,min,max,sin,cos,hypot,PI,atan2}=Math;
const Y=10.05,X=-228,Z=7561.8,half=2.18;
const ash=[.315,.348,.333],stone=[.574,.521,.414],deck=[.331,.176,.085],
  steel=[.082,.118,.131],teal=[.058,.255,.244],copper=[.534,.243,.077],
  cream=[.741,.675,.512],pale=[.984,.758,.456];
const shore=x=>{const {centre,half}=channel(x);return centre-half;};
function blend(z,target,distance,inside,outside){
  const t=min(1,max(0,(outside-distance)/(outside-inside)));
  return z+(target-z)*t*t*(3-2*t);
}

// Tufts on the flood bench. Bases emerge from one clump beneath the
// waterline, blades lift vertically before bending towards the light.
function reeds(){
  const faces=[];
  for(let i=0;i<21;i++){
    const a=i*2.4,u=sin(a),v=cos(a),h=.59+.39*cos(i*4.37)**2;
    const row=(y,r,w)=>[-1,1].map(s=>[r*u+s*w*v,y*h,r*v-s*w*u]);
    let p=row(0,.093,.042);
    for(const q of [row(.72,.217,.034),row(1,.326+.089*u,.006)]){
      const P=[p[0],p[1],q[1],q[0]];
      const normal=[u,.466,v];
      faces.push({P,N:Array(4).fill(normal)},{P:P.slice().reverse(),N:Array(4).fill(normal.map(k=>-k))});
      p=q;
    }
  }
  lay('cloudReeds',faces);
}

// A continuous polygon is split at the kerbs. Slice into groups of about
// 225 m so a view across the river need not draw the entire embankment.
function promenade(put,terrain,plan){
  const lo=-2048,hi=938;
  const roads=plan.roads.filter(r=>r.kind==='street'&&r.xz[0][1]>7330&&r.xz[0][1]<7550&&
    r.xz[0][0]===r.xz[1][0]&&r.xz[1][1]>7508).map(r=>{
      const x=r.xz[0][0],span=plan.spans.find(p=>p.a[0]===x);
      return {x,z:(span?.a[1]??shore(x)-38)-8,r:r.half};
    }).filter(p=>p.x>lo&&p.x<hi).sort((a,b)=>a.x-b.x);
  function path(x){
    let z=max(7510.5,shore(x)-34+4.74*sin(x/49)+1.42*cos(x/27));
    // Thread the openings between the two existing pairs of bridge piers.
    z=blend(z,7520,abs(x+447),14,49);
    z=blend(z,7590,abs(x+29),11,53);
    let width=half;
    for(const p of roads){
      const d=abs(x-p.x);
      if(d>=58)continue;
      z=blend(z,p.z,d,p.r+3.5,58);
      width=blend(width,p.r>5?1.87:1.62,d,p.r+3.5,31);
    }
    z=blend(z,Z,abs(x-X),12,37);
    return [z,width];
  }
  let serial=0;
  const track=[[-274.39,7548.69075]];
  function span(a,b){
    const n=Math.ceil((b-a)/5.6),dx=(b-a)/n;
    // Local vertices and instance origins are stored as float32 separately.
    // Align the group boundaries on a binary grid so both neighbours
    // reconstruct the identical edge even at the far end of the park.
    const station=i=>Math.round((a+dx*i)*1024)/1024;
    for(let i=0;i<n;i+=40){
      const end=min(n,i+40),cx=station((i+end)*.5),cz=Math.round(path(cx)[0]);
      const top=[],kerb=[];
      const quad=(list,P,N)=>list.push({P,N:Array(4).fill(N)});
      function row(k){
        const x=station(k),[z,w]=path(x),h=min(9.84,terrain(x,z-w)-.13,terrain(x,z+w)-.13);
        if(x>track.at(-1)[0]+.9&&x<X-1.82)track.push([x,z]);
        return [[-w,h],[-w,Y],[.163-w,Y],[w-.163,Y],[w,Y],[w,h]]
          .map(([u,y])=>[x-cx,y-Y,Math.round((z+u)*4096)/4096-cz]);
      }
      let p=row(i);
      for(let k=i+1;k<=end;k++){
        const q=row(k),m=(p[1][2]-q[1][2])/dx,l=hypot(m,1);
        for(let j=0;j<5;j++){
          const normal=j===0?[-m/l,0,-1/l]:j===4?[m/l,0,1/l]:[0,1,0];
          quad(j===2?top:kerb,[p[j],p[j+1],q[j+1],q[j]],normal);
        }
        if(k===1)quad(kerb,[p[0],p[5],p[4],p[1]],[-1,0,0]);
        if(k===n)quad(kerb,[q[5],q[0],q[1],q[4]],[1,0,0]);
        p=q;
      }
      for(const [faces,mat,col] of [[top,'paving',stone],[kerb,'raw',ash]]){
        const mesh='cloudWalk'+serial++;
        lay(mesh,faces);put(mesh,cx,Y,cz,1,1,1,mat,col,{near:1550});
      }
    }
  }
  let a=lo;
  for(const r of roads){span(a,r.x-r.r);a=r.x+r.r;}
  span(a,hi);
  track.push([X,Z]);
  return {lo,hi,path,track};
}

export function riverPark(w,put,terrain,clear,plan,rand){
  const {lo,hi,path,track}=promenade(put,terrain,plan);
  const pockets=[];
  const b=(x,y,z,s,h,d,mat,col,near=440,rot=0,mesh='box')=>
    put(mesh,x,y,z,s,h,d,mat,col,{near,rot});
  const tree=(x,z,h,base=terrain(x,z)-.17)=>{
    const q=rand();
    b(x,base,z,h*(.687+.241*q),h,h*.861,'leaf',[.026+.067*q,.137+.122*q,.068+.047*rand()],1550,rand()*6.28,'leaf');
  };
  function seat(x,z,a=0,y=Y){
    const plank=(u,h,v,s,H,d,mat,col)=>b(x+u*cos(a)+v*sin(a),y+h,z-u*sin(a)+v*cos(a),s,H,d,mat,col,180,a);
    for(const u of [-.809,.809]){
      plank(u,0,0,.125,.427,.461,'raw',ash);
      plank(u,.417,-.191,.068,.453,.074,'plain',steel);
    }
    for(const k of [-1,1])plank(0,.427,k*.133,2.176,.066,.25,'plain',deck);
    plank(0,.641,-.132,2.147,.225,.063,'plain',deck);
  }
  function light(x,z,y){
    b(x,y,z,.144,3.434,.144,'plain',steel,440);
    b(x,y+3.306,z,.318,.161,.318,'glow',pale,440);
    b(x,y+3.467,z,.469,.071,.469,'plain',teal,440);
  }
  // Small lay-bys stay off the through strip. Each pad has clear space
  // for a bike, wheelchair or cleaning machine beside the seat.
  for(let x=lo+16;x<hi;x+=83+rand()*38){
    const [z]=path(x),a=atan2(path(x-2)[0]-path(x+2)[0],4);
    if(abs(x-X)<69||plan.street(x,z)<14||clear(x,z)<15||z<7525)continue;
    const u=x-sin(a)*3.39,v=z-cos(a)*3.39;
    pockets.push([u,v]);
    b(u,9.24,v,5.628,.803,2.846,'paving',ash,900,a);
    seat(u+.506*cos(a),v-.506*sin(a),a,10.043);
    light(u-2.154*cos(a),v+2.154*sin(a),10.043);
  }

  // Raised river walk, supported from the sampled terrain to the soffit.
  // The last bay projects over the low-water margin.
  const river=shore(X)+4.3,end=river-5.3,start=Z+half,length=end-start;
  track.push([X,start+2.42],[X,end-2.21],[X,river-1]);
  const B=(x,y,z,...args)=>b(X+x,Y+y,z,...args);
  B(0,-.311,(start+end)/2,4.22,.311,length,'plain',deck,1550);
  B(0,-.367,river,18.247,.367,10.6,'plain',deck,1550);
  for(const s of [-1,1]){
    for(let z=end-1;z>start;z-=4.55){
      const x=1.635*s,base=terrain(X+x,z)-.335;
      b(X+x,base,z,.314,Y-.304-base,.314,'raw',ash,900);
    }
    for(const u of [-7.852,-2.576,2.576,7.852]){
      const z=river+s*4.377,base=terrain(X+u,z)-.433;
      b(X+u,base,z,.467,Y-.362-base,.467,'raw',ash,900);
    }
    B(2.11*s,-.22,start+length/2,.116,.292,length,'plain',steel,900);
  }
  function rail(x,z,dx,dz){
    const l=hypot(dx,dz),a=atan2(-dz,dx),posts=Math.ceil(l/2.254);
    B(x+dx/2,.989,z+dz/2,l+.08,.099,.131,'plain',deck,900,a);
    for(const y of [.277,.668])B(x+dx/2,y,z+dz/2,l,.042,.048,'plain',steel,440,a);
    for(let i=0;i<=posts;i++)B(x+dx*i/posts,0,z+dz*i/posts,.09,.993,.09,'plain',steel,440);
  }
  for(const s of [-1,1]){
    rail(s*2.048,start+.148,0,length-.248);
    rail(s*2.192,end+.134,s*6.637,0);
    rail(s*8.972,end+.211,0,10.106);
  }
  rail(-8.866,river+5.144,17.732,0);
  for(let j=1;j<22;j++)B(0,0,end+10.6*j/22,17.806,.008,.022,'plain',steel,180);
  for(let z=start+.513;z<end-.058;z+=.522)B(0,0,z,4,.007,.021,'plain',steel,180);

  // A high, two-sided picnic shelter. Narrow rafters remain open below
  // the ridge. An unobstructed central aisle leads straight to the rail.
  for(const s of [-1,1])for(const t of [-1,1]){
    B(-5.573+s*2.155,0,river+t*2.705,.196,3.053,.196,'plain',teal);
    B(-5.573+s*2.155,0,river+t*2.705,.274,.324,.274,'plain',ash);
  }
  for(let j=-4;j<=4;j++)B(-5.573+j*.622,2.947,river,.138,.185,6.808,'plain',deck);
  for(const s of [-1,1])B(-5.573,2.754,river+s*2.705,5.52,.216,.189,'plain',steel);
  B(-5.573,3.121,river,5.802,.063,7.078,'plain',deck,900);
  B(-5.573,3.132,river,5.861,.854,7.124,'plain',teal,900,0,'gable');
  B(-5.573,3.941,river,5.915,.078,.464,'plain',copper,900);
  for(const q of [-1,1])B(-5.573,2.915,river+q*2.169,1.327,.055,.127,'glow',pale,180);
  for(const s of [-1,1]){
    seat(X-5.573,river+1.166*s,s===1?PI:0);
    B(-5.573+s*.802,0,river,.139,.744,.516,'raw',ash);
  }
  B(-5.573,.736,river,2.388,.084,.882,'plain',deck);
  seat(X+4.72,river-3.29);
  seat(X+6.719,river+.593,-PI/2);
  B(2.531,0,river+4.472,.117,1.527,.122,'plain',steel);
  B(2.531,.628,river+4.358,.761,.761,.136,'plain',copper,180,0,'ring');
  for(const s of [-1,1]){
    B(2.531+.344*s,.942,river+4.358,.081,.127,.144,'plain',cream,180);
    B(2.531,.957+.344*s,river+4.358,.127,.086,.144,'plain',cream,180);
  }
  B(2.531,1.462,river+4.419,.459,.162,.159,'plain',cream,180);
  light(X+8.307,river-4.556,Y);
  light(X-8.361,river+4.433,Y);

  // Sightline from the approach: a bronze field chart showing the river
  // bends and locations of the four public crossings, out of the turn.
  for(const u of [2.843,4.262])B(u,-.513,start+1.734,.086,2.312,.127,'plain',teal);
  B(3.55,.856,start+1.732,1.704,1.061,.106,'plain',teal);
  B(3.55,.951,start+1.669,1.541,.845,.051,'plain',cream,180);
  for(let j=0;j<11;j++){
    const u=2.932+.118*j,h=1.385+.124*sin(j*.822);
    B(u,h,start+1.635,.123,.122,.026,'plain',teal,180);
    if(j%3===0)B(u,h-.068,start+1.617,.024,.235,.022,'plain',copper,180);
  }
  B(3.55,1.904,start+1.613,1.882,.069,.461,'plain',teal);
  // Planted outcrops at the outer corners. Keep wind-driven foliage below
  // the long view back to the apartment towers.
  reeds();
  for(const [u,v] of [[7.439,3.422],[-7.227,-4.26]]){
    B(u,0,river+v,2.316,.327,.786,'raw',ash);
    B(u,.327,river+v,2.174,.066,.672,'plain',[.103,.071,.042]);
    for(let j=0;j<5;j++)B(u-.855+j*.419,.352,river+v,.536,.654+.218*sin(j+u),.568,'leaf',
      j%2?[.117,.21,.044]:[.214,.284,.064],180,j,'cloudReeds');
  }
  // Vegetation follows the sampled shoreline instead of the mathematical
  // channel axis. The small revetment is exposed above 8.81 m water level.
  for(let i=-21;i<=21;i++){
    const u=i*2.467;
    if(abs(u)<3||plan.street(X+u,Z)<6)continue;
    for(let j=0;j<3;j++){
      const x=X+u+sin(i+j*4),z=shore(x)-5.69-3.72*sin(i*1.22+j*.77);
      const y=terrain(x,z),h=.77+.459*cos(i+j*1.55)**2;
      if(y<8.429||plan.street(x,z)<5||clear(x,z)<3)continue;
      b(x,y-.238,z,2.89,1.194*h,2.29,'leaf',j===2?[.145,.214,.059]:[.069,.163,.044],440,i+j,'cloudReeds');
      if(j===0)b(x+.59,y-.506,z-.382,1.497,.614+h*.168,1.196,'rock',ash,440,i,'frust');
    }
  }

  // A shaded grove between two arcs of seating. Two straight transverse
  // paths and the tree court share one floor, including the deck threshold.
  const garden=Z-24.6,gr=13.04,tip=Z-half;
  B(0,-.414,(garden+gr+tip)/2,4.25,.414,tip-garden-gr,'paving',stone,900);
  B(0,-.462,garden,26.08,.462,26.08,'paving',stone,900);
  B(0,0,garden,11.124,.301,11.124,'raw',ash,900,0,'cyl');
  B(0,.301,garden,10.728,.063,10.728,'plain',[.119,.079,.037],440,0,'cyl');
  for(let j=0;j<24;j++){
    const a=(j+.5)*PI/12,s=sin(a),c=cos(a);
    if(abs(s)>.43){
      B(5.384*s,.298,garden+5.384*c,1.322,.154,.591,'plain',deck,440,a);
    }
    if(j%2===0)tree(X+s*4.244,garden+c*4.244,1.384+.595*rand(),Y+.295);
    if(j%8===1)tree(X+s*2.091,garden+c*2.091,10.362+2.318*rand(),Y+.307);
  }
  for(const s of [-1,1])for(const t of [-1,1]){
    const xp=s*9.643,z=garden+t*9.577;
    B(xp,0,z,4.837,.432,4.837,'tile',teal,440);
    B(xp,.432,z,4.548,.051,4.548,'plain',[.116,.087,.034],440);
    tree(X+xp,z,7.481+rand()*2.866,Y+.388);
    for(let j=0;j<7;j++)tree(X+xp+sin(j*.897)*1.44,z+cos(j*.897)*1.44,1.14+.674*rand(),Y+.374);
    light(X+xp-s*2.963,z,Y);
  }
  for(const s of [-1,1]){
    seat(X+11.428*s,garden,-PI*s*.5);
    // Low boundary seat, set back from the path centre.
    B(4.62*s,0,garden-12.439,4.286,.346,.497,'raw',ash);
    B(4.62*s,.346,garden-12.439,4.494,.116,.579,'plain',deck);
  }
  const court=(x,z)=>abs(x-X)<18.6&&z>garden-gr-5&&z<river+8;
  // Groups of mixed-height trees draw shade onto the landward side of
  // the path. Keep trunks, roots and crowns away from street and rail.
  const woods=[];
  for(let a=lo+28;a<hi-11;a+=53+rand()*51){
    const [centre]=path(a),z0=centre-12-min(23,max(0,centre-7534))*rand();
    for(let n=0;n<11;n++){
      const x=a+rand()*31-15.5,z=z0+rand()*12-6,h=(n%3?6.22:2.72)+rand()*6.7;
      if(z<7507||z>path(x)[0]-7||court(x,z)||clear(x,z)<5+h*.61||plan.street(x,z)<3+h*.59)continue;
      if(pockets.some(([u,v])=>hypot(x-u,z-v)<6))continue;
      if(woods.some(([u,v])=>abs(x-u)<3.42&&abs(z-v)<3.39))continue;
      if(terrain(x,z)<9.67)continue;
      woods.push([x,z]);tree(x,z,h);
    }
  }
  // The parent pass seeds a separate population. Preserve the reach of
  // the promenade, the furnishing pads and the sightline to the landing.
  function free(x,z){
    if(x<lo-12||x>hi+12||z<7496||z>7690)return true;
    if(court(x,z)||abs(z-path(x)[0])<6.73)return false;
    if(pockets.some(([u,v])=>abs(x-u)<7&&abs(z-v)<5.7))return false;
    return !woods.some(([u,v])=>abs(x-u)<3.62&&abs(z-v)<3.61);
  }
  return {free,track,pose:{x:X+1.376,y:Y+1.651,z:end-2.874,yaw:142,pitch:1.5,fov:73}};
}
