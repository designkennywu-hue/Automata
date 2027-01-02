// From capital, after staging the City source and office study.
// Compare sorted, individual overlap records as well as the totals. A
// different city baseline must not be blamed on a newly activated room.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const dir='/tmp/astra-b10/city/',quick=dir+'checks/',out=new URL('../shots/city/B10-jobs/',import.meta.url);
const get=p=>JSON.parse(readFileSync(p)),image=(d,n)=>readFileSync(d+'/'+n);
const archived=(group,stem)=>get(new URL('../shots/'+group+'/'+stem+'.json',import.meta.url));
const oldCity=stem=>archived('city/B9-jobs','city-'+stem),newCity=stem=>archived('city/B10-jobs',stem);
const result={city:{pictures:{},scans:{},films:0,probes:0},office:{}};
const before=get(quick+'before-overlaps.json'),after=get(quick+'after-overlaps.json'),trial=get(quick+'trial-overlaps.json');
assert.deepEqual(before,after);
const count=(a,b)=>{const copy=[...b];return a.filter(r=>{const i=copy.indexOf(r);if(i<0)return true;copy.splice(i,1);return false}).map(q=>JSON.parse(q))};
const city=result.city;
city.controls={b9:trial.length,b10Before:before.length,b10After:after.length,preexistingAdded:count(before,trial),preexistingRemoved:count(trial,before)};
const past=oldCity('delta'),next=newCity('delta');
const ref=get(quick+'repeat-0.json');
city.repeat=ref.counts;
const digest=file=>createHash('sha256').update(file).digest('hex');
function pictures(place,folder,group){
 for(const eye of group){
  const file=folder+'-'+eye+'-CPU.png',a=image('/tmp/astra-b9/films',file),b=image(dir+'films',file);
  assert(a.equals(b),file);
  place[file]=digest(b);
 }
}
for(let i=0;i<=3;i++){
 const log=readFileSync(quick+'solid-'+i+'.log','utf8'),scan=JSON.parse(log.split('proof ')[1]);
 assert(log.startsWith('pass city:')&&scan.n===3000&&!scan.H&&!scan.G&&!scan.through&&!scan.lost&&!scan.skipped);
 assert.equal(scan.ran,10);
 city.scans[i]=scan;
 const repeat=get(quick+'repeat-'+i+'.json');assert.deepEqual(repeat.counts,ref.counts);
 if(i===0)continue;
 const a=past.jobs[i-1],b=next.jobs[i-1];
 assert.deepEqual(a.added,b.added);assert.deepEqual(a.resolved,b.resolved);
 assert.equal(a.records-past.control,b.records-next.control);
 const A=oldCity(i),B=newCity('city-'+i);
 for(const eye of Object.keys(A.eyes))for(const k of ['eye','yaw','pitch','fov','near','hits','multiple','runoffPixels'])
   assert.deepEqual(A.eyes[eye][k],B.eyes[eye][k]);
 pictures(city.pictures,'city-'+i,Object.keys(A.eyes));
 assert.equal(A.films.length,B.films.length);
 for(const [j,f] of B.films.entries()){
  assert(f.area&&!f.miss&&!f.border);city.probes+=f.area;city.films++;
  for(const k of ['area','types','uvw','lamp','coating','angle'])assert.deepEqual(A.films[j][k],f[k]);
 }
}
const r1=oldCity('routes'),r2=newCity('routes');
for(const key of ['trips','views','maxOffset'])assert.deepEqual(r1[key],r2[key]);
city.background=r2.runs[0].cost.map(({view,triangles,calls},j)=>({
 view,triangles:triangles-r1.runs[0].cost[j].triangles,calls:calls-r1.runs[0].cost[j].calls
}));
for(const [i,q] of r2.runs.entries()){
  const before=r1.runs[i];
  assert.deepEqual(q.cost,before.cost.map(({view,triangles,calls},j)=>({
    view,triangles:triangles+city.background[j].triangles,calls:calls+city.background[j].calls
  })));
  assert.equal(q.copies-r2.runs[0].copies,before.copies-r1.runs[0].copies);
}
city.trips=r2.trips;
const office=result.office;
const o1=archived('towers/B9-jobs','towers-3'),o2=archived('towers/B10','towers-3');
for(const key of Object.keys(o1.eyes))for(const k of ['eye','pitch','yaw','fov'])assert.deepEqual(o1.eyes[key][k],o2.eyes[key][k]);
office.probes=0;
for(const [i,m] of o2.films.entries()){
 assert(!m.miss&&!m.border&&m.area);office.probes+=m.area;
 if(m.coating===2){
   office.islands=m.eyes.boardroom.components;assert(office.islands[0].ratio>=3&&office.islands.length===4);
 }else assert.deepEqual(m,o1.films[i]);
}
assert.deepEqual(archived('towers/B9-jobs','towers-delta'),archived('towers/B10','office-delta'));
assert.deepEqual(archived('towers/B9-jobs','towers-routes'),archived('towers/B10','towers-routes'));
assert(image('/tmp/astra-b9/films','towers-3-jobOffice-CPU.png').equals(image('/tmp/astra-b10/films','towers-3-jobOffice-CPU.png')));
console.log('Unchanged City pairs',Object.keys(city.pictures).length,city.films,city.probes,city.trips,office.probes);
writeFileSync(new URL('checks.json',out),JSON.stringify(result,null,2)+'\n');
