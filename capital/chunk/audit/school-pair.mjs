// T-062. Cross-check the two independent worlds, normalized only where the
// prepended model count changed. Rerun with --scan to refresh the scanners.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,statSync} from 'node:fs';
import {out,ready} from './school-court-base.mjs';
const read=p=>JSON.parse(readFileSync(p));
const archive={};
for(const name of ['before','after']){
 const {root,pages,folder,views}=read(out+'/'+name+'.json');
 const route=read(folder+'/walks.json');
 assert.deepEqual(route.errors,[]);assert.equal(route.slot,5);
 for(const [k,n] of Object.entries({gates:14,doors:36,approach:2,...(name==='after'?{new:10,rim:52}:{})}))
   assert.equal(Object.keys(route[k]).length,n,k);
 const d=archive[name]={views,counts:{},samples:{},coverage:{},paths:{}};
 for(const k of ['doors','gates','approach','rim','new']){
   const rows=Object.values(route[k]);
   d.paths[k]={count:rows.length,largestMiss:rows.length?Math.max(...rows.map(t=>t.offset)):null};
 }
 d.bends=Object.keys(route.doors).filter(k=>route.doors[k].bend);
 d.stops=Object.keys(route.straight).filter(k=>route.straight[k].error);
 assert.equal(d.stops.length,2);
 d.draws=route.draws;d.start=route.slot;
 for(const test of ['streets','overlap']){
   const file=out+'/'+name+'-'+test+'.json';
   if(process.argv.includes('--scan')){
     ready();
     const data=execFileSync(process.execPath,['chunk/audit/'+test+'.mjs','city','8'],{env:{...process.env,ROOT:root},maxBuffer:16e6});
     writeFileSync(file,data);
   }
   assert(statSync(file).mtimeMs>=statSync(pages+'/city.html').mtimeMs);
   const q=read(file);
   for(const k of ['counts','samples','coverage'])d[k][test]=q[k];
 }
}
const {before:a,after:b}=archive;
for(const k of ['views','counts','bends','stops'])assert.deepEqual(a[k],b[k]);
assert.deepEqual(a.samples.streets,b.samples.streets);
const corrected=structuredClone(b.samples.overlap);
for(const t of corrected.props){t.id+=96;t.other.id+=96}
assert.deepEqual(a.samples.overlap,corrected);
writeFileSync(out+'/comparison.json',JSON.stringify(archive,null,2)+'\n');
console.log('All counts, street and overlap samples retained. Five sampled prop pairs shift by 96.',b.paths,b.bends);
