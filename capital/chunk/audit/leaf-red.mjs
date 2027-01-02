// T-100. Change just the albedo of the observed roadside plant in a
// disposable Garrison control. Preserve normal shading and exposure.
import {hold,read,replaceOnce,digest,json,save} from './idle-city-base.mjs';
import {snapshot} from './junction-block-base.mjs';
import {guarded} from './ward-ledger-stage.mjs';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
hold();
const ref=json('/tmp/astra-b35/leaves/pair.json').control,dir='/tmp/astra-b38/leaves';
assert.equal(ref.hashes.city,digest(ref.pages+'/city.html'));
const folder=mkdtempSync(dir+'/red-'),root=snapshot(folder,ref.root),pages=folder+'/pages';
const file=root+'/src/chunk/wall-biome.js';
const paint=`  let found=0;
  for(const d of w.draws)if(d.mesh==='leaf')for(let i=d.first;i<d.first+d.count;i++){
    const j=i*12;
    if(Math.abs(w.data[j]-31)<.01&&Math.abs(w.data[j+2]-7403.7)<.01){
      w.data.set([1,0,0],j+8);found++;
    }
  }
  if(found!==1)throw Error('Need one closePlant, found '+found);
  return w;`;
writeFileSync(file,replaceOnce(read(file),'  return w;',paint));
mkdirSync(pages);
await guarded(['chunk/build.mjs','city',pages],{cwd:root,env:{...process.env,GOMAXPROCS:'2'}});
const hashes={city:digest(pages+'/city.html')},b=json('chunk/shots/city/B37/trees.json').wall;
assert.notEqual(hashes.city,ref.hashes.city);
assert.equal(b.control,ref.hashes.city);
save(dir+'/red.json',{root,pages,hashes,control:b.control});
writeFileSync(dir+'/commands',['node chunk/look.mjs wall chunk/shots/city/B38/red','pages='+pages,'seed=8 size=1920x1080 rain=off passes=1 fixed=1',...b.terms].join(' ')+'\n');
