// Private diagnostics only. Run the build's own shader assembly hook before
// spending a live slot. Count the actual anchors consumed by the rain chain.
import {mkdirSync,writeFileSync} from 'node:fs';
import {read,replaceOnce,json} from './idle-city-base.mjs';
import {guarded} from './ward-ledger-stage.mjs';
import assert from 'node:assert/strict';
export async function boot(root,code){
 const wet=code==='wet',combined=wet||code==='combined';
 assert(root.startsWith(wet?'/tmp/astra-b37/leaves/':combined?'/tmp/astra-b33/leaves/':'/tmp/astra-b32/leaves/'));
 const rain=root+'/src/chunk/rain-look.js',original=read(rain);
 const out=root+'/chunk/audit',names=root+'/anchors.json';
 mkdirSync(out,{recursive:true});
 const test=read(new URL('./shaders.mjs',import.meta.url));
 // These private pages are only exercised at ?biome=city. Do not
 // certify the older Cloud Towers fork against today's library rules.
 const extra=`
    if(name==='city'){
      const array=module.exports;
      const count=src=>(src.match(/\\bN\\.w\\b/g)||[]).length;
      assert.equal(count(LIGHT),${wet?3:combined||code==='glint'?2:1});
      assert.ok(LIGHT.includes('var rough=abs(N.w);'));
      assert.equal(LIGHT.includes('if(rough<.47&&m!=6u&&N.w>=0.)'),${wet});
      assert.equal(LIGHT.includes('N.w<0.'),${combined||code==='glint'});
      assert.equal(array.AO.includes('let tagged=nsurf.w<0.'),${code!=='glint'});
      assert.ok(eye.includes('select(1.,-1.,o.coverage.z<0.)'));
      for(const [name,shader] of Object.entries(array)){
        if(typeof shader!=='string'||name==='LIGHT')continue;
        assert.equal(count(shader.replaceAll('N.w*N.w','0.')),0,name);
      }
      assert.ok(module.anchors.length>5);
      assert.ok(module.anchors.every(a=>a.hits===1));
      writeFileSync(${JSON.stringify(names)},JSON.stringify(module.anchors,null,2));
    }`;
 let verifier=replaceOnce(test,"for(const [name,url] of biomes){","assert.equal(biomes.filter(([name])=>name==='city').length,1);for(const [name,url] of biomes.filter(([name])=>name==='city')){");
 verifier=replaceOnce(verifier,'const module={exports:{}};','const module={exports:{},anchors:[]};');
 // The frozen B30 finish hook predates the shared variable shadow bias.
 const frozen='shadowTap9(p,.00021)';
 assert.equal(read(root+'/src/chunk/finish-look.js').split(frozen).length,2);
 verifier=replaceOnce(verifier,'shadowTap9(p,min(.00021,(2.*g.jit.z/3072.)/18000.))',frozen);
 // B30 uses the first shadow texture for wetness and downpour.
 assert(original.includes('exp(-D*.012)*sh1(p);')&&original.includes('let bare=g.ship.w*sh1(q0);'));
 verifier=verifier.replaceAll('rainExposure','sh1');
 verifier=replaceOnce(verifier,'module,exports:module.exports,location','module,exports:module.exports,__anchors:module.anchors,location');
 verifier=replaceOnce(verifier,"    console.log(name,'assembled'",extra+"\n    console.log(name,'assembled'");
 writeFileSync(out+'/shaders.mjs',"import {writeFileSync} from 'node:fs';\n"+verifier);
 try{
   writeFileSync(rain,replaceOnce(original,'if (src.split(find).length !== 2)',
     "globalThis.__anchors.push({find:find.slice(0,72),hits:src.split(find).length-1}); if (src.split(find).length !== 2)"));
   await guarded(['chunk/build.mjs','city'],{cwd:root,env:{...process.env,GOMAXPROCS:'2',CHECK_LIBRARY_SHADERS:'1'}});
 }finally{writeFileSync(rain,original)}
 const rush=read(root+'/src/rush.js');
 assert.equal(rush.split('N.w*N.w').length,2);
 assert(!/\bN\.w\b/.test(rush.replace('N.w*N.w','0.')));
 assert(!read(rain).includes('__anchors'));
 return json(names);
}
