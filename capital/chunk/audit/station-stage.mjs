// From capital/ node chunk/audit/station-stage.mjs --stage [--pages]
// Set CAP to the capital source path to run a scratch copy of this script.
import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync,mkdirSync,cpSync,copyFileSync,symlinkSync,mkdtempSync,existsSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {exchange} from './station-kit.mjs';
const args=process.argv.slice(2),has=k=>args.includes('--'+k);
const src=resolve(process.env.CAP||fileURLToPath(new URL('../../',import.meta.url)));
const snapshot=resolve(process.env.STATION_BASE||src);
const dir='/tmp/astra-b12/station';
const read=p=>readFileSync(p,'utf8'),save=(path,v)=>writeFileSync(path,JSON.stringify(v)+'\n');
const plan=JSON.parse(read(join(src,'research/wall-exchange.json')));
mkdirSync(dir,{recursive:true});
const omit=(process.env.STATION_OMIT||'').split(',').filter(Boolean);
const spec=exchange(plan,omit);
const summarize=spec=>({groups:Object.keys(spec.groups).length,boxes:Object.values(spec.groups).reduce((n,g)=>n+g.boxes.length,0),...spec});
save(join(dir,'survey.json'),summarize(spec));
if(!has('stage')&&!has('pages')&&!has('pictures')){console.log('Plan only',summarize(spec).boxes,'boxes');process.exit(0)}
const paths=has('stage')?{}:JSON.parse(read(join(dir,'paths.json')));
function stage(state){
  const base=mkdtempSync(join(dir,state+'-')),root=join(base,'capital'),chunk=join(root,'src/chunk'),pages=join(base,'pages');
  for(const p of [pages,join(root,'chunk')])mkdirSync(p,{recursive:true});
  for(const d of ['src','chunk/library'])cpSync(join(snapshot,d),join(root,d),{recursive:true});
  for(const f of ['chunk/build.mjs','chunk/drones.mjs','chunk/rooms.mjs','chunk/ui.js','chunk/ui.css','package.json'])
    copyFileSync(join(snapshot,f),join(root,f));
  for(const p of [base,root])symlinkSync(join(snapshot,'node_modules'),join(p,'node_modules'),'dir');
  symlinkSync(join(snapshot,'../drone'),join(base,'drone'),'dir');
  save(join(chunk,'exchange.json'),{...spec,after:state==='after'});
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
  const addon=new URL('./station-overlay.mjs',import.meta.url);
  copyFileSync(addon,join(chunk,'exchange.js'));
  return {root,pages,base,snapshot};
}
for(const state of ['before','after']){
  if(has('stage'))paths[state]=stage(state);
  const {root,pages,base}=paths[state];
  assert(root.startsWith(dir+'/')&&existsSync(join(root,'src/chunk/exchange.js')));
  if(!has('stage'))save(join(root,'src/chunk/exchange.json'),{...spec,after:state==='after'});
  if(has('pages'))execFileSync(process.execPath,['chunk/build.mjs','city',pages],{cwd:root,stdio:'inherit'});
  if(has('pictures')){
    const names=(process.env.STATION_EYES||Object.keys(spec.views).join(',')).split(',');
    const size=process.env.STATION_SIZE||'1280x720';
    execFileSync(process.execPath,['chunk/audit/geometry.mjs','wall',join(base,'views'),'size='+size,'range=2200','seed=8',...names],{cwd:src,env:{...process.env,ROOT:root},stdio:'inherit'});
  }
}
save(join(dir,'paths.json'),paths);
console.log(paths);
