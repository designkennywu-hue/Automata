import {join} from 'node:path';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {repo,control,out,keys,ready,json,read,save,snapshot,views} from './lantern-kit-base.mjs';
import {build} from './lantern-kit.mjs';
const has=s=>process.argv.includes('--'+s);
ready();
const kit=build(),settings=join(out,'paths.json');
mkdirSync(out,{recursive:true});
const source=join(control,'capital'),cue="  if(name==='city')threadDusk(world);";
const original=json(join(source,'src/chunk/junction63.json'));
function stage(folder,after){
  const root=snapshot(folder,source),pages=join(folder,'pages');
  mkdirSync(pages);
  const chunk=join(root,'src/chunk'),file=join(chunk,'interiors.js');
  const model=after?kit.model:{...original,views:views()};
  save(join(chunk,'junction63.json'),model);
  if(after){
    const s=read(file);assert.equal(s.split(cue).length,2);
    const inject=`  if(name==='city'&&world.T?.junction63){
    const {x,y,z,lights:rows}=junctionData.shopZone;
    const slots=Math.max(...world.interiors.map(t=>t.lights.length));
    if(rows.length>slots)throw Error('Junction lighting exceeds active room');
    (world.lampZones??=[]).push({x,y,z,lanternShop:true,lights:new Float32Array(rows)});
  }\n`;
    writeFileSync(file,s.replace(cue,inject+cue));
  }
  const meta={views:model.views,...(after?kit.summary:{})};
  save(join(folder,'model.json'),meta);
  if(after)save(join(folder,'architecture.json'),{parts:kit.parts,lights:kit.lights,shifted:kit.shifted});
  return {root,folder,pages};
}
console.log('kit',kit.summary);
const version=has('stage')?mkdtempSync(join(out,'trial-')):null;
if(version){
  const a=stage(join(version,'before'),false),b=stage(join(version,'after'),true);
  save(settings,{version,before:a,after:b});
}
if(!has('pictures')&&!has('page'))process.exit(0);
const paths=json(settings);
console.log(paths.version);
for(const tag of has('after')?['after']:['before','after']){
 const {root,folder,pages}=paths[tag];
 const current=json(join(root,'src/chunk/junction63.json'));
 assert.deepEqual(current,JSON.parse(JSON.stringify(tag==='after'?kit.model:{...original,views:views()})));
 const run=(file,args,dir)=>{
   ready();
   execFileSync(process.execPath,[file,...args],{cwd:dir,stdio:'inherit',env:{...process.env,ROOT:root}});
 };
 if(has('pictures'))run('chunk/audit/geometry.mjs',['city',join(folder,'views'),'size=1152x648','range=1700','seed=8',...keys],repo);
 if(has('page'))run('chunk/build.mjs',['city',pages],root);
}
