// Secondary evidence from the service stops, facing into the work areas.
// node chunk/audit/job-views.mjs city /tmp/job-stop-city
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const [,script,name,out,key]=process.argv;
const hooks=JSON.parse(readFileSync(new URL('../../src/chunk/'+name+'-hooks.json',import.meta.url)));
const plans=name==='city'?[
 ['partyFloor',0,'chairs',.76,-2.36,2.31,.15,72],
 ['partyCook',0,'counter',1.3,3.03,.25,.88,66],
 ['partyOutside',0,'loggia',1.519,3.46,2.5,.73,71],
 ['kitchenFloor',1,'prep',.76,2.453,-2.31,.13,82],
 ['kitchenSink',1,'rinse',1.45,-2.78,-2.96,.98,75],
 ['kitchenTable',1,'prep',1.45,1.75,-.85,1.11,74]
]:[
 ['officeFloor',0,'desk',.76,.87,1.68,.06,78],
 ['meeting',0,'meeting',1.19,2.05,-5.65,.81,71],
 ['pantry',0,'pantry',1.31,-2.78,-1.4,.92,69]
];
const rooms=hooks.variants[0].rooms,views={};
for(const [id,r,stop,h,u,v,y,fov] of plans){
  const {stops,origin,yaw:a}=rooms[r],q={...stops.find(p=>p.id===stop)};
  // Look out from inside the original opening, which is narrower before
  // the extension. Keep both shots in each pair at the same coordinates.
  if(id==='partyOutside'){q.u=1.733;q.v=1.324}
  const c=Math.cos(a),s=Math.sin(a),dx=q.u-u,dz=q.v-v;
  views[id]={x:origin.x+c*q.u+s*q.v,y:origin.y+h,z:origin.z-s*q.u+c*q.v,
    dist:0,yaw:(a+Math.atan2(dx,dz))*180/Math.PI,pitch:Math.atan2(h-y,Math.hypot(dx,dz))*180/Math.PI,fov};
}
if(key===undefined){
  mkdirSync(out,{recursive:true});
  writeFileSync(join(out,'stops.json'),JSON.stringify(views,null,2)+'\n');
  for(let k=0;k<=3;k++)execFileSync(process.execPath,[script,name,out,String(k)],{stdio:'inherit'});
}else{
  if(+key)process.env.BIOME_JOB_SEED=key;else delete process.env.BIOME_JOB_SEED;
  const folder=join(out,'seed'+key);mkdirSync(folder,{recursive:true});
  process.argv.splice(2,Infinity,name,folder,'size=1280x720','range=60','seed=8','poster');
  const {render,paint,png}=await import('./geometry.mjs');
  const {load}=await import('./load.mjs'),L=await load(name,8),move=L.cameraCollision(L.W);
  for(const [id,pose] of Object.entries(views)){
    const eye=[pose.x,pose.y,pose.z];
    const shift=Math.hypot(...move(eye,eye).map((x,i)=>x-eye[i]));
    assert(shift<.025,id+' moved '+shift);
    render(pose);
    const {raw,stats}=paint();
    png(join(folder,id+'.png'),raw);
    console.log(name,key,id,shift,stats.metres);
  }
}
