// T-059. From capital, run node chunk/audit/passage-kit.mjs, followed by
// PASSAGE_RECHECK=kit node chunk/audit/passage-recheck.mjs and
// PASSAGE_RECHECK=kit zsh chunk/audit/passage-rescan.zsh.
import {readFileSync,writeFileSync,cpSync,existsSync,symlinkSync,mkdirSync,statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {workshop} from './passage-kit-tools.mjs';
import {restoreFinish} from './passage-finish.mjs';
import {diner} from './passage-kit-diner.mjs';
import {garden} from './passage-kit-garden.mjs';
import {parcel} from './passage-kit-parcel.mjs';
const src=fileURLToPath(new URL('../../',import.meta.url)),link='/tmp/astra-b20/link';
const base=link+'/after',folder='/tmp/astra-b20/kit',out=folder+'/after',site=out+'/capital';
const read=p=>readFileSync(p,'utf8'),json=p=>JSON.parse(read(p)),save=(p,o)=>writeFileSync(p,JSON.stringify(o,null,2)+'\n');
for(const n of [19,20,21])for(const tag of ['ready','reviewing'])
  assert(!existsSync(src+'../Plan/collab/B'+n+'.'+tag),'Hold for B'+n);
const file='/capital/src/chunk/passage-city.json',e=json(base+file),g=json(link+'/changes.json');
const {host}=json(link+'/trace.json').seen.B18.site;
assert.equal(g.names.length,506);
const initial=e.newDraws.length;
mkdirSync(out,{recursive:true});
for(const p of ['capital/src','capital/chunk','drone/src','drone/package.json','capital/package.json','views.json'])
  cpSync(base+'/'+p,out+'/'+p,{recursive:true});
for(const k of ['','/capital','/drone']){
 const t=out+k+'/node_modules';if(!existsSync(t))symlinkSync(base+k+'/node_modules',t,'dir');
}
const finishes=restoreFinish(site,e,g),{group,report}=workshop(e,g,host);
diner(group);garden(group);parcel(group);
const details=report(),ref=json(base+file),patch=e.newDraws.slice(initial);
assert.equal(details.added,patch.reduce((s,d)=>s+d.count,0));
assert.deepEqual(patch,details.groups.map(({name,...d})=>d));
assert.equal(details.insets.length,15);
const original=structuredClone(e);
original.newDraws.length=initial;original.append.length=ref.append.length;
for(const {i,dl,dp} of details.insets){
 for(const [field,delta] of [[4,dl],[6,dp]]){
   const k=i*12+field;assert.equal(original.append[k],ref.append[k]-2*delta);
   original.append[k]=ref.append[k];
 }
}
for(const i of finishes.ceiling.concat(finishes.lamps)){
 for(const f of [7,11])original.append[i*12+f]=ref.append[i*12+f];
}
assert.deepEqual(original,ref);
assert.deepEqual(new Set(details.insets.map(q=>q.i)),new Set(finishes.lamps));
assert(details.added*12<15000&&patch.length*3<=60);
assert(e.append.every(Number.isFinite));
save(folder+'/kit.json',{finishes,...details});save(folder+'/changes.json',g);
writeFileSync(out+file,JSON.stringify(e));
console.log('fitted',details.added,'boxes in',patch.length,'ranges,',details.insets.length,'housings');
const run=args=>execFileSync(process.execPath,args,{cwd:site,stdio:'inherit'});
run(['chunk/build.mjs','city',out]);
run([src+'chunk/audit/check-study.mjs',out,'city']);
assert(statSync(out+'/city.html').mtimeMs>=statSync(out+file).mtimeMs);
