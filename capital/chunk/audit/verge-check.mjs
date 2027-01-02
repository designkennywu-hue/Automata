// Compare the frozen City control and the raised-crossing study on the
// same bookmarks. Only extra cameras change in the baseline copy.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,cpSync,symlinkSync,existsSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
const work='/tmp/astra-b17/junction',read=p=>readFileSync(p,'utf8'),json=p=>JSON.parse(read(p));
const {root,folder,before}=json(join(work,'paths.json'));
const comparison=join(folder,'original'),base=join(comparison,'capital'),model=json(join(folder,'model.json'));
const shots=['junction','junctionTurn','vergePlot','bakeryCourt','costumeGate','meadowCross','streetAir'];
const eyes=Object.fromEntries(shots.map(k=>[k,model.views[k]]));
const start=process.argv[2]||'all',go=k=>start===k||start==='all';
const run=(args,cwd=process.cwd(),env={})=>execFileSync(process.execPath,args,{cwd,env:{...process.env,...env},encoding:'utf8',maxBuffer:64*1024*1024});
if(go('stage')){
 mkdirSync(base,{recursive:true});
 for(const f of ['src','chunk','package.json'])cpSync(join(before,f),join(base,f),{recursive:true});
 cpSync(join(before,'../drone/src'),join(comparison,'drone/src'),{recursive:true});
 for(const dir of [comparison,base,join(comparison,'drone')]){
  const dep=join(dir,'node_modules');
  if(!existsSync(dep))symlinkSync(resolve(dir.endsWith('/drone')?'../drone':'','node_modules'),dep,'dir');
 }
 const f=join(base,'src/chunk/interiors.js'),orig=read(f),anchor='  return world;\n}';
 assert.equal(orig.split(anchor).length,2);
 const add="  if(name==='city')world.shotsExtra={...world.shotsExtra,..."+JSON.stringify(model.views)+"};\n";
 writeFileSync(f,orig.replace(anchor,add+anchor));
 assert.equal(read(f).replace(add,''),orig);
 const dest=join(comparison,'pages');mkdirSync(dest,{recursive:true});
 console.log(run(['chunk/build.mjs','city',dest],base,{ROOT:base}));
 console.log(run(['chunk/audit/geometry.mjs','city',join(comparison,'views'),'seed=8','range=1700','size=960x540',...shots],process.cwd(),{ROOT:base}));
}
const scans=['solid','focus','overlap','repeat','streets'];
const path=(tag,k)=>join(folder,'check-'+tag+'-'+k);
for(const k of scans)if(go(k))for(const [tag,ROOT] of [['baseline',base],['trial',root]]){
 const label=path(tag,k),test=k==='focus'?'solid':k;
 const args=['chunk/audit/'+test+'.mjs','city',...test==='solid'?['3000','10','8']:['8']];
 const env={ROOT};
 if(k==='focus'){
  const local=shots.filter(x=>!eyes[x].dist);
  assert(local.includes('junctionTurn')&&local.includes('meadowCross'));
  env.SOLID_VIEWS=local.join(',');env.SOLID_RADIUS='25';
 }
 let text;
 try{text=run(args,process.cwd(),env);}
 catch(e){
  text=e.stdout||'';writeFileSync(label+'.log',text+String(e.stderr||''));
  if(test!=='solid'||!text.includes('proof '))throw e;
 }
 if(test==='solid'){
  writeFileSync(label+'.log',text);
  const proof=JSON.parse(text.match(/^proof (.+)$/m)[1]);
  assert.equal(proof.n,3000);
  console.log(tag,k,proof.H,proof.G,proof.through,proof.ran,proof.skipped);
  writeFileSync(label+'.json',JSON.stringify(proof));
 }else{
  const info=JSON.parse(text);
  writeFileSync(label+'.json',text);
  console.log(tag,k,info.counts);
 }
}
if(go('compare')){
 const result={};
 for(const tag of ['baseline','trial']){
  const item=result[tag]={};
  for(const k of scans){
   const q=json(path(tag,k)+'.json');
   item[k]=q.counts||q;
  }
 }
 writeFileSync(join(folder,'comparison.json'),JSON.stringify(result,null,2)+'\n');
}
