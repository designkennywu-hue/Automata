import {existsSync,readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {drive} from './linen-entry-drive.mjs';
const dir='/tmp/astra-b22/linen-rooms',parent='/tmp/astra-b21/linen';
const json=f=>JSON.parse(readFileSync(f,'utf8'));
const {abs,max}=Math;
const hold=()=>assert(!readdirSync(new URL('../../../Plan/collab/',import.meta.url)).some(s=>/^B\d+\.(ready|reviewing)$/.test(s)),'Pause during review');
hold();process.env.ROOT=dir+'/capital';process.env.LINEN_TEST='bench+rail+sign';
const {load}=await import('./load.mjs'),L=await load('city',8);
hold();
const hash=d=>createHash('sha256').update(d).digest('hex');
assert.equal(hash(L.world.data),json(dir+'/preflight.json').scene);
const page=hash(readFileSync(dir+'/pages/city.html'));
assert.equal(page,'775be06eb88a0c72ab70d58548c37d4841cfb7d12d477ae8c20597d4532ff00b');
function proof(name,result){
 const path=dir+'/'+name+'.json',data=JSON.parse(JSON.stringify({...result,page}));
 if(existsSync(path))assert.deepEqual(data,json(path));
 else writeFileSync(path,JSON.stringify(data,null,2)+'\n');
}
// The same street route, with an optional visit after the parking stop.
// Only the ordinary low gait, forward input and look direction.
export function outing({r,f,p,hz,local,speed,act,record,deg,P}){
 const {min,max,atan2,hypot,abs}=Math;
 const stops=[
  ['aisle',8.03,12.24],['kitchen',8.03,10.35],['desk',7.80,8.04],
  ['bath',5.292,8.056],['living',7.669,8.04],
  ['sofa',7.56,6.253],['hall',6.104,5.38],['second door',6.104,3.215],
  ['second',6.619,2.19],['second return',6.106,3.762],['crossing',6.103,5.37],
  ['guest door',4.712,5.716],['third',2.732,5.728],['main door',4.624,5.516],['main threshold',4.614,3.258],
  ['main',4.037,2.194],['main return',4.614,3.747],['turn',4.92,5.309],
  ['hall back',6.116,5.448],['living back',7.52,6.223],['study',7.949,7.79],
  ['kitchen return',8.028,10.794],['entrance',8.028,12.232],['dock',8.52,13.60]
 ];
 const visits=[];
 for(const [name,U,V] of stops){
  const [X,Z]=f.at(U,V);
  let arrived=false,mark=r.corrected;
  for(let i=0;i<hz*10;i++){
   const d=hypot(p.p[0]-X,p.p[2]-Z),look=atan2(p.p[0]-X,p.p[2]-Z);
   if(d<.016&&speed()<.001){arrived=true;break}
   const turn=abs(deg(look-p.yaw))>18;
   act(look,d<.016?0:turn?.078:min(.56,max(.078,d*1.6)));
   if(r.corrected===mark+1){console.log('contact',name,record());mark=-1}
  }
  if(!arrived)throw Error('Cannot reach '+name);
  const [u,v]=local();
  visits.push({name,U,V,error:hypot(U-u,V-v),...record()});
 }
 return visits;
}
const run=drive(L,120,outing);
const direct=json(dir+'/drive.json');
assert.deepEqual(direct,json('/tmp/astra-b22/linen-sealed/drive.json'));
assert.deepEqual(run.park,direct.park);
assert.equal(run.ok,true,JSON.stringify(run.failure||run.deepest));
assert.equal(run.visits.length,24);
assert(run.visits.every(s=>s.error<.016&&abs(s.floor-34.68)<.06));
assert.equal(run.residual,0);
assert.equal(run.corrected,0);
console.log({ticks:run.ticks,metres:run.metres,seconds:run.seconds,park:run.park.error,return:run.back.error,
 visits:run.visits.length,largestStopError:max(...run.visits.map(s=>s.error)),residual:run.residual,corrected:run.corrected});
proof('visits',run);
