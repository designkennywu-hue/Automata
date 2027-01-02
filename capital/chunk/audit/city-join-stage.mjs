// T-065 · four freezes, one fixed seed. No writes to shared City.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,copyFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {snapshot,local,repo,json,save,read} from './junction-block-base.mjs';
import {ready} from './school-court-base.mjs';
export const home='/tmp/astra-b22/joined',source='/tmp/astra-b21/diner/after/capital',
 rim='/tmp/astra-b17/junction/after-B9d8Bb/capital',corner='/tmp/astra-b20/lantern/study-r1fFCI/after/capital',
 school='/tmp/astra-b21/school/night-vlDgKO/capital',luna='/tmp/astra-b19/luna/after/capital';
export const file=join(home,'paths.json'),model='src/chunk/junction63.json',entry='src/chunk/interiors.js';
export const patch=(s,a,b)=>{assert.equal(s.split(a).length,2,a.slice(0,90));return s.replace(a,()=>b)};
function combine(){
 const [R,L,S]=[rim,corner,school].map(src=>json(join(src,model)));
 const n=R.data.length/12,k=L.data.length/12,g=S.eastStudy.original+1;
 assert.deepEqual([n,k,g],[2828,5167,2829]);
 assert.deepEqual(L.params,S.params);
 assert.deepEqual(L.draws.slice(0,26),S.draws.slice(0,26));
 const report={base:n,corner:k,school:S.data.length/12-g,changes:[],lights:[],both:[],cornerFaces:[]};
 for(const key of Object.keys(S.shapes)){
   if(key==='jb_fill'){
     assert.equal(L.shapes[key].length-S.shapes[key].length,36);
   }else if(L.shapes[key])assert.deepEqual(L.shapes[key],S.shapes[key],key);
   L.shapes[key]=S.shapes[key];
 }
 // The two junction layouts share 2,828 instances. Protect the kit
 // addresses where the two corner buildings have been opened up.
 for(let i=0;i<n;i++){
   const at=i*12,row=m=>m.data.slice(at,at+12);
   const a=row(R),b=row(L),s=row(S);
   assert.deepEqual(a.slice(0,7),s.slice(0,7));
   const cut=b.slice(0,7).some((v,j)=>v!==a[j]);
   if(cut)report.changes.push(i);
   if(s[7]===9)report.lights.push(i);
   if(s[7]===9&&cut)report.both.push(i);
   const [u,v]=local([a[0],a[2]]);
   // Frozen multi-surface meshes use the Lantern fragment shader
   // selector. Preserve the exact tag and tint on all of those.
   if(cut||b[7]!==a[7]||!a[0]||u>=5&&u<82&&Math.abs(v)<38){
     report.cornerFaces.push(i);continue;
   }
   for(let j=7;j<12;j++)L.data[at+j]=s[j];
 }
 assert.deepEqual(report.changes,[0,3,4,23,27,28]);
 assert.deepEqual(report.both,[4,28]);
 assert.equal(S.draws[26].mesh,'jb_gutter');
 assert.equal(L.draws.at(-1).mesh,'jb_gutter');
 L.data.push(...S.data.slice(g*12));
 for(const d of S.draws.slice(27))L.draws.push({...d,first:d.first+k-g});
 L.eastStudy={...S.eastStudy,original:k};
 const cover=new Uint8Array(L.data.length/12);
 for(const d of L.draws)for(let j=d.first;j<d.first+d.count;j++)assert.equal(cover[j]++,0);
 assert(cover.every(x=>x===1));
 return {data:L,report};
}
function compose(root){
 const a=read(join(source,entry)),b=read(join(corner,entry)),s=read(join(school,entry));
 const cut=(text,start,end)=>{const i=text.indexOf(start),j=text.indexOf(end,i+1);assert(i>=0&&j>i);return text.slice(i,j)};
 const lights=cut(s,'function courtLights','import junctionData');
 const junction=cut(b,'import junctionData','import {lockHouse}');
 assert(s.includes(junction));
 const install=cut(s,'function install(w,model)','import {lockHouse}');
 const zones=cut(b,"  if(name==='city'&&world.T?.junction63){","  if(name==='city')threadDusk(world);");
 const dusk="  if(name==='city')threadDusk(world);";
 const bank=cut(s,"  if(name==='city')courtLights(world,",dusk);
 const body=cut(s,"  if(name==='city'){\n   install(world,junctionData);","  return world;\n}");
 const anchor="  if(name==='city')installPassages(world,edits);\n";
 let z=patch(a,dusk,zones+dusk);
 z=patch(z,anchor,anchor+body+bank);
 writeFileSync(join(root,entry),lights+junction+install+z);
}
export function stage(){
 ready();mkdirSync(home,{recursive:true});
 execFileSync(process.execPath,['chunk/audit/city-join-address.mjs'],{cwd:repo,stdio:'inherit'});
 const {data,report}=combine();
 const folder=mkdtempSync(join(home,'district-')),root=snapshot(folder,source),pages=join(folder,'pages');
 const f='src/chunk/finish-look.js',dense='src/chunk/dense.js';
 const shader=execFileSync('git',['merge-file','-p',...[corner,rim,source].map(d=>join(d,f))],{encoding:'utf8'});
 assert(shader.includes('ljRoad')&&shader.includes('veil59')&&!shader.includes('<<<<<<<'));
 assert.equal(read(join(school,dense)),read(join(corner,dense)));
 copyFileSync(join(corner,dense),join(root,dense));
 writeFileSync(join(root,f),shader);
 mkdirSync(join(root,'chunk/audit'),{recursive:true});
 for(const k of ['load.mjs','shaders.mjs'])copyFileSync(join(source,'chunk/audit',k),join(root,'chunk/audit',k));
 save(join(root,model),data);save(join(folder,'conflicts.json'),report);
 copyFileSync(join(home,'passage-joined.json'),join(root,'src/chunk/passage-city.json'));
 compose(root);
 mkdirSync(pages);
 ready();
 execFileSync(process.execPath,['chunk/build.mjs','city',pages],{cwd:root,stdio:'inherit',env:{...process.env,GOMAXPROCS:'2'}});
 save(file,{folder,root,pages,source,corner,school,luna});
 console.log(folder,report.changes,report.both,report.cornerFaces.length);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)stage();
