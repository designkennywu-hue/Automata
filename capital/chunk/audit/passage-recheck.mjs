// Reuse the native scanners with both freezes, including parked records.
// Reindex only the checks here. The installer derives its offsets separately.
import {mkdirSync,symlinkSync,existsSync,realpathSync,readFileSync,writeFileSync,statSync} from 'node:fs';
import assert from 'node:assert/strict';
const wash=process.env.PASSAGE_RECHECK==='wash',kit=wash||process.env.PASSAGE_RECHECK==='kit';
const link=kit||process.env.PASSAGE_RECHECK==='link',root=wash?'/tmp/astra-b21/diner':kit?'/tmp/astra-b20/kit':'/tmp/astra-b20/link';
const d=kit?root+'/qa':link?'/tmp/astra-b20/qa':'/tmp/astra-b19/qa',orig='/tmp/astra-b18/passages',site=link?root+'/after':'/tmp/astra-b19/passages';
const read=p=>JSON.parse(readFileSync(p)),write=(k,o)=>writeFileSync(d+'/'+k+'.json',JSON.stringify(o,null,2)+'\n');
mkdirSync(d,{recursive:true});
for(const [k,p] of [['before',orig+'/before'],['after',site]]){
 const dest=d+'/'+k;
 mkdirSync(dest,{recursive:true});
 for(const name of ['capital','drone','node_modules','city.html','views.json']){
   const src=p+'/'+name,t=dest+'/'+name;
   if(!existsSync(t))symlinkSync(src,t);
   assert.equal(realpathSync(t),realpathSync(src));
 }
}
const {pool,extra,ids,oldRejected}=read('/tmp/astra-b19/passages/fleet.json');
assert(extra>0&&ids.includes('taxi')&&oldRejected);
const manifest=site+'/capital/src/chunk/passage-city.json';
assert(statSync(site+'/city.html').mtimeMs>=statSync(manifest).mtimeMs);
const off=i=>i>=pool?i+extra:i;
const e=read(manifest),s=read(orig+'/survey.json');
e.expected.draws+=extra;e.expected.copies+=extra;
e.remove=e.remove.map(off);
for(const m of e.modify)m.i=off(m.i);
for(const draw of e.newDraws)draw.first=off(draw.first);
for(const k in s.ids)s.ids[k]=off(s.ids[k]);
for(const m of s.treeMoves)m.i=off(m.i);
const chg=read((link?root:orig)+'/changes.json');for(const t of chg.names)t.k=off(t.k);
write('changes',chg);write('edits',e);write('survey',s);
