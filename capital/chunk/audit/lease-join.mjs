// T-040 / City seed 8. Read frozen pages' source trees, never edit them.
// node chunk/audit/lease-join.mjs lamp
// node chunk/audit/lease-join.mjs join /path/to/approved/arcade
import {readFileSync,writeFileSync,cpSync,mkdirSync,symlinkSync,existsSync,statSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {furnish} from './lease-fit-shops.mjs';

const [mode,target]=process.argv.slice(2);
assert(mode==='lamp'||(mode==='join'&&target&&!target.startsWith('-')),'Supply lamp or join + staged T-038 directory');
const out='/tmp/astra-b14/shops',b13=resolve(process.env.LEASE_SOURCE??'/tmp/astra-b13/shops');
const read=f=>readFileSync(f,'utf8'),json=f=>JSON.parse(read(f)),save=(f,x)=>writeFileSync(f,JSON.stringify(x,null,2)+'\n');
const survey=json('chunk/shots/city/B7/survey.json'),plan=json('research/lease-edge.json');
const {origin:[X,Z],angle:A}=survey,c=Math.cos(A),s=Math.sin(A),at=(u,v)=>[X+c*u+s*v,Z-s*u+c*v];
const original=json(b13+'/after/capital/src/chunk/trial.json');
const old=json(b13+'/before/capital/src/chunk/trial.json'),prior=json(b13+'/changes.json');
const shots=Object.fromEntries(Object.entries(original.views).filter(([name])=>name.startsWith('fit')));
assert.equal(Object.keys(shots).length,18);
const lamps=prior.lights;
assert.deepEqual(original.lights,old.lights.concat(lamps.flat()));
// The three repair lights and rear order pass keep their existing records.
// All five front-room sources point down from existing fixture locations.
// A half-angle skirt gives the vertical panels some spill while preserving
// the shadowed break under the wall. No emissive or colour changes.
const rim=(name,u,h,v,r,p,soft,cut)=>{
  const [x,z]=at(u,v);
  return {name,u,h,v,light:[x,10+h,z,r,p,.595*p,.286*p,soft,0,-1,0,cut]};
};
const accents=[
  rim('Handoff west',6.260,2.385,3.60,4.30,10.35,.80,-.24),
  rim('Handoff east',6.955,2.385,3.60,3.91,8.80,.80,-.24),
  rim('Dining soffit',4.04,2.385,2.79,4.59,12.80,.82,-.22),
  rim('Range left',5.33,2.002,5.535,2.56,3.01,.68,-.32),
  rim('Range right',6.47,2.002,5.535,2.47,2.75,.68,-.32)
];
const warm=accents.map(r=>r.light).concat(lamps.slice(1));
const source=mode==='lamp'?b13+'/after':resolve(target);
assert(!source.startsWith(out+'/'));
const file=mode==='lamp'?'trial.json':'campus-mass.json';
const base=json(source+'/capital/src/chunk/'+file);
const row=(q,i)=>q.data.slice(12*i,12*i+12);
const report={mode,source,file,accents,originalLamps:lamps,lights:warm,shots};
for(const kind of mode==='lamp'?['lamp']:['before','after']){
  const folder=join(out,kind),root=join(folder,'capital'),chunk=join(root,'src/chunk');
  mkdirSync(root,{recursive:true});
  for(const k of ['src','chunk','package.json'])cpSync(join(source,'capital',k),join(root,k),{recursive:true});
  // Copy the staged drone sources as well so that the candidate never writes
  // a build or a linked source through a symlink to the approved pages.
  cpSync(join(source,'drone/src'),join(folder,'drone/src'),{recursive:true});
  for(const k of ['','capital','drone']){
    const l=join(folder,k,'node_modules');
    if(!existsSync(l))symlinkSync(resolve('node_modules'),l,'dir');
  }
  const q=structuredClone(base);
  if(mode==='lamp'){
    q.lights=old.lights.concat(warm.flat());
    assert.deepEqual({...q,lights:original.lights},original);
    report.changes=prior;
  }else{
    for(const k of Object.keys(shots))assert(!Object.hasOwn(q.views,k),'Camera conflict '+k);
    Object.assign(q.views,shots);
    if(kind==='after'){
      assert.equal(q.draws[5110].mesh,'landCampus_asphalt');
      assert.equal(q.data[5110*12+11],-5);
      const {detail}=await import(pathToFileURL(join(chunk,'cw-kit.mjs')));
      const packed=detail(q),slots=[];
      for(const i of prior.modified){
        assert.deepEqual(row(q,i).slice(0,7),row(old,i).slice(0,7),'Host changed '+i);
        assert.deepEqual(q.draws[i],old.draws[i]);
      }
      // Mapped lettering is a different layer from the six material strips.
      // The isolated court has no breakfast tenant. Refuse to overwrite an
      // existing use of any of the shop cells on this private page.
      for(const d of q.draws){
        const [, , , , , , ,material, , , ,cell]=row(q,d.first);
        assert(!(material===71&&[36,52,63].includes(cell)),'Existing sign linked to '+cell);
      }
      const changes=furnish(q,survey,plan,at,slots);
      assert.deepEqual(detail(q),packed,'Changed packed foliage or sign geometry');
      assert.deepEqual(slots,[36,52,63,63]);
      assert.deepEqual(changes.modified,prior.modified);
      assert.deepEqual(changes.lights,lamps);
      assert.equal(changes.added,prior.added);
      for(const i of changes.modified)assert.deepEqual(row(q,i),row(original,i));
      assert.deepEqual(q.data.slice(base.data.length),original.data.slice(old.data.length));
      assert.deepEqual(q.draws.slice(changes.base).map(d=>({...d,first:d.first-changes.base+prior.base})),original.draws.slice(prior.base));
      q.lights=base.lights.concat(warm.flat());
      for(const [i,d] of base.draws.entries())if(!changes.modified.includes(i)){
        assert.deepEqual(d,q.draws[i]);
        assert.deepEqual(row(q,i),row(base,i));
      }
      assert.deepEqual(q.ground,base.ground);
      assert.deepEqual(q.volumes,base.volumes);
      for(const [key,faces] of Object.entries(base.rails))assert.deepEqual(q.rails[key],faces);
      assert.deepEqual(row(q,5110),row(base,5110));
      report.asphalt={first:5110,record:row(q,5110),triangles:q.ground.patches.asphalt.length};
      const signs=join(chunk,'room-signs.js'),text=read(signs);
      const key="if(world?.breakfastShop)lane[31]='永昌早點';";
      assert.equal(text.split(key).length,2);
      writeFileSync(signs,text.replace(key,'// Private page uses native REPAIRS panel in cell 63.'));
      changes.lights=warm;
      report.changes=changes;
      save(join(out,'changes.json'),changes);
    }
  }
  assert.equal(q.data.length,12*q.draws.length);
  assert(q.draws.every((d,i)=>d.first===i&&d.count===1));
  assert(q.lights.every(Number.isFinite)&&q.lights.length%12===0);
  const materialCounts={};
  for(const [i] of q.draws.entries()){
    const m=q.data[12*i+11];
    if(Number.isInteger(m)&&m<0)materialCounts[m]=(materialCounts[m]??0)+1;
  }
  assert(materialCounts[-5]&&materialCounts[-3],'Missing asphalt or plaster');
  for(const f of ['src/textures.js','src/chunk/finish-look.js','src/chunk/rain-look.js'])
    assert.equal(read(join(root,f)),read(join(source,'capital',f)));
  writeFileSync(join(chunk,file),JSON.stringify(q));
  const log={draws:q.draws.length,lights:q.lights.length/12,eyes:Object.keys(q.views).length,materialCounts};
  report[kind]=log;
  if(kind!=='before'&&!process.argv.includes('--source-only')){
    execFileSync(process.execPath,['chunk/build.mjs','city',folder],{cwd:root,stdio:'inherit'});
    execFileSync(process.execPath,['chunk/audit/check-study.mjs',folder,'court'],{stdio:'inherit'});
    log.bytes=statSync(join(folder,'city.html')).size;
  }
  if(process.argv.includes('--cpu'))execFileSync(process.execPath,['chunk/audit/geometry.mjs','city',join(folder,'cpu'),
    ...Object.keys(shots).filter(k=>!k.includes('-')),'diner','courtNorth','kitMid','size=960x540','seed=8'],
    {env:{...process.env,ROOT:root},stdio:'inherit'});
  console.log(kind,JSON.stringify(log));
}
save(join(out,mode+'.json'),report);
