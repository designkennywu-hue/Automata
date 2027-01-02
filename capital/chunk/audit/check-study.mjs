// Evaluate the build's own substitutions with both trial URLs. No built
// HTML is read and no hardware rendering is implied.
import {readFileSync,writeFileSync,unlinkSync,statSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';
const [dir,mode]=process.argv.slice(2),root=resolve(dir,'capital'),chunk=join(root,'chunk');
const read=p=>readFileSync(p,'utf8');
const integrated=mode==='cityJobs'||mode==='allJobs';
const spec=integrated?['city','towers'].flatMap(name=>['','1','2','3'].map(i=>[name,'city.html?'+(name==='towers'?'biome=towers&':'')+'seed=8'+(i?'&jobSeed='+i:'')])):mode==='jobs'?['city','towers'].flatMap(name=>[1,2,3].map(i=>[name,'city.html?'+(name==='towers'?'biome=towers&':'')+'seed=8&jobSeed='+i])):[['city','city.html?seed=8']];
const page=resolve(dir,mode==='jobs'||integrated?'pages/city.html':'city.html');
const stat=statSync(page);
const target=join(chunk,'check-study.mjs');
let script=read(join(chunk,'build.mjs'));
const line=script.match(/  auditShaders\(shaders.outputFiles.*?;\n/)?.[0];
assert(line);
script=script.replace(line,()=>`  const code=shaders.outputFiles[0].text;
  const urls=${JSON.stringify(spec)};
  const {runInNewContext}=await import('node:vm');
  for(const [name,url] of urls){
    const module={exports:{}};
    runInNewContext(code,{module,exports:module.exports,location:new URL(url,'https://localhost/'),__BIOME__:name,URLSearchParams,atob,TextDecoder});
    const {GEO}=module.exports;
    const needsFilm=${mode==='jobs'}||(${integrated}&&(name==='city'||${mode==='allJobs'})&&url.includes('jobSeed='));
    if(GEO.includes('let filmCount=')!==needsFilm||GEO.includes('let surfaceC=')!==${mode==='court'})throw Error('Missing or unexpected shader in '+url);
    console.log(url,GEO.length);
  }
  auditShaders(code,urls);
`);
writeFileSync(target,script,{flag:'wx'});
try{execFileSync(process.execPath,[target,'city'],{cwd:root,stdio:'inherit',env:{...process.env,CHECK_LIBRARY_SHADERS:'1'}})}
finally{unlinkSync(target)}
console.log('Page',page,stat.size,stat.mtime.toISOString());
