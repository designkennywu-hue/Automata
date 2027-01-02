// Short private B31 closing round. No shared shader or map changes.
import {snapshot} from './junction-block-base.mjs';
import {digest,json,save,read,replaceOnce,src,hold} from './idle-city-base.mjs';
import {kilnPrint,rookLettering} from './kiln-print.mjs';
import {mkdirSync,mkdtempSync,readdirSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const ref=json('/tmp/astra-b31/kiln/built.json'),dir='/tmp/astra-b36/kiln';
const active=readdirSync(src+'/../Plan/collab').filter(x=>/\.(ready|reviewing)$/.test(x));
if(active.length!==1||active[0]!=='B35.reviewing'||!read(src+'/BIOME-LOG.md').split('# B34')[0].includes('No timing in this batch'))hold();
assert.equal(digest(ref.pages+'/city.html'),ref.hash);
assert.equal(ref.hash,json(src+'/chunk/shots/city/B31/kiln.json').after.page);
const probe=json(dir+'/probes.json');
assert.equal(probe.trials[0].spill,0);
assert.equal(probe.newShop.dark,0);
mkdirSync(dir,{recursive:true});
const folder=mkdtempSync(dir+'/shop-'),root=snapshot(folder,ref.root),pages=folder+'/pages';
const chunk=root+'/src/chunk',sign=chunk+'/room-signs.js',file=chunk+'/interiors.js',rooms=root+'/chunk/rooms.mjs';
writeFileSync(file,kilnPrint.toString()+'\n'+replaceOnce(read(file),'paperKiln(w,bank,base);w.lights=bank;', 'paperKiln(w,bank,base);kilnPrint(w,bank,base);w.lights=bank;'));
writeFileSync(sign,rookLettering.toString()+'\n'+replaceOnce(read(sign),'export function directoryFaces(ctx,world,height){','export function directoryFaces(ctx,world,height){\n  rookLettering(ctx,world,height);'));
const height='+(world?.interiors?.some(f=>f.tenants?.length)?256:0)';
writeFileSync(rooms,replaceOnce(read(rooms),height,height+'+(world?.rook?192:0)'));
for(const key of ['engine.js','shaders.js','reach.js','chunk/dense.js','chunk/dress.js','chunk/library.js'])
 assert.equal(digest(ref.root+'/src/'+key),digest(root+'/src/'+key));
mkdirSync(pages);
execFileSync(process.execPath,['chunk/build.mjs','city',pages],{cwd:root,env:{...process.env,GOMAXPROCS:'2'},stdio:'inherit',timeout:120000});
const hash=digest(pages+'/city.html'),poses=ref.terms.filter(x=>/^(c09|kiln|paper20|paper40)-/.test(x));
assert.notEqual(hash,ref.hash);
const a=-3.0591533752787794;
for(const mood of ['day','night']){
 for(const [view,u,v,h,yaw,pitch,fov] of [['bakeryPrint',31.98,8.4,11.86,94.7234,2,55],['clayPrint',44.43,8.75,11.83,94.7234,1,58],['blueSign',41.22,-4,11.65,4.7234,-23,58]]){
  poses.push([view+'-'+mood,196.959+Math.cos(a)*u+Math.sin(a)*v,h,6805.432-Math.sin(a)*u+Math.cos(a)*v,0,yaw,pitch,fov,mood].join(','));
 }
}
const terms=['day','night'].flatMap(mood=>poses.filter(t=>t.endsWith(','+mood)));
assert.equal(terms.length,14);
save(dir+'/built.json',{folder,root,pages,hash,control:ref.hash,terms});
const look='node chunk/look.mjs city chunk/shots/city/B36/',fixed=' pages='+pages+' seed=8 size=1920x1080 passes=1 fixed=1 rain=off ';
const commands=[look+'shop'+fixed+'starts=paperStart '+terms.join(' '),
 ...['day','night'].map(m=>look+'flight-'+m+fixed+'profile=paperFlight '+terms.find(t=>t.startsWith('c09-'+m+','))),
 'node chunk/play.mjs '+pages+' /tmp/astra-b36/play city scout,crawl,strike,prowl,rover,dash,valkyrie,car,vacuum,delivery,palm,taxi 239'];
writeFileSync(dir+'/commands',commands.join('\n')+'\n');
console.log(pages,hash);
