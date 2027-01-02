// Test the staged runtime with the same instance rows used in the engine.
// First-hit masks measure coverage only, never brightness or frame rate.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const dir='/tmp/astra-b16/windows',out=dir+'/after';
process.env.ROOT=out+'/capital';
const json=p=>JSON.parse(readFileSync(p));
const {windows}=json(out+'/audit.json'),src=json(out+'/capital/src/chunk/campus-mass.json');
const keys=['surface10','courtTurn','kitLong','stage07','arcadeNear','arcadeBend','fitDiner'];
process.argv.splice(2,Infinity,'city',dir+'/coverage','size=1280x720','seed=8','range=800',...keys.map(x=>x+'-night'));
const {render,world,views,instance,width,height,png}=await import('./geometry.mjs');
const start=world.draws.find(d=>d.mesh===windows.split[0].name).first;
const gpu=new Float32Array(world.data);
let writes=0;
const engine={moveMany(i,data){
 assert.equal(i,start);assert.equal(data.length,windows.split.length*12);
 gpu.set(data,i*12);writes++;
}};
for(const h of ['day','night','night','dawn','day','night','day']){
 world.lightWindows(engine,h);
 if(h!=='night')assert(gpu.every((x,i)=>world.data[i]===x));
 else for(const {first,tone} of windows.split){
  const off=start*12+(first-src.roomHours.first)*12;
  assert.equal(gpu[off+11],-14);
  assert.deepEqual(gpu.slice(off,off+8),world.data.slice(off,off+8));
  assert((gpu[off+8]>gpu[off+10])===['linen','warm'].includes(tone));
 }
}
assert.equal(writes,4);
const result={writes,views:{}};
const colours={warm:[255,193,89],cool:[144,214,255],blue:[42,98,130],linen:[171,98,62]};
for(const key of keys){
 const cam=views[key+'-night']||views[key+'-day'];assert(cam);
 render(cam);
 const hits={warm:0,cool:0,blue:0,linen:0},raw=Buffer.alloc((3*width+1)*height);
 for(let i=0;i<instance.length;i++){
  const target=windows.split[instance[i]-start],tone=target?.tone;
  if(target)hits[tone]++;
  raw.set(target?colours[tone]:instance[i]<0?[40,45,59]:[17,22,32],1+3*i+Math.floor(i/width));
 }
 result.views[key]=hits;
 if(['surface10','courtTurn','kitLong'].includes(key)){
  assert(hits.warm+hits.cool>0,key+' unlit');
  png(dir+'/coverage/'+key+'.png',raw);
 }
}
writeFileSync(dir+'/coverage.json',JSON.stringify(result,null,2)+'\n');
console.log(result);
