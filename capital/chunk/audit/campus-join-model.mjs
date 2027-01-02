// Assemble the two already staged B12/B13 source studies, using the stricter
// campus snapshot for the drone offsets. No page reads or production changes.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,cpSync,mkdirSync,symlinkSync,existsSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {basis,area,edges,middle,rect,sub,ext,apart,distance,intersect} from './campus-west-mesh.mjs';
import {inherit} from './campus-east-check.mjs';
export const src=fileURLToPath(new URL('../../',import.meta.url));
export const out='/tmp/astra-b13/campus',previous='/tmp/astra-b12/campus',base=previous+'/after/capital';
export const read=p=>readFileSync(p,'utf8'),json=p=>JSON.parse(read(p)),data=p=>json(join(src,p));
export const write=(p,o)=>writeFileSync(p,JSON.stringify(o,null,2)+'\n');
export const atlas=json('/tmp/astra-b9/campus/atlas.json'),old=json(previous+'/checks.json');
const control=json(base+'/src/chunk/campus-mass.json'),b5=data('chunk/shots/city/B5/survey.json'),street=data('chunk/shots/city/B7/survey.json');
const {origin:[X,Z],angle:A}=street,C=Math.cos(A),S=Math.sin(A);
export const at=(u,v)=>[X+C*u+S*v,Z-S*u+C*v],local=(x,z)=>[C*(x-X)-S*(z-Z),S*(x-X)+C*(z-Z)];
const row=(t,d)=>t.data.slice(12*d.first,12*d.first+12);
const footprint=q=>rect(q.u0,q.u1,q.v0,q.v1);
export async function combine(revision){
  const court='/tmp/astra-b'+revision+'/court/capital',chunk=court+'/src/chunk';
  const t=json(chunk+'/trial.json'),first=1+street.existing.length;
  const {detail}=await import(pathToFileURL(chunk+'/cw-kit.mjs'));
  assert.deepEqual(street.origin,b5.origin);assert.equal(A,b5.angle);
  assert.deepEqual(old.cameraSet,control.views);
  const {draws:entries}=control;
  // B10 already changed the old solid landing into an accessible ground
  // storey. Its exact upper surface carries the B7 landing and railing.
  const ids=new Set();let slab;
  for(const q of b5.boxes){
    const linen=q.id==='landing',centre=middle(footprint(q)),bottom=linen?3.3:q.y;
    const matches=entries.filter(d=>d.mesh==='box'&&Math.abs(d.y-10-(q.h+bottom)/2)<1e-6&&distance(local(d.x,d.z),centre)<1e-6);
    assert.equal(matches.length,1,q.id);
    const d=matches[0],[,y,,a,b,h,l]=row(control,d);
    assert(Math.abs(y-10-bottom)<1e-7&&Math.abs(a-A)<1e-10&&Math.abs(b-q.u1+q.u0)<1e-6&&Math.abs(l-q.v1+q.v0)<1e-6&&Math.abs(h-q.h+bottom)<1e-6);
    if(linen)slab=d;
    ids.add(d.first);
  }
  assert(slab&&ids.size===160);
  const kept=entries.filter(d=>!ids.has(d.first)),m=basis({...control,draws:entries.filter(d=>!ids.has(d.first)||d===slab)},atlas,new Set());
  inherit(m,control)();
  const obstacles=m.retained.map(q=>{
    const p=q.p.map(([x,z])=>local(x,z));return {...q,p,lim:ext(p)};
  }).filter(q=>!apart(q.lim,[[-50,50],[-25,165]]));
  const measured={tests:0,faults:[]};
  const check=(index,q)=>{
    const p=footprint(q),lim=ext(p);
    assert(!apart(lim,[[-50,50],[-25,165]]));
    for(const other of obstacles){
      if(apart(lim,other.lim))continue;
      const h=Math.min(q.h,other.h)-Math.max(q.y,other.y);if(h<=1e-5)continue;
      const overlap=Math.abs(area(intersect(p,other.p)));measured.tests++;
      if(overlap>1e-5)measured.faults.push({index,other:other.key,overlap,h});
    }
  };
  const views={...control.views,...t.views};
  assert.equal(Object.keys(views).length,Object.keys(control.views).length+Object.keys(t.views).length);
  const spec={draws:[],data:[],volumes:control.volumes,ground:control.ground,views,rails:t.rails,lights:t.lights};
  function put(scene,d,fix=false){
    const q=row(scene,d);
    if(fix){assert.equal(Math.fround(q[3]),Math.fround(A));q[3]=A;}
    spec.draws.push({...d,first:spec.draws.length});spec.data.push(...q);
  }
  // The native kit locates its mounts by draw index. Keep all these
  // indices, replacing the 275 obsolete context rows with campus rows.
  kept.slice(0,first).forEach(d=>put(control,d));
  let linen=-1;
  for(const d of t.draws.slice(first)){
    const i=d.first-first,q=street.boxes[i];
    if(q?.id==='landing'&&q.y===0){
      assert.equal(linen,-1);linen=d.first;put(control,slab,true);
    }else{
      if(q)check(i,q);
      put(t,d);
    }
  }
  assert(linen>0);
  kept.slice(first).forEach(d=>put(control,d));
  assert.deepEqual(measured.faults,[]);
  assert.equal(spec.draws.length,control.draws.length-160+t.draws.length-first);
  assert.equal(spec.draws.length*12,spec.data.length);
  const kits=detail(spec),ref=detail(t);
  assert.deepEqual(kits,ref);
  const surfaces=[];
  for(let i=first+street.boxes.length;i<first+street.boxes.length+10;i++){
    const d=spec.draws[i],[x,y,z,a,w,h,l]=row(spec,d),[u,v]=local(x,z);
    assert(d.mesh==='box'&&a===A&&Math.abs(y-9.988)<1e-6);
    surfaces.push({u,v,top:y+h-10,w,l});
  }
  const report={revision,removedProxies:ids.size-1,landing:{index:linen,source:slab.first,upper:3.60,underside:3.30},
    kept:kept.length+1,context:first,streetBoxes:street.boxes.length-1,checks:measured,
    groups:kits.length,faces:kits.reduce((n,k)=>n+k.faces.length,0),lights:spec.lights.length/12,surfaces,
    campusViews:Object.keys(control.views),streetViews:Object.keys(t.views)};
  return {court,spec,report};
}
export function stage(folder,court,spec,verify){
  const root=join(folder,'capital'),chunk=join(root,'src/chunk');
  const source=join(base,'src/chunk/interiors.js'),prior=read(source);
  const add=(text,mark,body)=>{assert.equal(text.split(mark).length,2);return text.replace(mark,()=>body);};
  let hook="import {detail} from './cw-kit.mjs';\n"+prior;
  hook=add(hook,'  const d=new Float32Array(w.data.length+campus.data.length);',
    '  for(const [name,faces] of Object.entries(campus.rails))campusLay(name,faces);\n'+
    '  for(const {name,faces} of detail(campus))campusLay(name,faces);\n'+
    '  const d=new Float32Array(w.data.length+campus.data.length);');
  hook=add(hook,'  w.lamps=undefined;w.lights.fill(0);w.pillars.fill(0);',
    '  w.lamps=undefined;w.lights=new Float32Array(campus.lights);w.pillars=new Float32Array(12);');
  hook=hook.replace('No retained building lamps in a model with replacement blocks.', 'Only lights attached to the imported kit remain active.');
  if(!verify){
    mkdirSync(join(root,'chunk/audit'),{recursive:true});
    for(const dir of ['src','chunk/library'])cpSync(join(base,dir),join(root,dir),{recursive:true});
    cpSync(join(base,'../drone/src'),join(folder,'drone/src'),{recursive:true});
    for(const f of ['chunk/build.mjs','chunk/drones.mjs','chunk/rooms.mjs','chunk/ui.js','chunk/ui.css','package.json'])cpSync(join(base,f),join(root,f));
    for(const [dir,p] of [[folder,src],[root,src],[join(folder,'drone'),join(src,'../drone')]]){
      const dest=join(dir,'node_modules');if(!existsSync(dest))symlinkSync(join(p,'node_modules'),dest,'dir');
    }
    writeFileSync(join(chunk,'campus-mass.json'),JSON.stringify(spec));
    writeFileSync(join(chunk,'interiors.js'),hook);
  }
  const files=['src/chunk/finish-look.js','src/chunk/rain-look.js','src/textures.js','chunk/audit/shaders.mjs',
    ...readdirSync(join(court,'src/chunk')).filter(f=>/^cw-.*\.mjs$/.test(f)).map(p=>'src/chunk/'+p)];
  for(const p of files){
    const source=join(court,p),dest=join(root,p);
    if(!verify)cpSync(source,dest);
    assert(read(dest)===read(source),p);
  }
  assert(read(join(chunk,'campus-mass.json'))===JSON.stringify(spec));
  assert(read(join(chunk,'interiors.js'))===hook);
  return root;
}
