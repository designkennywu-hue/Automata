// Private option A study. node chunk/audit/school-court.mjs before|after [--air] [--page]
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {snapshot} from './junction-block-base.mjs';
import {repo,out,control,rim,ready,read,json,save,views,daytime} from './school-court-base.mjs';
ready();mkdirSync(out,{recursive:true});
const tag=process.argv[2],after=tag==='after',has=k=>process.argv.includes('--'+k);
assert(after||tag==='before');
const paths=join(out,tag+'.json');
function insert(source,anchor,replacement){
 assert.equal(source.split(anchor).length,2,anchor);
 return source.replace(anchor,()=>replacement);
}
async function stage(){
 const folder=mkdtempSync(join(out,tag+'-')),root=snapshot(folder,control),pages=join(folder,'pages');
 mkdirSync(pages);
 const file=join(root,'src/chunk/interiors.js'),street=join(root,'src/chunk/dense.js');
 let s=read(file),prefix='',inject='';
 if(after){
   const {design,install}=await import('./school-court-design.mjs');
   const {model,metrics}=design();
   save(join(folder,'design.json'),metrics);
   save(join(root,'src/chunk/junction63.json'),model);
   const denseHead=read(join(rim,'src/chunk/dense.js')).split('import {climatePark}')[0];
   assert(denseHead.includes('function trimStreets')&&denseHead.length<3500);
   const anchor='  for (const n in S) { lay(pre + n';
   writeFileSync(street,denseHead+insert(read(street),anchor,'  if(K.storefront)trimStreets(S,T,junctionData.params);\n'+anchor));
   prefix=read(join(rim,'src/chunk/interiors.js')).split('import {lockHouse}')[0];
   assert(prefix.includes('function addStudy')&&prefix.length<4000);
   prefix+=install.toString()+'\n';
   inject='   install(world,junctionData);\n   addStudy(world,junctionData,junctionData.params,JV,JI,JM);\n';
 }
 const at='  return world;\n}';
 s=insert(s,at,"  if(name==='city'){\n"+inject+
   '   const v='+JSON.stringify(views)+';\n   world.shotsExtra={courtStart:v.courtStart,...world.shotsExtra,...v};\n  }\n'+at);
 writeFileSync(file,prefix+s);
 const data={folder,root,pages,source:control,views};
 save(paths,data);console.log(tag,folder);
 return data;
}
const {root,folder,pages}=has('reuse')?json(paths):await stage();
function run(cmd,args,cwd){
 ready();
 execFileSync(process.execPath,[cmd,...args],{cwd,stdio:'inherit',env:{...process.env,ROOT:root,GOMAXPROCS:'2'}});
}
if(!has('no-pictures'))run('chunk/audit/geometry.mjs',['city',join(folder,'views'),'size=1280x720','seed=8','range=2500',...has('air')?['schoolair']:has('ground')?daytime.slice(1):daytime],repo);
if(has('page'))run('chunk/build.mjs',['city',pages],root);
