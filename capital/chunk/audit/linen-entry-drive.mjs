// Closed-loop ordinary low-gait controls. Generate one path from the plan
// before entering the building. The descending leg reuses every point.
const {sin,cos,min,max,PI,atan2,hypot,ceil,abs}=Math;
const delta=x=>atan2(sin(x),cos(x)), deg=x=>delta(x)*180/PI;
export function drive({world:w,W,B,prowl:P},hz,outing=null){
 // Match the two contact spheres used by this build's walking controller.
 // The original controller has scale 1. The smaller body uses the same
 // scale for standing height, longitudinal offsets and sphere radii.
 const scale=P.PROWL.radius/.42;
 if(!(scale>0&&abs(P.PROWL.stand-.95*scale)<1e-8))throw Error('Unexpected Prowl proportions');
 const offsets=[.62*scale,-.45*scale],radius=.4*scale;
 const f=w.linenEntry,path=[[-5.65,17.07]],bay=f.bay;
 const line=(X,Z)=>{
  const [x,z]=path.at(-1),n=ceil(hypot(X-x,Z-z)/.02);
  for(let i=1;i<=n;i++)path.push([x+(X-x)*i/n,z+(Z-z)*i/n]);
 };
 const turn=(u,v,r,a,b)=>{
  const n=ceil(r*abs(b-a)/.02);
  for(let i=1;i<=n;i++){const t=a+(b-a)*i/n;path.push([u+r*cos(t),v+r*sin(t)])}
 };
 line(.14,17.07);turn(.14,16.12,.95,PI/2,0);
 for(let i=0;i<7;i++){
  line(1.09,9.15);turn(2.05,9.15,.96,PI,2*PI);line(3.01,12.64);
  if(i!==6)turn(2.05,12.64,.96,0,PI);
 }
 turn(3.97,12.64,.96,PI,PI/2);
 line(...bay);
 const [x,z]=f.at(...path[0]),ground=W.floor(x,z,f.y+.12,.17),dt=1/hz;
 const p=P.createProwl([x,ground+P.PROWL.stand,z],[0,0,0],f.a-PI/2,true);
 const local=()=>f.local(p.p[0],p.p[2]),speed=()=>hypot(...p.v);
 const record=()=>({ticks:r.ticks,at:local(),floor:p.floor,angle:deg(p.yaw-f.a),speed:speed()});
 const r={hz,start:path[0],end:bay,ground,ticks:0,metres:0,corrected:0,maxCorrection:0,residual:0,
  track:[],ascending:[],descending:[],minimum:Infinity,maximum:-Infinity};
 function act(look,go){
  const [u,,v]=p.p;B.select(p.p);
  P.prowl(p,{f:go,r:0,look,low:true,sport:false,jump:false},B,dt);r.ticks++;
  const dx=p.p[0]-u,dz=p.p[2]-v;
  const corrected=hypot(dx-p.v[0]*dt,dz-p.v[2]*dt);
  r.metres+=hypot(dx,dz);
  if(corrected>.00001){r.corrected++;r.maxCorrection=max(r.maxCorrection,corrected)}
  if(!p.grip||p.climb||p.hit||!p.p.every(Number.isFinite))throw Error('Lost support or hit at '+local());
  for(const a of offsets){
   const q=p.p.map((v,k)=>v+a*P.ahead(p)[k]),hit=P.wall(B,q,radius,p.floor);
   if(hit?.deep>r.residual){r.residual=hit.deep;r.deepest={...record(),a}}
  }
  r.minimum=min(r.minimum,p.floor);r.maximum=max(r.maximum,p.floor);
  if(r.ticks%(hz/4)===0)r.track.push(record());
 }
 function leg(points,back){
  let i=0,last=0,stuck=0,levels=back?r.descending:r.ascending;
  const target=points.length-1;
  let ready=!back;
  for(let j=0;j<hz*230;j++){
   const [u,v]=local(),dist=k=>hypot(u-points[k][0],v-points[k][1]);
   const lim=min(target,i+15);
   for(let k=i+1;k<=lim;k++)if(dist(k)<dist(i))i=k;
   if(i>last){last=i;stuck=0}else if(++stuck>hz*4)throw Error('Stopped moving');
   const at=min(target,i+15),[X,Z]=f.at(...points[at]),look=atan2(p.p[0]-X,p.p[2]-Z);
   if(!ready&&abs(deg(look-p.yaw))<20)ready=true;
   const d=dist(target),turning=abs(v-8.3)<1.35||abs(v-13.32)<1.36||v>15.6;
   const go=!ready?.085:d<.015?0:min(turning?.50:.84,max(.079,d*1.65));
   act(look,go);
   const stop=back?13-levels.length:levels.length+1;
   if((back?stop>=0:stop<=14)&&abs(p.floor-(f.y+stop*1.75))<.045)levels.push(record());
   if(d<.015&&speed()<.001){
    for(let i=0;i<hz;i++)act(look,0);
    return {...record(),error:hypot(...local().map((v,k)=>v-points[target][k]))};
   }
  }
  throw Error('Travel timed out');
 }
 try{
  r.park=leg(path,false);
  const d=r.park;
  let side=1,end=2;
  for(const a of offsets){
   const [u,v]=f.local(p.p[0]+a*P.ahead(p)[0],p.p[2]+a*P.ahead(p)[2]);
   side=min(side,.525-abs(v-bay[1])-radius);end=min(end,1.2-abs(u-bay[0])-radius);
  }
  Object.assign(d,{side,end,heading:abs(deg(p.yaw-f.a+PI/2))});
  if(d.error>.05||d.heading>5||side<0||end<0||r.ascending.length!==14)throw Error('Missed dock');
  if(outing)r.visits=outing({r,f,p,hz,local,speed,act,record,deg,P});
  r.back=leg(path.toReversed(),true);
  if(r.back.error>.05||abs(r.back.floor-ground)>.045||r.descending.length!==14)throw Error('Missed street return');
 }catch(e){r.failure={...record(),message:e.message}}
 r.seconds=r.ticks/hz;
 r.ok=!r.failure&&r.residual===0&&r.corrected===0;
 return r;
}
