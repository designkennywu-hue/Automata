// Exercise the same unpacker, mesh arrays, skin and reach plug-in used in Deploy.
import {regionPool} from './mesh-pool.mjs';
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {drones} from '../capital/chunk/drones.mjs';
const {build}=createRequire(new URL('../capital/package.json',import.meta.url))('esbuild');
const product=await build({stdin:{resolveDir:process.cwd(),contents:`
 export {unpack} from './maia/map.js';
 export {height} from './maia/land.js';
 export {reach} from './capital/src/reach.js';
 export {MESH,VERT,INDEX} from './maia/mesh-pool.js';
 export {within} from './drone/src/skin.js';`},
 bundle:true,write:false,platform:'node',format:'cjs',plugins:[regionPool,{name:'land',setup(b){
 b.onResolve({filter:/^\.\/land\.js$/},a=>/\/(meshes|layers|reach|main)\.js$/.test(a.importer)?{path:process.cwd()+'/maia/land.js'}:undefined);
 }},drones('../../maia/land.js')]});
const mod={exports:{}};new Function('module','exports','require',product.outputFiles[0].text)(mod,mod.exports,createRequire(import.meta.url));
const {unpack,height,reach,MESH,within}=mod.exports;
const data=gunzipSync(readFileSync('maia/world.bin.gz'));
const world=await unpack(()=>{},data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength));
const {VERT,INDEX}=mod.exports;
const W=reach(world,null,height),g=W.raw;
const sources=new Map(),draw=new Map(world.draws.map(d=>[d.mesh,d]));
for(const [name,,ni,parts]of world.inventory.meshes){
 if(!name.startsWith('city_'))continue;
 const mesh='maia_'+name,d=draw.get(mesh);
 let offset=MESH[mesh].first;
 for(const [src,count]of parts){
  sources.set(src+'_'+name.split('_')[1],{d,offset});
  offset+=count*3;
 }
 if(offset!==MESH[mesh].first+ni)throw Error(name);
}
const north=[],bad=[],counts=new Map();
// Use a vertical wall triangle from each building. Near the northern limit
// move the probe along the triangle toward its farthest vertex.
world.selectCells([20000,300,20000]);
for(const [id,key,start,n]of world.inventory.buildings){
 const {d,offset}=sources.get(key),k=d.first;
 let probe=null,score=-Infinity,minZ=Infinity;
 for(let i=offset+3*start;i<offset+3*(start+n);i+=3){
  const p=[0,1,2].map(j=>{const o=INDEX[i+j]*6;return [VERT[o],VERT[o+1],VERT[o+2]]});
  const [a,b,c]=p;
  minZ=Math.min(minZ,a[2],b[2],c[2]);
  const vertical=Math.max(...p.map(v=>v[1]))-Math.min(...p.map(v=>v[1]));
  if(vertical<.75||Math.abs((b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2]))>.00001)continue;
  p.sort((a,b)=>a[2]-b[2]);
  const z=p[0][2],rank=(z< -4800?10000:0)+vertical;
  if(rank<=score)continue;
  score=rank;
  const e=z< -4800?Math.min(.22,(-4800-z)/(3*Math.max(.001,p[2][2]-z))):1/3;
  probe=p[0].map((v,j)=>(1-2*e)*v+e*(p[1][j]+p[2][j]));
 }
 if(!probe){bad.push({id,error:'no wall'});continue}
 const [x,y,z]=probe;
 const result={id,x,y,z,solid:W.solid(x,z,y-.10,y+.10),skin:g.kind[k]===8&&within(g.skin(k),x,z,.12,y-.10,y+.10),distant:d.mesh.startsWith('maia_distant_')};
 if(minZ< -4800){result.wide=g.wide(x,z).includes(k)&&z< -4800;north.push(result)}
 if(!result.solid||!result.skin||!result.distant||result.wide===false)bad.push(result);
 counts.set(key,(counts.get(key)||0)+1);
}
const report={count:[...counts.values()].reduce((a,b)=>a+b,0),groups:world.groups.length,northern:north.length,failed:bad.length,bad,north};
writeFileSync('capital/chunk/shots/maia/B74/collision.json',JSON.stringify(report,null,1));
console.log(report.count,report.groups,north.length,bad.length,bad.slice(0,4));
if(bad.length||north.length!==331||report.count!==41961||report.groups!==396)process.exitCode=1;
