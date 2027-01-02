// node tools/bake.mjs [routes|canal|build] — local cached route compilation or bundle, from capital/
import {readFileSync as read,writeFileSync as write,existsSync,mkdirSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {compileRoutes} from '../skeleton/sections.mjs';
const action=process.argv[2]??'build', dir='../Plan/Astra-review/cache';
mkdirSync(dir,{recursive:true});
const key=files=>{const hash=createHash('sha256');for(const f of files.sort()) hash.update(f+'\0').update(read(f));return hash.digest('hex')};
function step(name,sources,output,run){
  const file=dir+'/'+name+'.sha256', digest=key(sources);
  if(existsSync(output)&&existsSync(file)&&read(file,'utf8')===digest+key([output]))return console.log(name,'unchanged');
  run(); write(file,digest+key([output]));console.log(name,'updated',digest.slice(0,10));
}
if(!['routes','canal','build'].includes(action))throw Error('Unknown stage');
const districts=['north','south','suburb','under'], plans=districts.map(d=>'skeleton/versions/'+d+'-streets.json');
const load=f=>JSON.parse(read(f));
step('routes',['tools/bake.mjs','skeleton/sections.mjs','skeleton/3d/data/city.json',...plans],'src/route-sections.json',()=>{
  const data=compileRoutes(load('skeleton/3d/data/city.json'),Object.fromEntries(districts.map((d,i)=>[d,load(plans[i])])));
  write('src/route-sections.json',JSON.stringify(data));
});
if(action==='canal')step('parcels',['bake-canal.mjs','skeleton/parcels.mjs','skeleton/versions/streets.json','skeleton/versions/world-y.bin'],'src/canal-map.json',()=>execFileSync(process.execPath,['bake-canal.mjs'],{stdio:'inherit'}));
if(action==='build'){
  const inputs=['build.mjs',...['src','../drone/src'].flatMap(d=>readdirSync(d,{recursive:true}).filter(f=>/\.(js|json|mjs|wgsl|jpg|html)$/.test(f)).map(f=>d+'/'+f))];
  step('bundle',inputs,'capital.html',()=>execFileSync(process.execPath,['build.mjs'],{stdio:'inherit'}));
}
