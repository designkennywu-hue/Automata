// T-065. Inspect both generated variants. Driver validation still needs a GPU.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {ready,json} from './school-court-base.mjs';
import {testFile} from './city-join-theatre.mjs';
ready();
const {root,folder}=json(process.argv[2]||testFile);
globalThis.__BIOME__='city';
const {roomShaders}=await import(root+'/chunk/rooms.mjs');
const {future}=await import(root+'/src/chunk/future-look.js');
const name=folder+'/study-shaders.mjs';
writeFileSync(name,roomShaders(future(readFileSync(root+'/src/shaders.js','utf8'))));
const {GEO}=await import(name),{rainGeo}=await import(root+'/src/chunk/rain-look.js');
for(const job of ['','&jobSeed=1']){
  globalThis.location={search:'?biome=city'+job};
  const shader=rainGeo(GEO);
  const id=job?'job':'city';
  writeFileSync(folder+'/'+id+'.wgsl',shader);
  const tokens=['let ljRoad=','let ljAA=','let kind=select(I.c.b,8.,ljRoad)','if(I.c.b==8.||ljRoad)',
    'let cloth=uv+ray','if(gap9){discard;}','let surfaceC=','o.w.x> -734.','vec3f(-522.738,10.21,5918.913)'];
  for(const key of tokens)assert.equal(shader.split(key).length,2,key);
  const bracket={'(':')','[':']','{':'}'},stack=[];
  for(const c of shader.replace(/\/\/.*|\/\*[\s\S]*?\*\//g,'').match(/[(){}[\]]/g)){
    if(c in bracket)stack.push(bracket[c]);else assert.equal(c,stack.pop());
  }
  assert.equal(stack.length,0);
  console.log('Generated',id,shader.length,'characters,',tokens.length,'single insertions, balanced.');
}
