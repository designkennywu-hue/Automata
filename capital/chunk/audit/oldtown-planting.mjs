// From capital/ run node chunk/audit/oldtown-planting.mjs
import {pathToFileURL} from 'node:url';
import {strict as assert} from 'node:assert';
import {serialize} from 'node:v8';
const local=path=>import(pathToFileURL(process.cwd()+'/'+path));
const {profile}=await local('chunk/audit/view-cost.mjs');
const {drawRanges}=await local('src/draw-ranges.js');
const plants=/^ring(?:vine|hedge|(?:cherry|lime)[01](?:wood|leaf))$/;
export function check(scene){
 const {world:w,MESH:M,INDEX:I,VERT:V}=scene;
 // A/B control using the existing garden opt-out. Assumptions below
 // ensure tenant alone cannot affect the visibility or LOD calculation.
 const control={...scene,world:{...w,draws:w.draws.map(d=>{
   if(!plants.test(d.mesh))return d;
   assert(d.near>260&&!d.tenant&&!M[d.mesh].radialError&&!d.splitShadow);
   return {...d,tenant:true};
 })}};
 const get=s=>drawRanges(s.world,M,V,I,true),before=get(control),after=get(scene);
 const parts=[],extrema=new Map();
 let n=0,instances=0;
 assert.equal(after.length,before.length);
 for(const [i,d] of after.entries()){
   const b=before[i];
   for(const k of ['first','count','mesh','near','rx','ry','rz','x','y','z','r','hiddenFrom','profileDistance','casters'])assert.deepEqual(d[k],b[k],k);
   if(!plants.test(d.mesh))continue;
   assert(!(d.y< -100&&d.z>150&&d.z<5600));
   assert(!b.room);
   if(!d.room)continue;
   n++;
   let j=d.first;
   if(!extrema.has(d.mesh)){
     const extent=[0,Infinity,-Infinity,0];
     for(const mesh of [M[d.mesh],M[d.mesh+'~']])if(mesh)for(let k=mesh.first;k<mesh.first+mesh.count;k++){
       const p=6*I[k];
       extent[0]=Math.max(extent[0],Math.abs(V[p]));
       extent[1]=Math.min(extent[1],V[p+1]);extent[2]=Math.max(extent[2],V[p+1]);
       extent[3]=Math.max(extent[3],Math.abs(V[p+2]));
     }
     extrema.set(d.mesh,extent);
   }
   const [a,h,H,r]=extrema.get(d.mesh);
   for(const box of d.room.parts){
     assert.equal(box.first,j);assert(box.sheet&&box.end>j);parts.push(box);
     for(;j<box.end;j++){
       const [x,y,z,t,W,B,D,flags]=w.data.subarray(j*12,j*12+8);
       const c=Math.abs(Math.cos(t)),s=Math.abs(Math.sin(t)),pad=.65;
       assert([16,159,8388767].includes(flags)&&W>0&&D>0&&B>0);
       assert(Math.abs(x-box.x)+a*W*c+r*D*s+pad<=box.rx);
       assert(Math.abs(z-box.z)+a*W*s+r*D*c+pad<=box.rz);
       assert(y+h*B-pad>=box.y-box.ry&&y+H*B+pad<=box.y+box.ry);
       instances++;
     }
   }
   assert.equal(j,d.first+d.count);
 }
 assert(n>0);
 const run=s=>{const entries={}; const r=profile(s,'oldtown',{breakdown:({view,triangles,calls})=>entries[view]=[triangles,calls]});return {entries,bytes:r.bufferBytes}};
 const off=run(control),on=run(scene);
 assert.equal(off.bytes,on.bytes);
 const summary={count:0,triangles:[0,0],calls:[0,0]};
 for(const [view,b] of Object.entries(off.entries)){
   const a=on.entries[view];assert(a[0]<=b[0]&&a[1]<=b[1],view);
   summary.count++;for(const i of [0,1]){
     summary.triangles[i]+=[b,a][i][0];summary.calls[i]+=[b,a][i][1];
   }
 }
 assert(on.entries.cvgate[0]<off.entries.cvgate[0]);
 console.log({summary,gate:[off.entries.cvgate,on.entries.cvgate],draws:after.length,spans:n,parts:parts.length,instances,serializedBoxBytes:serialize(parts).byteLength,bufferBytes:on.bytes});
}
if(import.meta.url===pathToFileURL(process.argv[1]).href)check(await (await local('chunk/audit/load.mjs')).load('oldtown',8));
