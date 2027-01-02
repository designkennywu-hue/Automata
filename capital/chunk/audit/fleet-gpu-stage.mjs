// B23 T-071 / T-072. Stamp every pass without modifying any pipeline,
// attachment, scene, shader, draw, or shared source. Private copies only.
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {cpSync,existsSync,mkdirSync,statSync,symlinkSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {read,hold,digest,save,src,json,replaceOnce} from './idle-city-base.mjs';
export const root='/tmp/astra-b23/fleet-gpu';
export function stampGlass(source){
  return replaceOnce(replaceOnce(source,'return (encoder,T)=>','return (encoder,T,eye,stamp)=>'),
    'encoder.beginRenderPass({colorAttachments:',"encoder.beginRenderPass({...stamp('glass'),colorAttachments:");
}
export function stampEngine(source){
  const put=(a,b)=>{source=replaceOnce(source,a,b)};
  put("type: 'timestamp', count: 24","type: 'timestamp', count: 96");
  put('size: 192, usage: U.QUERY_RESOLVE','size: 768, usage: U.QUERY_RESOLVE');
  put('size: 192, usage: U.MAP_READ','size: 768, usage: U.MAP_READ');
  put('enc.copyBufferToBuffer(qb, 0, rb, 0, 192)','enc.copyBufferToBuffer(qb, 0, rb, 0, marks.length*16)');
  put('if (!timing) return {}; const i = marks.push(n) - 1;',
    "const i = marks.push(n) - 1; if(i>=48)throw Error('Pass limit'); if (!timing) return {};");
  put("colorAttachments: [0, 1].map(i => ({ view: see[i]",
    "...stamp('bounce'), colorAttachments: [0, 1].map(i => ({ view: see[i]");
  put("enc.beginComputePass()","enc.beginComputePass(stamp('gather'))");
  put("colorAttachments: [{ view: T.mv,","...stamp('velocity'), colorAttachments: [{ view: T.mv,");
  put('...(o.t ? stamp(o.t) : {})',
    "...stamp(o.t || (pipe===dnP?'down':pipe===upP?'up':pipe===softP?'gapsoft':pipe===taaP?'temporal':'unknown'))");
  put('glassPass?.(enc,T,cam.eye);','glassPass?.(enc,T,cam.eye,stamp);');
  // Native readback samples whichever frames finish its async map first.
  // During measurement copy every result once and read after the entire run.
  put('if (timing && !reading) { enc.resolveQuerySet',
    'if(out.frameSample?.fleet23)out.frameSample.fleet23(enc,qs,qb,marks,cam); else if (timing && !reading) { enc.resolveQuerySet');
  put('if (timing && !reading) { reading = true;',
    'if (timing && !reading && !sample?.fleet23) { reading = true;');
  put('frameSample: null,','frameSample: null, fleetProbe:23,');
  return source;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  hold();
  const verify=process.argv.includes('--verify'),prior='/tmp/astra-b22/idle',manifest=json(prior+'/stage.json'),result={};
  for(const biome of ['city','wall']){
    hold();
    const origin=prior+'/'+biome,target=root+'/'+biome,pages=target+'/pages';
    const engine='/capital/src/engine.js',glass='/capital/src/chunk/shop-glass.js';
    assert.equal(digest(origin+engine),manifest[biome].after);
    const patch=stampEngine(read(origin+engine)),window=stampGlass(read(origin+glass));
    if(!verify){
      assert(!existsSync(target),'Keep initial freeze, use --verify');
      mkdirSync(pages,{recursive:true});
      for(const f of ['capital','drone'])cpSync(origin+'/'+f,target+'/'+f,{recursive:true,verbatimSymlinks:true});
      symlinkSync(src+'/node_modules',target+'/node_modules','dir');
      writeFileSync(target+engine,patch);writeFileSync(target+glass,window);
      hold();
      execFileSync(process.execPath,['chunk/build.mjs','city',pages],{cwd:target+'/capital',stdio:'inherit',env:{...process.env,GOMAXPROCS:'2'}});
    }
    assert.equal(read(target+engine),patch);assert.equal(read(target+glass),window);
    for(const [f,sig] of Object.entries(manifest[biome].same))assert.equal(digest(target+'/'+f),sig,f);
    const bytes=statSync(pages+'/city.html').size;assert(bytes>1e6);
    result[biome]={origin,pages,engine:digest(target+engine),glass:digest(target+glass),bytes};
    console.log(biome,pages,bytes);
  }
  if(verify)assert.deepEqual(json(root+'/stage.json'),result);
  else save(root+'/stage.json',result);
}
