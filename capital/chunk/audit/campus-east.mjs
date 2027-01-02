// T-018 2c, second private study on the B10 west campus. From capital:
// node chunk/audit/campus-east.mjs --pages
// node chunk/audit/campus-east.mjs --verify
// Writes only to /tmp/astra-b11/campus. No browser or game-source changes.
import {readFileSync,writeFileSync,mkdirSync,copyFileSync,cpSync,existsSync,symlinkSync,lstatSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {removeWestFixtures,reviseWest} from './campus-east-west.mjs';
import {change09,attempt,record,landingCheck} from './campus-east-home.mjs';
import {basis,holds,distance,edges,dot,sub} from './campus-west-mesh.mjs';
import {measure} from './campus-west-check.mjs';
import {eastPlan,easternBlocks,newRoutes,surface} from './campus-east-plan.mjs';
import {inherit,compare,cameras,ranges,passages,testRoutes} from './campus-east-check.mjs';
const src=fileURLToPath(new URL('../../',import.meta.url)),out='/tmp/astra-b11/campus';
const b10='/tmp/astra-b10/campus',prior=b10+'/after/capital',atlasPath='/tmp/astra-b9/campus/atlas.json';
const flag=k=>process.argv.includes('--'+k),verify=flag('verify'),pages=flag('pages');
if(verify||pages)assert(!flag('fast')&&!flag('math'));
assert(!verify||!pages);
mkdirSync(out,{recursive:true});process.env.TMPDIR=out;
const read=p=>JSON.parse(readFileSync(p,'utf8')),data=p=>read(join(src,p));
const write=(name,d)=>writeFileSync(join(out,name+'.json'),JSON.stringify(d,null,2)+'\n');
const west=read(b10+'/checks.json'),base=read(prior+'/src/chunk/campus-mass.json'),atlas=read(atlasPath);
assert.deepEqual(west.cameraSet,base.views);assert.equal(Object.keys(west.trips).length,34);
assert.deepEqual(west.paths,data('chunk/shots/city/B10-west/checks.json').paths);
const proposed=structuredClone(base),change=change09(proposed);
const saved09=join(src,'chunk/shots/city/B11-west/09.json');
if(flag('try09')){
  assert(!existsSync(saved09)&&!existsSync(join(out,'09.json')),'Read the recorded 09 trial instead of repeating it');
  process.env.ROOT=stage(join(out,'stair'),proposed);
  const {load}=await import('./load.mjs?eastStair');
  await attempt(await load('city',8),west.parked.home09.route,change,out);
  process.exit();
}
if(!existsSync(join(out,'09.json'))&&existsSync(saved09))copyFileSync(saved09,join(out,'09.json'));
const home=record(out,west.parked.home09.route,change);
if(existsSync(saved09))assert.deepEqual(home,read(saved09));
const density=data('research/campus-density.json'),{survey}=data('research/court-refits.json');
const sites=density.blocks.filter(b=>[36,40,43].includes(b.id));
assert.deepEqual(sites.map(b=>b.id),[36,40,43]);
const plan=eastPlan(survey,data('research/district-options.json')[0].north[1].roads[1]);
const retained=sites.flatMap(b=>b.buildings.map(q=>q.keep).filter(Number.isInteger));
const east=survey.lanes.slice(10).filter(id=>id!==2121);
const omit=new Set([...sites.flatMap(b=>b.old.filter(id=>!retained.includes(id))),...east,2107,2109,1974]);
assert.equal(omit.size,64);assert(!west.dropped.some(id=>omit.has(id)));
const ten=density.blocks.find(b=>b.id===10),removals=removeWestFixtures(proposed,ten,west);
const before=basis(base,atlas,new Set()),after=basis(proposed,atlas,omit);
inherit(before,base)();assert.deepEqual(before.state,base);
const finish=inherit(after,proposed);
const structures=easternBlocks(after,sites,atlas,plan);
const routes=newRoutes(plan,sites,west.paths),paths={...west.paths,...routes};
assert.equal(Object.keys(paths).length,Object.keys(west.paths).length+Object.keys(routes).length);
const views=cameras(base.views,plan,paths);
const westAdditions={...west.paths},westFix=reviseWest(after,atlas,ten,westAdditions,views);finish();
const extra=Object.fromEntries(Object.entries(westAdditions).filter(([name])=>!west.paths[name]));
Object.assign(paths,extra);
after.state.ground=surface(base.ground,plan,west,routes);
before.state.views=after.state.views=views;
const permits=sites.flatMap(b=>b.doors.map(d=>{
  const box=b.buildings[d.host];assert(holds(box.p,...d.p));
  const hits=after.retained.concat(after.pieces).filter(q=>q.y<.01&&edges(q.p).every(e=>dot(sub(d.p,e.a),e.in)>-1e-7));
  assert.equal(hits.length,1,'Address '+d.id);
  return {id:d.id,site:b.id,p:d.p,host:box.label,model:hits[0].key};
}));
const report={removals,westFix,origin:west.origin,angle:west.angle,home,parked:west.parked,
  blocks:sites.map(({id,oldM3,newM3})=>({id,oldM3,newM3})),allSix:density.total,
  cameraSet:views,paths,dropped:after.dropped,retainedLeases:permits,
  junctions:{north:plan.n,south:plan.s,metres:plan.f.d,walk:2.2,drive:3.4,width:6,plotIDs:east},
  structures,coverage:[base.ground.coverage,after.state.ground.coverage]};
for(const [name,m] of Object.entries({before,after})){
  report[name]=compare(m,views,plan);
  console.log(name,report[name]);
}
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
for(const [name,m] of Object.entries({before,after})){
  if(name==='before'&&flag('fast'))continue;
  const folder=join(out,name),root=verify?join(folder,'capital'):stage(folder,m.state);
  assert(readFileSync(join(root,'src/chunk/campus-mass.json'),'utf8')===JSON.stringify(m.state),'Staged volumes differ');
  assert(readFileSync(join(root,'src/chunk/interiors.js'),'utf8')===readFileSync(join(prior,'src/chunk/interiors.js'),'utf8'),'B10 hook drift');
  process.env.ROOT=root;
  const {load}=await import('./load.mjs?campusEast='+name),snap=await load('city',8);
  Object.assign(report[name],ranges(snap,m.state,atlas));
  if(name==='after'){
    const [X,Z]=west.origin,C=Math.cos(west.angle),S=Math.sin(west.angle),world=([u,v])=>[X+C*u+S*v,Z-S*u+C*v];
    assert.deepEqual(landingCheck(snap),home.circles);
    report.measured=passages(snap,routes,views);
    report.trips=await testRoutes(snap,flag('fast')?{...routes,...extra}:paths);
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
for(const key of ['cupViaSouth','cupViaNorth'])assert(distance(report.trips[key].turnPoint,west.paths.shop29.at(-1))+.42<.91);
if(!flag('fast')){
  assert.deepEqual(report.west.counts,west.measured.counts);assert.equal(report.west.blocked.length,0);
  for(const [key,t] of Object.entries(west.trips)){
    const q=report.trips[key];
    assert(Math.abs(t.turnHeight-q.turnHeight)<.002&&Math.abs(t.rise-q.rise)<.002&&Math.abs(t.metres-q.metres)<.001,key);
  }
}
console.log(Object.keys(report.trips).length,'round trips',Object.values(report.trips).reduce((n,q)=>n+q.metres*2,0),'m');
