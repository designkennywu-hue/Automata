// Reuse the independently maintained launch-check.mjs preflight harness.
// Only switch its temporary folder and replace its general trial with the
// T-071 input sequence. Never runs look, play, or a browser.
import {resolve,join} from 'node:path';
import {writeFileSync,mkdtempSync,symlinkSync,existsSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import {hold,src,ids,save,read,replaceOnce} from './idle-city-base.mjs';
import {cameras} from './audit-cameras.mjs';
import {root} from './fleet-gpu-stage.mjs';
const biome=process.argv[2];
assert(['city','wall'].includes(biome));hold();
const source=read(import.meta.dirname+'/launch-check.mjs');
let preflight=source.slice(source.indexOf('const site=resolve(dir)'),source.indexOf('function trial('));
assert(preflight.includes('function controls()'));
preflight=replaceOnce(preflight,"mkdtempSync('/tmp/astra-playcheck-')","mkdtempSync(dir+'/launch-')");
const AsyncFunction=Object.getPrototypeOf(async()=>{}).constructor;
const env={dir:root+'/'+biome,biome,assert,resolve,join,writeFileSync,mkdtempSync,symlinkSync,existsSync,runInNewContext,src,ids,save,read,replaceOnce,cameras};
const {controls,advance,press,point}=await new AsyncFunction(...Object.keys(env),preflight+';return {controls,advance,press,point};')(...Object.values(env));
const c=controls(),report={};
for(const k of biome==='city'?['drumCourt-day']:['gate','neon']){
 const sample=report[k]=[];
 for(let i=0;i<2;i++){
   c.go(k,true);document.querySelector('#drones button[value="scout"]').click();
   advance(10);await new Promise(resolve=>setTimeout(resolve,380));press('Space');
   advance(38);const begin=point(c.pilot.d),home=c.me.home.p;
   for(let j=0;j<106;j++){
     advance(1);assert(!c.pilot.d.off&&!c.pilot.d.landed,k+' lost flight at '+j);
   }
   press('Space','keyup');const end=point(c.pilot.d);c.walk(false);
   sample.push({home,begin,end,rise:end[1]-begin[1]});assert(end[1]>begin[1]+.5);
 }
 assert.deepEqual(sample[0].home,sample[1].home);
}
save(root+'/'+biome+'/launch.json',report);console.log(report);
