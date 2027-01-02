// Rebuild as a new private folder. Never writes to the B16 archive.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {mkdirSync,mkdtempSync,cpSync,symlinkSync,readFileSync,writeFileSync,readdirSync,statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {guarded} from './ward-ledger-stage.mjs';
import {hold,digest,json,save,src} from './idle-city-base.mjs';
import {base,dir,delta,keeperFrame,command,controls} from './keeper-frame.mjs';
import {reference} from './keeper-control.mjs';
const meta=join(dir,'paths.json');
export function verify(folder){
  const control=reference(folder);
  const different=[];let unchanged=0;
  for(const sub of ['capital/src','capital/chunk','drone/src']){
    const files=d=>readdirSync(join(d,sub),{recursive:true}).sort();
    const before=files(control);assert.deepEqual(files(folder),before);
    for(const file of before){
      hold();
      const p=join(sub,file);
      if(!statSync(join(control,p)).isFile())continue;
      if(sub!=='drone/src')assert.equal(digest(join(control,p)),digest(join(base,p)),p);
      if(digest(join(control,p))!==digest(join(folder,p)))different.push(p);
      else unchanged++;
    }
  }
  assert.deepEqual(different,[delta]);
  const expected=json(join(base,delta)),parts=keeperFrame(expected);
  assert.deepEqual(json(join(folder,delta)),expected);
  const pages=join(folder,'pages'),page=join(pages,'city.html'),bytes=statSync(page).size;
  assert(bytes>1e6);
  return {base,folder,pages,page,bytes,sha256:digest(page),different,unchanged,parts,
    control:command(base,'live-control'),cross:command(folder),
    station:'node chunk/look.mjs wall '+join(dir,'live-station')+' pages='+pages+' seed=8 size=1920x1080 '+controls.join(' ')};
}
async function stage(){
  hold();
  const s=json(join(base,delta));
  assert.equal(digest(join(base,delta)),json(join(src,'research/wall-rooms.json')).evidence.hash);
  keeperFrame(s);
  mkdirSync(dir,{recursive:true});
  const folder=mkdtempSync(join(dir,'after-')),pages=join(folder,'pages');
  for(const sub of ['capital','drone/src'])cpSync(join(base,sub),join(folder,sub),{recursive:true,verbatimSymlinks:true,filter:()=>{hold();return true}});
  for(const sub of ['','drone'])symlinkSync(join(base,'node_modules'),join(folder,sub,'node_modules'),'dir');
  mkdirSync(pages);
  writeFileSync(join(folder,delta),JSON.stringify(s)+'\n');
  await guarded(['chunk/build.mjs','city',pages],{cwd:join(folder,'capital')});
  const v=verify(folder);
  save(meta,v);save(join(folder,'frame.json'),v);
  writeFileSync(join(dir,'commands.txt'),[v.control,v.cross,v.station].join('\n')+'\n');
  console.log(v.page,v.bytes,v.sha256,v.unchanged,'unchanged\n'+v.cross);
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  if(process.argv.includes('--verify')){
    hold();const v=json(meta);assert.deepEqual(verify(v.folder),v);console.log(v.page,v.sha256);
  }else await stage();
}
