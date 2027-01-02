// T-105. Independent, disposable variants. Never modify the source pages.
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {hold,read,replaceOnce,digest,json,save,src} from './idle-city-base.mjs';
import {snapshot} from './junction-block-base.mjs';
import {guarded} from './ward-ledger-stage.mjs';
const dir='/tmp/astra-b40/soffit';
const gate=json('/tmp/astra-b39/portal/built.json'),stall=json('/tmp/astra-b38/island/latest.json');
const cases={
 wall:{base:gate,hash:gate.hash,
  mask:'f==16u && o.w.x>102. && o.w.x<121. && o.w.z>7079. && o.w.z<7093. && abs(o.w.y-15.1)<.04',
  views:read('/tmp/astra-b39/portal/commands').trim().split(' ').filter(t=>/^(loading|eastBay)-(day|night),/.test(t))},
 city:{base:stall,hash:stall.pageHash,
  mask:'(f==16u || (m==1u && rawc)) && o.w.x>35. && o.w.x<136. && o.w.z>6790. && o.w.z<6865. && o.w.y>15. && o.w.y<25.',
  views:stall.terms.filter(t=>/^(viaductDay|viaductNight|eastPier-(day|night)),/.test(t))}
};
for(const c of Object.values(cases)){
 assert.equal(c.views.length,4);
 assert.equal(digest(c.base.pages+'/city.html'),c.hash);
}
const change=(file,a,b)=>{
 const before=read(file),after=replaceOnce(before,a,b);
 assert.equal(replaceOnce(after,b,a),before);
 writeFileSync(file,after);
};
async function build(biome,mode){
 hold();
 const {base,views,hash,mask}=cases[biome];
 const folder=mkdtempSync(dir+'/'+biome+'-'+mode+'-'),root=snapshot(folder,base.root),pages=folder+'/pages';
 const scope='(gn.y<-.98 && '+mask+')';
 const shader=root+'/src/shaders.js';
 if(mode==='relief'){
  // Zero the height-field strength only. Preserve the texture normal,
  // albedo, roughness, ambient occlusion, exposure and lights.
  const anchor='select(1.,0.,m==7u||(m==3u&&far>3.))';
  change(shader,anchor,anchor.slice(0,-1)+'||'+scope+')');
 }else if(mode==='angle'){
  // The emitter stays put. Turning its cone changes coverage but cannot
  // change the vector between an already lit point and the emitter.
  if(biome==='wall'){
   const file=root+'/src/chunk/portal.json',model=json(file);
   const lamp=model.lights.find(l=>l.name==='eastBay');
   assert.deepEqual(lamp.target,[112.2,.35,723.1]);
   lamp.target=[109,2.2,723.1];
   save(file,model);
  }else change(root+'/src/chunk/interiors.js','"to":[105.2,13.45,6836.6]','"to":[105.2,20.7,6836.6]');
 }else throw Error('Unknown study '+mode);
 assert.equal(read(shader)===read(base.root+'/src/shaders.js'),mode==='angle');
 mkdirSync(pages);
 await guarded(['chunk/build.mjs','city',pages],{cwd:root,env:{...process.env,ROOT:root,GOMAXPROCS:'2'}});
 const trial=digest(pages+'/city.html');
 assert.notEqual(trial,hash);
 assert.equal(digest(base.pages+'/city.html'),hash);
 const out='chunk/shots/'+biome+'/B40/'+mode;
 const command=['node chunk/look.mjs',biome,out,'pages='+pages,'seed=8 size=1920x1080 rain=off passes=1 fixed=1',...views].join(' ');
 save(dir+'/'+biome+'-'+mode+'.json',{biome,mode,root,pages,control:hash,trial,views,scope,command});
 console.log(biome,mode,trial);
}
mkdirSync(dir,{recursive:true});
for(const biome of Object.keys(cases))for(const mode of ['relief','angle']){
 if(process.argv[2]&&process.argv[2]!==biome)continue;
 if(process.argv[3]&&process.argv[3]!==mode)continue;
 await build(biome,mode);
}
