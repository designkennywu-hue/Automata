// T-074. Read the approved B14 meshes literally. Only block 10 contributes
// to this packet. World cutouts, west jobs and service walls belong to the
// join, not to this kit. Heights below are relative to the paving unless
// expressly given as Y. The source is immutable.
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {ready,save,json,repo} from './school-court-base.mjs';
import {area,distance,segment,intersect,mix,middle,palette} from './campus-west-mesh.mjs';
import {remount} from './listen-kit-trims.mjs';
export const source='/tmp/astra-b14/arcade/capital/src/chunk/campus-mass.json';
export const out='/tmp/astra-b24/listen/kit';
const {abs,max,hypot,cos,sin}=Math;
export const pad=.21,Y0=10+pad;
export const site=json(join(repo,'research/campus-density.json')).blocks.find(t=>t.id===10);
export const aisle=segment(...site.routes[0].p);
export function jobs(){
 return [1,2].map(i=>{
   const {p,label}=site.buildings[i],frac=[0,.46,.51][i],a=mix(p[1],p[0],frac),b=mix(p[2],p[3],frac);
   return {label,plot:i===1?2028:2025,west:[p[0],p[3]],back:[a,b],footprint:[p[0],a,b,p[3]],cap:13.48};
 });
}
const atZ=([x,z],[X,Z],t)=>[x+(X-x)*(t-z)/(Z-z),t];
export function home2028(){
 // The old shell extended into the through route. Preserve both 130.82
 // square metre levels and their west frontage, with the extra area along
 // the street. Taper is linear, so the width at centre is the mean.
 const {p}=site.buildings[1],centre=5950.035228373107;
 const row=z=>[atZ(p[0],p[3],z),atZ(p[1],p[2],z)];
 const [w,e]=row(centre),radius=65.41/(e[0]-w[0]);
 const start=row(centre-radius),end=row(centre+radius),foot=[...start,end[1],end[0]];
 assert(abs(area(foot)-130.82)<1e-6);
 return {plot:2028,original:22170,foot,west:[start[0],end[0]],area:area(foot),floorY:[13.48,16.58,19.68],
    ends:[[p[0],p[1],start[1],start[0]],[...end,p[2],p[3]]],levels:[]};
}
export function prepareKit(){
 ready();
 const m=json(source),D=m.data,d=m.draws,{region}=site;
 assert.deepEqual(site.old,[...Array.from({length:15},(_,i)=>2018+i),3902]);
 assert.equal(m.data.length,d.length*12);
 assert.deepEqual(site.buildings.map(t=>t.label),['Practice','Counter','Vinyl','Listening','Archive']);
 const draws=[],data=[],volumes={},rails={},patches={},lights=[],views={};
 const stats={pad,keys:[],refs:{},pockets:jobs(),apartment:home2028(),ground:{},site:area(region),route:site.routes[0]};
 const raw=i=>D.slice(12*i,12*i+12);
 function emit(i,name,r=raw(i),pose=d[i]){
   assert(d[i]?.first===i&&d[i]?.count===1&&r.length===12);
   const first=draws.length;if(stats.refs[i]===undefined)stats.refs[i]=first;
   stats.keys.push(i);
   r[1]+=pad;data.push(...r);draws.push({...pose,mesh:name,first,y:pose.y+pad});
   return first;
 }
 function shell(i,tag,q,lo,hi,tint){
   assert(area(q)>.00001&&hi>lo);
   const name='listen_'+tag,[x,z]=middle(q),h=hi-lo,r=raw(i);
   assert(!volumes[name]);
   volumes[name]={p:q.map(([u,v])=>[u-x,h,v-z,0])};
   const radius=max(...q.map(p=>hypot(distance(p,[x,z]),h/2)))+.015;
   const row=[x,10+lo,z,0,1,1,1,r[7],...(tint??r.slice(8,11)),r[11]];
   return emit(i,name,row,{...d[i],x,y:10+(lo+hi)/2,z,r:radius});
 }
 const sourceShape=i=>{
   const v=m.volumes[d[i].mesh],[x,y,z]=raw(i);
   assert(v,'Missing hull '+i);
   const p=v.p.map(([u,,w])=>[x+u,z+w]);
   assert(v.p.every(q=>abs(q[1]-v.p[0][1])<1e-7&&abs(q[3])<1e-7));
   return {p,y:y-10,top:y-10+v.p[0][1]};
 };
 function keep(i){
   const key=d[i].mesh;if(key==='box')return emit(i,key);
   const name='listen_'+key;
   assert(m.volumes[key]&&!volumes[name]);volumes[name]=m.volumes[key];return emit(i,name);
 }
 // First 15 hulls form the skylight, then two rooftop additions.
 // Recess rail sockets into the girders by raising the bottom only.
 // The slotted roof and its top, socket line and apertures are fixed.
 const lift=.45;
 for(let i=4492;i<=4508;i++){
   const {p,y,top}=sourceShape(i);
   if(i<4507&&abs(y-5.3)<.00001&&i!==4506)shell(i,'beam'+i,p,y+lift,top);
   else keep(i);
 }
 const cap=13.48-Y0,apart=stats.apartment;
 for(const [i,hall] of site.buildings.entries()){
   const start=[4918,4931,4941,4951,4964][i],n=[3,2,2,3,3][i],upper=start+3*n+3;
   const src=sourceShape(upper);
   assert(abs(area(hall.p)-area(src.p))<.0001&&abs(hall.h-src.top)<1e-5,'Stale hall '+hall.label);
   if(i===1||i===2){
     // Replace just the back masses with clear reserves for both leases.
     // The stall fronts retain their exact lower lintel and seat levels.
     const rear=sourceShape(start),reserve=stats.pockets[i-1];
     assert(abs(area(rear.p)-area(reserve.footprint))<.00001);
     for(let j=start+1;j<upper-1;j++)keep(j);
     const tie=sourceShape(upper-1);
     shell(upper-1,hall.label+'Tie',tie.p,tie.y,cap);
     if(i===1){
       const {ends,floorY,foot,levels}=apart;
       for(const [j,p] of ends.entries())shell(upper,'CounterWing'+j,p,cap,floorY[2]-Y0);
       for(const j of [0,1]){
         const tag='walkup2028_'+(j+1),first=shell(upper,tag,foot,floorY[j]-Y0,floorY[j+1]-Y0,palette.plaster);
         levels.push({plot:2028,mesh:draws[first].mesh,first,lo:floorY[j],hi:floorY[j+1]});
       }
       shell(upper,'CounterCap',src.p,floorY[2]-Y0,src.top);
     }else shell(upper,'VinylCap',src.p,cap,src.top);
   }else for(let j=start;j<=upper;j++)keep(j);
 }
 // The terminal soundboard at +5.56 along the continuation is on the
 // far side of the public boundary. Keep all three actual entrance ribs
 // and make the east foot of the first one the in-site moon backing.
 const last=aisle.d-5.78;
 const high=5.39;
 for(let j=0;j<9;j++){
   const i=4977+j,r=raw(i);
   assert(d[i].mesh==='box'&&abs(aisle.along([r[0],r[2]])-(last+.39+.99*Math.floor(j/3)))<.001);
   if(j>=3)keep(i);
   else{
     const l=last,u=l+.78;
     if(j===0)shell(i,'moonPier',aisle.box(l,u,-5.25,-3.21),0,high);
     if(j===1)shell(i,'gatePier',aisle.box(l,u,3.21,3.74),0,high);
     if(j===2)shell(i,'gateCrown',aisle.box(l,u,-5.25,3.74),high,high+.5);
   }
 }
 // Native glass uses real room UVs, kept outside the merged tinwork.
 for(let i=5116;i<=5121;i++){
   assert(d[i].mesh==='box'&&raw(i)[7]===66&&raw(i)[5]===3.5);
   keep(i);
 }
 // Split the original combined 07+10 clusters by complete six-face
 // objects. Reuse the material, seed, face winding and packed normals.
 const kit=remount({m,site,aisle,lift,high});
 for(const {i,faces} of kit.rails){
   const name='listen_'+d[i].mesh;
   rails[name]=faces;
   const r=max(...faces.flatMap(f=>f.P.map(p=>hypot(...p))))+.02;
   emit(i,name,raw(i),{...d[i],r});
 }
 for(const a of kit.lamps){a[1]+=pad;lights.push(...a);}
 Object.assign(stats,kit.stats);
 // Ground remains in B14 local texture coordinates. Clip the full
 // coverage against site 10 before triangulation. No island across road.
 for(const [i,draw] of d.entries())if(draw.mesh.startsWith('landCampus_')){
   const k=draw.mesh.slice(11),r=raw(i),[x,y,z,a,sx,,sz]=r;
   assert(sx===sz&&(sx===1||sx===512)&&abs(y-10)<1e-5);
   const clip=region.map(([u,v])=>[(u-x)*cos(a)-(v-z)*sin(a),(u-x)*sin(a)+(v-z)*cos(a)]);
   const list=[];let total=0;
   for(const poly of m.ground.patches[k]){
     const part=intersect(poly.map(p=>p.map(t=>t*sx)),clip);
     for(let j=2;j<part.length;j++){
       const q=[part[0],part[j-1],part[j]],s=area(q);
       if(abs(s)<1e-8)continue;
       if(s>0)q.reverse();
       list.push(q.map(p=>p.map(t=>t/sx)));total+=abs(s);
     }
   }
   if(list.length){
     const name='landListen_'+k;
     patches[name]=list;stats.ground[name]=total;emit(i,name);
   }
 }
 stats.coverage=Object.values(stats.ground).reduce((a,b)=>a+b,0);
 assert(abs(stats.coverage-stats.site)<.01,JSON.stringify(stats.ground));
 for(const name of ['arcade10','arcadeNear','arcadeBend']){
   for(const tag of [name,name+'-day',name+'-night']){
     const v=m.views[tag]??m.views[name+'-day'];
     views[tag]={...v,y:v.y+pad};
   }
 }
 Object.assign(stats,{draws:draws.length,solids:draws.filter(t=>t.mesh==='box').length,lights:lights.length/12,
   faces:Object.values(rails).reduce((n,a)=>n+a.length,0),gate:last,routeLength:aisle.d});
 assert(draws.length*12===data.length&&lights.length===37*12);
 return {data,draws,rails,volumes,patches,views,lights,stats};
}
if(import.meta.url===pathToFileURL(process.argv[1]??'').href){
 const k=prepareKit();mkdirSync(out,{recursive:true});
 save(join(out,'stats.json'),k.stats);
 console.log('Kit only',out,k.stats.draws,'draws',k.stats.faces,'faces',k.stats.lights,'lamps',k.stats.coverage,'m²');
}
