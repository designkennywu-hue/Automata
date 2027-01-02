// City 8 B24 T-073. Mount two reviewed layers onto the joined B22 page.
// Leave the accepted native passage, room, station and theatre offsets alone.
import {join} from 'node:path';
import {copyFileSync,writeFileSync,mkdtempSync,mkdirSync,readdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {ready,repo,read,save,json} from './school-court-base.mjs';
import {snapshot} from './junction-block-base.mjs';
import {patch} from './city-join-stage.mjs';
import {design,lanes,study} from './school-steps-stage.mjs';
import {home,file,src,manifest,entry} from './city-union-survey.mjs';
const m=json(manifest),{linen,lanes:a}=m.delta;
const path=(host,p)=>join(src[host],'capital',p);
for(const key of Object.keys(src)){
 const t=key==='joined'?m.joined:m.delta[key];
 assert.equal(t.script,createHash('sha256').update(read(path(key,entry))).digest('hex'));
}
const moved=json('/tmp/astra-b22/steps/rise-w2otlY/steps-check.json').placements;
assert.equal(moved.changed,89);
const raised=new Set(moved.records.flatMap(t=>t.roof));
assert.equal(a.bad.length,29);assert(a.bad.every(([i])=>raised.has(i)));
assert(!linen.bad.length&&!m.conflicts.length&&!m.intersection.length);
for(const t of [a,linen])for(const id of t.required)assert.equal(t.off[id],id);
// B22's threadDusk has already allocated the day/night tail in every
// room. Make the new 8A dusk fixtures a separate bank with the same sky
// control. This way the nearest-room allocator cannot clobber a street.
function addLinenDusk(w,original){
 const power=w.threadLane.street.practicals;
 if(original.length!==144||!original.every((x,i)=>x===power[i]))throw Error('Street lamps changed');
 const extra=new Float32Array(power.slice(original.length));
 if(extra.length!==21*12)throw Error('8A dusk allocation');
 const saved=w.lights.length,lights=new Float32Array(saved+extra.length);
 lights.set(w.lights);lights.set(extra,saved);w.lights=lights;
 const air=w.air,lamps=w.lamps,bank=extra.slice();let sky=.55,last;
 w.air=(S,...args)=>{air?.(S,...args);sky=S.sky};
 w.lamps=(eye,write)=>{
   lamps?.(eye,write);
   const fade=Math.max(0,Math.min(1,(1.75-sky)/1.2));
   if(last===fade)return;
   for(let i=0;i<extra.length;i+=12)for(let k=4;k<=6;k++)bank[i+k]=fade*extra[i+k];
   write(saved*4,bank);last=fade;
 };
 w.linenDusk={first:saved/12,count:extra.length/12};
}
ready();
const folder=mkdtempSync(join(home,'ward-')),source=join(src.joined,'capital'),root=snapshot(folder,source),pages=join(folder,'pages');
mkdirSync(pages);
const school=read(path('lanes',entry)),flat=read(path('linen',entry)),native=read(path('joined',entry));
for(const f of ['src/meshes.js','src/chunk/room-kit.js','src/chunk/thread-street.js','src/chunk/linen-neighbours.js'])
 assert(read(path('linen',f))===read(path('joined',f)),f);
const extras=readdirSync(path('linen','src/chunk')).filter(k=>/^linen-(entry|home-\w+|night|rooms|trial)\.js$/.test(k));
assert.equal(extras.length,8);
for(const f of extras)copyFileSync(path('linen','src/chunk/'+f),join(root,'src/chunk',f));
const first=flat.split('\n').slice(0,5);
assert(first.every(t=>/^import \{linen/.test(t)));
const piece=(s,start,end)=>{
 const i=s.indexOf(start),j=s.indexOf(end,i+1);assert(i>=0&&j>i,start);return s.slice(i,j);
};
const roof=piece(school,'function streetLayer','function courtLights');
const wardrobe=piece(flat,"  if(name==='city')linenShell(world,","  if(name==='city')threadDusk(world);");
const street=piece(school,"  if(name==='city')streetLayer(world,","  if(name==='city')threadDusk(world);");
const title="  if(name==='city')fitTheatre(world,stageData,stageLay);";
const mount=[title,"  if(name==='city'){",
  '   const original=world.threadLane.street.practicals.slice();',
  '   world.unionStart={rows:world.copies,draws:world.draws.length,lights:world.lights.length/12};',
  wardrobe,'   addLinenDusk(world,original);',street,
  '   Object.assign(world.shotsExtra,'+JSON.stringify(lanes)+');','  }'].join('\n');
const add=patch(native,title,mount);
const code=patch(add,'  elevations(world,name);',piece(school,'  const release=name===','  if(name===\'square\')museum(world);').trimEnd());
design(root,json(study).lots);
writeFileSync(join(root,entry),first.join('\n')+'\n'+addLinenDusk.toString()+'\n'+roof+code);
ready();
execFileSync(process.execPath,['chunk/build.mjs','city',pages],{cwd:root,stdio:'inherit',env:{...process.env,GOMAXPROCS:'2'}});
save(file,{folder,source,root,pages,before:src.joined,fixtures:src});
console.log(folder);
