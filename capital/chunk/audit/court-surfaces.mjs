// After court-trial.mjs --street --page, use its finished study directory.
// Build distinct, camera-matched controls before replacing any material.
import {assign,shader} from './court-finish.mjs';
import {readFileSync,writeFileSync,mkdirSync,copyFileSync,cpSync,symlinkSync,statSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const src=fileURLToPath(new URL('../../',import.meta.url)),base=resolve(process.argv[2]),out='/tmp/astra-b8/surfaces';
const read=p=>readFileSync(p,'utf8'),survey=JSON.parse(read(join(src,'chunk/shots/city/B7/survey.json')));
const spec=JSON.parse(read(join(base,'capital/src/chunk/trial.json')));
assert.deepEqual(spec.views,survey.views);
const [X,Z]=survey.origin,A=survey.angle,C=Math.cos(A),S=Math.sin(A);
const at=(u,v)=>[X+C*u+S*v,Z-S*u+C*v];
const eyes={},lights=[];
for(const [key,u,v,y,yaw,pitch,fov] of [
  // All three sightlines meet the same tread cheek at (.12,79.6,1.52).
  ['surface2',.12,77.6,1.52,180,0,76],['surface10',.12,69.6,1.52,180,0,70],
  ['surface40',.12,79.6-40*Math.cos(14*Math.PI/180),1.52+40*Math.sin(14*Math.PI/180),180,14,44],
  ['wall2',10.21,81.58,1.53,-94,-4,74],
  ['counter2',13-2*Math.cos(14*Math.PI/180),70.92,1.26,-90,14,74],
  ['paving2',1.3,73.41,.009+2*Math.sin(58*Math.PI/180),213,58,66]
]){
  const [x,z]=at(u,v);
  for(const mood of ['day','night'])eyes[key+'-'+mood]={x,y:10+y,z,dist:0,yaw:yaw+A*180/Math.PI,pitch,fov,mood};
}
Object.assign(spec.views,eyes);
function point(u,v,y,r,p,c){
  const [x,z]=at(u,v);
  lights.push(x,10+y,z,r,...c.map(h=>h*p),.62,0,-1,0,-.51);
}
const amber=[1,.657,.355],cool=[.637,.817,1];
for(const v of [66.36,69.19,72.22])point(12.06,v,2.72,5.1,8.3,amber);
for(const u of [-4.11,-1.07,2.18])point(u,79.02,2.7,5.75,7.6,u<0?amber:cool);
for(const v of [82.26,86.76,91.24])point(11.89,v,2.59,5.4,6.8,cool);
point(4.54,80.95,4.99,6.3,8.17,amber);
point(6.73,73.67,6.68,12.6,14.2,cool);
point(.81,78.7,6.25,7.4,9.2,amber);
const runs={};
for(const stage of ['before','after']){
  const dir=join(out,stage),root=join(dir,'capital'),chunk=join(root,'src/chunk');
  mkdirSync(join(root,'chunk/audit'),{recursive:true});
  for(const p of ['src','chunk/library'])cpSync(join(base,'capital',p),join(root,p),{recursive:true});
  for(const f of ['chunk/build.mjs','chunk/drones.mjs','chunk/rooms.mjs','chunk/ui.js','chunk/ui.css','package.json'])
    copyFileSync(join(base,'capital',f),join(root,f));
  for(const d of [dir,root])if(!existsSync(join(d,'node_modules')))symlinkSync(join(src,'node_modules'),join(d,'node_modules'),'dir');
  if(!existsSync(join(dir,'drone')))symlinkSync(join(base,'drone'),join(dir,'drone'),'dir');
  const rows=structuredClone(spec);
  let counts={};
  if(stage==='after'){
    counts=assign(rows,survey);
    rows.lights=lights;
    const room=join(chunk,'interiors.js'),f=join(chunk,'finish-look.js');
    const edit=(p,a,b)=>{
      const t=read(p);assert.equal(t.split(a).length,2,'Missing '+a);
      writeFileSync(p,t.replace(a,()=>b));
    };
    edit(room,'w.lights=new Float32Array(12);','w.lights=new Float32Array(trial.lights);');
    edit(f,'if(gap9){discard;}','if(gap9){discard;}'+shader(survey.origin,A));
    copyFileSync('/tmp/astra-b8/maps/textures.js',join(root,'src/textures.js'));
  }
  writeFileSync(join(chunk,'trial.json'),JSON.stringify(rows));
  copyFileSync(join(src,'chunk/audit/shaders.mjs'),join(root,'chunk/audit/shaders.mjs'));
  const start=Date.now();
  execFileSync(process.execPath,['chunk/build.mjs','city',dir],{cwd:root,stdio:'inherit'});
  execFileSync(process.execPath,[join(src,'chunk/audit/check-study.mjs'),dir,stage==='after'?'court':'control'],{stdio:'inherit'});
  const page=statSync(join(dir,'city.html'));
  assert(page.mtimeMs>=start-2);
  const n=stage==='after'?1024:512,layers=stage==='after'?6:8;
  runs[stage]={pageBytes:page.size,textureBytes:6*layers*(4*n*n-1)/3,lightBytes:stage==='after'?lights.length*4:48,
    lights:stage==='after'?lights.length/12:0,materialAssignments:counts};
}
const report={eyes,runs};
writeFileSync(join(out,'measures.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify(runs));
