// Verify paired static captures and each pass separately. No timing data.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const base=new URL('../shots/',import.meta.url);
const read=file=>readFileSync(new URL(file,base));
const json=file=>JSON.parse(read(file));
const modes=['eye','nearShadow','farShadow','bounce'];
function verify(p,biome,view){
 assert.equal(p.biome,biome);assert.equal(p.view,view);
 assert.deepEqual(p.inner,[1920,1080]);assert.equal(p.adaptive,false);
 assert.equal(p.schema,'[triangles,calls]');assert.deepEqual(p.errors,[]);
 assert(p.samples>0&&p.copies>0&&p.ranges>0);
 for(const r of [p.last,p.peak]){
  for(const k of modes){
   assert.equal(r[k].length,2);
   assert(r[k].every(x=>Number.isSafeInteger(x)&&x>=0));
  }
  assert(r.eye.every(x=>x>0));
  assert.deepEqual(r.totals,[0,1].map(i=>modes.reduce((sum,k)=>sum+r[k][i],0)));
 }
 assert.deepEqual(p.last.totals,p.engine);
 return p;
}
function capture(dir,key){
 const path=dir+'/'+key;
 const jpg=read(path+'.jpg');
 assert(jpg.readUInt16BE(0)===0xffd8&&jpg.readUInt16BE(jpg.length-2)===0xffd9,path+' incomplete');
 return verify(json(path+'.passes.json'),path.split('/')[0],key);
}
export {verify,capture};
