// Adversarial guard + literal solids and motion loops. No GPU activity.
import assert from 'node:assert/strict';
import {ids,read,control,trial,dir,hold} from './idle-fleet-base.mjs';
import {parkedFleet} from './idle-fleet-ranges.mjs';
function fixture(change){
  const data=new Float32Array(12*40),draws=[],parts=[],meshes={};
  for(const kind of [...ids,'loose1','rider1'])for(const i of [0,1]){
    const name='drone-'+kind+'-'+i,first=2+draws.length;
    draws.push({mesh:name,count:1,first});
    parts.push({name,part:i,kind});
    meshes[name]={first:first*30,count:30};
    data.set([0,-900,0,0,.01,.01,.01,16,0,0,0,1],12*first);
  }
  draws.push({mesh:'dronestreak',count:4,first:30});meshes.dronestreak={first:900,count:3};
  const w={data,draws},f={w,draws,data,parts,meshes};
  change?.(f);
  const g=parkedFleet(w,draws,parts,meshes,ids);
  return {...f,g,hidden:()=>draws.filter(d=>g.skip(d)).length};
}
export function controls(){
  for(const tamper of [
    f=>f.draws.pop()&&f.draws.shift(), f=>f.draws[0].count++, f=>f.parts.splice(6,2), f=>f.data[25]++,
    f=>f.draws[8].live=0, f=>f.draws[21].back=0, f=>f.draws.at(-1).first=10, f=>f.draws.push({...f.draws[8]})
  ])assert.throws(()=>fixture(tamper),/Unrecognised fleet/);
  for(const change of [
    f=>f.draws[1].live=0, f=>f.draws[0].back=0, f=>f.draws[1].live=1,
    f=>f.draws[1].first++, f=>f.data[25]=4, f=>f.g.write(1,13), f=>f.g.write(2,1),
    f=>f.g.skin([f.parts[0].name]),f=>f.meshes[f.parts[1].name].count++,
    f=>f.g.begin('scout'), f=>f.draws[1].mesh='other'
  ]){
    const f=fixture();assert.equal(f.hidden(),24);
    f.g.enabled=false;change(f);assert.equal(f.hidden(),0);
    f.g.begin();f.g.enabled=true;
    assert.equal(f.hidden(),22);assert(!f.g.skip(f.draws[0])&&!f.g.skip(f.draws[1]));
    f.draws[0].back=f.draws[1].live=undefined;
    f.g.begin();assert.equal(f.hidden(),22);
  }
  for(const change of [f=>f.g.write(NaN,1),f=>f.g.skin(null),f=>f.w.data=f.data.slice(),f=>f.g.begin('???')]){
    const f=fixture();change(f);f.g.begin();
    assert(f.g.invalid);assert.equal(f.hidden(),0);
  }
  const f=fixture();
  assert(!f.g.skip({...f.draws[2]}));
  f.g.write(0,24);f.g.write(26,4);f.g.skin(['drone-loose1-0']);assert.equal(f.hidden(),24);
  f.g.write(3,13);assert.equal(f.hidden(),20);
  return '8 bad manifests, 11 retirements while off, 4 fail-open cases, cross-owner, non-owner and boundary writes';
}
function submitted(path,f){
  const engine=read(path+'/capital/src/engine.js');
  const solids=engine.slice(engine.indexOf('const solids = '),engine.indexOf('    for (const k of redo'));
  const motion=engine.split("p.setIndexBuffer(ib, 'uint32'); ").find(s=>s.startsWith('for (const d of own)')).split(' p.end();')[0];
  const run=new Function('draws','MESH','idle',`
    const inView=()=>true,plain=()=>false,vb=0,ib=0,fx=true,own=draws.filter(d=>d.mesh.startsWith('drone-'));
    let batches=0,drawn=0,pass;
    const calls={},p={setVertexBuffer(){},setIndexBuffer(){},drawIndexed(...a){calls[pass].push(a)}};
    ${solids}
    for(pass of ['eye','near','far','bounce']){
      calls[pass]=[];solids(p,[],pass==='eye'?110:60,inView);
    }
    pass='motion';calls.motion=[];${motion}
    return calls`);
  return run(f.draws,f.meshes,f.g);
}
export function loops(){
  const f=fixture();
  f.draws[0].live=1;f.draws[1].live=0;f.draws[1].back=0;
  f.g.begin('scout');f.g.enabled=false;
  const ref=submitted(control,f);
  assert.deepEqual(submitted(trial,f),ref);
  f.g.enabled=true;
  const on=submitted(trial,f);
  for(const pass of Object.keys(ref)){
    const rows=ref[pass].filter(a=>a[4]<4||a[4]>=26);
    assert.equal(rows.length,ref[pass].length-22);assert.deepEqual(on[pass],rows);
    assert(rows.some(a=>a[4]===2)&&!rows.some(a=>a[4]===3)&&rows.some(a=>a[4]===26));
  }
  for(const kind of ids)f.g.begin(kind);
  assert.deepEqual(submitted(trial,f),ref);
  const a=JSON.parse(read(dir+'/guarded.json')),b=JSON.parse(read(dir+'/survey.json'));
  for(const k of ['ranges','writes'])assert.deepEqual(a[k],b[k]);
  // Fine replacement is time-sliced by harm.work. Its frame may differ
  // across CPU loads. Every completed upload must name an active owner.
  for(const v of [a,b])for(const s of v.skins)
    assert(Object.keys(v.stages[s.frame].visible).some(k=>ids.includes(k)&&v.ranges[k].count===s.count));
  for(const [i,{skins,...r}] of a.stages.entries()){
    const {skins:count,...expected}=b.stages[i];
    assert.deepEqual({...r,effect:r.effect.map(Boolean),skips:[]},{...expected,effect:expected.effect.map(Boolean)});
  }
  return '5 private loops vs control, off/on/retired with live-zero, accessory and partial write checks';
}
if(process.argv[1]?.endsWith('idle-fleet-test.mjs')){
  console.log(controls());
  if(!process.argv.includes('--light')){hold();console.log(loops())}
}
