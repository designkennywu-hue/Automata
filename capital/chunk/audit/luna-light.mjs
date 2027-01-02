// T-042. B17 optical study only. Keep the accepted geometry, moon,
// poses, and another session's current fleet source entirely separate.
import {readFileSync,writeFileSync,mkdirSync,cpSync,existsSync,symlinkSync,statSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const home=fileURLToPath(new URL('../../',import.meta.url));
const control='/tmp/astra-b17/glass/after',base='/tmp/astra-b18/luna';
const file='/capital/src/chunk/campus-mass.json',load=p=>JSON.parse(readFileSync(p));
const model=load(control+file),pane=model.roomHours.luna.index;
const [X,Y,Z,a,w,h,d]=model.data.slice(12*pane,12*pane+7);
assert.equal(pane,5563);assert.equal(model.roomHours.luna.power,.01163);
const c=Math.cos(a),s=Math.sin(a);
const lamps=[];
for(let i=0;i<model.lights.length;i+=12){
 const [x,y,z,r,R,G,B,bias,dx,dy,dz,cone]=model.lights.slice(i,i+12);
 const u=c*(x-X)-s*(z-Z),v=s*(x-X)+c*(z-Z)-d/2;
 const gap=Math.hypot(Math.max(0,Math.abs(u)-w/2),Math.max(0,Y-y,y-Y-h),v);
 const maxDot=(X-x)*dx+(Y-y)*dy+(Z-z)*dz+Math.abs(c*dx-s*dz)*w/2+Math.max(0,dy*h)+(s*dx+c*dz)*d/2;
 const upper=maxDot<=0?maxDot/Math.hypot(Math.abs(u)+w/2,Math.max(Math.abs(Y-y),Math.abs(Y+h-y)),v):1;
 // Max dot over all four corners / farthest radius is conservative
 // for negative projections. A positive one cannot be ruled out this way.
 if(gap<r+5)lamps.push({id:i/12,gap,r,cone,upper,reach:gap<=r,conePossible:upper>cone});
 assert(gap>r||upper<=cone,'Unaccounted direct light '+i/12);
}
assert(lamps.some(l=>l.id===60));
mkdirSync(base,{recursive:true});
writeFileSync(base+'/lights.json',JSON.stringify({count:model.lights.length/12,pane,lamps},null,2)+'\n');
function prepare(dir){
 mkdirSync(dir,{recursive:true});
 for(const key of ['capital/src','capital/package.json','capital/chunk','drone/src'])cpSync(control+'/'+key,dir+'/'+key,{recursive:true});
 for(const sub of ['','/capital','/drone'])if(!existsSync(dir+sub+'/node_modules'))
   symlinkSync(home+(sub==='/drone'?'../drone/':'')+'node_modules',dir+sub+'/node_modules','dir');
}
const keys=['zero',...lamps.map(l=>'off'+l.id)];
for(const key of keys){
 const m=structuredClone(model);
 m.roomHours.luna.power=0;
 if(key!=='zero'){
  const n=12*Number(key.slice(3))+4;
  m.lights.splice(n,3,0,0,0);
  assert.deepEqual(m.lights.flatMap((v,i)=>v!==model.lights[i]?[i]:[]),[n,n+1,n+2]);
 }
 const dir=base+'/'+key;
 if(process.argv.includes('--build')){
  prepare(dir);writeFileSync(dir+file,JSON.stringify(m));
  execFileSync(process.execPath,['chunk/build.mjs','city',dir],{cwd:dir+'/capital',stdio:'inherit'});
 }
 if(!process.argv.includes('--inspect')){
  const p=dir+'/city.html';
  assert(statSync(p).size>1e7&&statSync(p).mtimeMs>=statSync(dir+file).mtimeMs);
  assert.deepEqual(load(dir+file),m);
 }
}
console.log('Nearby lights',lamps,keys);
