// Rebuild the accepted source in /tmp. --control-only reconstructs the
// older B6 experiment there without changing the integrated source.
import {copyFileSync,cpSync,existsSync,lstatSync,mkdirSync,readFileSync,symlinkSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const here=dirname(fileURLToPath(import.meta.url)),root=join(here,'../..'),repo=join(root,'..');
const out='/tmp/astra-b8/lane/rebuild';
function stage(dir,control){
  const cap=join(dir,'capital');
  if(existsSync(dir))assert(!lstatSync(dir).isSymbolicLink());
  mkdirSync(join(cap,'chunk'),{recursive:true});
  for(const part of ['capital/src','capital/chunk/library','drone/src'])
    cpSync(join(repo,part),join(dir,part),{recursive:true});
  for(const path of ['capital','drone','']){
    const link=join(dir,path,'node_modules');
    if(!existsSync(link))symlinkSync(join(repo,path||'capital','node_modules'),link,'dir');
  }
  for(const file of ['chunk/build.mjs','chunk/drones.mjs','chunk/rooms.mjs','chunk/ui.js','chunk/ui.css','package.json'])
    copyFileSync(join(root,file),join(cap,file));
  const path=join(cap,'src/chunk/interiors.js'),raw=readFileSync(path,'utf8');
  const calls=['threadStreet','threadWorkroom','threadDusk'].map(k=>"  if(name==='city')"+k+'(world);');
  assert.equal(raw.split(calls.join('\n')).length,2,'Check the City hook order before staging');
  if(control){
    const views=JSON.parse(execFileSync(process.execPath,[join(here,'thread-street.mjs'),'--json'],{env:{...process.env,ROOT:cap}}));
    assert.equal(Object.keys(views).length,8);
    writeFileSync(path,raw.replace(calls[0],"  if(name==='city')threadStreet(world,false);")
      .replace(calls[2],'  if(world.threadLane?.workroom)Object.assign(world.shotsExtra,'+JSON.stringify(views)+');'));
  }
  execFileSync(process.execPath,[join(cap,'chunk/build.mjs'),'city',dir],{cwd:cap,stdio:'inherit'});
  console.log(dir,'ready');
}
const control=process.argv.includes('--control-only');
stage(control?join(out,'before'):out,control);
console.log(['day','night'].flatMap(t=>['deskB-seat','laneBot','laneRoad','laneAir','lane40'].map(k=>k+'-'+t)).join(' '));
