// T-100. Reuse hash-locked production control and B35 trial. Wet
// intervention is limited to close tagged foliage. No biome is rebuilt.
import {digest,save,src,json,read} from './idle-city-base.mjs';
import {writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const ref='/tmp/astra-b35/leaves/',dir='/tmp/astra-b37/leaves/',out=src+'/chunk/shots/city/B37';
const dry=json(ref+'pair.json'),wet=json(ref+'no-reflection.json');
const tests={},commands=[];
mkdirSync(out,{recursive:true});
assert.deepEqual(dry.control.hashes,wet.control.hashes);
const tagged='if(rough<.47&&m!=6u&&N.w>=0.)',plain='if(rough<.47&&m!=6u)';
const source=b=>read(b.root+'/src/chunk/rain-look.js');
assert.equal(source(wet.trial).replace(','+JSON.stringify([plain,tagged]),''),source(dry.trial));
for(const p of [dry.control,dry.trial,wet.trial])assert.equal(digest(p.pages+'/city.html'),p.hashes.city);
const request=(name,key,pair,eyes,rain)=>{
 const terms=['day','night'].flatMap(t=>Object.entries(eyes).map(([n,p])=>
  [n+'-'+t,p.x,p.y,p.z,p.dist,p.yaw,p.pitch,p.fov,t].join(',')));
 for(const tag of ['control','trial']){
  const b=pair[tag];
  commands.push(['node chunk/look.mjs',name,'chunk/shots/city/B37/'+key+'-'+tag,'pages='+b.pages,
   'seed=8 size=1920x1080 passes=1 fixed=1 rain='+rain,...terms].join(' '));
 }
 return {terms,control:pair.control.hashes.city,trial:pair.trial.hashes.city};
};
for(const name of ['wall','monument','oldtown']){
 const {page,counts,selected:[p],ordinary:[park],nearest,park:parkCount}=json(dir+name+'-screen.json');
 assert.equal(page,dry.control.hashes.city);
 const eyes={};
 for(const view of [park,p].filter(Boolean)){
  assert(view.fraction>.30&&!view.near);
  eyes[view===park?'parkTree':'closePlant']=view.pose;
 }
 tests[name]={counts,p,park,parkCount,nearest,...request(name,name,dry,eyes,'off')};
}
const eyes={};
for(const t of json(src+'/chunk/shots/city/B33/boot.json').terms){
 if(!/^paper(20|55)-day,/.test(t))continue;
 const [k,...coords]=t.split(',');
 const [x,y,z,dist,yaw,pitch,fov]=coords.map(Number);
 eyes[k.split('-')[0]]={x,y,z,dist,yaw,pitch,fov};
}
assert.equal(Object.keys(eyes).length,2);
tests.rain=request('city','rain',wet,eyes,'on');
save(out+'/trees.json',tests);
writeFileSync(dir+'commands',commands.join('\n')+'\n');
console.log('Verified',commands.length,'matched day/night pages.');

