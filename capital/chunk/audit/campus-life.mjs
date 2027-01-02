// T-018 B12. Reissue only the isolated B11 massing page in /tmp.
// From capital: node chunk/audit/campus-life.mjs --pages  (or --verify)
import {readFileSync,writeFileSync,mkdirSync,copyFileSync,cpSync,existsSync,symlinkSync,lstatSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {landingCheck} from './campus-east-home.mjs';
import {basis,area,distance,edges,dot,sub,ext,intersect,segment} from './campus-west-mesh.mjs';
import {measure} from './campus-west-check.mjs';
import {eastPlan} from './campus-east-plan.mjs';
import {compare,ranges,passages,testRoutes} from './campus-east-check.mjs';
import {sites,releaseMarket,row,yard} from './campus-life-sites.mjs';
const src=fileURLToPath(new URL('../../',import.meta.url)),out='/tmp/astra-b12/campus';
const b11='/tmp/astra-b11/campus',prior=b11+'/after/capital',atlasPath='/tmp/astra-b9/campus/atlas.json';
const flag=k=>process.argv.includes('--'+k),verify=flag('verify'),pages=flag('pages');
if(verify||pages)assert(!flag('fast')&&!flag('math'));
assert(!verify||!pages);
mkdirSync(out,{recursive:true});process.env.TMPDIR=out;
const read=p=>JSON.parse(readFileSync(p,'utf8')),data=p=>read(join(src,p));
const write=(name,d)=>writeFileSync(join(out,name+'.json'),JSON.stringify(d,null,2)+'\n');

const west=read('/tmp/astra-b10/campus/checks.json'),last=read(b11+'/checks.json'),base=read(prior+'/src/chunk/campus-mass.json'),atlas=read(atlasPath);
const {leases}=data('research/campus-register.json'),{survey}=data('research/court-refits.json'),density=data('research/campus-density.json');
const plan=eastPlan(survey,data('research/district-options.json')[0].north[1].roads[1]);
assert.deepEqual(last.cameraSet,base.views);assert.equal(Object.keys(last.trips).length,70);
assert.deepEqual(last.home,data('chunk/shots/city/B11-west/09.json'));
const views=base.views,market=density.blocks.find(q=>q.id===43);
const proposed=structuredClone(base),removals=releaseMarket(proposed,market);
const before=basis(base,atlas,new Set()),after=basis(proposed,atlas,new Set(row));
inherit(before,base)();assert.deepEqual(before.state,base);
const finish=inherit(after,proposed);
const {paths:extra,bays}=sites(after,last.paths,plan,market);
const middle=yard(after,atlas,leases,survey.regions[17],extra);
finish();
const paths={...last.paths,...extra},east=Object.fromEntries(Object.keys(last.measured.samples).map(k=>[k,last.paths[k]]));
assert.equal(Object.keys(paths).length,70+Object.keys(extra).length);
const report={removals,middle,blocks:last.blocks,allSix:density.total,bays,paths,extra:Object.keys(extra),cameraSet:views,home:last.home,parked:last.parked,
  origin:last.origin,angle:last.angle,dropped:after.dropped,junctions:last.junctions,coverage:last.coverage};
for(const [name,m] of Object.entries({before,after})){
  report[name]=compare(m,views,plan);
  console.log(name,report[name]);
}
const entry=plan.f.at(38,-1.1),u=plan.f.u;
const poster={...views.poster,x:entry[0],z:entry[1],yaw:Math.atan2(-u[0],-u[1])*180/Math.PI};
const play={state:{...after.state,views:{...views,poster}}};
report.play={poster};
report.controls=controls();
write('geometry',report);
if(flag('math'))process.exit();
function stage(folder,spec){
  const root=join(folder,'capital'),chunk=join(root,'src/chunk');
  mkdirSync(join(root,'chunk'),{recursive:true});
  cpSync(join(prior,'src'),join(root,'src'),{recursive:true});
  cpSync(join(prior,'../drone/src'),join(folder,'drone/src'),{recursive:true});
  for(const p of ['chunk/build.mjs','chunk/drones.mjs','chunk/rooms.mjs','chunk/ui.js','chunk/ui.css','package.json'])
    copyFileSync(join(prior,p),join(root,p));
  cpSync(join(prior,'chunk/library'),join(root,'chunk/library'),{recursive:true});
  for(const [dir,p] of [[folder,src],[root,src],[join(folder,'drone'),join(src,'../drone')]]){
    const dest=join(dir,'node_modules');if(!existsSync(dest))symlinkSync(join(p,'node_modules'),dest,'dir');
  }
  writeFileSync(join(chunk,'campus-mass.json'),JSON.stringify(spec));
  return root;
}

for(const [name,m] of Object.entries({before,after,play})){
  if(flag('fast')&&name!=='after')continue;
  const folder=join(out,name),root=verify?join(folder,'capital'):stage(folder,m.state);
  assert(readFileSync(join(root,'src/chunk/campus-mass.json'),'utf8')===JSON.stringify(m.state),'Staged volumes differ');
  assert(readFileSync(join(root,'src/chunk/interiors.js'),'utf8')===readFileSync(join(prior,'src/chunk/interiors.js'),'utf8'),'B11 hook drift');
  process.env.ROOT=root;
  const {load}=await import('./load.mjs?campusLife='+name),snap=await load('city',8);
  Object.assign(report[name],ranges(snap,m.state,atlas));

  if(name==='after'){
    const [X,Z]=last.origin,C=Math.cos(last.angle),S=Math.sin(last.angle),world=([u,v])=>[X+C*u+S*v,Z-S*u+C*v];
    assert.deepEqual(landingCheck(snap),last.home.circles);
    report.measured=passages(snap,{...east,...extra},views);
    report.trips=await testRoutes(snap,flag('fast')?extra:paths);
    if(!flag('fast')){
      const measured=measure(snap,density.blocks.slice(0,3),west.shops,world,west.paths,views);
      report.west={counts:measured.counts,blocked:measured.blocked};
    }
  }
  if(pages||verify){
    if(!verify)execFileSync(process.execPath,['chunk/build.mjs','city',folder],{cwd:root,stdio:'inherit'});
    const stat=lstatSync(join(folder,'city.html'));assert(stat.isFile()&&stat.size>0);
    report[name].pageBytes=stat.size;
  }
  write(verify?'verify':flag('fast')?'quick':'checks',report);
}
for(const r of [report.before,report.after]){
  assert.equal(r.eyes.length,0);
  if(r.corrections)assert(Math.max(...Object.values(r.corrections))<.025);
}
assert.equal(report.after.overlaps.length+report.after.stranded.length+report.after.strip.length,0);
assert.equal(report.measured.faults.length,0);
assert(report.measured.yard.every(t=>t.clear));
assert(report.measured.bridge.every(d=>Math.abs(d-6.4)<.002));
assert(Object.values(report.trips).every(t=>!t.failure));

if(!flag('fast')){
  assert(Math.max(...Object.values(report.play.corrections))<.025);
  assert.deepEqual(report.west,last.west);
  assert(distance(entry,[report.play.spawn.p[0],report.play.spawn.p[2]])<.001);
  assert(report.play.spawn.p[1]===11.8);
  for(const [key,t] of Object.entries(last.trips)){
    const q=report.trips[key];
    assert(Math.abs(t.turnHeight-q.turnHeight)<.002&&Math.abs(t.rise-q.rise)<.002&&Math.abs(t.metres-q.metres)<.001,key);
  }
}
console.log(Object.keys(report.trips).length,'round trips',Object.values(report.trips).reduce((n,q)=>n+q.metres*2,0),'m');

function controls(){
  const all=after.retained.concat(after.pieces);
  const tenants=density.blocks.flatMap(b=>b.doors.map(({id,p,host})=>{
    const refs=leases.filter(q=>q.lease===id);
    assert(refs.length===1&&distance(p,refs[0].point)<.0001);
    const hits=all.filter(q=>q.y<1e-6&&edges(q.p).every(e=>dot(sub(p,e.a),e.in)>-1e-7));
    assert.equal(hits.length,1,'Lease '+id);
    return {site:b.id,id,p,host:b.buildings[host].label,volume:hits[0].key};
  }));
  assert.equal(tenants.length,13);
  // Retain the B11 conservative bound of zero volume for all Stage and
  // the lowest 4.10 m of all five halls on 10. Credit only the measured
  // rear wall pieces within those first 4.10 m, then subtract the whole
  // lower portions of both market halls. No credit for other new pieces.
  const old=read(b11+'/anchors.json'),ten=density.blocks.find(b=>b.id===10);
  assert.deepEqual(density.total,old.total);
  let restored=0;
  for(const q of ten.buildings)for(const t of after.retained)if(t.y<1e-6&&t.h>=3.18&&t.h<4.10){
    const p=intersect(t.p,q.p);
    if(Math.abs(area(p))>.001)restored+=Math.abs(area(p))*t.h;
  }
  const voids=market.buildings.slice(2,4).reduce((s,q,i)=>s+area(q.p)*[4.2,3.7][i],0);
  const lower=old.lowerBound+restored-voids;
  console.log({lower,restored,voids,middle});assert(lower>old.total.oldM3);
  return {tenants,lower,restored,voids,previous:old.lowerBound};
}

// Reconstruct existing convex hulls, including B10 and B11 non-boxes.
// Give only the new irregular solids separate mesh names.
function inherit(model,base){
  for(const d of model.state.draws){
    const v=base.volumes[d.mesh];if(!v)continue;
    const [x,y,z,a,b,h,l]=model.state.data.slice(12*d.first,12*d.first+7);
    assert(a===0&&b===1&&h===1&&l===1);
    const p=v.p.map(([u,,w])=>[x+u,z+w]),top=Math.max(...v.p.map(r=>r[1]));
    model.retained.push({key:d.mesh,p,lim:ext(p),y:y-10,h:y-10+top});
  }
  assert.equal(model.state.draws.length,model.retained.length+Object.keys(base.ground.patches).length);
  const start=model.state.draws.length;
  return ()=>{
    const records={...base.volumes};
    for(const d of model.state.draws.slice(start)){
      if(d.mesh==='box')continue;
      const v=model.state.volumes[d.mesh];
      d.mesh=d.mesh.replace(/^western/,'life');
      assert(v&&!records[d.mesh]);
      records[d.mesh]=v;
    }
    model.state.volumes=records;
  };
}
