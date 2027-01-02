// T-061, B21. Straight copies of the locked B20 shell. No game writes.
// From capital: node chunk/audit/linen-night.mjs bench --stage --verify --build --cpu
import {cpSync,existsSync,readFileSync,readdirSync,mkdirSync,writeFileSync,symlinkSync,statSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {truth} from './truth.mjs';
const source=fileURLToPath(new URL('../../',import.meta.url)),prev='/tmp/astra-b20/linen',base=prev+'/shell',root='/tmp/astra-b21/linen';
const phases=['old','off','bench','rail','sign','bench+rail','bench+sign','rail+sign','bench+rail+sign'],key=process.argv[2],step=key,dir=root,cap=dir+'/capital';
const flag=k=>process.argv.includes('--'+k);
const text=f=>readFileSync(f,'utf8'),json=f=>JSON.parse(text(f)),save=(f,v)=>writeFileSync(f,JSON.stringify(v,null,2)+'\n');
const hash=q=>createHash('sha256').update(q).digest('hex'),digest=f=>hash(readFileSync(f));
const {abs,sin,cos,atan2,PI,tan,hypot,min,max}=Math,rad=PI/180;
const round=n=>+n.toFixed(5),prefix=prev+'/shell/capital';
function hold(){
 const tags=readdirSync(join(source,'../Plan/collab/')).filter(k=>/^B\d+\.(ready|reviewing)$/.test(k));
 assert(tags.length===0,'Hold during '+tags.join(', '));
}
assert(phases.includes(key),'Choose old, off, bench, rail, sign or a combination');
const report=dir+'/qa-'+key+'.json';
const lock=dir+'/final.json';
const frozen=json(prev+'/final.json'),known=json(prev+'/checks.json'),views=json(prev+'/settings.json').poses;
const active=()=>{hold();assert(!existsSync(lock),'Already frozen, use --verify or --check');};
const checkBase=()=>{hold();assert.equal(digest(base+'/pages/city.html'),frozen.pages.shell);assert.equal(digest(prev+'/checks.json'),frozen.checks)};
const run=(...args)=>{hold();execFileSync(process.execPath,args,{cwd:cap,stdio:'inherit',env:{...process.env,ROOT:cap,TMPDIR:root,LINEN_TEST:key}})};
const inside='/src/chunk/interiors.js',night='/src/chunk/linen-night.js';
function inject(){
 const data=text(prefix+inside),row=data.split('\n').find(s=>s.includes("if(name==='city')linenShell(world,"));
 const dusk="  if(name==='city')threadDusk(world);";
 assert(row&&data.includes(dusk+'\n'+row));
 // Build the new offsets before threadDusk assigns every room's existing slots.
 return "import {linenNight} from './linen-night.js';\n"+data.replace(dusk+'\n'+row,()=>row+"\n  if(name==='city')linenNight(world);\n"+dusk);
}
const model=()=>text(join(source,'chunk/audit/linen-night-model.mjs')).replaceAll('../../src/chunk/','./');
function stage(){
 active();checkBase();
 if(!existsSync(cap)){
  mkdirSync(dir,{recursive:true});
  for(const child of ['capital','drone'])cpSync(base+'/'+child,dir+'/'+child,{recursive:true,verbatimSymlinks:true});
  symlinkSync(join(source,'node_modules'),dir+'/node_modules','dir');
  mkdirSync(dir+'/pages');symlinkSync('pages/city.html',dir+'/city.html');
 }
 writeFileSync(cap+inside,inject());writeFileSync(cap+night,model());
}
async function load(where){
 hold();process.env.LINEN_TEST=key;process.env.ROOT=where;process.env.TMPDIR=root;
 const {load}=await import(pathToFileURL(where+'/chunk/audit/load.mjs'));
 return load('city',8);
}
function check(pair){
 checkBase();assert.equal(text(cap+inside),inject());
 if(pair)assert.equal(digest(cap+night),pair.helper);else assert.equal(text(cap+night),model());
 assert.equal(digest(cap+'/src/chunk/linen-trial.js'),digest(prefix+'/src/chunk/linen-trial.js'));
 for(const name of ['thread-flat.js','thread-street.js','thread-workroom.js','thread-counter.js']){
  const f='/src/chunk/'+name;assert.equal(digest(cap+f),digest(prefix+f));
 }
}
const asKey=(x,y,z)=>[x,y,z].map(round).join(':');
function lighting(L){
 const w=L.world,n=w.linenNight,dusk=w.threadLane.street.dusk,buffer=w.lights.slice();
 assert.equal(dusk.count,n.oldLampCount+n.lamps.length);
 assert(dusk.base+48*dusk.count<=buffer.byteLength);
 const frame=(sky,eye)=>{
  const writes=[];
  w.air({sky});
  w.lamps(eye,(offset,data)=>{
   assert(offset%4===0&&offset>=0&&offset+data.byteLength<=buffer.byteLength,'lamp write out of range');
   buffer.set(data,offset/4);writes.push([offset,data.length]);
  });
  const level=Math.max(0,Math.min(1,(1.75-sky)/1.2)),expected=w.threadLane.street.practicals;
  let energy=0;
  for(let i=0;i<expected.length;i++){
   const rgb=i%12>=4&&i%12<=6;
   const a=buffer[dusk.base/4+i],b=Math.fround(expected[i]*(rgb?level:1));
   assert(a===b,'Dusk row '+i+' has '+a+' expected '+b);
   if(rgb&&i>=n.oldLampCount*12)energy+=a;
  }
  return {sky,writes,power:round(energy)};
 };
 const ln=views['lnSeat-day'],tl=views['tlStand-day'];
 const sample=(sky,p)=>frame(sky,[p.x,p.y,p.z]);
 return [sample(1.9,ln),sample(.4,ln),sample(.4,tl),sample(1.9,ln),sample(.55,ln)];
}
function routeProof(L){
 const {W,world:w}=L,n=w.linenNight,answers=[];
 for(const path of n.routes){
  const {label,points}=path;
  let low=Infinity,high=-Infinity,samples=0;
  const hits=[];
  for(let j=1;j<points.length;j++){
   const a=points[j-1],b=points[j],dx=b[0]-a[0],dz=b[2]-a[2];
   const m=Math.ceil(hypot(dx,dz)/.05);
   for(let i=0;i<=m;i++){
    const f=m?i/m:0;
    for(let k=0;k<=12;k++){
     const u=k?.32*cos(k*PI/6):0,v=k?.32*sin(k*PI/6):0;
     const x=a[0]+f*dx+u,y=a[1]+(b[1]-a[1])*f,z=a[2]+f*dz+v;
     const floor=W.floor(x,z,y,.11);
     if((abs(y-floor)>.015||W.solid(x,z,y+.035,y+1.86))&&hits.length<4)hits.push({j,f,k,x,y,z,floor});
     low=min(low,floor);high=max(high,floor);samples++;
    }
   }
  }
  console.log(label,'route',samples,low,high,hits);assert.equal(hits.length,0);
  answers.push({label,samples,low,high,points});
 }
 return answers;
}
function staticShots(L){
 const {world:w}=L,n=w.linenNight,move=L.cameraCollision(L.W),stats={};
 for(const [k,p] of Object.entries(views))assert.deepEqual(w.shotsExtra[k],p);
 for(const k of [...Object.keys(views).filter(k=>!k.startsWith('ln8')),...n.shots]){
  const v=w.shotsExtra[k],eye=[v.x,v.y,v.z],delta=hypot(...move(eye,eye).map((t,i)=>t-eye[i]));
  stats[k]={eye,shift:round(delta)};
  if(delta>.001)console.log('Correction',k,delta);
  assert(delta<.001,k+' camera drift');
 }
 return stats;
}
function witness(L){
 const geo=truth(L,[6,8,10,15],true),w=L.world,D=w.data,n=w.linenNight;
 const map=new Map(),shots={};
 // The far clip stops before the rest of the city. Catalogue every new
 // instance and all affected originals by world pivot and material.
 for(const {mesh,first,count} of w.draws)for(let i=first;i<first+count;i++){
  const k=i*12;
  if(abs(D[k]-280)>160||abs(D[k+2]-6890)>160)continue;
  map.set(mesh+':'+asKey(D[k],D[k+1],D[k+2])+':'+D[k+7],i);
 }
 for(const name of ['lnSeat-day','lnStand-day']){
  hold();
  const p=views[name],o=[p.x,p.y,p.z],a=p.yaw*rad,b=p.pitch*rad,f=tan(p.fov*rad/2),found={},ids=new Map();
  let open=0,sky=0,skyline=0,horizon=0;
  function sample(u,v,level){
   const g=cos(b)+sin(b)*v,ray=[-sin(a)*g+cos(a)*u,cos(b)*v-sin(b),-cos(a)*g-sin(a)*u];
   const d=ray.map(t=>t/hypot(...ray)),q=geo.ray(o,d,145);
   if(level){if(!q||q.t>3.5)horizon++;return;}
   if(!q){sky++;open++;return;}
   if(q.t<3.5)return;
   open++;
   const hit=q.b,id=map.get(hit.name+':'+asKey(hit.px,hit.py,hit.pz)+':'+hit.mat);
   const label=n.tags[id];
   if(!label)return;
   ids.set(id,(ids.get(id)??0)+1);found[label]=(found[label]??0)+1;
   if(d[1]>0)skyline++;
  }
  for(let j=0;j<90;j++)for(let i=0;i<160;i++)sample((2*i-159)*f/90,(89-2*j)*f/90,false);
  for(let i=-20;i<=20;i++)for(let j=-6;j<=6;j++){
   const slope=tan(j*rad)/cos(i*rad),sy=(sin(b)+slope*cos(b))/(cos(b)-slope*sin(b));
   sample(tan(i*rad)*(cos(b)+sin(b)*sy),sy,true);
  }
  console.log(name,{open,sky,horizon,found,skyline});
  assert(open>=(name.includes('Seat')?8776:9698));
  assert(horizon>=494);
  shots[name]={open,sky,horizon,found,skyline,visible:ids.size};
 }
 return shots;
}
function profile(w){
 const trips=w.interiors.map(f=>[f.property?.id,f.x,f.y,f.z,f.a,f.keys,f.pickup,f.intake,f.cleanup,f.marks]);
 return {leases:w.retail.length,retail:hash(JSON.stringify(w.retail)),stops:hash(JSON.stringify(trips)),
  poses:hash(JSON.stringify(Object.fromEntries(Object.keys(views).map(k=>[k,w.shotsExtra[k]]))))};
}
const layout=(w,t)=>w.draws.slice(0,t).map(d=>[d.first,d.count,d.mesh,d.r,d.near]);
function compare(w0,w){
 const p=profile(w),n=w.linenNight;
 assert.deepEqual(profile(w0),p,'lease or visit records changed');
 assert.equal(n.start,w0.copies);assert(w.copies>=n.start);
 const a=layout(w0,w0.draws.length),b=layout(w,w0.draws.length+(n.fold?.pieces??1)-1);
 if(n.fold){
  const seg=b.splice(n.fold.index,n.fold.pieces,...a.slice(n.fold.index,n.fold.index+1));
  assert.equal(seg.reduce((s,r)=>s+r[1],0),a[n.fold.index][1]);assert(seg.some(k=>k[2]==='lnFoldedLeft'));
 }
 assert.deepEqual(a,b);
 const changed={};
 for(let i=0;i<w0.data.length;i++)if(w0.data[i]!==w.data[i]){
  const id=Math.floor(i/12);
  assert(n.permitted[id]?.includes(i%12),'unapproved change '+id+' slot '+i%12);
  (changed[id]??=[]).push(i%12);
 }
 const baseline=w0.threadLane.street.practicals;
 assert.equal(n.oldLampCount*12,baseline.length);
 assert.deepEqual([...w.threadLane.street.practicals.slice(0,baseline.length)],[...baseline]);
 const extension=w.threadLane.street.practicals.length-baseline.length;
 assert.equal(extension,12*n.lamps.length);
 assert.equal(w.lights.length,w0.lights.length+extension);
 assert.equal(w.threadLane.street.dusk.base,w0.threadLane.street.dusk.base);
 assert.equal(hash(w.lights.slice(0,w0.lights.length)),hash(w0.lights));
 assert.equal(w.plan.barriers.length,w0.plan.barriers.length+n.paneCount);
 return {...p,changed,previous:hash(w0.data),digest:hash(w.data),copies:w.copies,addedDraws:w.draws.length-w0.draws.length,
  addedLights:n.lamps.length,panes:n.paneCount};
}

// Additional read-only checks on the frozen pair. Local bounding extents
// test bearer continuity. Curved cloth against a peg needs a close view.
function supports({W,world:w,MESH,INDEX,VERT}){
 const n=w.linenNight, D=w.data, h=n.site.hatch;
 if(h){
  const {A,x,y,z}=n.site.shed;
  let samples=0;
  const probe=(u,v,b,t)=>{
   const X=x+u*cos(A)+v*sin(A), Z=z-u*sin(A)+v*cos(A);
   assert(!W.solid(X,Z,y+b,y+t),'obstruction in shaft at '+[u,v,b,t]);
   samples++;
  };
  for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++)if(i*i+j*j<=36){
   probe(h.xc+.05*i,3.19+.05*j,h.floor+.035,1.86);
   for(let m=0;m<=22;m++)probe(h.xc+.05*i,3.19+m*.05+.05*j,.035,1.86);
  }
  console.log('Hatch and step onto roof',samples);
 }
 const refs=[14238,145391,11256], targets=new Set([...refs,...(n.site.sign?[11257]:[]),...Object.keys(n.tags).map(Number)]);
 const groups=[[],[]],cache={};
 for(const draw of w.draws){
  const {mesh,first,count}=draw;
  for(let i=first;i<first+count;i++)if(targets.has(i)){
   const j=i*12, a=D[j+3],X=D[j],Y=D[j+1],Z=D[j+2],group=+(X>320),r=12*(group?11256:14238),A=D[r+3];
   const U=(X-D[r])*cos(A)-(Z-D[r+2])*sin(A),V=(X-D[r])*sin(A)+(Z-D[r+2])*cos(A);
   assert(abs(sin(2*(a-A)))<.0002,'unaligned support '+i);
   const verts=cache[mesh]??=Array.from(new Set(INDEX.slice(MESH[mesh].first,MESH[mesh].first+MESH[mesh].count)));
   const lo=[Infinity,Infinity,Infinity],hi=lo.map(v=>-v);
   for(const id of verts){
    const u=VERT[6*id]*D[j+4],v=VERT[6*id+2]*D[j+6];
    const c=[U+u*cos(a-A)+v*sin(a-A),Y+VERT[6*id+1]*D[j+5],V-u*sin(a-A)+v*cos(a-A)];
    for(let k=0;k<3;k++){lo[k]=min(lo[k],c[k]);hi[k]=max(hi[k],c[k]);}
   }
   groups[group].push({i,lo,hi,label:n.tags[i]??'anchor'});
  }
 }
 function linked(rows,tolerance){
  const connected=rows.filter(q=>refs.includes(q.i)),free=new Set(rows.filter(q=>!connected.includes(q)));
  for(const a of connected)for(const b of free)if(a.lo.every((v,j)=>v-b.hi[j]<tolerance&&b.lo[j]-a.hi[j]<tolerance)){
   connected.push(b);free.delete(b);
  }
  return [...free];
 }
 if(n.site.sign){
  const free=linked(groups[1].filter(q=>q.label!=='board ties'),.002);
  assert(free.some(q=>q.i===11257),'unbolted board negative control');
  console.log('Detected disconnected board with the four ties removed');
 }
 for(const g of groups){
  const close=linked(g,.002);
  console.log('Unlinked bounds at 2 mm',close.length,'of',g.length,close.slice(0,5));
  assert.equal(close.length,0,'detached fitting');
 }
}
async function verify(){
 const locked=existsSync(lock)?json(lock):null;
 check(locked);
 const original=await load(prefix);
 assert.equal(hash(original.world.data),known.after);
 const trial=await load(cap);hold();
 const scene=trial.world,n=scene.linenNight;
 assert.equal(n.step,step);
 const compareTo=compare(original.world,scene);
 let previous;
 if(step==='bench+rail+sign'){
  const prev=json(dir+'/qa-bench+rail.json');
  const cut=scene.data.slice(0,prev.compareTo.copies*12);
  for(const i of [...n.letters,145392])cut.set(original.world.data.slice(i*12,i*12+12),i*12);
  assert.equal(hash(cut),prev.compareTo.digest,'earlier geometry moved');previous='bench+rail';
 }
 console.log('Preserved all leases and prior contributions',previous,compareTo.addedDraws,compareTo.addedLights);
 const cameras=staticShots(trial),walks=routeProof(trial);
 if(flag('staff'))supports(trial);
 const shots=witness(trial);
 const lamps=lighting(trial);
 const proof={step,compareTo,site:n.site,cameras,walks,shots,lamps,lights:n.lamps};
 if(!locked)save(report,proof);
 else assert.deepEqual(proof,json(report));
 console.log('PASS',key,'leases, comparisons, staff routes, cameras, lamps and window samples');
}
function build(){
 active();check();assert(existsSync(report));
 run('chunk/build.mjs','city',dir+'/pages');
 run(join(source,'chunk/audit/check-study.mjs'),dir,'city');
 assert(statSync(dir+'/pages/city.html').size>1e6);
}
function cpu(){
 hold();
 const shots=Object.keys(json(report).cameras).filter(k=>k.endsWith('-day')&&!k.startsWith('tl'));
 run(join(source,'chunk/audit/geometry.mjs'),'city',dir+'/cpu-'+key,'seed=8','size=960x540','range=620',...shots);
}
const signature=()=>({snapshot:digest(dir+'/pages/city.html'),helper:digest(cap+night),reports:Object.fromEntries(phases.map(k=>[k,digest(dir+'/qa-'+k+'.json')]))});
if(flag('stage'))stage();
if(flag('verify'))await verify();
if(flag('build'))build();
if(flag('cpu'))cpu();
if(flag('lock')){active();check();save(lock,signature())}
if(flag('check')){
 const q=json(lock);check(q);assert.deepEqual(q,signature());
 console.log('PASS',key,'B20 page and private trial hashes');
}
