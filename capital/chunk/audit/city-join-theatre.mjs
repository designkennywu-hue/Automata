// T-065 · transfer one approved, occupied campus block from the isolated
// daylight and dusk studies. No whole-campus world reset or scene switch.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {mkdirSync,writeFileSync,mkdtempSync,copyFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {ready,json,save,read} from './school-court-base.mjs';
import {snapshot,repo} from './junction-block-base.mjs';
import {intersect,area} from './campus-west-mesh.mjs';
import {file,home,luna,entry,patch} from './city-join-stage.mjs';
const {abs,hypot,cos,sin,min,max}=Math;
const pad=.21;
export function prepare(){
 const s=json(join(home,'site07.json')),m=json(join(luna,'src/chunk/campus-mass.json'));
 assert.equal(s.leases.length,1);assert.equal(s.leases[0].use,'gallery');
 // Keep the existing leased gallery (1937), the street utilities and
 // both buildings crossing the line from the west. Work on 1938–50.
 const nearest=([X,,Z])=>s.site.map(([id,x,z,a,b,d])=>{
   const u=(X-x)*cos(a)-(Z-z)*sin(a),v=(X-x)*sin(a)+(Z-z)*cos(a);
   return [max(abs(u)-b/2,abs(v)-d/2),id];
 }).sort(([a],[b])=>a-b)[0];
 const cut=s.rows.filter(t=>{
   const [gap,id]=nearest(t.r);
   if(t.i===22275||gap>1.13||id===1937)return false;
   assert(!t.tenant&&t.r[7]!==71&&!t.mesh.startsWith('in'),t.i);
   return true;
 });
 const region=s.region,raw=i=>m.data.slice(i*12,i*12+12);
 // Spatial gap between the two clusters. Include projecting signs.
 const face=(X,Z)=>{assert((X< -663||X> -653)&&Z>5900&&Z<6000);return X< -658};
 const volumes={},rails={},patches={},draws=[],data=[],refs={},keys=[];
 const put=(i,custom=null)=>{
   const d=m.draws[i],r=raw(i);
   assert.equal(d.count,1);assert.equal(d.first,i);
   r[1]+=pad;
   const name=custom||d.mesh;
   refs[i]=draws.length;keys.push(i);
   draws.push({...d,first:draws.length,mesh:name,y:d.y+pad});
   data.push(...r);
 };
 // The former solid gallery overlapped the native door. Keep its
 // narrow eastern return as backing for the original court windows.
 for(let i=4481;i<=4491;i++){
   const d=m.draws[i],v=m.volumes[d.mesh];assert(v&&d.mesh==='western'+(i-4478));
   if([4481,4482,4490].includes(i)){
     // Retain the skew along the street, the common rear edge and
     // clearance for the overhead wire outside the live gallery.
     const x=(i===4481?-715.01:-729.51)-raw(i)[0];
     for(const [left,right] of [[0,1],[3,2]]){
       const p=v.p[left],q=v.p[right];
       assert(p[0]<x&&x<q[0]);
       p[2]+=(q[2]-p[2])*(x-p[0])/(q[0]-p[0]);p[0]=x;
     }
     if(i===4481)for(const p of v.p.slice(0,2))p[2]+=.08;
   }
   volumes[d.mesh]=v;put(i);
 }
 for(let i=4894;i<=4917;i++){assert.equal(m.draws[i].mesh,'box');put(i)}
 for(let i=5122;i<=5133;i++){
   const d=m.draws[i],r=raw(i);
   assert.equal(r[3],0);assert.deepEqual(r.slice(4,7),[1,1,1]);
   const entries=m.rails[d.mesh];
   // Front kit packs both sites together. They are separate clusters,
   // so all corners of a face must be on the same side of the cut.
   const part=entries.filter(({P})=>{
     const flags=P.map(([x,,z])=>face(x+r[0],z+r[2]));
     assert(flags.every(b=>b===flags[0]),'Mixed kit face '+i);
     return flags[0];
   });
   if(part.length){rails[d.mesh]=part;put(i)}
 }
 for(const i of [5563,5564,5565,5566,5585,5586,5587,5588,5589,5590]){
   const d=m.draws[i];if(m.rails[d.mesh])rails[d.mesh]=m.rails[d.mesh];
   put(i);
 }
 const ground={};
 for(const [i,d] of m.draws.entries())if(d.mesh.startsWith('landCampus_')){
   const k=d.mesh.slice(11),r=raw(i),[x,,z,a]=r;
   const scale=k==='asphalt'?512:1;
   assert.deepEqual(r.slice(4,7),[scale,1,scale]);
   const clip=region.map(([u,v])=>[(u-x)*cos(a)-(v-z)*sin(a),(u-x)*sin(a)+(v-z)*cos(a)]);
   const list=[];let sum=0;
   for(const poly of m.ground.patches[k]){
     const part=intersect(poly.map(p=>p.map(t=>t*scale)),clip);if(!part.length)continue;
     for(let j=2;j<part.length;j++){
       const q=[part[0],part[j-1],part[j]];
       if(abs(area(q))<1e-8)continue;
       if(area(q)>0)q.reverse();
       list.push(q.map(p=>p.map(t=>t/scale)));sum+=abs(area(q));
     }
   }
   if(list.length){
     patches[k]=list;ground[k]=sum;
     put(i,'landLuna_'+k);
   }
 }
 const coverage=Object.values(ground).reduce((a,b)=>a+b,0);
 assert(abs(coverage-abs(area(region)))<.01,'Paving '+JSON.stringify({ground,coverage,site:area(region)}));
 const lights=m.lights.slice(12*50,12*66);
 for(let i=1;i<lights.length;i+=12)lights[i]+=pad;
 const {luna:pane,drape}=m.roomHours;
 const writes=[[refs[pane.index],drape.late],[refs[drape.start],drape.night]];
 for(const [,parts] of writes)for(let i=1;i<parts.length;i+=12)parts[i]+=pad;
 const views={};
 for(const k of ['stage07','stage07-day','stage07-night']){
   const t=m.views[k];views[k]={...t,y:t.y+pad};
 }
 return {data,draws,rails,volumes,patches,writes,views,lights,cut,site:s.site,
   stats:{keys,refs,ground,coverage,pad,corner:s.leases[0],cut:cut.length,faces:Object.values(rails).reduce((n,a)=>n+a.length,0)}};
}
function fitTheatre(w,study,lay){
 const {data,draws,volumes,rails,patches,cut,views,writes,lights}=study;
 const rows=w.data,n=w.draws.filter(d=>d.mesh.startsWith('drone-')).length;
 const check=(ok,k)=>{if(!ok)throw Error('Stage 07 · '+k)};
 const remove=new Map(),shapes=new Set();
 // Use exactly the storage precision of a draw. Rounding native doubles
 // to millimetres first strands solids across rounding boundaries.
 const key=(mesh,r)=>mesh+'|'+r.slice(0,7).map(Math.fround).join(',');
 // Shift one utility assembly 1.15 m along the kerb. Both conductors
 // remain attached to their crossarms at both ends.
 const change=new Map();
 for(const i of [22271,22272,22273,22274,22275,22959,34005,270415]){
   const v=rows.subarray(i*12,i*12+7),mesh=i===270415?'cyl':'box';
   const span=v[4]===23,dist=span ? .575 : 1.15;
   const before=key(mesh,[...v]);
   check(Math.abs(v[3]+.073187225)<1e-6&&Math.abs(v[2]-5906)<2,'Wire anchor '+i);
   v[0]+=dist*Math.cos(v[3]);v[2]-=dist*Math.sin(v[3]);
   if(span)v[4]+=i<22273?1.15:-1.15;
   change.set(before,v);
 }
 for(const q of w.solids){
   if(Math.abs(q[3]-5906)>2.1||Math.abs(q[1]+692)>13)continue;
   const k=key(q[0],q.slice(1,8)),v=change.get(k);
   if(v){q.splice(1,7,...v);change.delete(k)}
 }
 check(change.size===0,'Unmoved utility solids');
 for(const t of cut){
   const i=t.i+(t.i<275065?0:n);
   check(t.r.every((x,k)=>Math.abs(rows[i*12+k]-x)<.0001),t.i);
   remove.set(i,t.mesh);
   shapes.add(key(t.mesh,t.r));
 }
 const keep=[];
 for(const d of w.draws){
   let j=d.first;
   for(let i=j;i<d.first+d.count;i++)if(remove.has(i)){
     check(!d.tenant&&!d.mover&&remove.get(i)===d.mesh,'Unexpected host '+i);
     if(i>j)keep.push({...d,first:j,count:i-j});
     remove.delete(i);j=i+1;
   }
   if(j===d.first)keep.push(d);
   else if(j<d.first+d.count)keep.push({...d,first:j,count:d.first+d.count-j});
 }
 check(!remove.size,'Undeleted rows');
 const solidN=w.solids.length;
 w.solids=w.solids.filter(q=>!shapes.has(key(q[0],q.slice(1,8))));
 const removedSolids=solidN-w.solids.length;
 check(removedSolids===cut.filter(t=>!t.mesh.startsWith('ev')).length,'Former solid count '+removedSolids);
 for(const [name,v] of Object.entries(volumes)){
   const bottom=v.p.map(([x,,z,h])=>[x,h,z]),top=v.p.map(p=>p.slice(0,3));
   const faces=[];
   const panel=(a,b,c,d=c)=>{
     const u=b.map((x,j)=>x-a[j]),t=c.map((x,j)=>x-a[j]);
     const n=u.map((_,j)=>u[(j+1)%3]*t[(j+2)%3]-u[(j+2)%3]*t[(j+1)%3]);
     const norm=Math.hypot(...n);
     check(norm>.00001,name);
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
 for(const [name,tri] of Object.entries(patches))lay('landLuna_'+name,tri.map(q=>{
   const P=q.map(([x,z])=>[x,0,z]);P.push(P[2]);return {P,N:Array(4).fill([0,1,0])};
 }));
 const first=rows.length/12;
 const packed=new Float32Array(rows.length+data.length);
 packed.set(rows);packed.set(data,rows.length);
 w.data=packed;w.copies=packed.length/12;
 for(const d of draws){
   keep.push({...d,first:first+d.first});
   if(d.mesh==='box')w.solids.push(['box',...data.slice(d.first*12,d.first*12+7),'plain']);
 }
 w.draws=keep;
 Object.assign(w.shotsExtra,views);
 const bank=new Float32Array(w.lights.length+lights.length),start=w.lights.length;
 bank.set(w.lights);bank.set(lights,start);
 w.lights=bank;
 const night=writes.map(([i,a])=>{
   const at=first+i;
   check(at>=first&&at+a.length/12<=w.copies,'Write overflow');
   return [at,packed.slice(at*12,at*12+a.length),new Float32Array(a)];
 });
 const previous=w.lightWindows;
 let dark=false;
 w.lightWindows=(engine,hour)=>{
   previous?.(engine,hour);
   if((hour==='night')===dark)return;
   dark=hour==='night';
   for(const [at,day,late] of night)engine.moveMany(at,dark?late:day);
 };
 w.theatre={first,added:data.length/12,removed:cut.length,removedSolids,start:start/12,lamps:lights.length/12};
}
export const testFile=join(home,'stage.json');
export function stage(){
 ready();
 const base=json(file),origin=base.root;
 assert(!base.stage,'Start with the joined base');
 const study=prepare(),folder=mkdtempSync(join(home,'theatre-')),root=snapshot(folder,origin);
 const pages=join(folder,'pages');mkdirSync(pages);
 mkdirSync(join(root,'chunk/audit'),{recursive:true});
 for(const k of ['load.mjs','shaders.mjs'])copyFileSync(join(origin,'chunk/audit',k),join(root,'chunk/audit',k));
 save(join(root,'src/chunk/theatre.json'),study);
 save(join(folder,'theatre.json'),study.stats);
 const prefix="import stageData from './theatre.json';\nimport {lay as stageLay} from '../meshes.js';\n";
 const script=join(root,entry),anchor='  return world;\n}';
 writeFileSync(script,prefix+fitTheatre.toString()+'\n'+patch(read(script),anchor,"  if(name==='city')fitTheatre(world,stageData,stageLay);\n"+anchor));
 const main=join(root,'src/main.js');
 let src=patch(read(main),'if (now) Object.assign(S, T);','if (now) Object.assign(S, T); if(E)world.lightWindows?.(E,mood);');
 const eng='E = await createEngine(canvas, world, S);';
 writeFileSync(main,patch(src,eng,eng+' world.lightWindows?.(E,mood);'));
 // Preserve the accepted material recipe within its own coordinate
 // window. The two passage treatments also use negative seeds.
 const finish='src/chunk/finish-look.js',f=read(join(luna,finish));
 const start=f.indexOf('    if(seed> -7.5 && seed< -.5'),end=f.indexOf('   let id=select(f32(m)',start);
 assert(start>0&&end>start);
 const insert=f.slice(start,end).replace('vec3f(-522.738,10.,5918.913)','vec3f(-522.738,10.21,5918.913)');
 assert(insert.includes('surfaceC')&&insert.includes('item9'));
 const point='      if(gap9){discard;}';
 const gate='if(o.w.x> -734. && o.w.x< -657. && o.w.z>5902. && o.w.z<5941. && seed< -.5){';
 const finished=patch(read(join(root,finish)),point,point+'\n'+gate+'\n'+insert+'\n    }\n');
 writeFileSync(join(root,finish),finished);
 ready();
 execFileSync(process.execPath,['chunk/build.mjs','city',pages],{cwd:root,stdio:'inherit',env:{...process.env,GOMAXPROCS:'2'}});
 save(testFile,{...base,root,folder,pages,base,stage:true});
 console.log(folder);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)stage();
