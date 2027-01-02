// Offline. Resolve actual camera coordinates before requesting the two
// groups of matched picture tests. No camera or page build in look.mjs.
import './passage-dom.mjs';
import {hold,src,json,digest,save} from './idle-city-base.mjs';
import {cameras} from './audit-cameras.mjs';
import {mkdirSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const dir='/tmp/astra-b35/leaves',out=src+'/chunk/shots/city/B35';
const pair=json(dir+'/pair.json'),offR=json(dir+'/no-reflection.json').trial,offS=json(dir+'/no-soak.json').trial;
const info={pairs:{},pages:{},suite:pair.control.suite};
const tests={city:'redbridge',wall:'gate',monument:'fountain',future:'fernverge',oldtown:'azulglaze',
 town:'marketsteps',suburb:'market',towers:'gallery334',square:'promenade',under:'entrance',coast:'beach'};
const steps={day:[],night:[],rain:[]};
const opts='seed=8 size=1920x1080 passes=1 fixed=1';
const targets={control:pair.control,trial:pair.trial};
hold();mkdirSync(out,{recursive:true});
for(const [tag,b] of Object.entries({...targets,noReflection:offR,noSoak:offS})){
 assert.equal(b.suite,info.suite);
 for(const [k,h] of Object.entries(b.hashes))assert.equal(digest(b.pages+'/'+k+'.html'),h);
 info.pages[tag]=b.hashes;
}
process.env.ROOT=pair.control.root;
const one=process.argv[2];
if(one)assert(Object.hasOwn(tests,one));

for(const [name,view] of Object.entries(tests)){
 hold();
 if(one&&name!==one)continue;
 if(one){
 const {load}=await import('./load.mjs');
 const {world}=await load(name,8);
 const shots=cameras(world,name),s=shots[view];
 assert(s,view+' missing in '+name)
 const pose=[s.x,s.y,s.z,s.dist,s.yaw,s.pitch,s.fov];
 info.pairs[name]={view,pose,rows:world.copies,ranges:world.draws.length};
 save(dir+'/'+one+'-camera.json',{...info.pairs[name],hash:info.pages.control});
 }else{
 execFileSync(process.execPath,[process.argv[1],name],{stdio:'inherit',timeout:160000});
 const {hash,...row}=json(dir+'/'+name+'-camera.json');assert.deepEqual(hash,info.pages.control);
 info.pairs[name]=row;
 console.log(name,view,row.rows,row.ranges);
 const {pose}=row;
 for(const mood of ['day','night']){
  for(const [tag,b] of Object.entries(targets)){
   const term=[view+'-'+mood,...pose,mood].join(',');
   steps[mood].push(['node chunk/look.mjs',name,'chunk/shots/city/B35/'+name+'-'+tag,'pages='+b.pages,opts,'rain=off',term].join(' '));
  }
 }
}
}
if(!one){
assert.equal(Object.keys(info.pairs).length,11);
const close=json(src+'/chunk/shots/city/B33/boot.json').terms.find(t=>t.startsWith('paper20-day,'));
assert(close);
for(const [tag,b] of Object.entries({...targets,noReflection:offR,noSoak:offS})){
 steps.rain.push(['node chunk/look.mjs city chunk/shots/city/B35/rain-'+tag,'pages='+b.pages,opts,'rain=on',close].join(' '));
}
save(out+'/startup.json',info);
for(const [k,runs] of Object.entries(steps))writeFileSync(dir+'/'+k+'.txt',runs.join('\n')+'\n');
}
