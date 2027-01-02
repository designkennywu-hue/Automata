// Run in capital. Write only to a private, new folder. No production changes.
// node tools/blender/trial.mjs [1|200]
import {cpSync,copyFileSync,mkdirSync,mkdtempSync,readFileSync,writeFileSync,statSync,symlinkSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {strict as assert} from 'node:assert';
import {bake} from './bake-glb.mjs';
const here=dirname(fileURLToPath(import.meta.url)),src=join(here,'../..');
const total=Number(process.argv[2]??1);
assert([1,200].includes(total));
const out=mkdtempSync(join(tmpdir(),'shop-trial-')),root=join(out,'capital'),chunk=join(root,'src/chunk');
console.log(out);
mkdirSync(join(root,'chunk'),{recursive:true});
cpSync(process.env.TRIAL_SOURCE||join(src,'src'),join(root,'src'),{recursive:true});
cpSync(join(src,'chunk/library'),join(root,'chunk/library'),{recursive:true});
cpSync(join(src,'../drone/src'),join(out,'drone/src'),{recursive:true});
symlinkSync(join(src,'node_modules'),join(root,'node_modules'),'dir');
symlinkSync(join(src,'../drone/node_modules'),join(out,'drone/node_modules'),'dir');
symlinkSync(join(src,'node_modules'),join(out,'node_modules'),'dir');
for(const f of ['chunk/build.mjs','chunk/drones.mjs','chunk/rooms.mjs','chunk/ui.js','chunk/ui.css','package.json'])
  copyFileSync(join(src,f),join(root,f));
const build=()=>{
  execFileSync(process.execPath,[join(root,'chunk/build.mjs'),'city',out],{cwd:root});
  return statSync(join(out,'city.html')).size;
};
const baseline=build(),start=performance.now();
const model=bake(join(src,'assets/city/probe_shop_01_lod0.glb'),out);
const bakeMs=Math.round(performance.now()-start);
const interior=join(chunk,'interiors.js'),file=readFileSync(interior,'utf8');
const hook='  return world;\n}';
assert.equal(file.split(hook).length,2);
writeFileSync(interior,"import {installField} from './field.js';\n"+file.replace(hook,"  if(name==='city')installField(world,"+total+");\n"+hook));
copyFileSync(join(here,'field.mjs'),join(chunk,'field.js'));
copyFileSync(join(out,'mesh.json'),join(chunk,'field.json'));
const jpeg=readFileSync(join(out,model.strips[0]));
writeFileSync(join(chunk,'field-strip.js'),"export default '"+jpeg.toString('base64')+"';");
const page=build();
process.env.ROOT=root;
const {load}=await import('../../chunk/audit/load.mjs');
const {truth}=await import('../../chunk/audit/truth.mjs');
const {profile}=await import('../../chunk/audit/view-cost.mjs');
const L=await load('city',8),w=L.world;
const {visible,proxy,positions,views}=w.field;
assert.equal(positions.length,total);
const subset=draws=>({...L,world:{...w,draws,shots:total===1?{probeFace:views.probeFace}:{probeField:views.probeField,probeHalf:views.probeHalf},shotsExtra:{}}});
const field=subset(visible),shell=subset(proxy);
const cost=profile(field,'city');
const drawn=truth(field),simple=truth(shell);
const W=L.reach(shell.world,null,()=>10);
const failures={},tests={};
function check(name,ok,at){
  tests[name]=(tests[name]??0)+1;
  if(!ok)(failures[name]??={count:0,at}).count++;
}
for(const [x,y,z] of positions){
  check('grade',Math.abs(L.W.ground(x,z)-y)<.015,[x,z]);
  for(const [label,db] of [['visible',L.W],['proxy',W]]){
    check(label+' roof',Math.abs(db.floor(x,z,y+7.2)-y-7.2)<.012,[x,z]);
    for(let i=0;i<=44;i++){
      const b=z+6-i*.25;
      check(label+' entry',!db.solid(x,b,y+.16,y+.84),[x,b]);
      if(i>=7)check(label+' floor',Math.abs(db.floor(x,b,y+.04)-y-.04)<.012,[x,b]);
    }
  }
  for(const [label,mesh] of [['draw',drawn],['simple',simple]]){
    for(const u of [-.65,0,.65])for(const h of [.22,1.3,2.45]){
      const r=mesh.ray([x+u,y+h,z+7],[0,0,-1],18);
      check(label+' opening',r&&Math.abs(r.t-12.62)<.08,[u,h,r?.t]);
    }
    for(const u of [-1,1]){
      const r=mesh.ray([x+u*4,y+1.3,z],[-u,0,0],3);
      check(label+' flank',r&&Math.abs(r.t-1.55)<.012,[u,r?.t]);
    }
  }
}
const geometryBytes=model.groups.reduce((n,g)=>n+4*(g.vertices.length+g.indices.length),0);
const triangles=model.groups.filter(g=>!g.proxy).reduce((n,g)=>n+g.indices.length/3,0);
check('all submitted',cost.maxTriangles.triangles===triangles*total,cost.maxTriangles);
const results={total,triangles,sourceBytes:model.sourceBytes,geometryBytes,instanceBytes:total*model.groups.length*48,
  jpegBytes:jpeg.length,baseline,page,delta:page-baseline,bakeMs,worldMs:L.ms,cost,tests,failures};
writeFileSync(join(out,'result.json'),JSON.stringify(results,null,2)+'\n');
console.log(JSON.stringify({...results,cost:cost.topViews}));
if(Object.keys(failures).length)process.exitCode=1;
