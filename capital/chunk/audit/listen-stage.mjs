// T-074. Transplant the private listening arcade on the joined City source.
// The editor below receives only surveyed rows. Every replacement names and
// checks the original mesh and complete authored values before installation.
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {ready,repo,read,json,save} from './school-court-base.mjs';
import {snapshot} from './junction-block-base.mjs';
import {patch} from './city-join-stage.mjs';
import {file} from './union-runtime.mjs';
import {entry} from './city-union-survey.mjs';
import {prepareWest} from './listen-shop.mjs';
import {out} from './listen-doors.mjs';
import {prepareKit} from './listen-kit.mjs';
export const paths=join(out,'paths.json');
const {sin,cos,hypot,min,max,abs,atan2,PI}=Math;
const study=json(join(out,'survey.json'));
const native=new Map([...study.rows,...study.outside].map(t=>[t.i,t]));
function equipment(edits){
 // Retain the two kerb runs. The new rear building line crosses the
 // tips of three western crossarms. Use the inboard holes on these
 // arms for the closer conductor. The outer wire and all poles stay.
 const shift=(i,delta,shorten=0)=>{
   const t=native.get(i),r=t.r.slice(),a=r[3];
   r[0]+=delta*sin(a);r[2]+=delta*cos(a);r[6]-=shorten;
   assert(r[6]>0&&t.mesh==='box');
   edits.push({...t,next:r});
 };
 // Hold the kerb end, giving the incoming side 120 mm more room.
 shift(23032,-.06,.12);
 const car=native.get(79287),p=car.r.slice();
 assert.equal(car.mesh,'car');
 p[0]+=.28*cos(p[3]);p[2]-=.28*sin(p[3]);
 edits.push({...car,next:p});
 for(const i of [22345,22348])shift(i,-.61);
 for(const i of [23045,23047,23050])shift(i,-.355,.71);
 // Keep the street edge of the four low utility cases. Their backs
 // came through the revised frontage by about 240 mm.
 for(const i of [23046,23048,23049,23051])shift(i,-.165,.33);
}
export function streetLens(x,z,X,Z,up=1.57,rise=3.5,fov=63){
 const shot={x,y:10.16+up,z,dist:0,yaw:atan2(x-X,z-Z)*180/PI,
   pitch:atan2(up-rise,hypot(x-X,z-Z))*180/PI,fov};
 return {listenStreet:{...shot,mood:'day'},'listenStreet-day':{...shot,mood:'day'},
   'listenStreet-night':{...shot,mood:'night'}};
}
export function assemble(){
 ready();
 const west=prepareWest(),kit=prepareKit(),{edits,added}=west;
 equipment(edits);
 const live=new Set(edits.map(t=>t.i));assert.equal(live.size,edits.length);
 // Four inherited wires and a remote mesh centre in the original
 // theatre pack lie inside the parcel. Keep those separate.
 const keep=[22337,22340,22344,22347,530478];
 const cut=study.rows.filter(t=>!live.has(t.i)&&!keep.includes(t.i));
 assert(cut.every(t=>!t.tenant&&t.r[7]!==71&&!t.mesh.startsWith('in')&&!t.mesh.startsWith('10')));
 assert(cut.some(t=>t.i===22156)&&cut.some(t=>t.i===22170));
 const {data,draws,volumes,views}=kit;
 for(const {p,low,high,name,color,mat} of west.volumes){
   const x=p.reduce((a,b)=>a+b[0],0)/p.length,z=p.reduce((a,b)=>a+b[1],0)/p.length;
   volumes[name]={p:p.map(([u,v])=>[u-x,high-low,v-z,0])};
   const r=max(...p.map(([u,v])=>hypot(u-x,v-z,(high-low)/2)))+.02;
   draws.push({mesh:name,first:data.length/12,count:1,x,y:(low+high)/2,z,r});
   data.push(x,low,z,0,1,1,1,mat,...color,.29);
 }
 const first=data.length/12;
 draws.push({mesh:'box',first,count:added.length,x:-650,y:12,z:5962,r:27,near:1500});
 data.push(...added.flat());
 Object.assign(views,streetLens(-640.338,5906.105,-639.171,5937.08,1.715,3.85,57));
 Object.assign(kit.stats,{panels:west.panels,occupied:west.materials,flatRows:west.flats,cut:cut.length,
   remapped:edits.length,built:data.length/12,details:west.details,shopFirst:first,views});
 return {...kit,cut,edits};
}

function installArcade(w,model,lay){
 const {cut,edits,data,draws,rails,volumes,patches,views,lights}=model;
 const shift=w.draws.filter(d=>d.mesh.startsWith('drone-')).length-694;
 const address=i=>i<275065?i:i+shift;
 const require=(ok,msg)=>{if(!ok)throw Error('Arcade 10 '+msg)};
 require(w.unionStart&&w.copies===533092+shift,'joined world changed');
 const key=(mesh,r)=>mesh+'|'+r.slice(0,7).map(Math.fround).join(',');
 const mapped=new Map(),pending=new Map(),solids=new Map();
 for(const t of [...cut,...edits]){
   const i=address(t.i);
   require(!pending.has(i)&&t.r.every((v,j)=>v===w.data[12*i+j]),'stale '+t.i);
   pending.set(i,t);
   const tag=key(t.mesh,t.r);
   require(!solids.has(tag),'duplicate '+i);solids.set(tag,t);
   if(t.next)mapped.set(t.i,i);
 }
 const retained=[];
 for(const d of w.draws){
   let start=d.first,radius=0;
   const push=(at,n)=>{if(n)retained.push({...d,first:at,count:n,...(radius>0&&d.r>0?{r:d.r+radius}:{})})};
   for(let i=d.first;i<d.first+d.count;i++){
     const t=pending.get(i);if(!t)continue;
     require(d.mesh===t.mesh&&!d.mover,'mesh '+i);pending.delete(i);
     if(t.next){
       w.data.set(t.next,12*i);
       radius=Math.max(radius,Math.hypot(...t.next.slice(0,3).map((v,k)=>v-t.r[k])));
     }else{push(start,i-start);start=i+1}
   }
   if(start===d.first&&!radius)retained.push(d);
   else push(start,d.first+d.count-start);
 }
 require(!pending.size,'missing rows');
 const n=w.solids.length;
 w.solids=w.solids.filter(q=>{
   if(q[1]<-660||q[1]>-610||q[3]<5890||q[3]>6000)return true;
   const k=key(q[0],q.slice(1,8)),t=solids.get(k);
   if(!t)return true;
   solids.delete(k);
   if(!t.next)return false;
   q.splice(1,7,...t.next.slice(0,7));return true;
 });
 const removedSolids=n-w.solids.length;
 const uncopied=[...solids.values()].map(t=>[t.i,t.mesh]);
 const meshes=new Set(w.draws.map(d=>d.mesh));
 for(const name of [...Object.keys(volumes),...Object.keys(rails),...Object.keys(patches)])
   require(!meshes.has(name),'reused mesh '+name);
 for(const [name,v] of Object.entries(volumes)){
   const bottom=v.p.map(([x,,z,h])=>[x,h,z]),top=v.p.map(p=>p.slice(0,3));
   const faces=[];
   const panel=(a,b,c,d=c)=>{
     const u=b.map((x,j)=>x-a[j]),t=c.map((x,j)=>x-a[j]);
     const n=u.map((_,j)=>u[(j+1)%3]*t[(j+2)%3]-u[(j+2)%3]*t[(j+1)%3]);
     const norm=Math.hypot(...n);
     require(norm>.00001,name);
     faces.push({P:[a,b,c,d],N:Array(4).fill(n.map(r=>r/norm))});
   };
   for(let j=1;j<top.length-1;j++){
     panel(top[0],top[j+1],top[j]);panel(bottom[0],bottom[j],bottom[j+1]);
   }
   for(let j=0;j<top.length;j++){
     const i=(j+1)%top.length;panel(top[j],top[i],bottom[i],bottom[j]);
   }
   lay(name,faces);
 }
 for(const [name,faces] of Object.entries(rails))lay(name,faces);
 for(const [name,tri] of Object.entries(patches))lay(name,tri.map(q=>{
   const P=q.map(([x,z])=>[x,0,z]);P.push(P[2]);
   return {P,N:Array(4).fill([0,1,0])};
 }));
 const first=w.copies,combined=new Float32Array(w.data.length+data.length);
 combined.set(w.data);combined.set(data,first*12);
 w.data=combined;w.copies=combined.length/12;
 for(const d of draws){
   retained.push({...d,first:first+d.first});
   if(d.mesh==='box')for(let i=d.first;i<d.first+d.count;i++)
     w.solids.push(['box',...data.slice(12*i,12*i+7),'plain']);
 }
 w.draws=retained;
 for(const [id,pose] of Object.entries(views)){
   require(!w.shotsExtra[id],'duplicate lens '+id);
   w.shotsExtra[id]=pose;
 }
 const start=w.lights.length;
 const bank=new Float32Array(start+lights.length);
 bank.set(w.lights);bank.set(lights,start);w.lights=bank;
 w.listen={first,added:data.length/12,removed:cut.length,removedSolids,
   uncopied,placed:Object.fromEntries(mapped),start:start/12,lamps:lights.length/12};
}
export function stage(compile=false){
 ready();
 const sourceFolder=json(file).folder,source=join(sourceFolder,'capital');
 const study=assemble(),folder=mkdtempSync(join(out,'market-')),root=snapshot(folder,source);
 const pages=join(folder,'pages');mkdirSync(pages);
 const data=join(root,'src/chunk/listen.json'),script=join(root,entry),finish=join(root,'src/chunk/finish-look.js');
 const {stats,...model}=study;save(data,model);save(join(folder,'fit.json'),stats);
 const prefix="import listenData from './listen.json';\n";
 const anchor='  return world;\n}';
 writeFileSync(script,prefix+installArcade.toString()+'\n'+patch(read(script),anchor,
   "  if(name==='city')installArcade(world,listenData,stageLay);\n"+anchor));
 const theatre='o.w.x> -734. && o.w.x< -657. && o.w.z>5902. && o.w.z<5941.';
 const hall='o.w.x> -653.5 && o.w.x< -621.8 && o.w.z>5908. && o.w.z<5986.7';
 writeFileSync(finish,patch(read(finish),theatre,'(('+theatre+')||('+hall+'))'));
 const site={folder,root,source,sourceFolder,pages,compile};
 if(compile){
   ready();
   execFileSync(process.execPath,['chunk/build.mjs','city',pages],{cwd:root,stdio:'inherit',env:{...process.env,GOMAXPROCS:'2'}});
 }
 save(paths,site);console.log(folder,stats.remapped,stats.cut,stats.built);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)stage(process.argv.includes('--build'));
