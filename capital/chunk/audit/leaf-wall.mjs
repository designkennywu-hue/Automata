// B39. The original roadside leaf colour is [.07,.10,.04]. Only the first
// generation pass receives Garrison's masonry tint. Test that rule in isolation.
import {hold,read,replaceOnce,digest,json,save,src} from './idle-city-base.mjs';
import {snapshot} from './junction-block-base.mjs';
import {guarded} from './ward-ledger-stage.mjs';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import './passage-dom.mjs';
hold();
const ref=json('/tmp/astra-b35/leaves/pair.json').control,dir='/tmp/astra-b39/leaves';
const control=ref.hashes.city;
const inventory=json(src+'/chunk/shots/city/B38/wall-placement.json');
assert.equal(inventory.hash,control);
assert.equal(control,digest(ref.pages+'/city.html'));
const terms=json(src+'/chunk/shots/city/B37/trees.json').wall.terms;
for(const mood of ['day','night'])terms.push('plantStreet-'+mood+',-343,11.42,7335,0,51,3,72,'+mood);
const palette=[[.050,.091,.038],[.055,.099,.043],[.057,.094,.042]].map(rgb=>rgb.map(Math.fround));
function tone(x,z){
 let v=Math.imul(Math.round(x*10),73856093)^Math.imul(Math.round(z*10),19349663);
 return ((v^(v>>>16))>>>0)%3;
}
if(process.argv[2]==='audit'){
 const {load}=await import('./load.mjs'),L=await load('wall',8),w=L.world;
 const D=w.data,ids=[];
 let kept=0,counts=[0,0,0];
 for(const {id,x,y,z,rgb} of inventory.rows){
  const index=id*12;
  assert.deepEqual(Array.from(D.slice(index,index+3)),[x,y,z]);
  const c=Array.from(D.slice(index+8,index+11));
  if(process.env.ROOT===ref.root){
   assert.deepEqual(c,rgb);kept++;
  }else{
   const k=tone(x,z);
   assert.deepEqual(c,palette[k]);counts[k]++;
   D.set(rgb,index+8);ids.push(id);
  }
 }
 const {createHash}=await import('node:crypto');
 const hash=data=>createHash('sha256').update(data).digest('hex');
 console.log(JSON.stringify({kept,ids,counts,digest:hash(new Uint8Array(D.buffer,D.byteOffset,D.byteLength)),instances:w.copies,
  ranges:w.draws.length,order:hash(JSON.stringify(w.draws)),lights:hash(w.lights)}));
}else{
 mkdirSync(dir,{recursive:true});
 const folder=mkdtempSync(dir+'/tint-'),root=snapshot(folder,ref.root),pages=folder+'/pages';
 const file=root+'/src/chunk/wall-biome.js';
 const anchor='  return w;';
 const revised=`  // Garrison roadside plant after both generation passes.
  const roadsideTones=${JSON.stringify(palette)};
  const roadsideIndex=${tone.toString()};
  for(const d of w.draws)if(d.mesh==='leaf')for(let i=d.first;i<d.first+d.count;i++){
    const j=i*12,D=w.data;
    if((D[j+7]&15)!==15||Math.abs(D[j+4]-3.4)>.001||
        Math.abs(D[j+5]-2.2)>.001||Math.abs(D[j+6]-3.4)>.001)continue;
    if(!(Math.abs(D[j+9]-.10)<.00001||Math.abs(D[j+9]-.04264)<.00001))continue;
    D.set(roadsideTones[roadsideIndex(D[j],D[j+2])],j+8);
  }
  return w;`;
 writeFileSync(file,replaceOnce(read(file),anchor,revised));
 const scan=r=>JSON.parse(execFileSync(process.execPath,[process.argv[1],'audit'],{cwd:src,env:{...process.env,ROOT:r,GOMAXPROCS:'2'},encoding:'utf8'}).trim().split('\n').at(-1));
 const a=scan(ref.root),b=scan(root);
 assert.equal(a.kept,359);assert.equal(b.kept,0);
 assert.equal(b.ids.length,359);assert(b.ids.includes(2235));
 assert(b.counts.every(n=>n>0));
 for(const key of ['digest','instances','ranges','order','lights'])assert.equal(a[key],b[key],key);
 console.log('Matched addressing, lights, draw order and all floats except 359 RGB triplets',b.counts);
 mkdirSync(pages);
 await guarded(['chunk/build.mjs','city',pages],{cwd:root,env:{...process.env,GOMAXPROCS:'2'}});
 const hash=digest(pages+'/city.html');assert.notEqual(hash,control);
 save(dir+'/built.json',{root,pages,hash,control,terms,palette,b});
 writeFileSync(dir+'/commands',[['control',ref.pages],['green',pages]].map(([side,p])=>
  ['node chunk/look.mjs wall chunk/shots/city/B39/'+side,'pages='+p,'seed=8 size=1920x1080 rain=off passes=1 fixed=1',...terms].join(' ')+'\n').join(''));
 console.log(pages,hash);
}
