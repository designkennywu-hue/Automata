// Private City 8 proof. Only the rug and the additional pairs of fixed
// cameras change in the copied source. All player and vehicle files stay put.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,cpSync,mkdirSync,symlinkSync,existsSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
export const src=fileURLToPath(new URL('../../',import.meta.url));
export const source='/tmp/astra-b14/home',dir='/tmp/astra-b15/home',site=dir+'/capital';
export const read=p=>readFileSync(p,'utf8'),write=(p,t)=>writeFileSync(p,JSON.stringify(t,null,2)+'\n');
export const viewNames=['bnSeat','tlSeat','bnStand','tlStand','bnOut','tlOut'];
export const witnesses=['bnDock','bnLoggia','bnApproach','bnStair'];
const edit=(s,a,b)=>{assert.equal(s.split(a).length,2,a);return s.replace(a,b)};
function rug(s){
  // Keep the right hem and shift only the left hem. Two coloured motifs
  // and the stitch spacing follow that new edge, not the table locations.
  s=edit(s,'b(2.686,.001,-3.315,2.735,.014,2.761,silk,linen);','b(2.97925,.001,-3.315,2.1485,.014,2.761,silk,linen);');
  s=edit(s,'2.21,-2.672,1.451,1.16,lake','2.471,-2.672,.929,1.16,lake');
  s=edit(s,'2.222,-4.065,1.468,.866,clay','2.484,-4.065,.944,.866,clay');
  return edit(s,'1.464+i*.108,.015,-3.456','1.982+i*.083,.015,-3.456');
}
function cameras(w){
  const f=w.interiors.find(o=>o.type==='herbalist'),t=w.interiors.find(o=>o.property.id===w.threadLane?.shop);
  if(!f||!t||!w.shotsExtra?.['deskB-seat-day'])return;
  const shot=(flat,u,v,h,yaw,pitch=5,fov=53,indoor=true)=>{
    const [x,z]=flat.at(u,v);
    return {x,z,y:flat.y+flat.upperFloor+h,dist:0,yaw:yaw+flat.a*180/Math.PI,pitch,fov,indoor};
  };
  const shots=w.shotsExtra;
  for(const mood of ['day','night']){
    const k=mood==='day'?'Day':'Night';
    for(const [key,eye] of Object.entries({
      bnSeat:shot(f,-2.93,-2.28,1.34,180),
      bnStand:shot(f,-1.998,-2.316,1.65,180),
      bnOut:shot(f,-2.93,-1.437,1.65,180,10,64),
      tlSeat:shots['deskB-seat-'+mood],
      tlStand:shots['deskB-stand-'+mood],
      tlOut:shot(t,-5.368,1.584,1.65,-180,10,64)
    }))shots[key+k]={...eye,mood};
  }
  for(const [key,eye] of Object.entries({
    bnDock:shot(f,.242,-5.37,1.69,-146,35,64),
    bnApproach:shot(f,1.18,-5.86,1.32,-179,14,64),
    bnStair:shot(f,-3.75,-3.19,1.54,6,30,70),
    bnLoggia:shot(f,.15,-3.19,1.41,180,-6,70)
  }))shots[key]={...eye,mood:'day'};
}
export function prepare(){
  mkdirSync(dir,{recursive:true});
  for(const entry of ['capital/src','capital/package.json','capital/chunk','drone/src','drone/package.json'])
    cpSync(join(source,entry),join(dir,entry),{recursive:true});
  // The B14 source probe omitted the two page wrapper assets.
  for(const key of ['ui.js','ui.css'])cpSync(join(src,'chunk',key),join(site,'chunk',key));
  for(const p of [dir,site,dir+'/drone']){
    if(!existsSync(p+'/node_modules'))symlinkSync(src+'node_modules',p+'/node_modules','dir');
  }
  const file=site+'/src/chunk/bencao-flat.js',w=site+'/src/chunk/interiors.js';
  writeFileSync(file,rug(read(file)));
  const key="  if(name==='city')threadWorkroom(world);";
  writeFileSync(w,edit(read(w),key,key+"\n  if(name==='city')("+String(cameras)+")(world);"));
}
export function verify(){
  const file='/capital/src/chunk/bencao-flat.js',w='/capital/src/chunk/interiors.js';
  assert.equal(read(dir+file),rug(read(source+file)));
  assert.equal(read(dir+w).replace("\n  if(name==='city')("+String(cameras)+")(world);",''),read(source+w));
  for(const p of ['drone/src/prowl.js','drone/src/sim.js','capital/src/atmosphere.js','capital/src/hull.js','capital/src/drone.js','capital/src/fleet.js','capital/src/ground.js','capital/src/chunk/bencao.js','capital/src/chunk/bencao-front.js'])
    assert.equal(readFileSync(dir+'/'+p).equals(readFileSync(source+'/'+p)),true,p);
}
if(import.meta.url===pathToFileURL(process.argv[1]??'').href){
  if(process.argv.includes('--build'))prepare();
  verify();
  const run=(cwd,file,...args)=>execFileSync(process.execPath,[file,...args],{
    cwd,stdio:'inherit',env:{...process.env,ROOT:site,TMPDIR:dir}});
  if(process.argv.includes('--build')){
    run(site,'chunk/build.mjs','city',dir);
    assert(statSync(dir+'/city.html').size>1000000);
  }
  if(process.argv.includes('--images'))run(src,'chunk/audit/geometry.mjs','city',dir+'/cpu','size=960x540','range=160','seed=8',...viewNames.map(v=>v+'Day'),...witnesses);
}
