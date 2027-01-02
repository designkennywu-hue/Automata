// Private Garrison B30. Keep the B29 control and all existing instance indices.
import assert from 'node:assert/strict';
import {writeFileSync,mkdirSync,mkdtempSync} from 'node:fs';
import {snapshot} from './junction-block-base.mjs';
import {digest,json,hold,save,src,read,replaceOnce} from './idle-city-base.mjs';
import {guarded} from './ward-ledger-stage.mjs';
hold();
const base='/tmp/astra-b30/keeper',prev=json('/tmp/astra-b29/keeper/built.json');
assert.equal(prev.hash,json(src+'/chunk/shots/wall/B29/keeper.json').after.page);
assert.equal(digest(prev.pages+'/city.html'),prev.hash);
mkdirSync(base,{recursive:true});
const folder=mkdtempSync(base+'/post-'),root=snapshot(folder,prev.root),pages=folder+'/pages';
const spec=root+'/src/chunk/exchange.json',m=json(spec),boxes=m.groups.gx07Finish.boxes;
assert.equal(boxes[1095].h,1.95);
assert.deepEqual(boxes[1093],{x:155.5,X:155.6,v:-1047.23,V:-1047.06,y:.85,h:5.4,mat:'fx_trim'});
// Carry the header on a 100 mm post immediately behind the infill, on
// the existing ramp landing. No projection into the 2.14 m vehicle gate.
Object.assign(boxes[1093],{x:154.37,X:154.47,V:-1047.10});
const groups=[];
function group(name){
 const rows=[];groups.push({name,rows});
 return (x,X,z,Z,y,Y,mat)=>{
  assert(x<X&&z<Z&&y<Y&&m.palette[mat]);
  rows.push([(x+X)/2,y,(z+Z)/2,0,X-x,Y-y,Z-z,m.finishes[mat],...m.palette[mat],.92]);
 };
}
const put=group('desk');
put(154.47,155.6,5312.77,5312.90,13.32,13.52,'fx_trim');
put(154.85,155.03,5315.27,5315.43,11.59,11.63,'fx_trim');
put(154.91,154.96,5315.28,5315.38,11.63,12.17,'fx_fold');
put(154.54,154.98,5315.25,5315.42,12.17,12.24,'fx_safety');
put(154.55,154.88,5315.26,5315.41,12.12,12.17,'fx_lamp');
// Electrical service access attached to the surveyed pier foot, instance
// 77005. Its front face spans x 146–154 at z 5321.4001 and ends at y 12.6.
const hatch=group('pier service');
hatch(147.25,149.85,5321.27,5321.4,10.48,12.34,'fx_seal');
for(const x of [147.30,148.57]){
 hatch(x,x+1.22,5321.21,5321.27,10.53,12.29,'fx_galv');
 hatch(x+.06,x+1.16,5321.18,5321.21,11.78,12.17,'fx_louvre');
 hatch(x+.06,x+1.16,5321.18,5321.21,11.56,11.68,'fx_safety');
}
hatch(148.34,148.44,5321.10,5321.21,11.03,11.39,'fx_fold');
hatch(148.64,148.74,5321.10,5321.21,11.03,11.39,'fx_fold');
hatch(147.16,149.94,5320.94,5321.4,12.34,12.51,'fx_trim');
hatch(147.60,149.50,5321.00,5321.10,12.29,12.34,'fx_amber');
function lamp(id,o,target,r,rgb,soft,cut){
 const d=target.map((v,i)=>v-o[i]);
 const local=([x,y,z])=>[x,y-10,z-6360];
 m.workLights.push({id,o:local(o),target:local(target),packed:[...o,r,...rgb,soft,...d.map(v=>v/Math.hypot(...d)),cut]});
}
lamp('keeper desk',[154.71,12.09,5315.33],[154.45,11.59,5315.60],2.6,[4.9,3.55,2.1],.85,-.4);
lamp('pier service',[148.55,12.25,5321.01],[148.55,11.22,5321.21],3.9,[18,8.6,2.9],1.8,-.22);
writeFileSync(spec,JSON.stringify(m)+'\n');
function fittings(w,groups){
 const data=new Float32Array(12*(w.copies+groups.reduce((n,g)=>n+g.rows.length,0)));
 data.set(w.data.subarray(0,w.copies*12));
 for(const {rows} of groups){
  const first=w.copies,lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x);
  for(const row of rows){
   data.set(row,12*w.copies++);
   for(let i=0;i<3;i++){
    const start=row[i]-(i===1?0:row[4+i]*.5);
    lo[i]=Math.min(start,lo[i]);hi[i]=Math.max(start+row[4+i],hi[i]);
   }
  }
  const [x,y,z]=lo.map((v,i)=>(v+hi[i])/2),r=.005+.5*Math.hypot(...hi.map((v,i)=>v-lo[i]));
  w.draws.push({mesh:'box',first,count:rows.length,x,y,z,r});
 }
 w.data=data;
}
const file=root+'/src/chunk/interiors.js';
writeFileSync(file,fittings.toString()+'\n'+replaceOnce(read(file),'  return world;\n}',"  if(name==='wall')fittings(world,"+JSON.stringify(groups)+");\n  return world;\n}"));
mkdirSync(pages);
await guarded(['chunk/build.mjs','city',pages],{cwd:root});
save(base+'/built.json',{folder,root,pages,hash:digest(pages+'/city.html'),control:prev.hash,groups});
console.log(pages);
