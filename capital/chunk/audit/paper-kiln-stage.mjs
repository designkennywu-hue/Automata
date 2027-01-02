import assert from 'node:assert/strict';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {paperPools,paperKiln} from './paper-kiln.mjs';
import {snapshot} from './junction-block-base.mjs';
import {hold,json,read,digest,save,replaceOnce,src} from './idle-city-base.mjs';
import {guarded} from './ward-ledger-stage.mjs';
const base=json('/tmp/astra-b30/lamps/built.json'),folder='/tmp/astra-b31/kiln';
hold();
assert.equal(digest(base.pages+'/city.html'),base.hash);
assert.equal(base.hash,json(src+'/chunk/shots/city/B30/paper-check.json').candidate);
mkdirSync(folder,{recursive:true});
const dir=mkdtempSync(folder+'/shop-'),root=snapshot(dir,base.root),pages=dir+'/pages';
const file=root+'/src/chunk/interiors.js';
let code=replaceOnce(read(file),'new Float32Array(lamps.length+24)','new Float32Array(lamps.length+48)');
code=replaceOnce(code,'w.lights=bank;duskBank(w,base,5);','paperPools(bank,base);paperKiln(w,bank,base);w.lights=bank;duskBank(w,base,7);');
writeFileSync(file,[paperPools,paperKiln,code].join('\n'));
mkdirSync(pages);
await guarded(['chunk/build.mjs','city',pages],{cwd:root});
const terms=[...base.terms],{eye,rows}=json('/tmp/astra-b29/paper/survey.json'),a=rows[1].g;
for(const mode of ['day','night']){
 for(const [tag,u,v,y,yaw,pitch,fov] of [['kiln',41.6,4.65,11.69,5,7,87],['paper35',35,0,eye.y,eye.yaw,eye.pitch,eye.fov],['paper55',55,0,eye.y,eye.yaw,eye.pitch,eye.fov],['paper60',60,0,eye.y,eye.yaw,eye.pitch,eye.fov]]){
  terms.push([tag+'-'+mode,eye.x+Math.cos(a)*u+Math.sin(a)*v,y,eye.z-Math.sin(a)*u+Math.cos(a)*v,0,yaw,pitch,fov,mode].join(','));
 }
}
save(folder+'/built.json',{dir,root,pages,terms,control:base.hash,hash:digest(pages+'/city.html')});
console.log(pages);
