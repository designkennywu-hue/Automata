// T-072. Private Wall 8. Build once from capital, then use --verify.
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {cpSync,existsSync,mkdirSync,readdirSync,statSync,symlinkSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {read,hold,digest,save,src,json} from './idle-city-base.mjs';
import {control} from './idle-fleet-base.mjs';
import {stampEngine,stampGlass} from './fleet-gpu-stage.mjs';
import {pilotSource} from './wall-cargo-switch.mjs';

export const root='/tmp/astra-b23/wall-cargo',pages=root+'/pages';
const engine='/capital/src/engine.js',glass='/capital/src/chunk/shop-glass.js';
export function verify(){
  hold();
  const patched=stampEngine(pilotSource(read(control+engine))),window=stampGlass(read(control+glass));
  assert.equal(read(root+engine),patched);assert.equal(read(root+glass),window);
  const same={};
  for(const folder of ['/capital/src','/capital/chunk','/drone/src']){
    for(const s of readdirSync(control+folder,{recursive:true}).sort()){
      const file=folder+'/'+s;
      if(file===engine||file===glass||!statSync(control+file).isFile())continue;
      assert.equal(digest(control+file),same[file]=digest(root+file),file);
    }
  }
  const page=pages+'/city.html',html=read(page);
  for(const needle of ['__cargoTrial','fleetProbe','Outside verified cargo camera region','payload count'])assert(html.includes(needle),needle);
  assert(!html.includes('__idleTrial'));
  return {control,pages,inputs:{engine:digest(control+engine),glass:digest(control+glass)},
    engine:digest(root+engine),glass:digest(root+glass),same,
    page:digest(page),bytes:statSync(page).size};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  hold();
  const checking=process.argv.includes('--verify'),manifest=root+'/stage.json';
  if(!checking){
    assert(!existsSync(root),'Keep private freeze, use --verify');
    mkdirSync(pages,{recursive:true});
    for(const name of ['capital','drone'])cpSync(control+'/'+name,root+'/'+name,{recursive:true,verbatimSymlinks:true});
    symlinkSync(src+'/node_modules',root+'/node_modules','dir');
    writeFileSync(root+engine,stampEngine(pilotSource(read(control+engine))));
    writeFileSync(root+glass,stampGlass(read(control+glass)));
    hold();
    execFileSync(process.execPath,['chunk/build.mjs','city',pages],{cwd:root+'/capital',stdio:'inherit',env:{...process.env,GOMAXPROCS:'2'}});
  }
  const report=verify();
  if(checking)assert.deepEqual(report,json(manifest));else save(manifest,report);
  console.log(pages,report.bytes,'bytes',report.page,Object.keys(report.same).length,'unchanged files');
}
