// Exercise the same unpacker, mesh arrays, skin and reach plug-in used in Deploy.
import {regionPool} from './mesh-pool.mjs';
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {drones} from '../capital/chunk/drones.mjs';
const {build}=createRequire(new URL('../capital/package.json',import.meta.url))('esbuild');
const product=await build({stdin:{resolveDir:process.cwd(),contents:`
 export {bar} from './drone/src/solid.js';
 export {grounds} from './capital/src/ground.js';
 export {caveAt} from './maia/land.js';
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
const {bar,grounds,caveAt}=mod.exports,B=grounds(W),a=world.inventory.fortAccess;
let errors=0;
for(let d=a.start;d<a.exit-2;d+=.1){
 const x=a.origin[0]+a.along[0]*d+2.25*a.side[0],z=-a.origin[1]-a.along[1]*d-2.25*a.side[1];
 const layer=B.select([x,a.floor+.8,z]),h=B.land(x,z);
 let blocks=[];
 for(const b of B.list(x,z)){
  const c=bar(b,x,z,.72,a.floor+1.25,a.floor+2.30);
  if(c)blocks.push([b.cliff?'cliff':'skin',b.y0,b.y1,c.top,c.n]);
 }
 if(blocks.length||Math.abs(h-a.floor)>.16||Math.abs(d-67)<.06){
  if(errors<6)console.log(d,h,layer,caveAt(x,z),blocks);
  if(blocks.length||Math.abs(h-a.floor)>.16)errors++;
 }
}
console.log('blocked',errors);
