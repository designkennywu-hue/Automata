// T-097. One disposable, hash-bound page. Compile both sides once.
// Restore the exact untagged eye shader and original AO and lighting for A.
import {boot} from './paper-boot.mjs';
import {hold,json,save,read,digest,replaceOnce,src} from './idle-city-base.mjs';
import {guarded} from './ward-ledger-stage.mjs';
import {snapshot} from './junction-block-base.mjs';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
hold();
const wet=process.argv.includes('--wet');
const a=json('/tmp/astra-b30/lamps/built.json'),dir=wet?'/tmp/astra-b37/leaves':'/tmp/astra-b33/leaves';
assert.equal(a.hash,digest(a.pages+'/city.html'));
assert.equal(a.hash,json(src+'/chunk/shots/city/B32/boot.json').control);
const ray=json(src+'/chunk/shots/city/B33/edge.json');
assert.equal(ray.page,a.hash);
for(const k of ['paper55-day','paper60-day']){
 assert.equal(ray[k].highlights.peak.id,102105);
 assert(ray[k].highlights.peak.nv>.15&&ray[k].highlights.peak.current>.1);
}
mkdirSync(dir,{recursive:true});
const folder=mkdtempSync(dir+'/pair-'),root=snapshot(folder,a.root),pages=folder+'/pages';
function patch(file,changes){
 const p=root+'/src/'+file+'.js',before=read(p);
 const after=changes.reduce((s,[x,y])=>replaceOnce(s,x,y),before);
 assert.equal(changes.toReversed().reduce((s,[x,y])=>replaceOnce(s,y,x),after),before);
 writeFileSync(p,after);
}
const ao='let n=textureLoad(nn,c,0).xyz;',
 turn='let nsurf=textureLoad(nn,c,0); let tagged=nsurf.w<0.; var n=nsurf.xyz; if(tagged && dot(n,g.eye.xyz-p)<0.){n=-n;}',
 old='fr*ggx(n,V,g.sun.xyz,rough)*nl',
 glint='leafSun('+old+',dot(n,V),nl,N.w<0.)',
 fn='fn leafSun(lobe:vec3f,nv:f32,nl:f32,tag:bool)->vec3f{ return select(lobe,min(lobe*smoothstep(0.,.18,nv),vec3f(.014+.025*nl)),tag); }',
 mark='if(!intermediate && layer>=0 && layer<6){o.coverage.z=-1.;}',
 rough='vec4f(N,rough-.24*wet)',signed='vec4f(N,(rough-.24*wet)*select(1.,-1.,o.coverage.z<0.))';
const q=JSON.stringify,reflection='if(rough<.47&&m!=6u)',filtered='if(rough<.47&&m!=6u&&N.w>=0.)';
patch('chunk/rain-look',[['var rough=N.w;','var rough=abs(N.w);']]);
patch('shaders',[
 [ao+' let z=g.res.w/d;',turn+' let z=g.res.w/d;'],
 ...wet?[[reflection,filtered]]:[],
 ['fn ggx(',fn+'\nfn ggx('],[old,glint]
]);
patch('chunk/foliage-pass',[
 ['o.coverage.y=nearMix;','o.coverage.y=nearMix;'+mark],[rough,signed],
 ['async function program(shadow){','async function program(shadow,plain=false){'],
 ['const module=await mod(label,foliageCode(shared,shadow));',
  'const code=foliageCode(shared,shadow);const module=await mod(label,plain?code.replace('+q(mark)+',"").replace('+q(signed)+','+q(rough)+'):code);'],
 ['const [eye,sun]=await Promise.all([program(false),program(true)]);',
  'const [eye,sun,plainEye]=await Promise.all([program(false),program(true),program(false,true)]);'],
 ['shadow?sun:eye','shadow?sun:globalThis.__paper.turn||globalThis.__paper.glint||globalThis.__paper.wet?eye:plainEye']
]);
// The off/off light reads the original unsigned channel. With turn alone
// retain the magnitude restoration but remove the specular experiment.
const aoA='SH.AO.replace('+q(turn)+','+q(ao)+')',liA='SH.LIGHT.replace('+q(glint)+','+q(old)+').replace('+q(fn)+',"")';
const original=liA+'.replace('+q(filtered)+','+q(reflection)+')';
const initial='SH.LIGHT.replace('+q(filtered)+','+q(reflection)+')';
const defs=wet?'const leafFlags=globalThis.__paper={turn:true,glint:true,wet:true};'+
 'const [aoOld,liOld,liUnsigned,liDamp,liShine]=await Promise.all([full("plain gaps",'+aoA+',"r8unorm"),full("plain light",'+original+',HDR),full("untagged",'+original+'.replace("abs(N.w)","N.w"),HDR),full("wet only",'+liA+',HDR),full("glint only",'+initial+',HDR)]);':
 'const leafFlags=globalThis.__paper={turn:true,glint:true};'+
 'const [aoOld,liOld,liUnsigned]=await Promise.all([full("plain gaps",'+aoA+',"r8unorm"),full("plain light",'+liA+',HDR),full("untagged",'+liA+'.replace("abs(N.w)","N.w"),HDR)]);';
const bindings='aoB: bg(aoP, [ub, d, n]), liB: hist.map(q => grid.map(G => bg(liP, [ub, d, a, n, e, ao, smA, cmp, nt.createView(), rep, lights, pillars, q, lin, air, ...G])))';
const other=bindings.replaceAll(/(ao|li)([BP])/g,(_,id,what)=>id+'Old'+(what==='B'?'B':''));
const forms=wet?['liUnsigned','liDamp','liShine']:['liUnsigned'];
const extraLight=forms.map(key=>other.slice(other.indexOf('liOldB:')).replaceAll('liOld',key));
// Compiled variants of the light pass let each switch operate independently.
// Tagging has a cost, so the off/off/off configuration restores the unsigned eye too.
function pick(bind){
 const route=k=>bind?'T.'+k+'B':k==='li'?'liP':k;
 const signed='leafFlags.turn?'+route('liOld')+':'+route('liUnsigned');
 if(!wet)return 'leafFlags.glint?'+route('li')+':'+signed;
 return 'leafFlags.wet?(leafFlags.glint?'+route('li')+':'+route('liDamp')+'):(leafFlags.glint?'+route('liShine')+':'+signed+')';
}
patch('engine',[
 ['const [movP, rushP, misP]',defs+'const [movP, rushP, misP]'],
 [bindings,[bindings,other,...extraLight].join(', ')],
 ['function draw(cam, time) { const fx = out.fx;', 'function draw(cam, time) { const drawStart=performance.now(); const fx = out.fx;'],
 ['pass(T.aoR, aoP, T.aoB,','pass(T.aoR, leafFlags.turn?aoP:aoOld, leafFlags.turn?T.aoB:T.aoOldB,'],
 ['pass(T.lit, liP, T.liB[old][V0.side],','pass(T.lit, '+pick(false)+', ('+pick(true)+')[old][V0.side],'],
 ['const measured=sample?.submit(performance.now(),drawn,batches,W,H);','const stop=performance.now(); const measured=sample?.submit(stop,drawn,batches,W,H,stop-drawStart,redo,lookAgain);'],
 ['frameSample: null, drawOf:', 'frameSample: null, paperPair:leafFlags, drawOf:']
]);
const anchors=await boot(root,wet?'wet':'combined');
assert.equal(anchors.length,60);
mkdirSync(pages);
await guarded(['chunk/build.mjs','city',pages],{cwd:root});
const get=k=>a.terms.find(t=>t.startsWith(k+','));
const terms=[get('paper20-day'),get('paper30-day'),'paper55-day,142.14579062636398,11.82,6809.961026182518,0,86.7234,-5,58,day',
 'paper60-day,137.1627715923971,11.82,6810.372755835475,0,86.7234,-5,58,day',get('paper20-night'),get('paper30-night')];
assert(terms.every(Boolean));
const record={control:a.hash,terms,anchors:anchors.length,hash:digest(pages+'/city.html')};
save(dir+'/built.json',{...record,root,folder,pages});
save(src+'/chunk/shots/city/'+(wet?'B37':'B33')+'/boot.json',record);
console.log(pages,record.hash);
