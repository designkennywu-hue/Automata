// B13 T-038. Paired controls keep every original view, plus four pairs
// using literal camera settings shared by the two source pages.
import assert from 'node:assert/strict';
import {mkdirSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {src,out,combine,stage,write,json} from './campus-join-model.mjs';
const flag=n=>process.argv.includes('--'+n);
const mode=flag('control')?'control':'arcade',folder=join(out,mode),verify=flag('verify');
mkdirSync(folder,{recursive:true});process.env.TMPDIR=out;
const {spec,court}=await combine(13),original=json(join(out,'join/capital/src/chunk/campus-mass.json'));
assert.deepEqual(spec,original);
const aim=([x,z],height,[u,v],h,fov)=>({x,y:10+height,z,dist:0,yaw:Math.atan2(x-u,z-v)*180/Math.PI,
  pitch:Math.atan2(height-h,Math.hypot(x-u,z-v))*180/Math.PI,fov});
const eyes={arcade10:spec.views.arcade10,stage07:spec.views.stage07,
  arcadeNear:aim([-641.38,5915.83],1.56,[-647.79,5916.77],1.62,68),
  arcadeBend:aim([-678.26,5905.39],1.58,[-688.88,5916.44],2.74,73)};
for(const [key,cam] of Object.entries(eyes))for(const mood of ['day','night'])spec.views[key+'-'+mood]={...cam,mood};
const report={mode,eyes:spec.views};
if(mode==='arcade'){
  const {assemble}=await import('./campus-arcade-kit.mjs');
  report.kit=assemble(spec);
}
const root=stage(folder,court,spec,verify);
if(!verify){
  execFileSync(process.execPath,['chunk/build.mjs','city',folder],{cwd:root,stdio:'inherit'});
  execFileSync(process.execPath,[join(src,'chunk/audit/check-study.mjs'),folder,'court'],{cwd:root,stdio:'inherit'});
}
report.bytes=statSync(join(folder,'city.html')).size;
write(join(folder,verify?'verify-kit.json':'kit.json'),report);
console.log(mode,'views',Object.keys(spec.views).length,'lights',spec.lights.length/12,'draws',spec.draws.length);
