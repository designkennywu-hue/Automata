// CHECK_LIBRARY_SHADERS=1 node chunk/build.mjs all
// Exercise the same text substitutions as the library's runtime. This catches
// missing anchors and feature leaks before a WebGPU device is requested.
import assert from 'node:assert/strict';
import {foliageCode} from '../../src/chunk/foliage-pass.js';
import {runInNewContext} from 'node:vm';
export function auditShaders(script,biomes){
  assert(biomes.length);
  for(const [name,url] of biomes){
    const module={exports:{}};
    const location=new URL(url,'https://localhost/');
    runInNewContext(script,{module,exports:module.exports,location,__BIOME__:name,URLSearchParams,atob,TextDecoder});
    const {GEO,LIGHT,HEAD,INST}=module.exports;
    assert.equal(GEO.includes('let standCloud='),name==='towers',name+' valley surface');
    const eye=foliageCode(HEAD+INST,false),sun=foliageCode(HEAD+INST,true);
    for(const src of [GEO,eye,sun])assert.match(src,/fn breeze\(/);
    for(const src of [eye,sun])assert.match(src,/textureSampleGrad\(leaves/);
    assert.match(eye,/return turfVertex\(v,n,i,I\)/);
    assert.match(eye,/if\(o.layer == -3\)/);
    assert.match(eye,/let shelter=/);
    assert.match(eye,/let tangent=|var tangent=/);
    assert.match(eye,/sky=f32\(bits>>10u\)/);
    assert.match(sun,/o.pos=g.sh0/);
    assert.match(eye,/o.pos.x\+=g.jit.x/);
    for(const src of [GEO,LIGHT,eye,sun]){
      assert.match(src,/@fragment/);
      assert.doesNotMatch(src,/\b(?:undefined|NaN)\b/);
      const stack=[],pairs={'(':')','[':']','{':'}'};
      for(const c of src.replace(/\/\/.*|\/\*[\s\S]*?\*\//g,'').match(/[(){}[\]]/g)){
        if(c in pairs)stack.push(pairs[c]);
        else assert.equal(c,stack.pop(),name);
      }
      assert.equal(stack.length,0,name);
    }
    // Rescue 4's former 3.78 m depth tolerance let rain through the
    // changing room ceiling. Keep this separate from daytime lighting.
    if(name==='monument'){
      assert.match(LIGHT,/if\(cover\(p\)>.5\)/);
      assert.doesNotMatch(LIGHT,/fn rainExposure/);
    }else{
      assert.match(LIGHT,/fn shadowTap9\(/);
      assert.ok(LIGHT.includes('shadowTap9(p,min(.00021,(2.*g.jit.z/3072.)/18000.))'),name);
      assert.match(LIGHT,/\*rainExposure\(p\);/);
      assert.match(LIGHT,/let bare=g.ship.w\*rainExposure\(q0\);/);
    }
    assert.match(GEO,/let meadowMask=/);
    assert.match(GEO,/textureDimensions\(signs,0\)/);
    assert.match(GEO,/let panelUV9=/);
    assert.match(GEO,/let mortarB=/);
    for(const hook of ['let cutJointG=','let rubberG='])
      assert.equal(GEO.includes(hook),name==='wall',name+' '+hook);
    const mapped=['city','town','suburb','towers','future','wall'].includes(name);
    assert.equal(GEO.includes('fn turfWeight('),mapped,name);
    assert.equal(GEO.includes('let soilG='),mapped,name);
    assert.equal(GEO.includes('let reliefG='),mapped,name);
    console.log(name,'assembled',GEO.length,LIGHT.length);
  }
}
