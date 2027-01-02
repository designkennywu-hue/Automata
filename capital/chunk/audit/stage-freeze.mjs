// Private seed-8 recovery points for the area handovers. The project-local
// archive holds source and generated placements only. Restore into a fresh
// temporary folder and verify the built page against the submitted digest.
import {src,json,digest,save,hold} from './idle-city-base.mjs';
import {execFileSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,existsSync,symlinkSync,renameSync} from 'node:fs';
import assert from 'node:assert/strict';
import {resolve} from 'node:path';
const [task,biome]=process.argv.slice(2);
assert(['city','wall','campus'].includes(biome));
const campus=biome==='campus',label=campus?'campus-B18':biome+'-B41';
const out=src+'/chunk/shots/'+(campus?'city':biome)+'/B42',home=src+'/old/stage-sources';
const file=home+'/'+label+'.zip',record=out+(campus?'/campus.json':'/recovery.json');
const run=(cmd,args,cwd)=>execFileSync(cmd,args,{cwd,encoding:'utf8',maxBuffer:5e6});
const lab='/tmp/astra-b42/'+biome;
mkdirSync(lab,{recursive:true});
mkdirSync(out,{recursive:true});mkdirSync(home,{recursive:true});
if(task==='freeze'){
 const old='/tmp/astra-b19/luna/after';
 const spec=campus?{root:old+'/capital',pages:old,hash:digest(old+'/city.html')}:json('/tmp/astra-b41/'+(biome==='city'?'island':'portal')+'/built.json');
 const hash=digest(spec.pages+'/city.html');
 assert.equal(hash,spec.hash);if(!campus)assert.equal(hash,json(out+'/cameras.json').hash);
 const cwd=resolve(spec.root,'..');
 const staged=mkdtempSync(home+'/freeze-')+'/library.zip';
 run('zip',['-X','-q','-r',staged,'capital/src','capital/chunk','capital/package.json','drone/src','-x','*/.DS_Store'],cwd);
 const list=run('unzip',['-Z1',staged],cwd).trim().split('\n');
 for(const item of list)assert(/^(capital\/(src|package.json|chunk)|drone\/src)/.test(item)&&!item.includes('..')&&!item.includes('node_modules'));
 run('unzip',['-tq',staged],cwd);
 if(existsSync(file))assert.equal(digest(staged),digest(file));
 else renameSync(staged,file);
 save(record,{biome,seed:8,archive:'old/stage-sources/'+label+'.zip',source:digest(file),hash,entryCount:list.length});
 console.log('Saved',biome,list.length,hash);
}else if(task==='restore'){
 hold();
 const ref=json(record);assert.equal(ref.source,digest(file));
 const folder=mkdtempSync(lab+'/restored-'),root=folder+'/capital',pages=folder+'/pages';
 run('unzip',['-q',file],folder);
 for(const [from,to] of [[src,root],[src,folder],[resolve(src,'../drone'),folder+'/drone']])
   symlinkSync(from+'/node_modules',to+'/node_modules','dir');
 mkdirSync(pages);
 run(process.execPath,['chunk/build.mjs','city',pages],root);
 const hash=digest(pages+'/city.html');
 assert.equal(hash,ref.hash);
 save(lab+'/recovered.json',{root,pages,hash});
 console.log('Restored',biome,hash,pages);
}else throw Error('Expected freeze or restore and city or wall');
