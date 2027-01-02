// Court Walk street kit in a test build. Always reconstruct B10 first
// and verify every original group before allowing the B12 assembly.
// node chunk/audit/court-payload.mjs [--build]
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,existsSync,mkdirSync,copyFileSync,cpSync,statSync,symlinkSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
const here=fileURLToPath(new URL('.',import.meta.url)),home=join(here,'../..');
const folder='/tmp/astra-b13/court',before='/tmp/astra-b10/court/street',root=join(folder,'capital');
const path=join(root,'src/chunk'),file=join(path,'trial.json');
const read=f=>readFileSync(f,'utf8'),sha=b=>createHash('sha256').update(b).digest('hex');
const survey=JSON.parse(read(join(home,'chunk/shots/city/B7/survey.json')));
const test=JSON.parse(read(join(before,'capital/src/chunk/trial.json')));
mkdirSync(path,{recursive:true});
// Keep the browser-side code identical to each generator and leave the
// stand-alone diagnostic CLI and its node builtins on the build machine.
const generators={cluster:null,canopy:'// All checks below',planting:'// All checks below',signs:'function selfTest()',ground:'if(process.argv[1]'};
for(const [name,cut] of Object.entries(generators)){
  const src=read(join(here,'court-'+name+'.mjs'));
  if(cut)assert.equal(src.split(cut).length,2);
  const body=src.slice(0,cut?src.indexOf(cut):src.length).replace(/^import .* from 'node:.*';$/gm,'');
  assert(!/\b(?:process|require|import)\b|assert\./.test(body));
  const code=!['signs','ground'].includes(name)?body:'const assert=(ok,text)=>{if(!ok)throw Error(text)};\n'+body;
  writeFileSync(join(path,'cw-'+name+'.mjs'),code);
}
const roles=[],tag=[];
for(const {id,finish} of survey.boxes){
  let k=roles.findIndex(q=>q[0]===id&&q[1]===finish);
  if(k===-1)k=roles.push([id,finish])-1;
  tag.push(k);
}
const info={origin:survey.origin,angle:survey.angle,first:1+survey.existing.length,roles,tag};
// The box transforms are already in the draw stream. Carry a small index
// to their original use and finish so mounts still check real supports.
const generator=`
import {planting} from './cw-planting.mjs';
import {canopy} from './cw-canopy.mjs';
import {cluster} from './cw-cluster.mjs';
import {signs} from './cw-signs.mjs';
import {ground} from './cw-ground.mjs';
const {origin:[X,Z],angle,first,roles,tag}=${JSON.stringify(info)};
export function detail(trial,mode='packed'){
  const D=trial.data,c=Math.cos(angle),s=Math.sin(angle);
  const boxes=tag.map((index,i)=>{
    const k=12*(first+i),x=D[k]-X,z=D[k+2]-Z;
    if(D[k+3]!==angle)throw Error('Rotated mounting face '+i);
    const [id,finish]=roles[index],u=c*x-s*z,v=s*x+c*z,y=D[k+1]-10;
    const w=D[k+4]*.5,d=D[k+6]*.5;
    return {id,finish,u0:u-w,u1:u+w,v0:v-d,v1:v+d,y,h:y+D[k+5]};
  });
  const survey={boxes,origin:[X,Z],angle};
  const groups=[...planting(survey),...signs(survey,mode!=='old'),...ground(survey)];
  if(mode!=='old')groups.push(...canopy(survey));
  if(mode==='packed')return cluster(groups);
  // B10 crossed JSON, which serializes negative zero as positive zero.
  // Apply just that rule so even the binary vertex upload agrees.
  for(const r of groups)for(const f of r.faces)for(const vectors of [f.P,f.N])
    for(const q of vectors)for(let i=0;i<3;i++)if(q[i]===0)q[i]=0;
  return groups;
}
`;
const module=join(path,'cw-kit.mjs');
writeFileSync(module,generator);
const {detail}=await import(pathToFileURL(module));
const old=JSON.parse(JSON.stringify(test));
const names=Object.keys(test.rails).filter(k=>/^cw(Plant|Sign|Ground)/.test(k));
for(const k of names)delete test.rails[k];
writeFileSync(file,JSON.stringify(test));
const indices=[];
const products=detail(test,'old');
assert.deepEqual(products.map(r=>r.name),names);
const kinds=['leaf','clay','soil','paint','wood','sign','lit','stone'];
const pack=faces=>Float32Array.from(faces.flatMap(({P,N})=>P.flatMap((p,i)=>[...p,...N[i]])));
const [X,Z]=survey.origin;
let count=0;
for(const {name,faces,u,y,v,kind,color} of products){
  const record=test.draws.find(d=>d.mesh===name),k=12*record.first,D=test.data;
  const position=[X+Math.cos(survey.angle)*u+Math.sin(survey.angle)*v,10+y,Z-Math.sin(survey.angle)*u+Math.cos(survey.angle)*v];
  assert.deepEqual(D.slice(k,k+3),position);assert.deepEqual(D.slice(k+8,k+11),color);
  assert.equal(D[k+11],-8-kinds.indexOf(kind));
  // JSON in B10 separates references even when coordinates repeat.
  // Require identical quad semantics before using the same draw command.
  assert(faces.every(({P})=>P[1]!==P[2]&&P[2]!==P[3]),name);
  const a=pack(old.rails[name]),b=pack(faces);
  assert(Buffer.from(a.buffer).equals(Buffer.from(b.buffer)),name);
  indices.push([name,faces.length,sha(Buffer.from(b.buffer))]);count+=faces.length;
}
assert.equal(names.length,99);assert.equal(count,10628);
assert.throws(()=>detail({...test,data:test.data.slice(0,12)}),/Rotated mounting/);
// Remove the old 99 draw records. Keep every other transform and
// compute tight bounds for each finish in the street's local frame.
const first=test.draws.length-names.length;
assert.equal(first,3574);
assert.deepEqual(test.draws.splice(first).map(r=>r.mesh),names);
assert.equal(test.data.splice(first*12).length,names.length*12);
const c=Math.cos(survey.angle),s=Math.sin(survey.angle);
const at=(u,y,v)=>[X+c*u+s*v,10+y,Z-s*u+c*v];
const local=detail(test,'individual'),ms=[],chunks=[];
let packed;
for(let n=0;n<7;n++){
  const start=performance.now();packed=detail(test);
  ms.push(performance.now()-start);
}
assert(packed.length<=20);
const faces=packed.reduce((a,g)=>a+g.faces.length,0);
assert.equal(faces,local.reduce((a,g)=>a+g.faces.length,0));
const leaves=local.filter(q=>q.name.startsWith('cwPlantTree')&&q.kind==='leaf');
const woody=local.filter(q=>q.name.startsWith('cwPlantTree')&&q.kind!=='leaf');
assert.equal(count+leaves.concat(woody).reduce((t,q)=>t+q.faces.length,0),faces);
assert(2*faces<=48000&&leaves.length>=3);
for(const {name,kind,color,u,y,v,faces} of packed){
  const [x,h,z]=at(u,y,v),index=kinds.indexOf(kind);
  assert(index>=0);
  const r=faces.reduce((m,f)=>Math.max(m,...f.P.map(p=>Math.hypot(...p))),0);
  assert(Number.isFinite(r)&&r>0);
  for(const {P,N} of faces){
    assert.equal(P.length,4);assert.equal(N.length,4);
    for(const q of N)assert(Math.abs(Math.hypot(...q)-1)<.001);
  }
  test.draws.push({mesh:name,first:test.data.length/12,count:1,x,y:h,z,r:r+.01});
  test.data.push(x,h,z,survey.angle,1,1,1,kind==='leaf'?10256:8208,...color,-8-index);
  chunks.push({name,r,faces:faces.length,hash:sha(Buffer.from(pack(faces).buffer))});
}
// One warm source centred immediately below each of the blade's lenses.
// Aim down the face with a short throw. Nothing is added to its emission.
const lamps=[];
const lamp=local.find(g=>g.name==='cwSignDew_lens');
const plate=local.find(g=>g.name==='cwSignDew_pine');
for(const side of [-1,1]){
  const P=lamp.faces.flatMap(f=>f.P).filter(q=>side*q[2]>0);
  const mid=i=>(Math.min(...P.map(q=>q[i]))+Math.max(...P.map(q=>q[i])))/2;
  const a=mid(0),b=Math.min(...P.map(q=>q[1]))-.008,d=mid(2);
  const reach=1.7,cone=.33,tilt=Math.atan2(Math.abs(d)-.073,b);
  const [x,y,z]=at(lamp.u+a,lamp.y+b,lamp.v+d);
  const record=[x,y,z,reach,4.55,3.58,2.41,.54,-s*side*Math.sin(tilt),-Math.cos(tilt),-c*side*Math.sin(tilt),cone];
  const target=plate.faces.flatMap(f=>f.P).filter(q=>q[2]*side>.072);
  const strength=target.map(([u,v,w])=>{
    const D=[a-u,b-v,d-w],r=Math.hypot(...D);
    const cos=(D[1]*Math.cos(tilt)+side*D[2]*Math.sin(tilt))/r;
    assert(cos>cone+.35&&r<reach&&D[2]*side>0);
    return 4.55*(D[2]*side/r)*(1-r*r/(reach*reach))**2/(r*r+.54);
  });
  assert(strength.length&&Math.min(...strength)>.04);
  lamps.push({side,record,samples:strength.length,minimum:Math.min(...strength),maximum:Math.max(...strength)});
  test.lights.push(...record);
}
writeFileSync(file,JSON.stringify(test));
const report={priorRecords:names.length,records:packed.length,unmerged:local.length,priorTriangles:count*2,
  triangles:2*faces,chunks,lamps,unpackedBytes:JSON.stringify(old).length,
  recipeBytes:JSON.stringify(test).length+generator.length+Object.keys(generators).reduce((n,g)=>n+statSync(join(path,'cw-'+g+'.mjs')).size,0),
  buildMs:ms,meshHashes:indices};
console.log('Verified stream',count*2,'expanded to',report.triangles,'in',report.records,'batches',report.unpackedBytes,report.recipeBytes,'median ms',ms.slice().sort((a,b)=>a-b)[3]);
if(process.argv.includes('--build')){
  const base=join(before,'capital');
  mkdirSync(join(root,'chunk/audit'),{recursive:true});
  for(const dir of ['src','chunk/library'])cpSync(join(base,dir),join(root,dir),{recursive:true});
  for(const f of ['chunk/build.mjs','chunk/rooms.mjs','chunk/drones.mjs','chunk/ui.js','chunk/ui.css','package.json','chunk/audit/shaders.mjs'])
    copyFileSync(join(base,f),join(root,f));
  for(const d of [root,folder])if(!existsSync(join(d,'node_modules')))symlinkSync(join(home,'node_modules'),join(d,'node_modules'),'dir');
  if(!existsSync(join(folder,'drone')))symlinkSync(join(home,'../drone'),join(folder,'drone'),'dir');
  writeFileSync(file,JSON.stringify(test));
  const filename=join(path,'interiors.js'),input=read(filename),anchor='for(const [name,faces] of Object.entries(trial.rails))layCourt(name,faces);';
  assert.equal(input.split(anchor).length,2);
  writeFileSync(filename,"import {detail} from './cw-kit.mjs';\n"+input.replace(anchor,anchor+'\n  for(const {name,faces} of detail(trial))layCourt(name,faces);'));
  execFileSync(process.execPath,['chunk/build.mjs','city',folder],{cwd:root,stdio:'inherit'});
  execFileSync(process.execPath,[join(here,'check-study.mjs'),folder,'court'],{stdio:'inherit'});
  report.pages={before:statSync(join(before,'city.html')).size,after:statSync(join(folder,'city.html')).size};
  console.log(report.pages);assert(report.pages.after<report.pages.before);
}
writeFileSync(join(folder,'measurement.json'),JSON.stringify(report,null,2)+'\n');
