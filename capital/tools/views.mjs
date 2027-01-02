// node tools/views.mjs <set> <output-dir> [signoff] — camera regressions, six per pass
import {spawnSync} from 'node:child_process';
import {statSync} from 'node:fs';
import {join} from 'node:path';
import lib from '../cameras.json' with {type:'json'};
const [set,out,mode='proof']=process.argv.slice(2);
const views=Object.entries(lib.sets[set]||{});
if(!views.length||!out||!['proof','signoff'].includes(mode)) throw Error('Specify a camera set and output folder');
for(let i=0;i<views.length;i+=6){
  const pass=views.slice(i,i+6);
  const {status,stdout,stderr}=spawnSync(process.execPath,['go.mjs',mode,'out='+out,...pass.map(([k,v])=>[k,...v].join(','))],{encoding:'utf8',timeout:130000});
  const errors=pass.filter(([key])=>!statSync(join(out,key+'.jpg'),{throwIfNoEntry:false})?.size);
  console.log(set,mode,stdout?.split('\n').find(s=>s.includes('loaded in'))||stderr?.slice(-300)||'no output',errors.map(([k])=>k).join(' '));
  if(status!==0||errors.length||!stdout.includes('errors []')) process.exit(1);
}
