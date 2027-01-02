// node tools/compare.mjs <stage> matches|blind [guesses] — compare all 15 targets or produce anonymised sheets and score a blind read.
import {existsSync,readFileSync,mkdtempSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import lib from '../cameras.json' with {type:'json'};
const [stage,mode,guesses]=process.argv.slice(2);
if(!/^[a-z0-9_-]+$/i.test(stage)||!['blind','matches'].includes(mode))throw Error('Invalid run or mode');
const root=fileURLToPath(new URL('../',import.meta.url));
process.chdir(root);
const base='../Plan/Astra-review/'+stage,blind=mode==='blind',files=[];
const index=new Map([...readFileSync('REF-INDEX.md','utf8').matchAll(/^\| (R\d+) \| `([^`]+)`/gm)].map(([,id,file])=>[id,'../'+file]));
for(const [k,set] of Object.entries(lib.sets))if(k.startsWith(blind?'blind':'match')){
  for(const id in set){
    if(!blind)files.push(index.get(id));
    files.push(base+'/'+k+'/'+id+'.jpg');
  }
}
const missing=files.filter(f=>!f||!existsSync(f));
if(missing.length||files.length!==(blind?60:30)){
  console.error(JSON.stringify({files:files.length,missing:missing.length,examples:missing.slice(0,3)}));process.exit(1);
}
if(blind){
  let seed=798017;
  for(let i=files.length-1;i>0;i--){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const j=Math.floor(seed/4294967296*(i+1));[files[i],files[j]]=[files[j],files[i]];
  }
}
if(guesses&&blind){
  const answers=guesses.replace(/\s/g,'').toUpperCase();
  if(!/^[CRIEU]{60}$/.test(answers))throw Error('Expected 60 C/R/I/E/U labels');
  const scores={},wrong=[];
  for(const [i,file] of files.entries()){
    const expected=file.split('/').at(-1).split('-')[0],right=answers[i]===expected[0].toUpperCase();
    scores[expected]=(scores[expected]||0)+Number(right);
    if(!right)wrong.push(i+1);
  }
  console.log(JSON.stringify({scores,n:60,correct:60-wrong.length,firstMisses:wrong.slice(0,20)}));
  if(wrong.length>6)process.exitCode=1;
}else{
  const paths=join(mkdtempSync(join(tmpdir(),'astra-')),'paths');
  writeFileSync(paths,files.join('\n'));
  execFileSync('swift',['tools/proofs.swift',paths,base+'-'+mode,'2',blind?'5':'3',blind?'380':'500',blind?'230':'306'],{
    stdio:'inherit',env:{...process.env,BLIND:blind?'1':'0',CLANG_MODULE_CACHE_PATH:join(tmpdir(),'astra-swift-cache')}
  });
}
