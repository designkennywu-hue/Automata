// T-038. Resolve surface tags at the same screen positions and depths.
// Run: node chunk/audit/court-material-scan.mjs street|control|arcade|...
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const [kind]=process.argv.slice(2),out='/tmp/astra-b14/probe';
const prefix=kind==='street'?'/tmp/astra-b13/court':kind==='bad'?'/tmp/astra-b13/campus/control':'/tmp/astra-b14/'+kind;
process.env.ROOT=prefix+'/capital';mkdirSync(out,{recursive:true});
const src=process.env.ROOT+'/src/chunk/';
const spec=JSON.parse(readFileSync(src+(kind==='street'?'trial':'campus-mass')+'.json'));
const W=800,H=450,N=W*H;
process.argv.splice(2,Infinity,'city',out,'size='+W+'x'+H,'range=650','seed=8');
const {world,instance,depth,render}=await import('./geometry.mjs');
const start=world.copies-spec.draws.length,report={};
for(const view of ['surface10-day','courtTurn-day','kitLong-day','courtNorth','courtBridge-day','courtRoof-day','courtStair-day']){
 const cam=spec.views[view];if(!cam)continue;
 render(cam);
 const ids=new Int32Array(N),details={};
 for(let i=0;i<N;i++){
  const j=instance[i];
  ids[i]=j<0?-1:j-start;
  if(j<0)continue;
  const k=ids[i];assert(k>=0);
  if(!details[k])details[k]={mesh:spec.draws[k].mesh,mat:spec.data.slice(k*12+7,k*12+12).map(Math.fround),n:0};
  details[k].n++;
 }
 report[view]={cam,details};
 writeFileSync(out+'/'+kind+'-'+view+'.bin',Buffer.concat([Buffer.from(ids.buffer),Buffer.from(depth.buffer)]));
}
writeFileSync(out+'/'+kind+'.json',JSON.stringify(report));
