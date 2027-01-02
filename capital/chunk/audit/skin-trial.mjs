// T-051. Two isolated 12-model builds. No writes to game source.
import assert from 'node:assert/strict';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {mkdirSync,readFileSync,writeFileSync,copyFileSync,symlinkSync,cpSync,readdirSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join,resolve} from 'node:path';
export const source=resolve(fileURLToPath(new URL('../../',import.meta.url)));
export const dir='/tmp/astra-b18/skin',control=dir+'/control',trial=dir+'/trial',archive='/tmp/astra-b16/station/after-f03esT/capital';
export const read=p=>readFileSync(p,'utf8'),json=p=>JSON.parse(read(p)),write=(name,v)=>writeFileSync(dir+'/'+name+'.json',JSON.stringify(v,null,2)+'\n');
const render='capital/src/engine.js',diagnostic='capital/src/skin-trial-live.mjs',live=source+'/chunk/audit/skin-trial-live.mjs';
const script='capital/chunk/build.mjs';
export function pause(){
  for(const b of ['B17','B18'])for(const state of ['ready','reviewing'])assert(!existsSync(join(source,'../Plan/collab/'+b+'.'+state)),'Hold for '+b+' timing');
}
export function cloneControl(){
  pause();mkdirSync(control+'/capital/chunk',{recursive:true});
  for(const d of ['capital/src','capital/chunk/library','drone/src']){
    cpSync(join(source,'..',d),join(control,d),{recursive:true});
  }
  for(const f of ['chunk/build.mjs','chunk/drones.mjs','chunk/rooms.mjs','chunk/ui.js','chunk/ui.css','package.json'])
    copyFileSync(join(source,f),join(control,'capital',f));
  copyFileSync(join(source,'../drone/package.json'),join(control,'drone/package.json'));
  modules(control);
  const chunk=join(control,'capital/src/chunk');
  // Reapply only B16's station hooks to the *current* source. The original
  // patch sites are in station-stage.mjs. Assert they still occur once each.
  function patch(name,edits,prefix="import * as sx from './exchange.js';\n"){
    const file=join(chunk,name+'.js');
    let s=read(file);
    for(const [a,b] of edits){assert.equal(s.split(a).length,2,name+' missing '+a);s=s.replace(a,()=>b)}
    writeFileSync(file,prefix+s);
  }
  // Keep random draws outside the reservation. Keep the current world
  // everywhere except this cell and its service apron south of the road.
  patch('wall-biome',[
    ['valley(ctx); masses(ctx);',"sx.enter('valley'); valley(ctx); sx.enter(''); masses(ctx);"],
    ['  return w;',"  sx.finish(w); return w;"]
  ]);
  patch('dense',[
    ['    if (tint) col = tint(col, mat, x, z);',"    if(sx.remove(mesh,x,z,w,h,d)){if(o.seed==null)rnd();return;}\n    if (tint) col = tint(col, mat, x, z);"],
    ["if (opt.lit) lamps.push(","if (opt.lit&&!sx.remove('lamp',x,z,1,1,1)) lamps.push("],
    ["if (rows.length) folk.push(","rows=sx.people(rows); if (rows.length) folk.push("]
  ]);
  patch('wall-back',[
    ["-541, 660, 1.3, 204","-541, 660, sx.rampApron(), 204"],
    ["F('box', (a + b) / 2, y - .1, (p + q) / 2, b - a - .5, .1 + rnd(.08, .3)", "F('box', ...sx.tile(a,b,p,q,y), .1 + rnd(.08, .3)"],
    ["  // ---- ramps: out", "  sx.enter('climbs');\n  // ---- ramps: out"],
    ["  // ---- the great stair","  sx.enter('');\n  // ---- the great stair"],
    ["  // the forecourt on", "  sx.enter('forecourt');\n  // the forecourt on"],
    ['u += w + rnd(6, 16); }', "u += w + rnd(6, 16); }\n  sx.enter('');"],
    ["souls.push([u, y, v, face, coat])","souls.push(sx.worker(u,y,v,face,coat))"]
  ]);
  patch('wall-ways',[
    ["  // laid as asphalt", "  sx.enter('track');\n  // laid as asphalt"],
    ["  for (const n in M) lay(", "  sx.enter('');\n  for (const n in M) lay("],
    ["mat: e.mat, col: e.col }); }","mat: e.mat, col: e.col }); sx.reroute(D,id,add); }"],
    ['  // the ground below the two long viaducts',"  sx.enter('under');\n  // the ground below the two long viaducts"],
    ['  // the high road ends',"  sx.enter('');\n  // the high road ends"],
    ['  // ---- the station on',"  sx.enter('station');\n  // ---- the station on"],
    ['  // ==== what moves',"  sx.enter('');\n  // ==== what moves"],
    ["const strip = (mat, P, h) => { let s = 0;","const strip = (mat, P, h) => { if(sx.oldRoad(mat,P))return; let s = 0;"],
    ["for (const [a, b] of streets) { const l", "for (const [a, b] of streets) { const first=D.movers.length; const l"],
    ["car(id, dir, dir * 2.1, s, 8, .3); }","car(id, dir, dir * 2.1, s, 8, .3); sx.crop(D,a,b,first,add); }"]
  ]);

  for(const f of ['exchange.js','exchange.json'])copyFileSync(join(archive,'src/chunk',f),join(chunk,f));
  const changes=[];
  for(const f of ['dense.js','wall-ways.js','wall-biome.js','wall-back.js','exchange.js','exchange.json']){
    const a=read(join(archive,'src/chunk',f)),b=read(join(chunk,f));
    if(a!==b)changes.push(f);
  }
  write('changes',changes);
  console.log('Differences from B16 in patched files',changes);
  for(const k of ['vacuum','delivery','taxi','palm'])assert(read(control+'/capital/src/fleet.js').includes('drone/src/'+k+'.js'));
  for(const f of [render,'capital/src/fleet.js','capital/src/models.js','capital/src/main.js',script])
    assert.equal(read(join(control,f)),read(join(source,'..',f)));
  assert(json(chunk+'/exchange.json').after);
}
function modules(root){
  mkdirSync(root+'/pages',{recursive:true});
  for(const folder of [root,root+'/capital',root+'/drone']){
    if(!existsSync(folder+'/node_modules'))symlinkSync(source+'/node_modules',folder+'/node_modules','dir');
  }
}
export function inject(engine){
  const once=(key,replacement)=>{
    assert.equal(engine.split(key).length,2,'Engine anchor '+key);
    engine=engine.replace(key,()=>replacement);
  };
  const init='  const draws = drawRanges(world, MESH, VERT, meshIndices);';
  once(init,init+`
  let wallSkin;
  if(globalThis.__BIOME__==='wall'){
    try {
      wallSkin=skinTest({world,draws,M:MESH,V:VERT,I:meshIndices,mode:new URLSearchParams(location.search).get('skin')});
      globalThis.__skinTrial=wallSkin;
    } catch(error) { globalThis.__skinTrial={enabled:false,invalid:String(error),frames:[]}; }
  }`);
  const loop='      for (const d of draws) {\n        if (d.r && !keep(d)) continue;';
  once(loop,`      const skinTick=wallSkin && keep===inView ? wallSkin.begin(cam,keep,frame) : 0;
`+loop+`
        if(skinTick && d.skinTick===skinTick) {
          if(Array.isArray(wallSkin.replay)){
            const m=MESH[d.mesh];
            wallSkin.replay.push(m.count,d.count,m.first,0,d.first);
          }
          continue;
        }`);
  for(const key of ['move(i, a) {','moveMany(i, a) {'])once(key,key+' wallSkin?.write(i,a.length);');
  return "import {skinTest} from './skin-trial-live.mjs';\n"+engine;
}
export function cloneTrial(){
  pause();mkdirSync(trial,{recursive:true});
  for(const folder of ['capital','drone'])cpSync(control+'/'+folder,trial+'/'+folder,{
    recursive:true,filter:file=>!file.endsWith('/node_modules')
  });
  modules(trial);
  copyFileSync(live,trial+'/'+diagnostic);
  writeFileSync(trial+'/'+render,inject(read(control+'/'+render)));
}
export function verify(){
  const changed=[],checked=[];
  function visit(path){
    const entries=new Set([control,trial].flatMap(root=>readdirSync(join(root,path))));
    const kinds=new Map(readdirSync(join(control,path),{withFileTypes:true}).map(d=>[d.name,d]));
    for(const e of entries){
      if(e==='node_modules')continue;
      const file=join(path,e),a=join(control,file),b=join(trial,file);
      if(file===diagnostic){assert.equal(read(b),read(live));changed.push(file);continue;}
      if(kinds.get(e)?.isDirectory()){
        visit(file);continue;
      }
      checked.push(file);
      if(!readFileSync(a).equals(readFileSync(b))){
        assert.equal(file,render);assert.equal(read(b),inject(read(a)));changed.push(file);
      }
    }
  }
  visit('capital');visit('drone');
  assert.deepEqual(changed.sort(),[render,diagnostic]);
  console.log('Verified paired files',checked.length,changed);
  write('paired',{changed,checked:checked.length});
}
export function pages(roots){
  pause();verify();
  for(const root of roots){
    const cwd=join(root,'capital');
    execFileSync(process.execPath,['chunk/build.mjs','city',join(root,'pages')],{cwd,env:{...process.env,TMPDIR:dir},stdio:'inherit'});
    const html=read(join(root,'pages/city.html'));
    for(const key of ['dronegrit','vacuum','delivery','palm','taxi','exchangeGate'])assert(html.includes(key),key);
    assert.equal(html.includes('__skinTrial'),root===trial);
  }
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
 const action=process.argv[2]??'all';
 pause();
 if(['stage','all'].includes(action))cloneControl();
 if(['stage','trial','all'].includes(action))cloneTrial();
 if(['stage','trial','verify'].includes(action))verify();
 if(['build','all'].includes(action))pages([control,trial]);
 if(action==='rebuild')pages([trial]);
}
