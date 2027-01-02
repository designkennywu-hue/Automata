// T-037, City 8. Read the registered homes without editing or building them.
// Run from capital with node chunk/audit/arcade-home-plan.mjs > research/arcade-home.json
import assert from 'node:assert/strict';
import {load} from './load.mjs';
import {truth} from './truth.mjs';
import {flatOf} from './berth.mjs';
const scene=await load('city',8),{world:w,W}=scene;
const f=w.interiors.find(v=>v.type==='herbalist'),t=flatOf(w);
assert(f?.property.housing?.[0]==='Arcade flat'&&f.upperFloor===3.924&&f.flights.length===2);
assert(t.property.above.level===2&&t.property.above.tenure==='Rent');
const {width,depth}=t.property.above.bay;
assert(width===2.4&&depth===1.05);
const h=f.y+f.upperFloor;
const front=-1.3215,rear=-13.818,outer=f.volume.w,inner=outer-.368;
assert(Math.abs(outer-9.463)<.002);
const a=inner*(front-rear)-(inner/2-1.379)*(9.737-2.676);
const b=(3.356+6.945)*(1.759+5.942);
const area={thread:b,arcade:a,gain:(a/b-1)*100,inner,front,rear,outer};
const site=u=>({id:u.property.id,floor:u.y+u.upperFloor,rise:u.upperFloor,stair:u.upperRoute});
const V=truth(scene,[6,8,10,15],true);
function view(u,key){
 const shot=w.shotsExtra[key]||w.shots[key];assert(shot&&shot.dist===0);
 const eye=[shot.x,shot.y,shot.z],local=u.local(eye[0],eye[2]);
 const at=(a,e)=>{
   const j=(shot.yaw+a)*Math.PI/180,k=e*Math.PI/180;
   const d=[-Math.sin(j)*Math.cos(k),Math.sin(k),-Math.cos(j)*Math.cos(k)];
   const q=V.ray(eye,d,100);
   if(!q)return {distance:100,mesh:'open'};
   return {distance:q.t,mesh:q.b.name,local:u.local(q.p[0],q.p[2]),y:q.p[1]};
 };
 const hits=[];
 for(let i=-20;i<=20;i++)for(let j=-6;j<=6;j++)hits.push(at(i,j).distance);
 hits.sort((a,b)=>a-b);
 return {key,shot,local,above:shot.y-u.y-u.upperFloor,rays:hits.length,
   median:hits[(hits.length-1)/2],clear5:hits.filter(d=>d>=5).length,clear10:hits.filter(d=>d>=10).length,
   horizontal:at(0,0),centre:at(0,-shot.pitch)};
}
const views={thread:view(t,'threadglance'),arcade:view(f,'bencaopilot'),porch:view(f,'bencaoporch')};
// Match the 50 mm grid of the initial reservation including both edges.
// The rotated bay is parallel to the through aisle. Check an extra border
// and a shifted control to locate the first interference with the tables.
function pad(cx,cz,margin=0){
 let blocked=0,high=-Infinity,low=Infinity,tested=0;
 for(let i=0;i<=21+2*margin;i++)for(let j=0;j<=48+2*margin;j++){
  const [x,z]=f.at(cx-depth/2+(i-margin)*.05,cz-width/2+(j-margin)*.05);
  const floor=W.floor(x,z,h+.06,.09);
  if(!(Math.abs(floor-h)<=.05)||W.solid(x,z,h+.05,h+1.55))blocked++;
  high=Math.max(high,floor-h);low=Math.min(low,floor-h);tested++;
 }
 return {cx,cz,width:depth+margin*.1,length:width+margin*.1,blocked,tested,high,low};
}
const candidate=pad(1.25,-3.08),extra=pad(1.25,-3.08,2),table=pad(1.5,-3.08);
assert(!candidate.blocked&&candidate.tested===1078&&table.blocked>0);
// Reserve a straight 1.00 m strip between gallery and bedroom lobby.
// The sweep covers the width of the strip, including its outside edges.
const walk={width:1,x:.15,start:-.73,end:-10.684,columns:0,blocked:0,bayHits:0};
for(let i=0;i<=20;i++)for(let j=0;j<=200;j++){
 const u=walk.x+(i-10)*.05,v=walk.start+j/200*(walk.end-walk.start);
 const [x,z]=f.at(u,v);
 if(Math.abs(u-candidate.cx)<=depth/2&&Math.abs(v-candidate.cz)<=width/2)walk.bayHits++;
 if(W.solid(x,z,h+.05,h+1.95)||Math.abs(W.floor(x,z,h+.06,.09)-h)>.05)walk.blocked++;
 walk.columns++;
}
assert.equal(walk.bayHits,0);
const result={seed:8,thread:site(t),arcade:site(f),area,views,candidate,extra,table,walk};
console.log(JSON.stringify(result,(_,x)=>typeof x==='number'?+x.toFixed(6):x,2));
