// Reconcile independently generated integration artifacts against both
// the approved study and the same tree with the source edits backed out.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {join} from 'node:path';
const root=process.argv[2]||'/tmp/astra-b12/office';
const get=f=>fs.readFileSync(join(root,f));
const read=f=>JSON.parse(get(f+'.json'));
const proof=f=>JSON.parse(get(f+'.log').toString().split('proof ').at(-1));
const base=proof('pre/checks/solid'),counts=read('pre/checks/repeat').counts;
assert.equal(base.n,3000);
assert.equal(base.ran,10);
for(const k of ['H','through','sunk','lost','moved','skipped'])assert.equal(base[k],0,k);
for(let i=0;i<=3;i++){
  assert.deepEqual(proof('checks/solid-'+i),base);
  assert.deepEqual(read('checks/repeat-'+i).counts,counts);
}
const full=read('checks/full'),delta=read('checks/delta');
assert.deepEqual(full,read('pre/checks/full'));
assert.equal(full.length,delta.control);
assert.deepEqual(delta.jobs.map(x=>x.jobSeed),[1,2,3]);
for(const j of delta.jobs){
  assert.equal(j.records,full.length);
  assert.deepEqual([j.added,j.resolved],[[],[]]);
}
const lamps=read('lamps'),city=read('city-lamps');
assert.deepEqual(lamps.map(v=>v.seed),[0,1,2,3]);
const samples=lamps.flatMap(v=>Object.values(v.eyes));
assert.equal(samples.length,57);
for(const x of samples){assert.equal(x.approved,x.source);assert.equal(x.shift,0)}
const jobs=city.flatMap(v=>Object.values(v.job));
assert.equal(jobs.length,45);
for(const x of jobs)assert.equal(x.approved,x.corrected);
const films=[];
for(let id=1;id<=3;id++){
  const name='towers-'+id;
  const {eyes,films:marks}=read('films/'+name);
  assert.equal(Object.keys(eyes).length,4);
  assert.deepEqual(eyes,read('old/'+name).eyes);
  let covered=0;
  for(const [key,eye] of Object.entries(eyes)){
    if(key==='jobOffice')assert.ok(eye.hits>0);
    assert.equal(eye.runoffPixels+eye.multiple+eye.beforeNear,0);
    const file=name+'-'+key+'-CPU.png';
    assert.ok(get('films/'+file).equals(get('old/'+file)),file);
  }
  for(const mark of marks){
    assert.ok(mark.area>0);
    assert.equal(mark.miss+mark.border,0);
    covered+=mark.area;
  }
  films.push({id,covered,marks:marks.length,pairs:Object.keys(eyes)});
}
const routes=read('routes');
assert.equal(routes.trips,12);
assert.ok(routes.maxOffset<.31);
console.log(JSON.stringify({controlAndSeeds:[0,1,2,3],solid:base,counts,overlap:full.length,
  lamps:samples.length,city:jobs.length,films,trips:routes.trips,maxOffset:routes.maxOffset},null,2));
