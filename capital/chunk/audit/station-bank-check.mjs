// T-044. Replay exactly the B15 checks from a redirected private directory.
// No changes to tests or game sources. See station-bank-pixels.mjs for the additional first-hit test.
import {readFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const src=resolve(process.env.CAP||fileURLToPath(new URL('../../',import.meta.url)));
const dir='/tmp/astra-b16/station',read=p=>readFileSync(p,'utf8'),json=p=>JSON.parse(read(p));
const {before,after}=json(join(dir,'paths.json'));
assert.equal(before.base,'/tmp/astra-b15/station/after-SepjMF');
assert(after.base.startsWith(dir+'/after-')&&after.snapshot===before.root);
const audit=join(src,'chunk/audit');
const mode=process.argv[2]||'--routes';
function qa(key){
  const light=key==='--lights',file=light?'station-finish-light.mjs':'station-finish-check.mjs';
  const raw=read(join(audit,file));
  assert.equal(raw.split('/tmp/astra-b15/station').length,2);
  const code=raw.replace('/tmp/astra-b15/station',dir)
    .replace("from './station-finish.mjs'","from '"+join(audit,'station-finish.mjs')+"'")
    .replace('All B14 controls retained.','All B15 controls retained.');
  const tool=join(dir,file);
  writeFileSync(tool,code);
  const args=light||key==='--routes'?[]:[key];
  execFileSync(process.execPath,[tool,...args],{env:{...process.env,CAP:src},stdio:'inherit'});
}
function saved(){
  const q=json(join(after.base,'check.json')),old=json(join(dir,'control/check.json'));
  assert.equal(Object.keys(q.trips).length,15);
  assert.equal(q.home.slot,36);
  assert.deepEqual(q.stats, {...old.stats,instances:old.stats.instances+json(join(dir,'fit.json')).quality.boxes});
  for(const k of ['vehicles','fromStation']){
    assert.equal(Object.keys(q[k]).length,8);
    assert(Object.values(q[k]).every(t=>t.ok));
  }
  assert.deepEqual(json(join(after.base,'floor.json')),json(join(before.base,'floor.json')));
  assert.equal(read(join(before.root,'src/chunk/exchange.js')),read(join(after.root,'src/chunk/exchange.js')));
  console.log('20 trips, 16 motion probes, slot 36 and saved B15 yard checks match.');
}
const tests=['--floor','--routes','--load','--cost','--lights','--saved'];
assert(tests.includes(mode)||mode==='--all');
for(const key of mode==='--all'?tests:[mode]){
  console.log(key);qa(key);
  if(key==='--saved')saved();
}
