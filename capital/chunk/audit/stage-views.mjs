import {stageSource} from './stage-source.mjs';
import {src,save,json,digest} from './idle-city-base.mjs';
import {execFileSync} from 'node:child_process';
import {writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const commands=[];
for(const biome of ['wall','city']){
 const dir='/tmp/astra-b42/'+biome,out='chunk/shots/'+biome+'/B42';
 const spec=stageSource(biome);
 const views=json(dir+'/poses.json');
 assert.equal(spec.hash,digest(spec.pages+'/city.html'));
 const shots=views.map(([name,x,y,z,yaw,pitch,fov],i)=>({name,x,y,z,yaw,pitch,fov,kind:i===0?'aerial':i<=2?'skyline':i<=5?'road':'ground'}));
 const terms=shots.concat(shots[0]).map(({name,x,y,z,yaw,pitch,fov},i)=>[name+(i===9?'-night':'-day'),x,y,z,0,yaw,pitch,fov,i===9?'night':'day'].join(','));
 const command=['node chunk/look.mjs',biome,out+'/survey','pages='+spec.pages,'seed=8 size=1920x1080 passes=1 fixed=1 rain=off',...terms].join(' ');
 mkdirSync(out,{recursive:true});
 commands.push(command);save(out+'/cameras.json',{hash:spec.hash,shots,terms});
 if(process.argv.includes('--preview')){
  execFileSync(process.execPath,['--import','./chunk/audit/passage-dom.mjs','chunk/audit/geometry.mjs',biome,dir+'/preview','seed=8','size=560x315','range=9500',...terms.slice(0,9)],
   {cwd:src,env:{...process.env,ROOT:spec.root,GOMAXPROCS:'2'},stdio:'inherit'});
 }
}
writeFileSync('/tmp/astra-b42/commands',commands.join('\n')+'\n');
