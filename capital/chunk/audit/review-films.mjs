// Compare the archived CPU studies, not either study's built page.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const home=new URL('../../',import.meta.url);
const read=p=>readFileSync(new URL(p,home));
const get=p=>JSON.parse(read(p+'.json'));
// This comparison belongs to the reviewed B9 shader. Later trials can change it.
const digest='7563a3a674e3ec449653511042411f23d83bf5367842fc080657d3a169fc9bc4';
let area=0,n=0,unchanged=0,trips=0;
const changed=[],coats=[];
for(const name of ['city','towers']){
  const base='chunk/shots/'+name+'/',old=base+(name==='city'?'B8-party/':'B8/'),latest=base+'B9-jobs/';
  const files=(suffix)=>[old,latest].map(d=>get(d+name+'-'+suffix));
  const [before,after]=files('routes');
  for(const field of ['views','trips','maxOffset'])assert.deepEqual(before[field],after[field]);
  trips+=after.trips;
  const [prev,next]=files('delta');
  assert.deepEqual(prev,next);
  for(const k of [1,2,3]){
    const [a,b]=files(k);
    assert.equal(b.stageShader,digest);
    assert.equal(a.films.length,b.films.length);
    for(const [i,m] of b.films.entries()){
      const oldFilm=a.films[i];
      for(const field of ['area','miss','border','uvw','angle','carpet','lamp','types'])assert.deepEqual(m[field],oldFilm[field]);
      assert(m.area&&m.miss===0&&m.border===0);
      for(const eye of b.primary)assert.equal(m.eyes[eye]?.pixels,oldFilm.eyes[eye]?.pixels);
      area+=m.area;n++;
      if(m.coating)coats.push([name,k,i,m.coating]);
    }
    for(const v of b.primary){
      for(const field of ['eye','yaw','pitch','fov','near'])assert.deepEqual(a.eyes[v][field],b.eyes[v][field]);
      const stem=name+'-'+k+'-'+v+'-CPU.png';
      const [p,q]=[8,9].map(i=>readFileSync('/tmp/astra-b'+i+'/films/'+stem));
      if(p.equals(q)){unchanged++;continue}
      assert(q.equals(read(latest+stem)));
      changed.push(stem.slice(0,-8));
    }
  }
}
assert.deepEqual(coats,[['city',1,7,1],['towers',3,0,2]]);
assert.deepEqual(changed,['city-1-jobPartyKitchen','city-1-jobPartyLoggia','city-3-jobKitchen','towers-3-boardroom']);
assert.equal(trips,51);assert.equal(n,50);assert.equal(area,519186);
console.log({area,n,trips,unchanged,changed});
