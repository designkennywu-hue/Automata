// From capital/ run node chunk/audit/lease-fit.mjs [--build] [--cpu].
// Only private copies get new geometry. The before and after eyes match.
import {cpSync,existsSync,mkdirSync,readFileSync,writeFileSync,symlinkSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {furnish} from './lease-fit-shops.mjs';
const baseline=resolve(process.env.LEASE_BASE??'/tmp/astra-b12/court');
const base='/tmp/astra-b13/shops',read=p=>JSON.parse(readFileSync(p,'utf8'));
const survey=read('chunk/shots/city/B7/survey.json'),plan=read('research/lease-edge.json');
const {origin:[X,Z],angle:A}=survey,c=Math.cos(A),s=Math.sin(A);
const at=(u,v)=>[X+c*u+s*v,Z-s*u+c*v];
const camera=(u,v,h,U,V,H,fov)=>{
  const [x,z]=at(u,v),[a,b]=at(U,V);
  return {x,y:10+h,z,dist:0,yaw:Math.atan2(x-a,z-b)*180/Math.PI,
    pitch:Math.atan2(h-H,Math.hypot(x-a,z-b))*180/Math.PI,fov,mood:'day'};
};
const views={
  fitDiner:camera(3.59,-3.52,1.52,5.52,3.4,1.73,56),
  fitPickup:camera(7.51,.36,1.13,6.12,4.49,1.15,73),
  fitHatch:camera(1.21,11.76,1.77,4.65,11.89,1.70,74),
  fitRepair:camera(14.65,108.2,1.64,15.62,101.75,2.13,70),
  fitService:camera(17.74,103.64,1.6,15.21,96.83,1.41,71),
  fitCorner:camera(8.02,105.2,1.64,14.52,99.32,3.13,69)
};
const trialPath='capital/src/chunk/trial.json';
for(const mode of ['before','after']){
  const folder=join(base,mode),root=join(folder,'capital'),file=join(folder,trialPath);
  mkdirSync(root,{recursive:true});
  for(const p of ['src','chunk','package.json'])if(!existsSync(join(root,p))||process.argv.includes('--refresh'))
    cpSync(join(baseline,'capital',p),join(root,p),{recursive:true});
  for(const [dest,from] of [[folder,'node_modules'],[root,'node_modules'],[folder,'drone']]){
    if(!existsSync(join(dest,from)))symlinkSync(join(baseline,from),join(dest,from),'dir');
  }
  const q=read(join(baseline,trialPath));
  for(const [id,value] of Object.entries(views)){
    q.views[id]=value;
    for(const mood of ['day','night'])q.views[id+'-'+mood]={...value,mood};
  }
  const {detail}=await import(pathToFileURL(join(root,'src/chunk/cw-kit.mjs')));
  const frozen=detail(q),slots=[];
  if(mode==='after'){
    const report=furnish(q,survey,plan,at,slots);
    writeFileSync(join(base,'changes.json'),JSON.stringify(report,null,2));
    // The frozen court has none of the main-world breakfast shop's panels.
    // The same spare cell is REPAIRS here. No shared atlas edits.
    const marks=join(root,'src/chunk/room-signs.js');
    const source=readFileSync(join(baseline,'capital/src/chunk/room-signs.js'),'utf8');
    assert(source.includes("if(world?.breakfastShop)lane[31]='永昌早點';"));
    writeFileSync(marks,source.replace("if(world?.breakfastShop)lane[31]='永昌早點';","// Court 1812 occupies native slot 63."));
  }
  assert.deepEqual(detail(q),frozen,'Lost or displaced survey kit');
  assert(q.draws.every((d,i)=>d.first===i&&d.count===1));
  assert.equal(q.draws.length*12,q.data.length);
  writeFileSync(file,JSON.stringify(q));
  console.log(mode,q.draws.length,q.lights.length/12,slots);
  if(process.argv.includes('--build')){
    execFileSync(process.execPath,['chunk/build.mjs','city',folder],{cwd:root,stdio:'inherit'});
    execFileSync(process.execPath,['chunk/audit/check-study.mjs',folder,'court'],{stdio:'inherit'});
  }
  if(process.argv.includes('--cpu'))execFileSync(process.execPath,['chunk/audit/geometry.mjs','city',join(folder,'cpu'),
    ...Object.keys(views),'diner','courtNorth','kitMid','size=960x540','seed=8'],{env:{...process.env,ROOT:root},stdio:'inherit'});
}
