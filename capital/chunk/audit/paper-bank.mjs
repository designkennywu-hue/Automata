// T-094. Preallocate one extra bank, change only the active loop bound.
// Run from capital. Generates one disposable copy of the approved B36 page.
import assert from 'node:assert/strict';
import {mkdirSync,mkdtempSync,writeFileSync,readFileSync} from 'node:fs';
import {json,read,save,digest,hold,replaceOnce,src} from './idle-city-base.mjs';
import {snapshot} from './junction-block-base.mjs';
import {guarded} from './ward-ledger-stage.mjs';
import {truth} from './truth.mjs';
import './passage-dom.mjs';
const control=json('/tmp/astra-b36/kiln/built.json');
const ground=process.argv.includes('--ground');
const dir=ground?'/tmp/astra-b40/bank':'/tmp/astra-b39/bank';
const floor=ground?readFileSync(dir+'/floor.mask'):null;
const hash='d7c77956d32fff268f41aad4fcb016283145e9acf87f0a70bb1a235563ca3e1e';
hold();
assert.equal(control.hash,hash);
assert.equal(digest(control.pages+'/city.html'),hash);
process.env.ROOT=control.root;
const {load}=await import('./load.mjs');
const L=await load('city',8),w=L.world,V=truth(L);
assert.equal(w.lights.length,225*12);
const term=control.terms.find(t=>t.startsWith('paper20-night,'));
if(ground){
 const mask=json(dir+'/floor.json');
 assert.equal(mask.control,hash);assert.equal(mask.term,term);
 assert.equal(floor.length,1920*1080);
}
const [,x,y,z,,yaw,pitch,fov]=term.split(',').map(Number),eye=[x,y,z];
const {sin,cos,tan,PI,hypot}=Math,a=yaw*PI/180,b=pitch*PI/180;
const f=[-sin(a)*cos(b),-sin(b),-cos(a)*cos(b)],u=[-sin(a)*sin(b),cos(b),-cos(a)*sin(b)],r=[cos(a),0,-sin(a)];
const dot=(p,q)=>p.reduce((s,t,i)=>s+t*q[i],0);
const ray=(i,j)=>{
 const d=f.map((n,k)=>n+((i+.5-960)*r[k]+(539.5-j)*u[k])*tan(PI*fov/360)/540);
 return d.map(q=>q/hypot(...d));
};
const sites=[],seen={};
for(let j=655;j<=1060;j+=20)for(let i=40;i<=1880;i+=24){
 if(ground&&!floor[j*1920+i])continue;
 const h=V.ray(eye,ray(i,j),70);
 if(!h||!['waymain','walk','pad','lane'].includes(h.b.name)||h.n[1]<.98||h.p[1]>10.55||h.p[1]<9.5)continue;
 if(ground&&!['walk','pad'].includes(h.b.name))continue;
 seen[h.b.name]=(seen[h.b.name]||0)+1;
 if(V.ray(h.p.map((s,k)=>k===1?s+.02:s),[0,1,0],3.5))continue;
 sites.push({i,j,mesh:h.b.name,p:h.p});
}
console.log('Ground seen at paper20',seen);
const targets=[];
if(ground){
 // Favour sites covering many previously unlit floor samples. The 2.8 m
 // disc is a placement aid, never a substitute for measured coverage.
 const dist=(s,t)=>hypot(t.p[0]-s.p[0],t.p[2]-s.p[2]);
 let missing=sites;
 for(let k=0;k<12;k++){
  let best=0,pick=null;
  for(const q of sites){
   if(targets.some(t=>dist(q,t)<3.3))continue;
   const score=missing.reduce((v,s)=>v+Math.max(0,1-(dist(q,s)/2.8)**2),0);
   if(score>best){pick=q;best=score}
  }
  assert(pick,'Need 12 clear pavement targets');
  targets.push(pick);
  missing=missing.filter(s=>dist(s,pick)>2.8);
 }
 console.log('Diagnostic targets',targets.map(t=>[t.i,t.j]));
}
for(let k=targets.length;k<12;k++){
 // Spread independent sources on visible ground, without stacking lamps.
 const score=q=>Math.min(...targets.map(t=>hypot(t.p[0]-q.p[0],t.p[2]-q.p[2])),20);
 sites.sort((p,q)=>score(q)-score(p));
 const hit=sites.shift();
 assert(hit&&score(hit)>.65,'Insufficient distinct ground points');
 targets.push(hit);
}
const lamp=([a,b,c])=>ground?[a,b+3.5,c,9.2,112,86,58,4.5,0,-1,0,.33]:[a,b+3.5,c,8,8,6,4,3,0,-1,0,.58];
const hidden=Array.from({length:48},(_,i)=>lamp([x+90+5*i,10,z+4*(i%4)]));
for(const l of hidden)assert(dot(f,l.map((v,i)=>v-eye[i])) < -l[3]);
const visible=targets.map(q=>lamp(q.p));
assert(visible.every(l=>l.length===12&&l.every(Number.isFinite)));
const bank={targets,visible:visible.flat(),hidden:hidden.flat()};
if(process.argv.includes('--survey')){console.log(targets.map(q=>[q.mesh,q.i,q.j]));process.exit(0)}
// The private page always boots with the original 225 rows active. None of
// the additional records participate in the existing room or job writes.
function studyBank(w,hidden,visible){
 if(w.lights.length!==225*12)throw Error('Unexpected live lamp inventory '+w.lights.length/12);
 const full=new Float32Array((225+48)*12);full.set(w.lights);
 const offscreen=new Float32Array(hidden),onscreen=new Float32Array(visible);
 if(offscreen.length!==48*12||onscreen.length!==12*12)throw Error('Invalid diagnostic bank');
 full.set(offscreen,225*12);
 let count=0,mode='0',last=-1,uploads=0;
 return {full,get mode(){return mode},get count(){return count},get last(){return last},get uploads(){return uploads},
  select(key,write){
   if(!['0','5','12','24','48','visible'].includes(key))throw Error('Unexpected lamp mode');
   if((key==='visible')!==(mode==='visible')){
    write(225*48,key==='visible'?onscreen:offscreen);uploads++;
   }
   mode=key;count=key==='visible'?12:Number(key);
  },
  bound(){last=225+count;return last}
 };
}
const check=studyBank(w,bank.hidden,bank.visible),writes=[];
for(const key of ['0','5','12','24','48','visible','0']){
 check.select(key,(at,data)=>{writes.push([at,data.byteLength]);check.full.set(data,at/4)});
 assert.equal(check.bound(),225+(key==='visible'?12:Number(key)));
 assert.deepEqual(check.full.slice(0,225*12),w.lights);
}
assert.deepEqual(writes,[[10800,576],[10800,2304]]);
assert.throws(()=>check.select('49'));
mkdirSync(dir,{recursive:true});
const folder=mkdtempSync(dir+'/trial-'),root=snapshot(folder,control.root),pages=folder+'/pages';
const file=root+'/src/engine.js',before=read(file);
const replacement=studyBank.toString()+'\n  const bankTest=studyBank(world,'+JSON.stringify(bank.hidden)+','+JSON.stringify(bank.visible)+');\n  ';
const patches=[
 ['const U = GPUBufferUsage',replacement+'const U = GPUBufferUsage'],
 ['lights = buf(world.lights, U.STORAGE)','lights = buf(bankTest.full, U.STORAGE)'],
 ['world.lights.length / 12, world.shafts','bankTest.bound(), world.shafts'],
 ['function draw(cam, time) { const fx = out.fx;','function draw(cam, time) { const drawStart=performance.now(); const fx = out.fx;'],
 ['const measured=sample?.submit(performance.now(),drawn,batches,W,H);','const stop=performance.now(); const measured=sample?.submit(stop,drawn,batches,W,H,stop-drawStart,redo,lookAgain);'],
 ['frameSample: null, drawOf:',`frameSample: null, lampBank:bankTest, setLampMode:key=>bankTest.select(key,(at,rows)=>dev.queue.writeBuffer(lights,at,rows)), drawOf:`]
];
const after=patches.reduce((t,[a,b])=>replaceOnce(t,a,b),before);
assert.equal(patches.toReversed().reduce((t,[a,b])=>replaceOnce(t,b,a),after),before);
writeFileSync(file,after);mkdirSync(pages);
// In this page the four reserved room lamps are records 221..224.
// Keep that interval fixed as extra street records become active. Use
// the same shader for the full sweep, including both control periods.
const finish=root+'/src/chunk/finish-look.js',source=read(finish);
const reserve="x.replace('i=0u','i=select(0u,max(4u,u32(g.misc.x))-4u,m==16u)')";
const pin="x.replace('u32(g.misc.x)','select(u32(g.misc.x),225u,m==16u)').replace('i=0u','i=select(0u,221u,m==16u)')";
const fixed=replaceOnce(source,reserve,pin);
assert.equal(replaceOnce(fixed,pin,reserve),source);
writeFileSync(finish,fixed);
await guarded(['chunk/build.mjs','city',pages],{cwd:root,env:{...process.env,ROOT:root,GOMAXPROCS:'2'}});
const page=pages+'/city.html',pageHash=digest(page);
assert.notEqual(pageHash,hash);
const result={control:hash,hash:pageHash,folder,root,pages,term,targets,instances:w.copies,ranges:w.draws.length,extraBytes:48*48,writes};
save(dir+'/built.json',result);
console.log('Private T-094 page',pages,pageHash);
