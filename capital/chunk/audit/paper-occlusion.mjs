// T-097. Three throwaway derivatives of the frozen B30 page, never
// installed into a shared page. The highlight trial leaves AO intact.
// The sign of roughness is an exact, reversible probe tag in rgba16float.
import {boot} from './paper-boot.mjs';
import assert from 'node:assert/strict';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {snapshot} from './junction-block-base.mjs';
import {hold,json,read,digest,save,replaceOnce,src} from './idle-city-base.mjs';
import {guarded} from './ward-ledger-stage.mjs';
const base=json('/tmp/astra-b30/lamps/built.json'),folder='/tmp/astra-b32/leaves';
hold();
assert.equal(digest(base.pages+'/city.html'),base.hash);
assert.equal(base.hash,json(src+'/chunk/shots/city/B30/paper-check.json').candidate);
const report=json(src+'/chunk/shots/city/B31/canopy.json');
assert.equal(report.page,base.hash);
assert.equal(report['paper20-day'].closest.id,102102);
assert.equal(report['paper30-day'].closest.id,102103);
mkdirSync(folder,{recursive:true});
const meta={control:base.hash,terms:['day','night'].flatMap(sky=>[20,30].map(m=>base.terms.find(k=>k.startsWith('paper'+m+'-'+sky+','))))};
assert(meta.terms.every(Boolean));
for(const code of ['open','turn','glint']){
 hold();
 const dir=mkdtempSync(folder+'/'+code+'-'),root=snapshot(dir,base.root),pages=dir+'/pages';
 const file=root+'/src/chunk/foliage-pass.js',light=root+'/src/shaders.js';
 // The coverage gate only ever compares a positive noise value with z.
 // A negative lower limit therefore preserves coverage. Tag only the
 // close cutouts on woody plants. Exclude grass, timber and impostors.
 const marker='o.coverage.y=nearMix;';
 let foliage=replaceOnce(read(file),marker,marker+
  '\n    if(!intermediate && layer>=0 && layer<6){o.coverage.z=-1.;}');
 {
  const rain=root+'/src/chunk/rain-look.js';
  writeFileSync(rain,replaceOnce(read(rain),'var rough=N.w;', 'var rough=abs(N.w);'));
  foliage=replaceOnce(foliage,'vec4f(N,rough-.24*wet)','vec4f(N,(rough-.24*wet)*select(1.,-1.,o.coverage.z<0.))');
  const action=code==='open'?'if(tagged){return vec4f(1.);}':
    'if(tagged && dot(n,g.eye.xyz-p)<0.){n=-n;}';
  const tag='let nsurf=textureLoad(nn,c,0); let tagged=nsurf.w<0.; var n=nsurf.xyz; ';
  const spec='fr*ggx(n,V,g.sun.xyz,rough)*nl';
  const sh=code==='glint'?replaceOnce(read(light),spec,
    spec+'*select(1.,smoothstep(0.,.18,dot(n,V)),N.w<0.)'):
    replaceOnce(read(light),'let n=textureLoad(nn,c,0).xyz; let z=g.res.w/d;',tag+action+' let z=g.res.w/d;');
  writeFileSync(light,sh);
 }
 writeFileSync(file,foliage);
 const anchors=await boot(root,code);
 mkdirSync(pages);
 await guarded(['chunk/build.mjs','city',pages],{cwd:root});
 meta[code]={dir,root,pages,anchors:anchors.length,hash:digest(pages+'/city.html')};
 console.log(code,pages);
}
assert.equal(new Set([base.hash,meta.glint.hash,meta.open.hash,meta.turn.hash]).size,4);
save(folder+'/built.json',meta);
