// Original reference is chunk/shots/city/review/schoolair.jpg, 1600 × 900.
// ROOT=/tmp/astra-b18/passages/after/capital node chunk/audit/school-lens.mjs
// For an unlit check use the same ROOT with
// node chunk/audit/geometry.mjs city /tmp/astra-b18/lens schoolair,350,10,7500,420,30,28,50 size=1600x900 range=2500 seed=8
import assert from 'node:assert/strict';
import {load} from './load.mjs';
const {world:w}=await load('city',8);
const rows=[];
for(const d of w.draws){
  if(d.mesh!=='box'&&d.mesh!=='gable')continue;
  for(let i=d.first;i<d.first+d.count;i++){
    const j=i*12,x=w.data[j],z=w.data[j+2];
    if(x<220||x>550||z<7390||z>7700)continue;
    const [,y,,yaw,b,h,t]=w.data.slice(j,j+7);
    if((d.mesh==='box'&&h>66&&h<67)||(Math.abs(t-9.8)<.01&&Math.abs(y-23.8)<.01&&Math.abs(h-.4)<.01)||(d.mesh==='gable'&&b>116))
      rows.push({mesh:d.mesh,i,x,y,z,yaw,b,h,t});
  }
}
// Manual marks in the JPEG. Distinct crossbar centres and housing
// ridge endpoints remain visible in the aerial. Reference readings
// are approximate to a pixel. Ignore light, shadows, paint and traffic.
const marks=[];
function add(name,x,z,u,v,side=0){
  const match=rows.filter(r=>Math.hypot(r.x-x,r.z-z)<.1);
  assert.equal(match.length,1,name);
  const r=match[0],offset=side*r.b/2;
  marks.push({name,id:r.i,P:[r.x+Math.cos(r.yaw)*offset,r.y+r.h*(name.startsWith('rail')?.5:1),r.z-Math.sin(r.yaw)*offset],u,v});
}
add('west ridge',240.57,7670.33,164.5,484.8,-1);
add('east ridge',240.57,7670.33,394,570,1);
add('west tower cap',231.68,7580.70,430,280);
add('east tower cap',269,7565.62,530,285);
add('rail 1',532.01,7644.22,1170,835);
add('rail 2',520.67,7605.87,1156,715);
add('rail 3',508.97,7567.62,1144,623.5);
add('rail 4',497.04,7529.45,1133.5,551);
add('rail 5',484.98,7491.31,1124,491.5);
add('rail 6',472.96,7453.16,1117,444);
add('rail 7',461.15,7414.95,1111,403);
const rad=Math.PI/180;
function project([y,d,a,p,fov],[X,Y,Z]){
 const sa=Math.sin(a*rad),ca=Math.cos(a*rad),sp=Math.sin(p*rad),cp=Math.cos(p*rad)
 const x=X-350,z=Z-7500,h=Y-y,b=-sa*x-ca*z,F=450/Math.tan(fov*rad/2)/(d+cp*b-sp*h)
 return [800+F*(ca*x-sa*z),450-F*(sp*b+cp*h)]
}

function report(q){
  const residuals=marks.map(({name,id,P,u,v})=>{
    const [p,r]=project(q,P),du=p-u,dv=r-v;
    return {name,id,u,v,du,dv,error:Math.hypot(du,dv)};
  });
  console.table(residuals.map(r=>({...r,du:+r.du.toFixed(2),dv:+r.dv.toFixed(2),error:+r.error.toFixed(2)})));
  const rms=Math.sqrt(residuals.reduce((s,r)=>s+r.error**2,0)/marks.length);
  console.log({q,rms,maximum:Math.max(...residuals.map(r=>r.error))});
  return rms;
}
// The initial free fit suggests a conventional round bookmark. Evaluate
// the candidate unaltered on both sides of the frame.
const pose=[10,420,30,28,50];
const rms=report(pose);
for(const mood of ['day','night'])console.log('schoolair'+(mood==='day'?'':'Night')+',350,'+pose[0]+',7500,'+pose.slice(1).join(',')+','+mood);
assert(rms<2,'Revisit camera or landmarks on this revision');
