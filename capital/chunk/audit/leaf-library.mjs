// T-100. Freeze the present library, then transform a second disposable
// copy only. A shader hook after the existing rain/biome substitutions
// protects Monument's own direct-light and wetness anchors.
import {snapshot} from './junction-block-base.mjs';
import {hold,read,save,digest,json,replaceOnce,src} from './idle-city-base.mjs';
import {guarded} from './ward-ledger-stage.mjs';
import {copyFileSync,writeFileSync,mkdirSync,mkdtempSync} from 'node:fs';
import assert from 'node:assert/strict';
const dir='/tmp/astra-b35/leaves',stage=process.argv[2]||'pair';
assert(['pair','turn','glint','no-reflection','no-soak'].includes(stage));
const flags={turn:stage!=='glint',glint:stage!=='turn'};
const approved=json('/tmp/astra-b33/leaves/built.json');
assert.equal(digest(approved.pages+'/city.html'),json(src+'/chunk/shots/city/B33/boot.json').hash);
const fn=read(approved.root+'/src/shaders.js').match(/fn leafSun\(.*?\}/)?.[0];
assert(fn?.includes('smoothstep(0.,.18,nv)'));
const turn='let nsurf=textureLoad(nn,c,0); let tagged=nsurf.w<0.; var n=nsurf.xyz; if(tagged && dot(n,g.eye.xyz-p)<0.){n=-n;}';
const spec='fr*ggx(n,V,g.sun.xyz,rough)*nl';
const signed='vec4f(N,(rough-.24*wet)*select(1.,-1.,o.coverage.z<0.))';
const marker='if(!intermediate && layer>=0 && layer<6){o.coverage.z=-1.;}';
const lobe='leafSun('+spec+',dot(n,V),nl,N.w<0.)';
for(const s of [fn,turn,lobe])assert(read(approved.root+'/src/shaders.js').includes(s));
for(const s of [signed,marker])assert(read(approved.root+'/src/chunk/foliage-pass.js').includes(s));
function mutate(root){
 const patch=(path,edits)=>{
  const p=root+'/src/'+path+'.js';
  const before=read(p),after=edits.reduce((src,[a,b])=>replaceOnce(src,a,b),before);
  assert.equal(edits.toReversed().reduce((s,[a,b])=>replaceOnce(s,b,a),after),before);
  writeFileSync(p,after);
 };
 const plain='let n=textureLoad(nn,c,0).xyz; let z=g.res.w/d;';
 if(flags.turn)patch('shaders',[[plain,turn+' let z=g.res.w/d;']]);
 const hook='o.coverage.y=nearMix;';
 patch('chunk/foliage-pass',[[hook,hook+marker],['vec4f(N,rough-.24*wet)',signed]]);
 const anchor="return globalThis.__BIOME__==='city'?cityLighting(light,patch):light;";
 const post=[
   ['rough=N.w;','rough=abs(N.w);'],
   ...flags.glint?[['fn ggx(',fn+'\nfn ggx('],[spec,lobe]]:[],
   ...stage==='no-reflection'?[['if(rough<.47&&m!=6u)','if(rough<.47&&m!=6u&&N.w>=0.)']]:[],
   ...stage==='no-soak'?[['if(g.ship.w>.01&&m!=16u','if(N.w>=0.&&g.ship.w>.01&&m!=16u']]:[]
 ];
 patch('chunk/rain-look',[[anchor,"const assembled=globalThis.__BIOME__==='city'?cityLighting(light,patch):light;\n"+
   "  return patch(assembled,"+JSON.stringify(post)+".filter(([key])=>globalThis.__BIOME__==='city'||!key.startsWith('if(g.ship.w')).map(([key,value])=>[key,()=>value]));"]]);
}
async function build(tag,source){
 hold();
 const folder=mkdtempSync(dir+'/'+tag+'-'),root=snapshot(folder,source),pages=folder+'/pages';
 mkdirSync(pages);
 mkdirSync(root+'/chunk/audit',{recursive:true});
 const suite=src+'/chunk/audit/shaders.mjs';
 copyFileSync(suite,root+'/chunk/audit/shaders.mjs');
 assert.equal(digest(suite),digest(root+'/chunk/audit/shaders.mjs'));
 if(tag!=='control')mutate(root);
 const target=tag.startsWith('no-')?'city':'all';
 await guarded(['chunk/build.mjs',target,pages],{cwd:root,env:{...process.env,GOMAXPROCS:'2',CHECK_LIBRARY_SHADERS:'1'}});
 await guarded(['chunk/build.mjs',target,pages],{cwd:root});
 const hashes={};
 for(const key of target==='city'?['city']:['city','town','suburb'])hashes[key]=digest(pages+'/'+key+'.html');
 return {root,pages,hashes,suite:digest(suite)};
}
hold();
mkdirSync(dir,{recursive:true});
const control=stage==='pair'?await build('control',src):json(dir+'/pair.json').control;
const trial=await build(stage,control.root);
for(const [key,hash] of Object.entries(trial.hashes))assert.notEqual(hash,control.hashes[key]);
assert.equal(control.suite,trial.suite);
for(const key of ['engine.js','draw-ranges.js','reach.js','chunk/dense.js','chunk/library.js','chunk/interiors.js'])
 assert.equal(digest(control.root+'/src/'+key),digest(trial.root+'/src/'+key));
save(dir+'/'+stage+'.json',{control,trial,flags});
console.log(stage,control.pages,trial.pages);
