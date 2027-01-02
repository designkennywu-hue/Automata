// T-078. Called only on the dedicated private page through look.mjs.
// Reuse the B23 observer, block order, waits, readback and timer scope.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {save,ids,replaceOnce} from './idle-city-base.mjs';
import {sampleFleet} from './fleet-gpu-sample.mjs';
import {root,views as required,eyes,effects,summarize} from './wall-effects-stats.mjs';

function sampler(){
  let s=sampleFleet.toString();
  const put=(from,to)=>{s=replaceOnce(s,from,to)};
  const section=(a,b,text)=>{
    const j=s.indexOf(a),k=s.indexOf(b,j);
    assert(j>=0&&k>j);put(s.slice(j,k),text+'\n ');
  };
  put('{biome,view,cargo,kinds}','{biome,view,effect,kinds}');
  put('mask=window.__cargoTrial','fx=window.__wallEffects');
  put("check(cargo===!!mask&&!mask?.invalid,'Wrong cargo page');",`
 check(!window.__cargoTrial&&fx?.mode==='off'&&E.hasTimestamps&&cap.S.bounce>0&&
   (effect==='occlusion'||effect==='lighting'),'Need T-078 with timestamp queries and bounce on');`);
  put('(cargo?d.live===undefined&&d.back===undefined:d.live===0&&d.back===0)','d.live===undefined&&d.back===undefined');
  section('const space=','const raf=','');
  put('version:23,biome,view,cargo,gpu','version:24,biome,view,effect,gpu');
  put('index=0,cold=rows,sink=0','index=0,sink=0');
  section('const flip=','// This local',`const flip=on=>{fx.mode=on?effect:'off'};`);
  section('if(cargo&&(mask.invalid','const r=current;',`if(fx.last!==(block.on?effect:'off')||fx.last!==fx.mode||!cap.S.bounce)
       issue='Screen pipeline mismatch';`);
  section('if(block.flight)r.xyz','block.rows.push(r);','r.mode=fx.last;');
  section('for(const flight of cargo?','// AB BA',`
   result.hour=document.querySelector('#hour').textContent.toLowerCase();
   result.rain=cap.S.rain||0;
   check(result.hour===(view==='neon'?'night':'day')&&result.rain===0,'Wrong mood or weather');
   {
     const flight=false;`);
  section('if(flight){\n         check(cap.go','const b=block=',`flip(on);
       await wait(200);
       check(fx.mode===fx.last&&!E.errs.length,'Renderer failed between blocks');`);
  put('if(flight)b.home=[...cap.me.home.p];','');
  put('if(flight){space(false);cap.walk(false)}','');
  section('if(!cargo){space(false);','buffer?.destroy();',"fx.mode='off';");
  return s;
}
export const timer=sampler();

// One synchronous sequence per eye and mood. The existing shoot() pauses
// the simulation while rendering fixed frames, then unpauses it before
// resolving. The next shoot() starts in the same microtask checkpoint.
// Thus traffic never advances between the three captures. Each starts
// with cut history and has the same scene clock, jitter and grain phase.
export async function pairs(view,hour){
  const cap=window.__cap,E=cap.E,fx=window.__wallEffects;
  const check=(q,t)=>{if(!q)throw Error(t)};
  check(window.__BIOME__==='wall'&&fx.mode==='off'&&cap.go(view,true)&&!cap.me.on,'Bad Wall page');
  const h=document.querySelector('#hour');
  for(let i=0;i<3&&h.textContent.toLowerCase()!==hour;i++)h.click();
  const reset=await cap.command({do:'set',k:'style',v:cap.S.style});
  check(h.textContent.toLowerCase()===hour&&!reset?.error&&cap.S.bounce>0&&!cap.S.rain,'Lighting or weather mismatch');
  const eye=[...cap.lens().eye],pose={...cap.cam},draw=E.draw,records=[],blobs=[];
  try{
    for(const mode of ['warm','off','lighting','occlusion']){
      let n=0;const ticks=mode==='warm'?128:64;
      fx.mode=mode==='warm'?'off':mode;
      E.cut();
      E.draw=cam=>{
        check(cam.eye.every((x,i)=>x===eye[i]),'Camera drift');
        draw.call(E,cam,17+(n++%64)/60);
        check(fx.last===fx.mode,'Wrong shader');
      };
      const blob=await cap.shoot(null,1920,1080,ticks-1);
      check(n===ticks&&blob?.size>1000&&!E.errs.length,'Missing image');
      if(mode!=='warm'){
        records.push({mode,n,frame:fx.frame,jitter:fx.frame%16,grain:fx.frame%64,bytes:blob.size});
        blobs.push(blob);
      }
    }
  }finally{E.draw=draw;fx.mode='off';E.cut()}
  await E.idle();
  check(!E.errs.length,'GPU errors');
  const images=await Promise.all(blobs.map(blob=>new Promise((resolve,reject)=>{
    const f=new FileReader();f.onload=()=>resolve(f.result.split(',')[1]);f.onerror=reject;f.readAsDataURL(blob);
  })));
  return {view,hour,eye,pose,records,images};
}
export async function wallEffects({ev,out,biome,pages,views}){
  assert.equal(pages,root+'/pages');assert.equal(biome,'wall');assert.deepEqual(views,required);
  for(const view of views)for(const effect of view==='neon'?effects:effects.toReversed()){
    const opts={biome,view,effect,kinds:ids},tag=join(out,view+'-'+effect);
    const raw=await ev('('+timer+')('+JSON.stringify(opts)+')');
    save(tag+'-frames.json',raw??null);
    assert(raw?.blocks,String(raw).slice(0,800));
    assert.equal(raw.view,view);assert.equal(raw.effect,effect);
    assert.equal(raw.hour,view==='neon'?'night':'day');assert.equal(raw.rain,0);
    const report=summarize(raw);save(tag+'.json',report);
    console.log(view,effect,'GPU ms off / on / gain / spread',report.off.gpu,report.on.gpu,
      report.delta.gpu.gain,report.delta.gpu.spread,'1ms and above spread',report.aboveOneMs);
  }
  for(const view of views)for(const hour of ['day','night']){
    const data=await ev('('+pairs.toString()+')('+JSON.stringify(view)+','+JSON.stringify(hour)+')');
    assert(data?.images,String(data).slice(0,800));
    const {images,...meta}=data,tag=join(out,view+'-'+hour);
    assert.equal(meta.view,view);assert.equal(meta.hour,hour);assert.deepEqual(meta.eye,eyes[view]);
    assert.deepEqual(meta.records.map(x=>x.mode),['off',...effects]);
    for(const [i,r] of meta.records.entries()){
      assert.equal(r.frame,meta.records[0].frame+64*i);assert.equal(r.n,64);
      const buf=Buffer.from(images[i],'base64');
      assert.equal(buf.length,r.bytes);assert.equal(buf.readUInt16BE(0),0xffd8);
      writeFileSync(tag+'-'+r.mode+'.jpg',buf);
    }
    save(tag+'.json',meta);
    console.log(view,hour,'matched',meta.records.map(r=>r.mode));
  }
}
