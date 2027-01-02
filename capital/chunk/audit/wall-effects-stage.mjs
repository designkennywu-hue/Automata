// T-078. A private B23 Wall copy. Separate, precompiled pipelines leave
// the original shader strings and layout-auto binding groups intact.
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {cpSync,existsSync,mkdirSync,statSync,symlinkSync,writeFileSync,unlinkSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {control} from './idle-fleet-base.mjs';
import {hold,read,src,digest,replaceOnce,json,save} from './idle-city-base.mjs';
import {stampEngine,stampGlass} from './fleet-gpu-stage.mjs';
import {root,baseline} from './wall-effects-stats.mjs';
const base='/tmp/astra-b23/wall-cargo/stage.json',manifest=root+'/stage.json',
  engine='/capital/src/engine.js',glass='/capital/src/chunk/shop-glass.js',pages=root+'/pages';

// Applied after the builder's Wall, rooms, shadow bias and rain transforms.
// This function is used verbatim in both the offline check and the page.
export function lower(SH){
  function change(s,a,b){
    if(s.split(a).length!==2)throw Error('T-078 missing or repeated shader anchor '+a);
    return s.replace(a,()=>b);
  }
  const AO=change(SH.AO,'k<5;k++){ let u=(f32(k)+j2)/5.;','k<3;k++){ let u=(f32(k)+j2)/3.;');
  const SOFT=change(SH.AOSOFT,'for(var y=-2;y<=2;y++){ for(var x=-2;x<=2;x++){',
    'for(var y=-1;y<=1;y++){ for(var x=-1;x<=1;x++){');
  let L=change(SH.LIGHT,'i<6;i++){ let k=sqrt((f32(i)+.5)/6.)*wide;',
    'i<3;i++){ let k=sqrt((f32(i)+.5)/3.)*wide;');
  L=change(L,'return s/6.; }','return s/3.; }');
  L=change(L,'i<8;i++){ let t=(f32(i)+.35+j*.65)/8.;','i<4;i++){ let t=(f32(i)+.35+j*.65)/4.;');
  // Keep the first and last distances on the exponential reflection march.
  L=change(L,'i<24;i++){ let q=p+r*(t*','i<12;i++){ let q=p+r*(t*');
  L=change(L,'pt=t; t*=1.32;','pt=t; t*=1.786936537;');
  return {AO,SOFT,L};
}
export function patch(source){
  let s=stampEngine(source);
  const put=(k,v)=>{s=replaceOnce(s,k,v)};
  const at='const bg = (p, e) =>';
  put(at,`const trial24 = globalThis.__wallEffects = {mode:'off',last:'off',frame:-1};
  const low24 = (${lower.toString()})(SH);
  const [aoLow24,softLow24,liLow24]=await Promise.all([
    full('gaps24',low24.AO,'r8unorm'),full('gapsoft24',low24.SOFT,'r8unorm'),full('light24',low24.L,HDR)]);
  `+at);
  for(const [text,k] of [['softB: bg(softP, [ub, d, n, aoR])','soft'],['aoB: bg(aoP, [ub, d, n])','ao'],
      ['liB: hist.map(q => grid.map(G => bg(liP, [ub, d, a, n, e, ao, smA, cmp, nt.createView(), rep, lights, pillars, q, lin, air, ...G])))','li']]){
    put(text,text+', '+text.replace(k+'B:',k+'B24:').replace(k+'P,',k+'Low24,'));
  }
  const ao="pass(T.aoR, aoP, T.aoB, { t: 'gaps' }); pass(T.ao, softP, T.softB);";
  put(ao,`const fx24 = trial24.mode;
    if(fx24!=='off'&&fx24!=='lighting'&&fx24!=='occlusion')throw Error('Unknown screen setting');
    if(fx24!=='off'&&(!S.bounce||globalThis.__BIOME__!=='wall'))throw Error('T-078 applies to Wall new light only');
    trial24.last=fx24;trial24.frame=frame;
    if(fx24==='occlusion'){
      pass(T.aoR, aoLow24, T.aoB24, { t: 'gaps' }); pass(T.ao, softLow24, T.softB24, { t: 'gapsoft' });
    }else{${ao}}`);
  const li="pass(T.lit, liP, T.liB[old][V0.side], { t: 'light' });";
  put(li,`if(fx24==='lighting')pass(T.lit, liLow24, T.liB24[old][V0.side], { t: 'light' });else ${li}`);
  return s;
}

// Bundle only the shader inputs using the same swap callbacks as the build.
// No HTML parsing and no GPU or browser. This is a source check, not WGSL compilation.
function inspect(){
  const dir=root+'/capital/chunk',script=dir+'/.effects24.mjs';
  const text=read(dir+'/build.mjs'),pre=text.split('if(process.env.CHECK_LIBRARY_SHADERS)')[0];
  assert(pre.length<text.length);
  hold();assert(!existsSync(script));
  writeFileSync(script,pre+`
const probe=await build({entryPoints:[join(src,'shaders.js')],bundle:true,format:'cjs',write:false,plugins:[drones(LAND),swap]});
const {runInNewContext}=await import('node:vm');
const module={exports:{}},location=new URL('https://example.invalid/city.html?biome=wall');
runInNewContext(probe.outputFiles[0].text,{module,exports:module.exports,location,__BIOME__:'wall',URLSearchParams,atob,TextDecoder});
const {AO,AOSOFT,LIGHT}=module.exports;
process.stdout.write(JSON.stringify({AO,AOSOFT,LIGHT}));
`);
  let code;
  try{code=execFileSync(process.execPath,[script,'city'],{encoding:'utf8',cwd:root+'/capital',maxBuffer:4e6,env:{...process.env,TMPDIR:root,GOMAXPROCS:'2'}})}
  finally{unlinkSync(script)}
  const SH=JSON.parse(code),low=lower(SH);
  const hash=s=>createHash('sha256').update(s).digest('hex');
  const names={AO:'AO',SOFT:'AOSOFT',L:'LIGHT'},out={};
  for(const [k,n] of Object.entries(names)){
    const s=low[k],a=SH[n],bindings=q=>q.match(/@binding\(\d+\)[^;]+;/g);
    assert.notEqual(s,a);assert.deepEqual(bindings(s),bindings(a));
    assert.match(s,/@fragment/);assert.doesNotMatch(s,/\b(undefined|NaN)\b/);
    // Only numeric constants within the intended kernels may differ.
    const skeleton=t=>t.replace(/\d+(?:\.\d*)?/g,'#');
    assert.equal(skeleton(a),skeleton(s));
    out[n]={original:hash(a),lower:hash(s)};
  }
  assert(Math.abs(1.786936537**11/1.32**23-1)<1e-8);
  for(const k of ['shadowTap9(','shade(p)','let bare=g.ship.w*sh1(q0)','r2>l.p.w*l.p.w','cone*w*w/(r2+l.c.w)'])assert(low.L.includes(k),k);
  return out;
}
function verify(){
  const origin=json(base);assert.equal(origin.control,control);
  assert.equal(digest(control+engine),origin.inputs.engine);assert.equal(digest(control+glass),origin.inputs.glass);
  assert.equal(read(root+engine),patch(read(control+engine)));
  assert.equal(read(root+glass),stampGlass(read(control+glass)));
  for(const [file,sig] of Object.entries(origin.same))assert.equal(digest(root+file),sig,file);
  const bytes=statSync(pages+'/city.html').size;assert(bytes>1e6);
  return {control,base,unchanged:Object.keys(origin.same).length,engine:digest(root+engine),glass:digest(root+glass),
    pages,bytes,shaders:inspect()};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  hold();const checking=process.argv.includes('--verify');
  if(!checking&&!process.argv.includes('--resume')){
    assert(!existsSync(root),'Keep the original stage. Use --verify.');
    mkdirSync(pages,{recursive:true});
    for(const name of ['capital','drone'])cpSync(control+'/'+name,root+'/'+name,{recursive:true,verbatimSymlinks:true});
    symlinkSync(src+'/node_modules',root+'/node_modules','dir');
    writeFileSync(root+engine,patch(read(control+engine)));
    writeFileSync(root+glass,stampGlass(read(control+glass)));
    save(root+'/baseline.json',baseline());
    hold();
    execFileSync(process.execPath,['chunk/build.mjs','city',pages],{cwd:root+'/capital',stdio:'inherit',
      env:{...process.env,TMPDIR:root,GOMAXPROCS:'2'}});
  }
  const result=verify();
  if(checking){
    assert.deepEqual(json(manifest),result);assert.deepEqual(json(root+'/baseline.json'),baseline());
  }else {assert(!existsSync(manifest));save(manifest,result)}
  console.log(result.pages,result.bytes,'bytes',result.unchanged,'unchanged sources',Object.keys(result.shaders));
}
