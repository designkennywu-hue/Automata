// Stage from B22 only. Never write to the source snapshot, including its page.
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,existsSync,readdirSync,mkdirSync,cpSync,symlinkSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const dir='/tmp/astra-b23/linen-home',base='/tmp/astra-b22/linen-rooms',cap=dir+'/capital',source=fileURLToPath(new URL('../../',import.meta.url));
const read=file=>readFileSync(file,'utf8'),json=f=>JSON.parse(read(f)),hash=v=>createHash('sha256').update(v).digest('hex'),digest=f=>hash(readFileSync(f));
const hold=()=>assert(!readdirSync(source+'../Plan/collab').some(s=>/^B\d+\.(ready|reviewing)$/.test(s)),'Pause during live timings');
const save=(name,data)=>writeFileSync(dir+'/'+name+'.json',JSON.stringify(data,null,2)+'\n');
const raw='775be06eb88a0c72ab70d58548c37d4841cfb7d12d477ae8c20597d4532ff00b';
hold();assert.equal(digest(base+'/pages/city.html'),raw);mkdirSync(dir,{recursive:true});
process.env.LINEN_TEST='bench+rail+sign';process.env.TMPDIR=dir;
const {abs,sin,cos,atan2,PI,tan,hypot,min,max}=Math,rad=PI/180,round=v=>+v.toFixed(5);

const args=new Set(process.argv.slice(2)),parts=['model','approach','rooms','life'];
const name=p=>'/src/chunk/linen-home-'+p+'.js';
const helper=p=>read(source+'chunk/audit/linen-home-'+p+'.mjs').replaceAll('../../src/chunk/','./').replaceAll('../../src/meshes.js','../meshes.js').replaceAll(".mjs';",".js';");
const body='/src/chunk/interiors.js',old=read(base+'/capital'+body),key="  if(name==='city')linenRooms(world);";
assert.equal(old.split(key).length,2);
const code="import {linenHome} from './linen-home-model.js';\n"+old.replace(key,key+"\n  if(name==='city')linenHome(world);");
if(args.has('--stage')){
 assert(!existsSync(dir+'/pages/city.html'),'Private page locked');
 if(!existsSync(cap)){
  for(const sub of ['capital','drone'])cpSync(base+'/'+sub,dir+'/'+sub,{recursive:true,verbatimSymlinks:true});
  symlinkSync(source+'node_modules',dir+'/node_modules','dir');mkdirSync(dir+'/pages');
 }
 writeFileSync(cap+body,code);
 for(const p of parts)writeFileSync(cap+name(p),helper(p));
}
assert.equal(read(cap+body),code);
for(const p of parts)assert.equal(read(cap+name(p)),helper(p));
for(const p of ['src/chunk/linen-entry.js','src/chunk/linen-rooms.js','src/chunk/linen-night.js','src/chunk/linen-trial.js','src/ground.js','src/camera-collision.js','src/reach.js','src/chunk/finish-look.js','../drone/src/prowl.js'])assert.equal(digest(cap+'/'+p),digest(base+'/capital/'+p));
process.env.ROOT=cap;
if(args.has('--cpu')){
 hold();
 const lenses=['Entry','Kitchen','Lobby','Stair','Rear','Hatch','Seat','Stand','Hall','BackRow','StairRow','Front','Dock','Cook','Sofa','Work'];
 execFileSync(process.execPath,[source+'chunk/audit/geometry.mjs','city',dir+'/cpu','seed=8','size=960x540','range=320',...lenses.map(k=>'ln'+k+'-day'),'lnStreet'],{cwd:cap,stdio:'inherit'});
}
if(args.has('--build')){
 hold();
 assert(!existsSync(dir+'/pages/city.html'),'Private page locked');
 const check=json(dir+'/checks.json');
 assert(check.ok&&check.control===raw&&check.sources.every(([p,q])=>digest(cap+p)===q));
 execFileSync(process.execPath,['chunk/build.mjs','city',dir+'/pages'],{cwd:cap,stdio:'inherit'});
 const page=digest(dir+'/pages/city.html');
 save('final',{page,checks:digest(dir+'/checks.json'),materials:digest(dir+'/after-materials.json')});
 console.log(page);
}
assert.equal(digest(base+'/pages/city.html'),raw);
