// T-038, B14. Repair the staged street inputs before any arcade changes.
// Use the same UV axes, atlas, scale and shader as the approved courtyard.
import {json,write,stage,src} from './campus-join-model.mjs';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {statSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const street='/tmp/astra-b13/court/capital',base='/tmp/astra-b13/campus/control';
const dir='/tmp/astra-b14/control';
const ref=json(street+'/src/chunk/trial.json');
const get=(t,i)=>t.data.slice(i*12,i*12+12);
const signature=(t,i)=>[t.draws[i].mesh,...get(t,i).slice(0,7).map(Math.fround)].join('|');
function area([p,q,r]){
 return ((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]))/2;
}
function cut(poly,axis,at,side){
 const result=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],u=side*(a[axis]-at),v=side*(b[axis]-at);
  if(u>=0)result.push(a);
  if(u*v<0){
   const p=a.map((q,k)=>q+(b[k]-q)*u/(u-v));
   p[axis]=at;result.push(p);
  }
 }
 return result;
}
function tris(poly){
 const out=[];
 for(let i=2;i<poly.length;i++){
  const tri=[poly[0],poly[i-1],poly[i]];
  if(Math.abs(area(tri))>1e-9)out.push(tri);
 }
 return out;
}
// These are local site limits, aligned with the court. Keep all road
// markings, grass, planting and parking outside the finish pass.
const bounds=[-23,27,-12,144];
function split(tri){
 const exterior=[];
 let inside=tri;
 for(const [k,at,sign] of [[0,bounds[0],1],[0,bounds[1],-1],[1,bounds[2],1],[1,bounds[3],-1]]){
  exterior.push(...tris(cut(inside,k,at,-sign)));
  inside=cut(inside,k,at,sign);
 }
 const middle=tris(inside),all=middle.concat(exterior);
 assert(Math.abs(all.reduce((a,p)=>a+Math.abs(area(p)),0)-Math.abs(area(tri)))<1e-6);
 assert(all.every(t=>Math.sign(area(t))===Math.sign(area(tri))));
 return {middle,exterior};
}
export function restore(spec){
 const keys=new Map(),summary={bounds,plaster:0,patches:{},total:0};
 for(let i=1;i<275;i++){
  const data=get(ref,i);
  assert.equal(data[11],-3);
  keys.set(signature(ref,i),data.slice(7));
 }
 for(const d of spec.draws){
  const k=d.first,mat=keys.get(signature(spec,k));
  if(!mat)continue;
  const o=12*k;
  assert.equal(spec.data[o+7],mat[0]);
  for(let j=0;j<5;j++)spec.data[o+7+j]=mat[j];
  summary.plaster++;
 }
 assert.equal(summary.plaster,230);
 const ground=spec.ground.patches,road=[];
 for(const key of ['ground','board','foot','court','lane']){
  const keep=[],record={triangles:0,area:0};
  for(const tri of ground[key]){
   const {middle,exterior}=split(tri);
   if(!middle.length){keep.push(tri);continue}
   keep.push(...exterior);
   for(const t of middle){
    record.triangles++;record.area+=Math.abs(area(t));
    // A common power-of-two scale preserves the projected positions and
    // keeps the shader's six-millimetre edge treatment away from the centre.
    road.push(t.map(([a,b])=>[a/512,b/512]));
   }
  }
  assert(keep.length);ground[key]=keep;summary.patches[key]=record;summary.total+=record.area;
 }
 assert(!ground.asphalt&&road.length);
 ground.asphalt=road;
 const index=spec.draws.length,p=get(spec,0),d={...spec.draws[0],first:index,mesh:'landCampus_asphalt'};
 assert.equal(index*12,spec.data.length);assert.equal(d.count,1);
 spec.draws.push(d);spec.data.push(...p.slice(0,4),512,1,512,...get(ref,0).slice(7));
 return summary;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const spec=json(base+'/capital/src/chunk/campus-mass.json');
 const summary=restore(spec);
 mkdirSync(dir,{recursive:true});
 const root=stage(dir,street,spec,process.argv.includes('--verify'));
 if(!process.argv.includes('--verify')){
  execFileSync(process.execPath,['chunk/build.mjs','city',dir],{cwd:root,stdio:'inherit'});
  execFileSync(process.execPath,[src+'/chunk/audit/check-study.mjs',dir,'court'],{cwd:root,stdio:'inherit'});
 }
 summary.bytes=statSync(dir+'/city.html').size;
 write(dir+'/materials.json',summary);console.log(summary);
}
