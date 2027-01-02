// City 8, facing tenement and tailor's flat, in metres. Work only on the
// surveyed tenancy. Other districts, shifted leases and test massings
// without the pair keep their source geometry.
import {kit,metal,wood,stone,linen,brass,paper,steel,honey,walnut,ink,bronze,porcelain} from './room-kit.js';
import {roomEnvelope} from '../room-camera.js';
import {frame} from './room-sites.js';

const {sin,cos,PI,abs}=Math;
const near=(a,b)=>abs(a-b)<.002;
const lease='city-tailor-1951-68826';
const degree=PI/180,turn=-78*degree;
const rotate=(x,z)=>[-5.7+cos(turn)*(x+4.619)+sin(turn)*(z-1.314),
                     .328+cos(turn)*(z-1.314)-sin(turn)*(x+4.619)];

// Group all affected parts before touching a row. The furniture belongs
// to the original kit, the wall and older windows to the facing lot.
function survey(w,f){
  const D=w.data,T=f.upperFloor;
  let core,tile;
  const groups={gate:[],desk:[],cabinet:[],line:[],bars:[],machine:[],retire:[],windows:[],panes:[],glass:[]};
  for(const draw of w.draws){
    if(draw.mover)continue;
    const local=draw.tenant&&near(draw.x,f.x)&&near(draw.z,f.z-1);
    if(!local&&draw.mesh!=='box')continue;
    for(let i=draw.first*12;i<(draw.first+draw.count)*12;i+=12){
      if(abs(D[i]-f.x)>15||abs(D[i+2]-f.z)>20)continue;
      const y=D[i+1]-f.y,h=y-T,[u,v]=f.local(D[i],D[i+2]);
      if(!local){
        if(u< -10.5&&u> -11.91&&v>7.18&&v<7.34&&(near(y,1.029)||near(y,.059)||near(y,.245))&&y>0&&y<1.1)
          groups.gate.push(i);
        if(near(u,-8.228)&&near(v,17.240)&&near(D[i+6],15)&&near(D[i+5],21))core=i;
        if(near(u,-8.192)&&near(v,9.689)&&near(D[i+6],.123)&&near(D[i+5],20.991))tile=i;
        if(y>4.24&&y<5.86&&abs(D[i+3]-f.a+PI)<.006&&v>9.521&&v<9.63&&
           (abs(u+7.169)<.33||abs(u+5.221)<.27))groups.windows.push(i);
      }else if(u> -5.8&&u< -3.4&&v>.10&&v<1.70&&h>=0&&h<1.6)groups.desk.push(i);
      else if(near(v,2.619)&&u< -6.125)groups.cabinet.push(i);
      else if(v>2.547&&v<2.571&&u< -4.2&&h>=0)groups.line.push(i);
      else if(near(v,3.586)&&u< -4.125&&near(D[i+5],2.36))groups.bars.push(i);
      else if((near(u,-5.31)&&near(v,1.744)&&near(D[i+5],2.718))||
              (u< -4.535&&u> -5.99&&v>9.27&&v<9.664&&y>3.56&&y<6.78))groups.retire.push(i);
      else if(u>= -4.23&&u< -2.44&&v> -2.153&&v<-.594&&y<1.55)groups.machine.push({i,draw,u,v,y});
    }
  }
  if(core==null||tile==null||!w.atrialGlass?.vertices||!w.plan?.barriers)return;
  // Match both panes and their paired collision planes by the measured
  // lower corners. Keep the transoms and the sliding door beyond the desk.
  const match=(x,y,z)=>{
    const [u,v]=f.local(x,z);
    return near(v,1.744)&&near(y-f.y,T+.57)&&u< -3.80&&u> -6.94;
  };
  for(const b of w.plan.barriers)if(match(b.cx,b.y0,b.cz))groups.panes.push(b);
  const A=w.atrialGlass.vertices;
  for(let i=0;i<A.length;i+=48)if(match(A[i],A[i+1],A[i+2]))groups.glass.push(i);
  const sizes={gate:9,windows:14,desk:178,cabinet:21,line:16,bars:15,retire:29,machine:55,panes:2,glass:2};
  if(Object.entries(sizes).some(([k,n])=>groups[k].length!==n))return;
  return {...groups,core,tile};
}

function apartment(w,f,G){
  const D=w.data,T=f.upperFloor;
  function move(i,x,z){[D[i],D[i+2]]=f.at(x,z);}
  for(const i of G.desk){
    move(i,...rotate(...f.local(D[i],D[i+2])));
    D[i+3]+=turn;
  }
  for(const i of G.cabinet)move(i,f.local(D[i],D[i+2])[0],-2.503);
  for(const i of G.line){
    const [u,v]=f.local(D[i],D[i+2]);
    move(i,u+5.4,v+.177);
    if(!near(D[i+1]-f.y,T+3.083))D[i+1]+=.4;
    if(near(D[i+5],.635))D[i+5]-=.4;
  }
  for(const i of G.bars)D[i+5]=.635; // Retain uprights up to the 1.071 m handrail.
  const glass=w.atrialGlass.vertices;
  w.atrialGlass.vertices=glass.filter((_,i)=>!G.glass.includes(i-i%48));
  w.plan.barriers=w.plan.barriers.filter(b=>!G.panes.includes(b));
  const desk=f.property.fixtures.find(p=>p.role==='upper apartment workstation');
  if(desk)[desk.x,desk.z]=f.at(...rotate(-4.565,1.124));
  const seat=rotate(-4.612,.532),views=w.shotsExtra;
  const pose=([u,v],h,yaw,pitch,fov,mood)=>{
    const [x,z]=f.at(u,v);
    return {x,y:f.y+T+h,z,yaw:f.a/degree+yaw,pitch,fov,mood,dist:0,indoor:true};
  };
  for(const mood of ['day','night']){
    views['deskB-seat-'+mood]=pose(seat,1.34,-202,5,53,mood);
    views['deskB-stand-'+mood]=pose([-4.02,.436],1.65,-201,5,53,mood);
  }
  // Existing navigation bookmarks hold references to these same objects.
  Object.assign(views.threadglance,views['deskB-seat-day']);
  Object.assign(views.windowdesk,views['deskB-stand-day']);
  Object.assign(views.threadseat,pose(seat,1.34,-258,7,54,'day'));
  if(f.special.threadhelm){
    const [u,v,y,yaw,pitch,fov]=f.special.threadhelm,p=rotate(u,v);
    f.special.threadhelm=[...p,y,yaw-78,pitch,fov];
    Object.assign(views.threadhelm,pose(p,y-T,yaw-78,pitch,fov,'day'));
  }
}

// Reuse the actual lockstitch assembly from the workbench downstairs,
// facing the operator. The near side of the table carries the foot control.
function machine(K,f,D,rows){
  for(const {i,draw,u,v,y} of rows)
    K.emit(draw.mesh,1.285-(u+3.345),y+.004,1.515-(v+1.768),
      D[i+4],D[i+5],D[i+6],[D[i+8],D[i+9],D[i+10]],D[i+7]&~16400,
      PI+D[i+3]-f.a,D[i+11],draw.near);
}
function mannequin({emit,cyl,b}){
  const x=.733,z=.51,a=PI-.285,c=[.798,.105,.031];
  cyl(x,.204,z,.363,.039,ink);
  cyl(x,.243,z,.032,.96,bronze,brass);
  emit('inFittingCurtain',x,.849,z,.352,.447,.14,[.69,.092,.027],linen,a);
  for(const [mesh,dye] of [['inBlazer',c],['inRevers',[.97,.205,.052]],['inShirt',paper]])
    emit(mesh,x,1.179,z,.603,.752,.285,dye,linen,a);
  cyl(x,1.921,z,.118,.068,paper,linen);
  cyl(x,1.989,z,.099,.018,walnut,wood);
  cyl(x,2.006,z,.044,.035,bronze,brass);
  for(let j=0;j<3;j++)b(x+.12*sin(a),1.429-j*.063,z+.12*cos(a),.017,.017,.015,bronze,brass,a);
}

// Compact within the original draw batches only. The displaced hatch and
// mullion rows are filled with new fixtures, preserving all unrelated ids.
function install(w,f,G,groups){
  const D=w.data,removed=new Set(G.retire),reuse=[];
  for(const d of w.draws){
    if(!d.tenant||!near(d.x,f.x)||!near(d.z,f.z-1))continue;
    let first=d.first;
    for(let j=d.first;j<d.first+d.count;j++){
      if(removed.has(12*j))continue;
      if(j!==first)D.copyWithin(first*12,j*12,j*12+12);
      first++;
    }
    const count=d.first+d.count-first;
    if(count)reuse.push({first,count});
    d.count-=count;
  }
  const bounds={x:f.x,y:f.y+f.upperFloor,z:f.z+6,r:17,tenant:true};
  for(const {first,count} of reuse){
    const g=groups.find(k=>k.rows.length>=count*12);
    D.set(g.rows.splice(0,count*12),first*12);
    w.draws.push({...bounds,first,count,near:g.near,mesh:g.mesh});
  }
  const size=groups.reduce((n,k)=>n+k.rows.length,0);
  const all=new Float32Array(D.length+size);
  all.set(D);
  let j=D.length;
  for(const {rows,near,mesh} of groups){
    if(!rows.length)continue;
    all.set(rows,j);
    w.draws.push({...bounds,mesh,near,first:j/12,count:rows.length/12});
    j+=rows.length;
  }
  w.data=all;w.copies=all.length/12;
}

export function threadWorkroom(w){
  const seed=w.seed??new URLSearchParams(globalThis.location?.search||'').get('seed')??8;
  if(+seed!==8||w.threadLane?.shop!==lease||w.threadLane.workroom)return;
  const f=w.interiors.find(o=>o.property.id===lease);
  if(!f||!f.property.above?.bay||!f.special?.threadhelm)return;
  const G=survey(w,f);
  if(!G)return;
  const {core,tile,windows}=G,data=w.data;
  apartment(w,f,G);
  const a=data[core+3]+PI,c=cos(a),s=sin(a),X=data[core],Z=data[core+2],D=data[core+6];
  const at=(x,z)=>[X+x*c+(z-D/2)*s,Z-x*s+(z-D/2)*c];
  const floor=3.563,ceiling=6.625,left=.225,right=3.574,back=3.36;
  // Reuse the original body and two sets of seven blind sash parts.
  // Four returns plus a rear web enclose the cavity in the solid tower.
  // The facing receives the same clear cut, including the door threshold.
  function cut(index,wall){
    const row=data.slice(index,index+12),width=row[4],bottom=row[1]-f.y;
    const depth=wall ? .0104 : back,front=wall?-.1126:0;
    let i=index;
    function slab(l,r,y,h,z,b){
      const [x,v]=at((l+r)/2,(z+b)/2);
      data.set([x,f.y+y,v,row[3],r-l,h,b-z,...row.slice(7)],i);
      i=windows.shift();
    }
    slab(-width/2,width/2,bottom,floor-bottom,front,depth);
    slab(-width/2,width/2,ceiling,row[5]+bottom-ceiling,front,depth);
    slab(-width/2,left,floor,ceiling-floor,front,depth);
    slab(right,width/2,floor,ceiling-floor,front,depth);
    if(!wall)slab(-width/2,width/2,bottom,row[5],back,D);
    windows.unshift(i);
  }
  cut(core,false);cut(tile,true);
  const oak=[.437,.179,.061],teal=[.05,.255,.257],cream=[.896,.752,.518],coral=[.798,.105,.031];
  // Shift the seven remaining sash parts to the real workroom lining.
  function panel(u,y,v,l,h,d,col,m){
    const [x,z]=at(u,v);
    data.set([x,f.y+floor+y,z,a,l,h,d,m|16384,...col,.711],windows.shift());
  }
  const mid=(left+right)/2,L=right-left,H=ceiling-floor;
  panel(mid,-.006,1.62,L,.01,3.48,honey,wood);
  panel(mid,H-.036,1.64,L,.036,3.44,cream,stone);
  panel(left+.016,.004,1.658,.032,H-.04,3.4,cream,stone);
  panel(right-.016,.004,1.658,.032,H-.04,3.4,cream,stone);
  panel(mid,.004,back-.022,L-.064,H-.04,.044,cream,stone);
  panel(mid,2.638,-.047,L,H-2.638,.164,teal,wood);
  panel(1.318,.004,-.047,2.186,.706,.164,teal,wood);

  const rule={H,frontEdge:3.8,accent:teal};
  const shop=kit({y:f.y+floor,a,at},47,rule);
  const {b,cyl,lit,point,emit}=shop;
  // A framed opening and open 1.01 m sliding doorway on the existing
  // landing. Door leaf has slid behind the sill. No rail is removed here.
  for(const x of [.286,2.391,3.506])b(x,0,-.067,.097,2.644,.143,oak);
  for(const y of [2.234,2.58])b(mid,y,-.068,L,.057,.166,oak);
  b(1.34,.71,-.057,2.113,.074,.217,oak);
  b(1.34,.623,-.138,2.104,.052,.041,bronze,brass);
  for(const x of [.89,1.508,2.084,2.964])b(x,2.285,-.06,.027,.297,.046,oak);
  b(2.952,-.02,-.073,1.017,.038,.203,steel,metal);
  for(const x of [1.322,2.301])b(x,.006,.102,.041,2.224,.054,teal);
  for(const h of [.021,.761,2.171])b(1.813,h,.102,.967,.041,.052,teal);
  // Garment form and a freestanding lockstitch machine. The rack is on
  // the rear wall, with accessible floor and a stool on the window side.
  b(.733,.004,.51,.599,.2,.586,walnut);
  mannequin(shop);
  machine(shop,f,data,G.machine);
  for(const x of [.42,3.349]){
    b(x,.005,2.903,.063,2.452,.077,walnut);
    b(x,2.193,3.082,.053,.061,.451,walnut);
  }
  b(1.884,2.197,2.871,2.987,.043,.053,bronze,brass);
  b(1.884,2.412,3.058,3.033,.047,.509,honey);
  b(1.884,.401,3.058,3.033,.054,.509,honey);
  for(let i=0;i<5;i++){
    const x=.717+i*.58,z=2.886,y=1.216-[.05,.13,.014,.077,.179][i];
    const dye=[teal,[.899,.451,.063],paper,coral,[.06,.14,.313]][i];
    cyl(x,2.018,z,.017,.187,bronze,brass);
    b(x,1.981,z,.418,.039,.052,walnut);
    for(const [mesh,color] of [['inBlazer',dye],['inRevers',cream],['inShirt',porcelain]])
      emit(mesh,x,y,z,.561,2.038-y,.21,color,linen,PI+.102);
    for(let j=0;j<2+i%2;j++)emit('inFold',x,.455+j*.073,3.042,.492,.072,.388,j?dye:paper,linen,.033*j);
    const h=.305+.062*(i%3);
    for(let j=-1;j<=1;j++)emit('inClothRoll',x+j*.154,2.46,3.045,.15,h,.15,j?dye:paper,linen);
  }
  for(const [x,z] of [[1.069,.836],[2.598,1.992]]){
    for(const q of [-1,1])cyl(x+.424*q,2.682,z,.017,.354,steel);
    b(x,2.606,z,1.118,.086,.244,teal,metal);
    lit(x,2.583,z,1.066,.045,.187,[1,.76,.381],3.74);
    point(x,2.46,z,3.51,[1,.679,.381],8.35);
  }
  // Daylight-balanced task lights, one over the desk and one at the
  // loggia. Keep throw local so neither lamp reaches the opposite wall.
  const flat=kit(f,29,{...rule,H:f.upperFloor+3.124});
  for(const [v,power] of [[.788,8.8],[2.675,5.35]]){
    const u=-5.128,h=f.upperFloor+3.027;
    flat.b(u,h,v,1.336,.095,.274,paper,metal);
    flat.lit(u,h-.034,v,1.287,.035,.229,[1,.966,.879],2.26);
    flat.point(u,h-.169,v,3.993,[1,.946,.842],power);
  }
  f.lights=new Float32Array([...f.lights,...shop.lamps,...flat.lamps]);
  const stairs=outerFlight(data,G.gate,at,a,f.y);
  install(w,f,G,[...shop.groups.values(),...flat.groups.values(),...stairs.groups.values()]);
  // The 0.72 m outdoor camera cannot pass through a 1.018 m doorway.
  // Use the normal indoor near plane and radius for the workroom and landing.
  const old=w.cameraRadius;
  const [cx,cz]=at(mid,back/2);
  const interior=roomEnvelope(frame(cx,f.y+floor,cz,a),L,back,H);
  const [lx,lz]=at(3.046,-1.32);
  const landing=roomEnvelope(frame(lx,f.y+floor,lz,a),1.536,2.382,H);
  const [sx,sz]=at(0,-2.014);
  const stair=roomEnvelope(frame(sx,f.y,sz,a),7.64,1.08,floor+1.966);
  w.cameraRadius=p=>Math.min(old?.(p)??.72,interior(p),landing(p),stair(p));

  w.threadLane.workroom={...frame(cx,f.y+floor,cz,a),width:L,depth:back,height:H,door:at(2.952,-.073)};
  laneLight(w,f);
}

// The first original run goes to the far landing. Under the upper run,
 // a second approach can reach the workroom directly without a bridge
 // over another stair. Fold the old ground gate against its side rail.
function outerFlight(data,gate,at,a,y){
  for(const i of gate){
    const x=(data[i]-at(0,0)[0])*cos(a)-(data[i+2]-at(0,0)[1])*sin(a);
    [data[i],data[i+2]]=at(-3.634,-1.648-(x+3.0458));
    data[i+3]+=PI/2;
  }
  const K=kit({at,a,y},62,{H:-1}),{b,emit}=K;
  const run=4.5666,steps=22,pitch=run/steps,v=-2.014;
  const concrete=[.341,.352,.323],rail=[.081,.146,.125];
  for(let i=0;i<steps;i++){
    const u=-run/2+pitch*(i+.5),h=.016+(i+1)*3.5/steps;
    b(u,h,v,pitch+.009,.047,.923,concrete,stone);
    b(u-(pitch-.023)*.5,h+.023,v,.029,.027,.924,steel,metal);
    for(const q of [-1,1])b(u,h+.016,v+q*.446,.04,.962,.041,rail,metal);
  }
  for(const q of [-1,1]){
    emit('inRake',0,.024,v+q*.479,run,3.565,.077,steel,metal);
    emit('inRake',0,1.029,v+q*.479,run,3.575,.045,[.46,.51,.49],metal);
  }
  return K;
}

// A short throw across the lane approximates sky reflected by the upper
// storeys. Drive it with the engine's continuous sky setting. The practical
// lights stay independent and the extra contribution is zero at night.
function laneLight(w,f){
  const lamps=w.lamps,air=w.air,start=w.lights.byteLength;
  const patch=new Float32Array(24);
  const faces=[[-7.681,6.124,8.961,67],[-3.592,6.671,8.373,52]];
  faces.forEach(([u,v,y],j)=>{
    const [x,z]=f.at(u,v);
    patch.set([x,f.y+y,z,8.35,0,0,0,3.1,0,-1,0,-.46],12*j);
  });
  const lights=new Float32Array(w.lights.length+patch.length);
  lights.set(w.lights);lights.set(patch,w.lights.length);w.lights=lights;
  let settings,previous=0;
  w.air=(S,...rest)=>{air?.(S,...rest);settings=S;};
  w.lamps=(eye,write)=>{
    lamps?.(eye,write);
    const day=Math.max(0,Math.min(1,((settings?.sky??.55)-.55)/1.2));
    if(previous===day)return;
    previous=day;
    faces.forEach(([,,,power],j)=>{
      const p=day*power;
      patch.set([p*.912,p*.966,p],j*12+4);
    });
    write(start,patch);
  };
}
