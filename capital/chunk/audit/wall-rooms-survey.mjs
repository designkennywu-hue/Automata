// Re-measure the accepted station. Read-only sampling of the private
// world and 2-D annotations. No proposed object enters the scene.
import {fileURLToPath} from 'node:url';
import {readFileSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {truth} from './truth.mjs';
import {paths,home,work,drop,radius,num,len} from './wall-rooms-data.mjs';
export const source=fileURLToPath(new URL('../../',import.meta.url));
export const ready=()=>assert(!readdirSync(source+'../Plan/collab').some(x=>/^B\d+\.(ready|reviewing)$/.test(x)),'Live measurements in progress');
export const digest=v=>createHash('sha256').update(v).digest('hex');
const {cos,sin,min,max,abs,hypot,PI}=Math;
const survey=q=>[q[0],q[1]+6360];
const phase=1.88;
export async function measureSite(){
 ready();
 const previous=process.env.ROOT;
 process.env.ROOT=source;
 const live=await import('./load.mjs?wallRoomRegistry');
 const index=w=>w.interiors.map(q=>({name:q.title,type:q.type,layout:q.layout,at:[q.x,q.z-6360,q.y-10].map(x=>num(x)),id:q.property?.id??null,view:q.keys?.[0]??null,cleanup:!!q.cleanup}));
 const currentIndex=async()=>index((await live.load('wall',8)).world);
 const currentRooms=await currentIndex();
 ready();
 const base=process.env.WALL_ROOMS_BASE||'/tmp/astra-b24/wall-effects/capital';
 process.env.ROOT=base;
 const f='/src/chunk/exchange.json',raw=readFileSync(base+f),spec=JSON.parse(raw),control='/tmp/astra-b16/station/after-f03esT/capital';
 const hash=digest(raw);
 assert.equal(hash,digest(readFileSync(control+f)),'Different station');
 const {load}=await import('./load.mjs'),L=await load('wall',8),{world:w,W}=L;
 ready();assert(w.exchange);
 const r=index(w);
 if(previous==null)delete process.env.ROOT;
 else process.env.ROOT=previous;
 console.log('Rooms',r);
 const V=truth(L),keep=[],shells={};
 for(const name of ['Station crew room','intake']){
  const g=spec.groups[name];assert(g);
  shells[name]=g.boxes.filter(b=>b.h>.141&&b.y<6&&b.mat!=='stair').map(({x,X,v,V,y,h,mat},i)=>[x,v,X,V,num(y),num(h),mat]);
 }
 for(const [k,g] of Object.entries(spec.groups)){
  if(!['Station crew room','Intake partner','intake','station','platformStairs','streetEdges','staging','squareCanopy','scales'].includes(k))continue;
  for(const [i,b] of g.boxes.entries()){
   if(b.x>=182||b.X<=68||b.V<=-1112||b.v>=-1031||b.y>=12||b.h<=.175)continue;
   if(b.mat==='stair')continue;
   keep.push([k,i,...[b.x,b.v,b.X,b.V,b.y,b.h].map(x=>num(x))]);
  }
 }
 // Check clear width throughout. Nine transverse points every 10 cm.
 // At each change of heading also sweep a complete disc at 10 cm rings.
 function assess(pts,options={}){
  const {floor=.14,dist=.1,half=1.07,cap=phase}=options;
  let count=0,lo=1e5,hi=-1e5,maxJump=0,collisions=0,contacts=[],last,top=1e5,down=0;
  function probe(u,v,mid){
   const z=v+6360,g=W.floor(u,z,10+floor,.108),dy=g-10;
   const occupied=W.solid(u,z,10+floor+.069,10+floor+cap);
   const fault=abs(dy-floor)>.043||occupied;
   if(mid){
    if(last!==undefined)maxJump=max(maxJump,abs(g-last));
    last=g;
    const h=V.ray([u,10+floor+.33,z],[0,1,0],13);if(h)top=min(top,h.t+.33);
    const q=V.ray([u,10+floor+.31,z],[0,-1,0],.56);
    if(!q||abs(q.p[1]-g)>.044)down++;
   }
   count++;lo=min(lo,dy);hi=max(hi,dy);
   if(fault){collisions++;if(contacts.length<4)contacts.push([num(u),num(v),num(dy),occupied])}
  }
  for(let i=1;i<pts.length;i++){
   const [x,z]=pts[i-1],dx=pts[i][0]-x,dz=pts[i][1]-z,d=hypot(dx,dz),n=Math.ceil(d/dist);
   for(let j=0;j<=n;j++)for(let k=-4;k<=4;k++){
    const off=k*half/4;probe(x+dx*j/n+dz*off/d,z+dz*j/n-dx*off/d,k===0);
   }
  }
  for(const [x,z] of pts)for(let i=1;i<=11;i++)for(let k=0;k<72;k++){
   const r=half*i/11,a=PI*k/36;probe(x+r*cos(a),z+r*sin(a),false);
  }
  return {d:num(len(pts)),count,lo:num(lo),hi:num(hi),maxJump:num(maxJump),collisions,contacts,roofAboveDatum:top<1e4?num(top+floor):null,unsupportedCentre:down};
 }
 const routes={};
 for(const [key,pts] of Object.entries(paths)){
  if(key==='climb')continue;
  ready();
  const h=routes[key]=assess(pts);
  console.log(key,h);
 }
 if(process.argv.includes('--probe')){
  const spans=[];
  for(let v=-1057;v<=-1029;v+=.5){
   let edge=null,row=[];
   for(let x=118;x<=176;x+=.25){
    const k=x<176&&W.solid(x,v+6360,10.209,12.02);
    if(k&&edge===null)edge=x;
    if(!k&&edge!==null){row.push([edge,x-.25]);edge=null;}
   }
   const last=spans.at(-1);if(last&&JSON.stringify(last.row)===JSON.stringify(row))last.hi=v;
   else spans.push({lo:v,hi:v,row});
  }
  console.log('occupied',JSON.stringify(spans));
 }
 const old=spec.paths.dock.p;assert.equal(old[2][0],145);
 const curb=assess([old[2],old[3]]);
 const floorAt=(u,v,y)=>num(W.floor(u,v+6360,y+10,.04)-10,4);
 // The pressed steel dock remains at its original height. This check
 // follows the slot before cutting, split at the lip so the cut face
 // does not count as a low obstruction.
 function grid(x,X,v,V1,expected){
  let count=0,bad=0,minimum=1e5,maximum=-1e5,ceiling=1e5;
  const nx=Math.ceil((X-x)/.1),nz=Math.ceil((V1-v)/.1);
  for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
   const u=x+(X-x)*i/nx,z=v+(V1-v)*j/nz,y=floorAt(u,z,expected);
   const q=V.ray([u,11,z+6360],[0,1,0],8);
   if(q)ceiling=min(ceiling,q.p[1]-10);
   if(abs(y-expected)>.002||W.solid(u,z+6360,10+expected+.01,10+expected+2.47))bad++;
   count++;minimum=min(minimum,y);maximum=max(maximum,y);
  }
  return {count,bad,minimum,maximum,ceiling:ceiling<1e4?num(ceiling):null};
 }
 const atHome={
  street:grid(145.60,153.99,-1049.50,-1047.10,.14),
  room:grid(154.01,158.99,-1049.59,-1042.11,.85)
 };
 const atJob=grid(87.1,92.66,-1055.3,-1050.3,.14);
 console.log('Slot',atHome,atJob,'shortcut',curb);
 function cast(room){
  const [x,z,y]=room.eye;
  return room.targets.map(([X,Z,Y])=>{
   const slope=[X-x,Y-y,Z-z],d=hypot(...slope),hit=V.ray([x,10+y,z+6360],slope.map(v=>v/d),100);
   if(!hit)return {target:[X,Z,Y],miss:true};
   const [u,v,h]=[hit.p[0],hit.p[2]-6360,hit.p[1]-10];
   const site=Object.entries(spec.groups).flatMap(([k,g])=>g.boxes.some(b=>u>b.x-.01&&u<b.X+.01&&v>b.v-.01&&v<b.V+.01&&h>b.y-.01&&h<b.h+.01)?[k]:[]);
   return {target:[X,Z,Y],mesh:hit.b.name,hit:[u,v,h].map(n=>num(n)),distance:num(hit.t),site};
  });
 }
 const sight={home:cast(home),job:cast(work),detour:cast({eye:[143.58,-1036.23,1.37],targets:[[149,-1036.23,1.37]]})};
 console.log('Views',JSON.stringify(sight));
 const original={southStair:spec.paths.southStair,intake:spec.paths.intake,dock:spec.paths.dock,handlingRoof:spec.paths.handlingRoof,start:spec.views.exchangeStart};
 return {base,control,hash,rooms:r,currentRooms,shells,keep,original,routes,shortcut:curb,atHome,atJob,sight};
}
