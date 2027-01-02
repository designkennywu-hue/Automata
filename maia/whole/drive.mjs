// Drives every route in drives.json on the finished world, with the real floor, walls and car. node maia/whole/drive.mjs [filter]
import {regionPool} from '../mesh-pool.mjs';
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {fork} from 'node:child_process';
import {drones} from '../../capital/chunk/drones.mjs';
const DIR='maia/'+(process.env.DIR||'whole')+'/';
const jobs=JSON.parse(readFileSync(DIR+'drives.json')).filter(j=>!process.env.ONLY||j.name.includes(process.env.ONLY));
if(process.argv[2]!=='part'){
 const n=Math.min(8,jobs.length),all=[];
 await Promise.all([...Array(n).keys()].map(i=>new Promise(r=>{const c=fork(process.argv[1],['part',i,n]);c.on('message',m=>all.push(...m));c.on('exit',r)})));
 const bad=all.filter(r=>!r.finished||r.hit>1.5||r.error),short=all.length!==jobs.length;
 writeFileSync(DIR+'drive-report.json',JSON.stringify(all));
 console.log('drives',all.length,'of',jobs.length,'finished cleanly',all.length-bad.length,'| worst bump',Math.max(...all.map(r=>r.hit||0)).toFixed(1),'| off the road, frames',all.reduce((a,r)=>a+(r.lost||0),0));
 for(const r of bad.slice(0,60))console.log(r.name,r.error||`${r.finished?'done':'stopped'} ${r.at}/${r.count} bump ${r.hit.toFixed(1)} side ${r.maxSide.toFixed(1)} gap ${r.maxGap.toFixed(1)} at ${r.position.map(v=>Math.round(v*10)/10)} first ${JSON.stringify((r.impacts[0]||[]).map(v=>Math.round(v*10)/10))}`);
 if(short)process.exitCode=1;
}else{
 const {build}=createRequire(new URL('../../capital/package.json',import.meta.url))('esbuild');
 const out=await build({stdin:{resolveDir:process.cwd(),contents:`export {unpack} from './maia/map.js';export {height} from './maia/land.js';export {reach} from './capital/src/reach.js';export {drive} from './maia/drive73.js';`},bundle:true,write:false,platform:'node',format:'cjs',plugins:[regionPool,{name:'land',setup(b){b.onResolve({filter:/^\.\/land\.js$/},a=>/\/(meshes|layers|reach|main)\.js$/.test(a.importer)?{path:process.cwd()+'/maia/land.js'}:undefined)}},drones('../../maia/land.js')]});
 const m={exports:{}};new Function('module','exports','require',out.outputFiles[0].text)(m,m.exports,createRequire(import.meta.url));
 const d=gunzipSync(readFileSync(DIR+'world.bin.gz')),world=await m.exports.unpack(()=>{},d.buffer.slice(d.byteOffset,d.byteOffset+d.byteLength)),W=m.exports.reach(world,null,m.exports.height);
 if(process.env.PROBE){for(const q of JSON.parse(process.env.PROBE)){const[n,x,y,z,dx,dz]=q;world.selectCells([x,y+2,z]);console.log(n);for(let s=-3;s<=6;s+=.5){const a=x+dx*s,b=z+dz*s,f=W.floor(a,b,y+.3,.45);console.log(' ',s,'floor',f.toFixed(2),'ground',W.ground(a,b).toFixed(2),'solid',[.35,.6,1,1.5].map(h=>+!!W.solid(a,b,f+h,f+h+.2)).join(''))}}process.exit()}
 const res=[];for(let i=+process.argv[3];i<jobs.length;i+=+process.argv[4]){const j=jobs[i];try{const p=j.points;world.selectCells([p[0][0],j.y+2,p[0][1]]);const r=m.exports.drive(W,{...j,y:j.y+.3});delete r.trace;r.impacts=r.impacts.slice(0,4);res.push(r)}catch(e){res.push({name:j.name,error:String(e.stack).slice(0,300)})}}
 process.send(res,()=>process.exit());
}
