// T-061, private matched City 8 pair. See research/linen-shell.md.
// The B18 source and accepted survey stay read-only.
import {readFileSync,existsSync,readdirSync,writeFileSync,mkdirSync,cpSync,symlinkSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
import {truth} from './truth.mjs';
const here=fileURLToPath(new URL('../../',import.meta.url)),old='/tmp/astra-b18/linen';
const dir='/tmp/astra-b20/linen',pair=['control','shell'],flag=k=>process.argv.includes('--'+k);
const read=p=>readFileSync(p,'utf8'),json=p=>JSON.parse(read(p)),save=(p,q)=>writeFileSync(p,JSON.stringify(q,null,2)+'\n');
const hash=q=>createHash('sha256').update(q).digest('hex');
const P=json(join(here,'research/linen-plan.json')).survey,F=P.shell,prior=json(old+'/source.json');
const {cos,sin,atan2,hypot,min,max,abs,PI,tan}=Math,rad=PI/180,c=cos(F.a+PI),s=sin(F.a+PI),U=F.width;
const at=(u,v)=>[F.x+c*(u-U/2)+s*(v-7.5),F.z+c*(v-7.5)-s*(u-U/2)];
const round=v=>+v.toFixed(5),cap=k=>dir+'/'+k+'/capital',file='/src/chunk/interiors.js';
function hold(){
 for(const k of readdirSync(join(here,'../Plan/collab')))if(/^B\d+\.(ready|reviewing)$/.test(k)&&parseInt(k.slice(1))>=19)
  throw Error('Hold for '+k);
}
const poses={...prior.shots};
for(const mood of ['day','night']){
 for(const {pose,eye:[x,y,z]} of P.survey){
  poses['ln'+pose+'-'+mood]={...prior.shots['ln8'+pose+'-'+mood],x,y,z,indoor:true};
 }
 for(const [key,u,v,h,fov] of [['lnFrame',U+4.7,6.22,1.39,50],['lnRear',U+10.27,13.98,5.03,51]]){
  const [x,z]=at(u,v),[X,Z]=at(U,7.5),y=F.H+h;
  const yaw=atan2(x-X,z-Z)/rad,pitch=atan2(h-1.5,hypot(X-x,Z-z))/rad;
  poses[key+'-'+mood]={x,y,z,yaw,pitch,fov,mood,dist:0,indoor:false};
 }
}
async function load(root){
 hold();process.env.ROOT=root;process.env.TMPDIR=dir;
 const m=await import(pathToFileURL(root+'/chunk/audit/load.mjs'));
 return m.load('city',8);
}
const path=(key,s)=>join(dir,key,s);
const keys={shell:14245,panel:14246,roof:14247,cornice:503247,fold:503878,frame:508093,
 n0:508073,n1:508072,w0:508074,w1:508075,w2:508076,e0:508094,e1:508092};
async function freeze(){
 hold();assert(!existsSync(dir+'/baseline.txt'),'Never overwrite a freeze');
 mkdirSync(dir,{recursive:true});
 const paths=['capital/src','capital/chunk/library','drone/src','capital/package.json','drone/package.json',
  ...['build.mjs','ui.js','ui.css','drones.mjs','rooms.mjs','audit/load.mjs','audit/shaders.mjs'].map(k=>'capital/chunk/'+k)];
 for(const key of pair){
  hold();
  for(const name of paths)cpSync(key==='control'?resolve(here,'..',name):path('control',name),path(key,name),{recursive:true});
  for(const k of ['','capital','drone'])symlinkSync(resolve(here,k==='drone'?'../drone':'','node_modules'),path(key,k+'/node_modules'),'dir');
 }
 const {world:w}=await load(old+'/capital');
 assert.equal(hash(w.data),P.sourceHash);
 const anchors={};
 for(const [key,i] of Object.entries(keys)){
  const name=w.draws.find(d=>d.first<=i&&i<d.first+d.count).mesh;
  anchors[key]={name,data:[...w.data.slice(12*i,12*i+8)]};
 }
 const base=read(cap('control')+file);
 assert(base.includes('threadWorkroom(world)')&&base.includes('threadDusk(world)'));
 assert.equal(base,read(cap('shell')+file));
 writeFileSync(dir+'/baseline.txt',base);
 save(dir+'/settings.json',{poses,anchors});
}
const prefix="import {linenShell} from './linen-trial.js';\n",hook="  if(name==='city')threadDusk(world);";
// Preserve the exact trailing script separator used by the frozen pair.
const model=()=>read(join(here,'chunk/audit/linen-shell-model.mjs')).replaceAll('../../src/chunk/','./')+'\n';
function injection(key){
 const body=read(dir+'/baseline.txt'),{anchors}=json(dir+'/settings.json');
 assert.equal(body.split(hook).length,2);
 return prefix+body.replace(hook,hook+"\n  if(name==='city')linenShell(world,"+JSON.stringify({anchors,poses,trial:key==='shell'})+");");
}
function setup(){
 hold();assert(!existsSync(dir+'/final.json'),'Final pair locked');
 for(const key of pair){
  const root=cap(key);
  writeFileSync(root+'/src/chunk/linen-trial.js',model());
  writeFileSync(root+file,injection(key));
 }
}
function assertInputs(key){
 const root=cap(key);
 assert.equal(read(root+file),injection(key));
 assert.equal(read(root+'/src/chunk/linen-trial.js'),model());
 for(const k of readdirSync(root+'/src/chunk').filter(k=>/^thread-.*\.js$/.test(k))){
  assert.equal(read(root+'/src/chunk/'+k),read(old+'/capital/src/chunk/'+k),'B18 Thread Lane drift at '+k);
 }
}
function range(w,k){return w.draws.find(d=>d.first<=k&&k<d.first+d.count)}
function compare(A,B){
 const base=A.world,w=B.world,{rows,found,start,opening:o}=w.linenTrial,T=w.data;
 assert.equal(start,base.copies);assert.equal(w.copies,start+rows.length);
 assert.equal(w.draws.length,base.draws.length+1);
 assert.deepEqual(w.linenTrial.found,base.linenTrial.found);
 assert.deepEqual(w.shotsExtra,base.shotsExtra);
 const lamps=hash(base.lights),retail=hash(JSON.stringify(base.retail));
 assert.equal(lamps,hash(w.lights));assert.equal(retail,hash(JSON.stringify(w.retail)));
 assert(w.retail.some(t=>t.id===P.lease.id&&t.use==='linen'));
 const ranges=v=>v.draws.slice(0,base.draws.length).map(d=>[d.first,d.count,d.mesh,d.near]);
 assert.deepEqual(ranges(w),ranges(base));
 const expected=[12*found.shell+5,12*found.fold+1,12*found.frame+1].sort((x,y)=>x-y);
 const fields=[];
 for(let j=0;j<base.data.length;j++)if(base.data[j]!==w.data[j])fields.push(j);
 assert.deepEqual(fields,expected);
 for(const key of ['fold','frame'])assert(abs(T[found[key]*12+1]-base.data[found[key]*12+1]-1.394)<1e-5);
 assert.equal(T[found.shell*12+5],24.5);
 assert.equal(base.atrialGlass.vertices.length,w.atrialGlass.vertices.length);
 assert.equal(hash(base.atrialGlass.vertices),hash(w.atrialGlass.vertices));
 assert.equal(w.plan.barriers.length,base.plan.barriers.length+2);
 assert.equal(w.shopPanes.length,(base.shopPanes?.length??0)+1);
 assert.equal(w.shopPanes.at(-1).vertices.length,96);
 assert(T[found.cornice*12+1]-T[found.frame*12+1]-T[found.frame*12+5]>.291);
 const conflicts=[];
 for(const [i,a] of rows.entries()){
  for(const b of rows.slice(i+1)){
   const d=[1,3,5].map(k=>min(a[k+1],b[k+1])-max(a[k],b[k]));
   if(min(...d)>1e-6)conflicts.push([a[0],b[0],d]);
  }
  assert.equal(range(w,start+i).mesh,'box');
 }
 assert.deepEqual(conflicts,[]);
 const floor={n:0,low:100,high:-100};
 for(let u=.4;u<U-.3;u+=.2)for(let v=.4;v<14.7;v+=.2){
  const [x,z]=at(u,v),level=B.W.floor(x,z,F.H,.15);
  assert(abs(level-F.H)<.003,'shell floor');floor.n++;
  floor.low=min(floor.low,level);floor.high=max(floor.high,level);
 }
 const views={};
 for(const [name,L] of [['control',A],['shell',B]]){
  const move=L.cameraCollision(L.W),stats=views[name]={};
  for(const [id,s] of Object.entries(poses)){
   const p=L.world.shotsExtra[id];
   assert.deepEqual(p,s);
   const eye=[p.x,p.y,p.z],moved=move(eye,eye),shift=hypot(...moved.map((v,j)=>v-eye[j]));
   if(name==='control'&&/^ln(Seat|Stand)/.test(id))assert(shift>2);
   else assert(shift<.001,name+' '+id+' camera moved '+shift);
   stats[id]={eye,moved,shift:round(shift)};
  }
 }
 const geo=truth(B,[6,8,10,15],true),ids=new Map();
 for(const d of w.draws)if(!d.mover)for(let i=d.first;i<d.first+d.count;i++){
  const j=i*12;
  if(abs(T[j]-F.x)<175&&abs(T[j+2]-F.z)<175)ids.set([d.mesh,T[j],T[j+1],T[j+2]].join('/'),i);
 }
 const witness={};
 for(const {pose,h,eye,horizon} of P.survey){
  hold();
  const t=poses['ln'+pose+'-day'].pitch*rad,fr=tan(53*rad/2);
  const counts={},far={},left={n:0,open:0},horiz={n:0,open:0};
  const sample=(sx,sy,set)=>{
   const du=cos(t)+sin(t)*sy,dy=cos(t)*sy-sin(t),dv=sx;
   const g=[c*du+s*dv,dy,c*dv-s*du],n=hypot(...g),d=g.map(q=>q/n);
   const hit=geo.ray(eye,d,145),q=hit?.b,id=q?ids.get([q.name,q.px,q.py,q.pz].join('/'))??q.name:'sky';
   const near=hit&&hit.t<=(U+.78-P.eyeU)*n/du;
   if(near&&typeof id==='number'&&id<start)assert(id===found.fold||id===found.frame,'unexpected block '+id);
   const k=typeof id==='number'&&id>=start?rows[id-start][0]:id;
   if(set===left){
    const out=near?counts:far;
    out[k]=(out[k]??0)+1;
   }
   set.n++;if(!near)set.open++;
  };
  for(let j=0;j<90;j++)for(let i=0;i<160;i++)sample((2*i-159)*fr/90,(89-2*j)*fr/90,left);
  for(let i=-20;i<=20;i++)for(let j=-6;j<=6;j++){
   const slope=tan(j*rad)/cos(i*rad),sy=(sin(t)+slope*cos(t))/(cos(t)-slope*sin(t));
   sample(tan(i*rad)*(cos(t)+sin(t)*sy),sy,horiz);
  }
  assert.equal(horiz.open,horizon.open);
  assert(left.open>=(pose==='Seat'?8667:9698)-20,'frame opening shrank');
  witness[pose]={grid:left,horizon:horiz,blockedBy:counts,targets:Object.fromEntries([105133,105134,11257].map(k=>[k,far[k]??0]))};
 }
 return {found,fields,rows:rows.length,opening:o,lamps,retail,leaseCount:w.retail.length,
  previous:P.sourceHash,source:hash(base.data),after:hash(w.data),priorRanges:hash(JSON.stringify(ranges(base))),floor,views,witness};
}
async function verify(){
 for(const k of pair)assertInputs(k);
 const a=await load(cap('control')),b=await load(cap('shell'));
 hold();const checks=compare(a,b);
 console.log(JSON.stringify({...checks,views:undefined},null,2));
 if(existsSync(dir+'/final.json'))assert.deepEqual(checks,json(dir+'/checks.json'));
 else save(dir+'/checks.json',checks);
}
function run(k,...args){
 hold();execFileSync(process.execPath,args,{cwd:cap(k),env:{...process.env,TMPDIR:dir,ROOT:cap(k)},stdio:'inherit'});
}
function pages(){
 assert(!existsSync(dir+'/final.json'),'Pair already frozen');
 for(const k of pair){
  assertInputs(k);
  const output=path(k,'pages');mkdirSync(output,{recursive:true});
  run(k,'chunk/build.mjs','city',output);
  const link=path(k,'city.html');
  if(!existsSync(link))symlinkSync('pages/city.html',link);
  assert(statSync(link).size>1e6);
  run(k,join(here,'chunk/audit/check-study.mjs'),path(k,''),'city');
 }
}
function cpu(){
 hold();
 const selected=['tlSeat','tlStand','ln8Seat','ln8Stand','lnSeat','lnStand','lnFrame','lnRear'].map(k=>k+'-day');
 for(const k of pair)run(k,join(here,'chunk/audit/geometry.mjs'),'city',path(k,'cpu'),'size=960x540','range=620','seed=8',...selected);
 sameImages();
}
function sameImages(){
 for(const k of ['tlSeat','tlStand'])assert.equal(hash(readFileSync(path('control','cpu/city-'+k+'-day.png'))),
  hash(readFileSync(path('shell','cpu/city-'+k+'-day.png'))),k+' changed geometry');
}
function locked(){
 hold();const m=json(dir+'/final.json'),checks=json(dir+'/checks.json');
 assert.equal(hash(readFileSync(dir+'/checks.json')),m.checks);sameImages();
 for(const k of pair){
  assertInputs(k);assert.equal(hash(readFileSync(path(k,'pages/city.html'))),m.pages[k]);
  for(const [id,p] of Object.entries(poses)){
   const q=checks.views[k][id];
   assert.deepEqual(q.eye,[p.x,p.y,p.z]);
   if(k==='control'&&/^ln(Seat|Stand)/.test(id))assert(q.shift>2);
   else assert(q.shift===0);
  }
 }
 for(const {pose,horizon} of P.survey){
  const k=checks.witness[pose];
  assert.equal(k.grid.open,pose==='Seat'?8776:9698);
  assert.equal(k.horizon.open,horizon.open);
 }
 console.log('PASS locked pages, settings, camera corrections, visibility and matching Thread Lane CPU images');
}
if(flag('freeze'))await freeze();
if(flag('setup'))setup();
if(flag('verify'))await verify();
if(flag('build'))pages();
if(flag('cpu'))cpu();
if(flag('lock')){
 hold();assert(!existsSync(dir+'/final.json'));
 save(dir+'/final.json',{checks:hash(readFileSync(dir+'/checks.json')),pages:Object.fromEntries(pair.map(k=>[k,hash(readFileSync(path(k,'pages/city.html')))]))});
}

if(flag('check'))locked();
