// B11 regression checks from the private job builds. For actual GPU
// illumination, compare the named live views as well as these uploads.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
const city='/tmp/astra-b11/city/',office='/tmp/astra-b11/office/';
const out=new URL('../shots/city/B11-jobs/',import.meta.url);
const read=f=>readFileSync(f,'utf8'),json=f=>JSON.parse(read(f));
const same=(a,b)=>assert(readFileSync(a).equals(readFileSync(b)),a);
const log={lights:{matched:0,protected:0,moves:0},pairs:0,scans:[],office:{}};
for(const row of json(city+'lamps.json')){
  log.lights.moves+=row.moves;
  for(const shot of Object.values(row.job)){
    assert.notEqual(shot.b10,shot.approved);assert.equal(shot.approved,shot.corrected);
    log.lights.matched++;
  }
  log.lights.protected+=Object.keys(row.street).length;
}
assert.deepEqual(log.lights,{matched:45,protected:40,moves:155});
for(const f of readdirSync(city+'films'))if(f.endsWith('-CPU.png')){
  same(city+'films/'+f,'/tmp/astra-b9/films/'+f);log.pairs++;
}
assert.equal(log.pairs,30);
for(let i=0;i<=3;i++){
  const prefix=city+'checks/';
  const data=read(prefix+'solid-'+i+'.log');
  const scan=JSON.parse(data.split('proof ')[1]);
  assert(data.startsWith('pass city:')&&scan.n===3000&&scan.ran===10&&!scan.skipped);
  assert.deepEqual(scan,JSON.parse(read('/tmp/astra-b10/city/checks/solid-'+i+'.log').split('proof ')[1]));
  assert.deepEqual(json(prefix+'repeat-'+i+'.json').counts,json('/tmp/astra-b10/city/checks/repeat-'+i+'.json').counts);
  log.scans.push(scan);
}
for(const [b,dir] of [['city',city],['towers',office]]){
  const previous='../shots/'+b+'/B10'+(b==='city'?'-jobs/':'/');
  const report=json(dir+'routes.json'),delta=json(dir+(b==='city'?'checks/':'')+'delta.json');
  assert.deepEqual(delta,json(new URL(previous+(b==='city'?'delta':'office-delta')+'.json',import.meta.url)));
  const old=json(new URL(previous+(b==='city'?'routes':'towers-routes')+'.json',import.meta.url));
  for(const k of ['trips','views','maxOffset'])assert.deepEqual(report[k],old[k]);
  for(const [j,test] of report.runs.entries())assert.deepEqual(test.cost,old.runs[j].cost);
  log[b+'Trips']=report.trips;
}
const main='towers-3',file=main+'.json',old=json('/tmp/astra-b10/films/'+file),now=json(office+'films/'+file);
assert.equal(now.films.length,6);
let samples=0;
for(const [i,m] of now.films.entries()){
  const prev=old.films[i+1];
  for(const k of ['angle','area','uvw','carpet','coating','lamp','tally','miss','border','types','type','uvRoundTripError'])
    assert.deepEqual(m[k],prev[k],i+' '+k);
  assert(!m.miss&&!m.border);samples+=m.area;
}
for(const key of ['jobOffice','pantry']){
  const name=main+'-'+key+'-CPU.png';same(office+'films/'+name,'/tmp/astra-b10/films/'+name);
}
const hooks='towers-hooks.json',then=json(new URL('../shots/towers/B10/'+hooks,import.meta.url));
const items=then.variants[2].rooms[0].items;
const at=items.findIndex(o=>o.id==='table-water');assert(at>=0);
items.splice(at,1);
assert.deepEqual(json(office+'capital/src/chunk/'+hooks),then);
log.office={samples,retained:now.films.length,removed:'table-water'};
writeFileSync(new URL('checks.json',out),JSON.stringify(log,null,2)+'\n');
console.log(log.lights,log.pairs,log.office,log.scans.map(x=>x.sunk));
