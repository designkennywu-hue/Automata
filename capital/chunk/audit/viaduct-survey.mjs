// City 8 T-084. Measurement of the frozen road network and emitted supports.
// No meshes, placements, shots or runtime state are added.
import {join} from 'node:path';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {save,ready,json} from './school-court-base.mjs';
import {home,folder,lens,verify} from './viaduct-camera.mjs';
const origin=[lens.x,lens.z],radius=80,{max,min,cos,sin,atan2,abs,hypot,sqrt}=Math;
const dist=(a,b=origin)=>hypot(a[0]-b[0],a[1]-b[1]),mix=(a,b,f)=>a.map((x,i)=>x+(b[i]-x)*f);
const toXZ=([x,y,z])=>[x,z],round=(x,n=3)=>+x.toFixed(n);
function clip(a,b,r=radius){
 const x=a[0]-lens.x,z=a[1]-lens.z,u=b[0]-a[0],v=b[1]-a[1],k=u*u+v*v;
 if(k<1e-14)return dist(a)<=r?[a,b]:null;
 const t=-(u*x+v*z)/k,s=(r*r-(x+t*u)**2-(z+t*v)**2)/k;
 if(s<0)return null;
 const l=max(0,t-sqrt(s)),h=min(1,t+sqrt(s));
 return l>h?null:[mix(a,b,l),mix(a,b,h)];
}
const within=(p,r=radius)=>p.some((a,i)=>clip(a,p[(i+1)%p.length],r));
function nearest([x,y,z,a,b,h,d]){
 const dx=x-lens.x,dz=z-lens.z;
 return hypot(max(abs(dx*cos(a)-dz*sin(a))-b/2,0),max(abs(dx*sin(a)+dz*cos(a))-d/2,0));
}
function local([x,y,z,a],u,v){return [x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]}
async function readScene(){
 ready();mkdirSync(home,{recursive:true});process.env.ROOT=join(folder,'capital');
 const {load}=await import('./load.mjs'),L=await load('city',8),camera=verify(L);
 const {world:w,MESH,VERT,INDEX,W}=L,{T,H,traffic:tr}=w;
 save(join(home,'cameras.json'),camera);
 const rows=[],faces={},pathStats=new Map();
 for(const d of w.draws)if(d.live===undefined&&!d.mover){
   for(let i=d.first;i<d.first+d.count;i++){
     const k=i*12,x=w.data[k],z=w.data[k+2];
     if(abs(x-lens.x)>250||abs(z-lens.z)>250||w.data[k+1]>37)continue;
     const r=Array.from(w.data.subarray(k,k+12));
     if(nearest(r)<=100)rows.push({id:i,mesh:d.mesh,r});
   }
 }
 for(const name of ['approach','curb','lane','waylane','waymain','walk','junction','stripes','deck','steel']){
   const m=MESH[name];if(!m)continue;
   const list=faces[name]=[];
   for(let i=m.first;i<m.first+m.count;i+=3){
     const p=[];
     for(let j=i;j<i+3;j++){
       const v=INDEX[j]*6;p.push(Array.from(VERT.slice(v,v+6)));
     }
     if(within(p.map(toXZ)))list.push({index:(i-m.first)/3,p});
   }
 }
 for(const m of tr.movers){
   if(!pathStats.has(m.path))pathStats.set(m.path,{});
   const lanes=pathStats.get(m.path),k=m.dir+' '+m.off;
   const o=lanes[k]??={dir:m.dir,offset:m.off,v:m.v,n:0,maxWidth:0};
   o.n++;o.maxWidth=max(o.maxWidth,m.size[0]);
 }
 const roads=[];
 for(const [i,t] of tr.tables.entries()){
   const line=H.lines[i],pts=[];
   for(let j=0;j<t.pts.length;j+=3)pts.push(Array.from(t.pts.slice(j,j+3)));
   let key=null,vertices=null;
   if(!line){
     const entry=Array.from(T.E)[i-H.lines.length];
     if(!entry)continue;const [k,e]=entry;key=k;vertices=[e.a,e.b];
     const a=T.V[e.a],b=T.V[e.b];
     assert(dist(toXZ(pts[0]),[a.x,a.z])<.001&&dist(toXZ(pts.at(-1)),[b.x,b.z])<.001);
   }
   const first=pts.findIndex((p,j)=>j>0&&clip(toXZ(pts[j-1]),toXZ(p),108));
   if(first<0)continue;
   const kind=line?.kind??T.E.get(key).kind;
   roads.push({path:i,name:line?.name??key,kind,vertices,half:line?.half??(kind==='main'?25:13.8),
     samples:pts,tracked:Object.values(pathStats.get(i)??{}),closed:t.closed});
 }
 const piers=[];
 // Try exactly the stations and sideways offsets allowed by highway.js.
 // This avoids assigning a ring support to an overlapping traffic ramp.
 for(const [id,L] of H.lines.entries()){
   const gap=L.kind==='way'?34:28;
   for(let s=gap/2;s<L.len-6;s+=gap)for(const du of [0,6,-6,11,-11,16,-16]){
     const c=H.at(L,s+du),q=H.at(L,s+du+2),a=atan2(c[1]-q[1],q[0]-c[0]),y=H.high(L,s+du);
     if(dist(c)>95)continue;
     for(const side of L.kind==='way'?[-4,4,0,-7.5,7.5,-2.5,2.5,-9,9]:[0]){
       piers.push({id,station:s+du,side,y,a,centre:local([c[0],0,c[1],a],0,side)});
     }
   }
 }
 const retail=w.retail.filter(t=>dist([t.x,t.z])<103);
 const interiors=w.interiors.filter(t=>dist([t.x,t.z])<103).map(t=>({title:t.title,x:t.x,y:t.y,z:t.z,a:t.a,type:t.type,lease:t.lease?.id}));
 const plots=w.log.plots.map((r,i)=>[i,...r]).filter(([i,x,z,a,b,d])=>nearest([x,10,z,a,b,0,d])<=80);
 const cells=T.P.filter(c=>c.ids.includes(T.hub)).map(({k,ids,arcs,blocks,housing,p,lot})=>({k,ids,arcs,p,lot,blocks,housing}));
 const floor=W.floor(lens.x,lens.z,15);
 const samples=faces.approach.filter(t=>t.index%2===0).map(f=>{
   const p=f.p.concat(faces.approach.find(t=>t.index===f.index+1).p);
   const C=toXZ(p.find(r=>r[3]===0&&r[5]===0)),O=toXZ(p.find(r=>r[3]===0&&r[5]>0));
   const K=toXZ(p.find(r=>r[3]!==0&&r[5]===0));
   const A=mix(C,O,2.3/5.6),u=K.map((v,j)=>(v-C[j])/25);
   const points=[0,6,8,11,24.55,25.35,27.5].map(s=>{
     const x=A[0]+u[0]*s,z=A[1]+u[1]*s;
     return [s,W.floor(x,z,10.55,.025),!!W.solid(x,z,10.6,11.35)];
   });
   return {index:f.index,points};
 });
 const nearDoors=[];
 for(const t of rows.filter(({r,mesh})=>mesh==='inRamp'&&r[4]>1.5&&nearest(r)<radius)){
   const [x,y,z,a,b,h,d]=t.r;
   for(const offset of [-d/2-.4,-d/2,-d*.25,0,d*.25,d/2,d/2+.4]){
      const [X,Z]=local(t.r,0,offset);
      nearDoors.push([t.id,offset,X,Z,W.floor(X,Z,10.68,.025),!!W.solid(X,Z,10.42,11.86)]);
   }
 }
 const footprintOffsets=H.lines.map(t=>({name:t.name,kind:t.kind,half:t.half}));
 const entry=[];
 for(const r of retail.filter(t=>dist([t.x,t.z])<82)){
   const slab=rows.filter(t=>t.mesh==='box'&&abs(t.r[4]-r.width)<.005&&abs(t.r[5]-.09)<.002&&t.r[6]>=r.depth-.1)
     .sort((a,b)=>dist(toXZ(a.r),[r.x,r.z])-dist(toXZ(b.r),[r.x,r.z]))[0];
   if(!slab)continue;const a=slab.r[3];
   const at=(u,v)=>[r.x+u*cos(a)+v*sin(a),r.z-u*sin(a)+v*cos(a)];
   const spans=[];
   for(const depth of [-.30,0,.3,.6,.9,1.2]){
     let low=0,high=0;
     for(const sign of [-1,1])for(let n=0;n<=300;n++){
       const [x,z]=at(sign*n/100,depth);
       if(W.solid(x,z,10.35,11.82))break;
       if(sign<0)low=-n/100;else high=n/100;
     }
     spans.push({depth,low,high,width:high-low});
   }
   entry.push({...r,slab:slab.id,yaw:a,spans});
 }
 const out={camera,rows,faces,piers,roads,retail,interiors,plots,cells,floor,entry,samples,nearDoors,footprintOffsets,
   junction:w.places.find(t=>t[0]==='Great junction')};
 save(join(home,'raw.json'),out);return out;
}
const state=process.argv.includes('--reuse')?json(join(home,'raw.json')):await readScene();
const {rows,faces,roads,piers,camera}=state;
const byId=id=>rows.find(t=>t.id===id),near=rows.filter(q=>nearest(q.r)<=radius);
const ground=[],elevated=[];
function groundName([x,z]){return abs(x)>abs(z)?x>0?'E':'W':z>0?'S':'N'}
const dot=(p,t)=>(p[0]-origin[0])*t[0]+(p[1]-origin[1])*t[1];
const at=(t,u,v=0)=>[origin[0]+u*t[0]-v*t[1],origin[1]+u*t[1]+v*t[0]];
for(const q of roads){
 const {samples,tracked,...basis}=q,channels=tracked.map(({dir,offset,v,n,maxWidth})=>({dir,offset,v,n,maxWidth}));
 if(q.vertices){
   assert(q.vertices.includes(camera.hub)&&q.kind==='main');
   const p=toXZ(samples[q.vertices[0]===camera.hub?1:0]),L=dist(p),axis=p.map((v,j)=>(v-origin[j])/L);
   const island=near.filter(t=>t.r[4]>20&&abs(t.r[6]-14)<.001&&abs(t.r[1]-9.9)<.001)
     .find(t=>dist(toXZ(t.r),at(axis,L/2))<.001);assert(island);
   const core=near.find(t=>abs(t.r[6]-13)<.001&&dist(toXZ(t.r),toXZ(island.r))<.001);
   const edge=34;
   const furniture=near.filter(t=>{
     const [x,y,z,a,b,h,d,m]=t.r,u=dot([x,z],axis),v=dot([x,z],[-axis[1],axis[0]]);
     return u>=edge-.1&&u<=radius&&abs(v)<7.1&&y>=10.18&&y<11&&
      (t.mesh==='car'||t.mesh==='box'&&(m===15||b<.51&&h<.23||b>=2&&d>=1));
   }).map(t=>({id:t.id,mesh:t.mesh,pose:t.r.slice(0,7)}));
   ground.push({...basis,arm:groundName(axis),axis,centre:[origin,at(axis,radius)],walk:5,
    paintedPerDirection:Math.floor((25-.7-8.2)/3.3),paintOffset:8.2,paintPitch:3.3,channels,
    median:{base:island.id,top:core?.id,from:edge,through:radius,outerWidth:14,innerWidth:13,
     baseY:island.r[1]+island.r[5],topY:core?.r[1]+core?.r[5],furniture},crossings:[]});
 }else{
   const intervals=[];
   for(let i=1;i<samples.length;i++){
     const a=samples[i-1],b=samples[i],hits=clip([a[0],a[2],a[1]],[b[0],b[2],b[1]]);
     if(!hits)continue;
     const [p,z]=hits.map(([x,z,y])=>[x,y,z]),prev=intervals.at(-1);
     if(prev&&dist(toXZ(prev.at(-1)),toXZ(p))<.001)prev.push(z);
     else intervals.push([p,z]);
   }
   if(!intervals.length)continue;
   const ys=intervals.flatMap(t=>t.map(r=>r[1]));
   elevated.push({...basis,channels,range:[min(...ys),max(...ys)],intervals});
 }
}
// Identify each approach half by its actual UVs from the emitted surface.
// The two faces may have different arc tangencies at the same road mouth.
for(let i=0;i<faces.approach.length;i+=2){
 const q=faces.approach[i],p=faces.approach[i+1];
 assert.equal(q.index+1,p.index);
 const vertices=q.p.concat(p.p);
 const C=toXZ(vertices.find(r=>r[3]===0&&r[5]===0));
 const O=toXZ(vertices.find(r=>r[3]===0&&r[5]>0));
 const K=toXZ(vertices.find(r=>r[3]!==0&&r[5]===0));
 const corner=toXZ(vertices.find(r=>r[3]!==0&&r[5]>0));
 const arm=ground.find(a=>a.arm===groundName([C[0]-origin[0],C[1]-origin[1]]));
 const stations=[C,O].map(t=>dot(t,arm.axis)),a=stations[0],length=stations[1]-a;
 const outside=dot(K,[-arm.axis[1],arm.axis[0]]);
 assert(abs(length-5.6)<.002&&abs(abs(outside)-25)<.002);
 const stripe=[a+.48,a+4.12],centre=a+2.3;
 arm.crossings.push({firstTriangle:q.index,vSide:Math.sign(outside),approach:[C,K,corner,O],stations,stripe,
  centre,kerbPoint:mix(K,corner,2.3/length),stop:vertices.some(r=>r[3]<0)?a+4.9:null,
  medianOverlap:max(0,stripe[1]-max(34,stripe[0])),samples:state.samples?.find(t=>t.index===q.index)?.points});
}
for(const q of ground){
 const [a,b]=q.crossings.sort((p,r)=>p.vSide-r.vSide);assert.equal(q.crossings.length,2);
 q.stagger=abs(a.centre-b.centre);
 q.sharedStripe=max(0,3.64-q.stagger);
 q.kerbStep=.15;
}
const columns=[];
for(const q of near.filter(t=>t.mesh==='box'&&t.r[7]===65&&t.r[1]<8&&t.r[5]>4)){
 const [x,y,z,angle,b,h,d]=q.r;
 const match=piers.find(p=>dist(p.centre,[x,z])<.001&&cos(p.a-angle)>.999999);
 assert(match,'Unknown column '+q.id);
 const main=match.id<2,profile=main?[2.3,3.38]:[1.9,2.6];
 assert(abs(b-profile[0])<.001&&abs(d-profile[1])<.001);
 const sole=main?rows.find(t=>dist(toXZ(t.r),[x,z])<.001&&abs(t.r[4]-2.46)<.001):null;
 if(main)assert(sole);
 const arm=ground.map(a=>({arm:a.arm,u:dot([x,z],a.axis),v:dot([x,z],[-a.axis[1],a.axis[0]])}))
  .filter(a=>a.u>0).sort((a,b)=>abs(a.v)-abs(b.v))[0];
 columns.push({id:q.id,path:match.id,station:match.station,shift:match.side,position:[x,z],yaw:angle,r:dist([x,z]),
   rim:dist([x,z])>80,shaft:[b,d],y:[y,y+h],foot:main?[2.46,3.54]:profile,centreRoad:arm,
   seatY:match.y-(main?1.9:1.45),headBottom:match.y-(main?4.32:3.15)});
}
const kerbs=[];
for(const f of faces.curb){
 const pp=f.p.filter(p=>p[1]>10.1).map(toXZ);if(pp.length!==2)continue;
 const pts=clip(...pp);
 if(pts)kerbs.push(pts);
}
const curbRuns=[];
while(kerbs.length){
 const points=kerbs.pop();let linked=true;
 while(linked){
   linked=false;
   for(let i=kerbs.length-1;i>=0;--i){
     const [a,b]=kerbs[i];
     if(dist(a,points.at(-1))<.0001)points.push(b);
     else if(dist(b,points.at(-1))<.0001)points.push(a);
     else if(dist(a,points[0])<.0001)points.unshift(b);
     else if(dist(b,points[0])<.0001)points.unshift(a);
     else continue;
     linked=true;kerbs.splice(i,1);
   }
 }
 const length=points.slice(1).reduce((s,x,i)=>s+dist(x,points[i]),0),q=points.map(([x,z])=>[x-origin[0],z-origin[1]]);
 const corner=(q[0][1]>0?'S':'N')+(q[0][0]>0?'E':'W');
 curbRuns.push({corner,length,points});
}
// Parallel facing cuts in one plot. Keep only back lanes whose centre line
// intersects the disk. Kerb arcs and the cross sections above are independent.
const alleys=[];
for(const cell of state.cells){
 const edges=cell.blocks.flatMap((p,id)=>p.map((a,i)=>{
   const b=p[(i+1)%p.length],L=dist(a,b);
   return {a,b,id,L,t:[(b[0]-a[0])/L,(b[1]-a[1])/L]};
 }));
 for(const e of edges)for(const q of edges){
   if(e.id>=q.id)continue;
   const rel=p=>[(p[0]-e.a[0])*e.t[0]+(p[1]-e.a[1])*e.t[1],-(p[0]-e.a[0])*e.t[1]+(p[1]-e.a[1])*e.t[0]];
   const [b,w]=rel(q.a),[a,w1]=rel(q.b);
   if(abs(w-w1)>.0001||a>=b||min(abs(abs(w)-4.2),abs(abs(w)-7))>.0001)continue;
   const lo=max(0,a),hi=min(e.L,b);if(hi-lo<.1)continue;
   const at=t=>[e.a[0]+t*e.t[0]-w/2*e.t[1],e.a[1]+t*e.t[1]+w/2*e.t[0]];
   const centre=clip(at(lo),at(hi));
   if(centre)alleys.push({cell:cell.k,between:[e.id,q.id],width:abs(w),centre});
 }
}
const roof=[];
for(const name of ['deck','steel'])for(const f of faces[name]){
 const [a,b,c]=f.p;const t=(x,z)=>[(x-b[0])*(c[2]-b[2])-(z-b[2])*(c[0]-b[0]),(x-c[0])*(a[2]-c[2])-(z-c[2])*(a[0]-c[0])];
 const det=t(a[0],a[2])[0];if(abs(det)<1e-7)continue;
 const [u,v]=t(...origin).map(q=>q/det);
 if(min(u,v,1-u-v)<-.000001)continue;
 const y=u*a[1]+v*b[1]+(1-u-v)*c[1];
 if(y>10.3)roof.push({mesh:name,triangle:f.index,y,clear:y-camera.floor});
}
const overhead=roof.sort((a,b)=>a.y-b.y).filter((q,i,t)=>!i||abs(q.y-t[i-1].y)>.01);
const ramps=near.filter(t=>t.mesh==='inRamp'&&t.r[4]>=1.5).map(({id,r})=>{
 const upper=local(r,0,-r[6]/2),lower=local(r,0,r[6]/2);
 const interior=state.interiors.find(t=>abs(t.a-r[3])<.001&&dist([t.x,t.z],upper)<4.2);assert(interior);
 return {name:interior.title,id,upper,lower,r:dist(upper),level:interior.y,width:r[4],length:r[6]};
});
const press=state.entry.find(q=>q.id==='bay-1101-69014');assert(press);
const address={...press,r:dist([press.x,press.z]),threshold:local([press.x,press.y,press.z,press.yaw],0,.6)};
const tags=['kerbCap','crossingTiles','crossingRelief','drainGrid'];
const extras=Object.fromEntries(tags.map(k=>[k,near.filter(t=>t.mesh===k).map(t=>[t.id,...t.r.slice(0,7)])]));
const inventory={folder,seed:8,radius,camera,origin,junction:state.junction,ground,columns,kerbs:{step:.15,level:10.17,runs:curbRuns,...extras},
 alleys,plots:state.plots,elevated,overhead,doors:{address,ramps,approachSamples:state.nearDoors,
 decorative:near.filter(t=>abs(t.r[4]-1.12)<.001&&abs(t.r[5]-2.15)<.001&&abs(t.r[6]-.14)<.001).map(t=>[t.id,...t.r.slice(0,7)]),
 nearestOutside:state.retail.filter(t=>dist([t.x,t.z])>80).sort((a,b)=>dist([a.x,a.z])-dist([b.x,b.z])).slice(0,3)}};
console.log(JSON.stringify({
 ground:ground.map(q=>[q.arm,q.path,q.crossings.map(c=>[c.centre,c.medianOverlap,c.stop]),q.stagger,q.sharedStripe,q.median.base,q.median.top,q.median.furniture.length]),
 kerbs:curbRuns.map(q=>[q.corner,q.length,q.points.length]),details:tags.map(t=>extras[t].length),columns:columns.length,edge:columns.filter(t=>t.rim).map(t=>t.id),
 extras:ramps,overhead,alleys:alleys.map(t=>[t.cell,t.width]),address:address.threshold,decorative:inventory.doors.decorative
},(k,v)=>typeof v==='number'?round(v):v));
assert.equal(camera.hub,25);
assert.equal(ground.length,4);
assert.equal(columns.length,33);
assert.equal(columns.filter(t=>!t.rim).length,31);
assert.equal(ground.reduce((s,t)=>s+t.channels.length,0),24);
assert.equal(elevated.reduce((s,t)=>s+t.channels.length,0),22);
assert.equal(ramps.length,1);
assert.equal(state.retail.filter(t=>dist([t.x,t.z])<=80).length,1);
assert.equal(curbRuns.length,4);
assert.equal(alleys.length,4);
assert(abs(overhead[0].clear-7.68)<.001);
for(const q of columns)assert(q.shaft[0]>=1.89);
for(const g of ground)assert(g.median.top&&g.crossings.every(t=>t.samples?.length===7));
const clean=JSON.parse(JSON.stringify(inventory,(k,v)=>typeof v==='number'?round(v,5):v));
clean.camera=camera;
const out=new URL('../../research/viaduct-survey.json',import.meta.url);
writeFileSync(out,JSON.stringify(clean,null,1)+'\n');
