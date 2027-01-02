// T-087 preparation. No page build, browser, captures or scoring.
// From capital use node chunk/audit/quarter-eyes.mjs --verify --save once.
// --commands A (through E) emits one literal set of look.mjs commands.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,mkdirSync,writeFileSync,readdirSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {pathToFileURL} from 'node:url';
import {freeze,inventory} from './biome-views.mjs';
import {streets} from './quarter-eyes-data.mjs';
const base='/tmp/astra-b27/current/city';
const root='/tmp/astra-b27/eyes',pages=base+'/pages',size='1920x1080';
const text=f=>readFileSync(f,'utf8'),json=f=>JSON.parse(text(f));
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex');
const here=f=>new URL(f,import.meta.url);
const fields=['x','y','z','dist','yaw','pitch','fov'];
const groups=['A','B','C','D','E'],expected=[34,36,32,32,36];
const labels=['Thread Lane standing','Thread Lane at the desk','Thread Lane looking out',
  'Party home at bot height','Kitchen at bot height','Lantern Street','Drum Court',
  'Thread Lane roofs','Yue Fang roofs','School aerial','Luna theatre'];
const cell=k=>'c'+String(k).padStart(2,'0');
const prior={5:'Express kitchen',13:'Thread Lane, Linen Court and party home',
  25:'Passages, theatre and listening arcade',33:'School court and lane'};
const pageHash='94238d1bfdda22a10d1b57eeefab400a3ea6f9d4c72048c0e02c9b7a481296dd';
const edgeKey=(ids,i)=>[ids[i],ids[(i+1)%ids.length]].sort((a,b)=>a-b).join('_');
const range=k=>k<9?'B':k<17?'C':k<25?'D':'E';
const guard=()=>assert(!readdirSync(here('../../../Plan/collab/')).some(x=>/^B.*\.(ready|reviewing)$/.test(x)),
 'Hold the world checks until all ready/reviewing markers clear');
export function plan(){
 const source=here('views/city.json'),lenses=base+'/b27-lenses.json';
 assert.equal(hash(source),'f9f7d167b1094f6bbf6452072348e98040b46f71585c5623fd8f41f5a04dd03e');
 assert.equal(hash(lenses),'2d274d8803143d0a1289264d4fdc719120a6a6bb4b689bcec8f4bd69895e76e6');
 const B=json(lenses).all,old=json(source);
 assert.equal(old.seed,8);assert(old.rain);
 const standard=old.views.filter(v=>v.role!=='watch').map((v,i)=>{
  if(v.source==='world')assert.deepEqual(freeze(B[v.key]),v.pose,v.key);
  else assert(['partyFloor','kitchenFloor'].includes(v.key));
  return {...v,title:labels[i],set:'A'};
 });
 assert.equal(standard.length,11);
 const districts=streets.map(([id,title,vertices,frontage,fraction,x,z,yaw])=>({
  id:cell(id),role:'watch',site:title,title,cell:id,vertices,frontage,fraction,inside:false,
  source:'pavement',aboveFloor:1.65,set:range(id),prior:prior[id]??null,
  pose:{x,y:11.82,z,dist:0,yaw,pitch:-5,fov:58}
 }));
 assert.deepEqual(districts.map(v=>v.cell),Array.from({length:34},(_,i)=>i));
 assert.equal(new Set(districts.map(v=>v.frontage)).size,34);
 const set={biome:'city',seed:8,rain:true,base,pages,pageHash,size,views:[...standard,...districts]};
 const jobs=inventory(set).map(j=>{
  const group=set.views.find(q=>q.id===j.id).set;
  return {...j,set:group,path:root+'/live/'+group+'/'+j.name+'.jpg'};
 });
 return {...set,jobs};
}
// Exercise just the exact pure CLI functions and the argument checks. No part
// of the browser, server, file-writing or build path is evaluated here.
function parser(){
 const code=text(here('../look.mjs'));
 function portion(start,end){
  const a=code.indexOf(start),b=code.indexOf(end,a);
  assert(a>=0&&b>a,'look.mjs syntax changed');
  return code.slice(a,b);
 }
 const validate=portion('const [biome, out, ...rest]','function verify(name,actual)')+
  portion('const route=target(biome','mkdirSync(out,')+
  '({biome,out,views,route,pages:opt("pages"),size:opt("size"),rain:opt("rain")})';
 assert(!/\b(?:spawn|fetch|import|require|execFileSync|createServer|writeFileSync)\b/.test(validate));
 assert(code.includes("if (opt('rain'))")&&code.includes("q[0] + '.jpg'"));
 const parse=args=>runInNewContext(validate,{process:{argv:args},URLSearchParams});
 const prefix=['node','chunk/look.mjs','city',root+'/fault','seed=8'];
 assert.throws(()=>parse([...prefix,'bad,1,2,3,0,0,0,55,rain']),/Invalid view/);
 assert.throws(()=>parse([...prefix,'bad,1,2,3,0,0,55,day']),/Invalid view/);
 return parse;
}
export function commands(data){
 const parse=parser(),lines=[],names=new Set();
 for(const set of groups){
  const group=data.jobs.filter(j=>j.set===set);
  assert.equal(group.length,expected[groups.indexOf(set)]);
  for(const wet of [false,true])for(const mood of ['day','night']){
   const batch=group.filter(j=>j.wet===wet&&j.mood===mood);
   const n=Math.ceil(batch.length/Math.ceil(batch.length/6));
   for(let i=0;i<batch.length;i+=n){
    const jobs=batch.slice(i,i+n),args=jobs.map(j=>[j.name,...fields.map(k=>j.pose[k]),j.mood].join(','));
    const destination=root+'/live/'+set,rain=wet?'on':'off';
    const line=['node','chunk/look.mjs','city',destination,'pages='+pages,'seed=8','size='+size,'rain='+rain,...args].join(' ');
    const q=parse(line.split(' '));
    assert.equal(q.route.path,'city.html?seed=8');
    assert(q.out===destination&&q.pages===pages&&q.rain===rain&&q.size===size&&q.views.length===jobs.length);
    assert(q.views.length<=6&&line.length<950);
    q.views.forEach((term,index)=>{
     const [id,...values]=term.split(','),job=jobs[index];
     assert.equal(id,job.name);assert.equal(values.pop(),mood);
     assert.deepEqual(values.map(Number),fields.map(k=>job.pose[k]));
     assert.equal(q.out+'/'+id+'.jpg',job.path);
     assert(!names.has(id));names.add(id);
    });
    lines.push({set,mood,wet,count:jobs.length,line});
   }
  }
 }
 assert.equal(names.size,170);
 return lines;
}
const D=Math.PI/180;
function actualEye({x,y,z,dist,yaw,pitch}){
 return [x+Math.sin(yaw*D)*dist*Math.cos(pitch*D),y+Math.sin(pitch*D)*dist,
    z+Math.cos(yaw*D)*dist*Math.cos(pitch*D)];
}
function inside(c,x,z){
 return c.p.every(([a,b],i,p)=>{
  const [A,B]=p[(i+1)%p.length];return (A-a)*(z-b)-(B-b)*(x-a)>0;
 });
}
async function verify(data){
 guard();assert.equal(hash(pages+'/city.html'),pageHash);
 const build=text(base+'/capital/chunk/build.mjs');
 assert(build.includes("b.id = 'rain'")&&build.includes('RAIN.setRain'));
 process.env.ROOT=base+'/capital';process.env.TMPDIR=root;
 await import('./passage-dom.mjs');
 const {load}=await import('./load.mjs');
 const {world:{T},W}=await load('city',8);
 assert.equal(T.P.length,34);assert.equal(T.originalBlocks,19);
 const checks=[];
 for(const v of data.views){
  const [x,y,z]=actualEye(v.pose),floor=W.floor(x,z,y-.08,.03);
  const site=T.P.find(c=>inside(c,x,z));
  assert(!W.solid(x,z,y-.025,y+.025),v.id+' obstructed eye');
  if(v.aboveFloor)assert(Math.abs(y-floor-v.aboveFloor)<.004,v.id+' moved off floor');
  if(v.source==='pavement'){
   assert.equal(site.k,v.cell);assert.deepEqual(site.ids,v.vertices);
   const i=site.ids.findIndex((_,j)=>edgeKey(site.ids,j)===v.frontage);
   assert(i>=0&&T.E.has(v.frontage));
   const [a,b]=site.kerb[i],[c,d]=site.kerb[(i+1)%site.kerb.length],l=Math.hypot(c-a,d-b);
   const dx=(c-a)/l,dz=(d-b)/l,t=v.fraction;
   assert(Math.hypot(a+t*(c-a)-2.30*dz-x,b+t*(d-b)+2.30*dx-z)<.001);
   const bearing=Math.atan2(-dx,-dz)/D-8+(t>.5?196:0);
   assert(Math.cos((bearing-v.pose.yaw)*D)>.99999999);
   for(let j=0;j<12;j++){
    const t=j*Math.PI/6;
    assert(!W.solid(x+.36*Math.cos(t),z+.36*Math.sin(t),10.38,y+.24),v.id+' blocked pavement');
   }
   for(const angle of [-20,0,20])for(let s=1;s<=(angle?20:40);s++){
    const a=(v.pose.yaw+angle)*D;
    assert(!W.solid(x-s/5*Math.sin(a),z-s/5*Math.cos(a),y-.12,y+.25),v.id+' close obstacle');
   }
  }
  checks.push({id:v.id,cell:site?.k??null,eye:[x,y,z],floor,above:y-floor});
 }
 return checks;
}
function mainFile(){return process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href}
if(mainFile()){
 const data=plan(),list=commands(data),flags=process.argv.slice(2);
 if(flags.includes('--verify')||flags.includes('--save')){
  guard();mkdirSync(root,{recursive:true});
  const checks=await verify(data);
  if(flags.includes('--save')){
   writeFileSync(root+'/inventory.json',JSON.stringify({...data,checks},null,1)+'\n');
   for(const group of [...groups,'all']){
    const commands=list.filter(q=>group==='all'||q.set===group).map(q=>q.line);
    writeFileSync(root+'/'+group+'.txt',commands.join('\n')+'\n');
   }
  }
 }
 if(flags.includes('--commands')){
  const group=flags[flags.indexOf('--commands')+1]??'all';
  assert([...groups,'all'].includes(group),'Use A, B, C, D, E or all');
  for(const q of list)if(group==='all'||q.set===group)console.log(q.line);
 }else console.log(JSON.stringify({poses:data.views.length,dry:data.jobs.filter(j=>!j.wet).length,
  wet:data.jobs.filter(j=>j.wet).length,sets:expected,commands:list.length,longest:Math.max(...list.map(q=>q.line.length))}));
}
