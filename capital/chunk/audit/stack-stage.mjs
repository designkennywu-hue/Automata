// T-058. Run after stack-find. One matched private pair, based on the
// same frozen source as the T-054 control. No edits in the shared engine.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {copyFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs';
import {copy,read,digest,save,control,prior} from './idle-fleet-base.mjs';
const root='/tmp/astra-b21/stack',all=process.argv.includes('--all');
function hold(){assert(!readdirSync('../Plan/collab').some(k=>/^B\d+\.(ready|reviewing)$/.test(k)))}
hold();
const {choice,views}=JSON.parse(read(root+'/choice.json'));
const bench=choice.f;
const manifest={bench,views};
for(const name of all?['all']:['control','one']){
 hold();
 const path=join(root,name),pages=path+'/pages',cap=path+'/capital',src=cap+'/src';
 copy(path);
 for(const file of ['engine.js','chunk/wall-slum.js','chunk/wall-biome.js','meshes.js','shaders.js']){
  for(const before of [prior,control])assert.equal(digest(src+'/'+file),digest(before+'/capital/src/'+file));
 }
 const patch=(s,a,b)=>{assert.equal(s.split(a).length,2,a);return s.replace(a,()=>b)};
 const biome=src+'/chunk/wall-biome.js',finish='sx.finish(w); return w;';
 writeFileSync(biome,patch(read(biome),finish,'sx.finish(w); Object.assign(w.shotsExtra??={},'+JSON.stringify(views)+'); return w;'));
 if(name!=='control'){
   const engine=src+'/engine.js';
   copyFileSync(join(import.meta.dirname,'stack-rails.mjs'),src+'/stack-rails.mjs');
   let s=read(engine);
   const key='const draws = drawRanges(world, MESH, VERT, meshIndices);';
   const hook=`
   let rails=null;
   if(globalThis.__BIOME__==="wall")try{
     const {VERTS, INDEX}=geoBuffer, probe=${JSON.stringify(all?null:bench)};
     let one=null;
     if(probe){
       const ids=[];
       for(const d of draws)if(d.mesh==='wshome0r')for(let i=d.first;i<d.first+d.count;i++){
         const [x,y,z,a,w,h,l]=world.data.slice(i*12,i*12+7);
         if(Math.hypot(x-probe.at[0],y+h*.5-probe.at[1],z-probe.at[2],a-probe.a,w-probe.w,h-probe.h,l-probe.l)<.002)ids.push(i);
       }
       if(ids.length!==1)throw Error('Ambiguous housing location');
       one=ids[0];
     }
     rails=farRails({D:world.data,M:MESH,V:VERTS,I:INDEX,draws,one});
     rails.enabled=new URLSearchParams(location.search).get("rails")!=="off";
     globalThis.__farRails=rails;
   }catch(e){globalThis.__farRails={invalid:String(e),enabled:false};rails=null}
   `;
   s=patch(s,key,key+'\n  const geoBuffer=geometry();'+hook);
   s=patch(s,'skin: SKIN } = geometry()','skin: SKIN } = geoBuffer');
   s=patch(s,'ib = buf(INDEX, U.INDEX)','ib = buf(rails?.indices??INDEX, U.INDEX)');
   const loop='for (const d of draws) {\n        if (d.r && !keep(d)) continue;';
   s=patch(s,loop,'const useRails=rails && keep===inView; if(useRails)rails.begin(cam.eye);\n      '+loop);
   const put='put(low && d.r && plain(d) ? low';
   s=patch(s,put,'if(useRails && d.first<rails.hi && d.first+d.count>rails.lo && rails.emit(d,put))continue;\n        '+put);
   for(const op of ['move','moveMany']){
     const fn=op+'(i, a) {';
     s=patch(s,fn,fn+' rails?.write(i,a.length);');
   }
   writeFileSync(engine,"import {farRails} from './stack-rails.mjs';\n"+s);
 }
 mkdirSync(pages);
 execFileSync(process.execPath,['chunk/build.mjs','city',pages],{cwd:cap,stdio:'inherit',env:{...process.env,GOMAXPROCS:'2'}});
 manifest[name]={pages,html:digest(pages+'/city.html'),engine:digest(src+'/engine.js')};
}
save(root+(all?'/district':'/pair')+'.json',manifest);
