// Build only a private City test. Keep the other 10 biomes untouched.
import assert from 'node:assert/strict';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {duskBank,paperAim,paperShops} from './paper-dusk.mjs';
import {snapshot} from './junction-block-base.mjs';
import {hold,json,read,digest,save,replaceOnce,src} from './idle-city-base.mjs';
import {guarded} from './ward-ledger-stage.mjs';
const base=json('/tmp/astra-b29/paper/built.json'),folder='/tmp/astra-b30/lamps';
hold();
assert.equal(digest(base.pages+'/city.html'),base.hash);
assert.equal(base.hash,json(src+'/chunk/shots/city/B29/paper.json').after.page);
mkdirSync(folder,{recursive:true});
const dir=mkdtempSync(folder+'/evening-'),root=snapshot(dir,base.root),pages=dir+'/pages';
const file=root+'/src/chunk/interiors.js',key='w.paperStreet={source,lamps:lights.length/12,trees:trees.map(t=>t.i)};';
writeFileSync(file,[duskBank,paperAim,paperShops].join('\n')+'\n'+replaceOnce(read(file),key,key+'paperShops(w);'));
mkdirSync(pages);
await guarded(['chunk/build.mjs','city',pages],{cwd:root});
const terms=[...base.terms];
const {eye,rows}=json('/tmp/astra-b29/paper/survey.json'),angle=rows[1].g;
for(const d of [10,20,30])for(const mode of ['day','night']){
 terms.push(['paper'+d+'-'+mode,eye.x+Math.cos(angle)*d,eye.y,eye.z-Math.sin(angle)*d,0,eye.yaw,eye.pitch,eye.fov,mode].join(','));
}
save(folder+'/built.json',{dir,root,pages,terms,control:base.hash,hash:digest(pages+'/city.html')});
console.log('Private study',pages);
