// T-078. Default self-test has no device and does not save any synthetic pictures.
// An explicit directory checks real archived recordings and photographs.
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {join} from 'node:path';
import {readFileSync} from 'node:fs';
import {baseline,eyes,effects,root,summarize,views} from './wall-effects-stats.mjs';
import {timer,pairs} from './wall-effects-live.mjs';
import {hold,ids,json,read} from './idle-city-base.mjs';
import {patch} from './wall-effects-stage.mjs';
hold();
const runs=baseline();
assert.deepEqual(json(root+'/baseline.json'),runs);
// Skip browser-only CPU calibration workload inside the synthetic VM.
const simulatedTimer=timer.replace('j<1500000','j<15');
assert.notEqual(simulatedTimer,timer);
const archived=process.argv[2];
if(archived){
  for(const view of views){
    for(const effect of effects){
      const tag=join(archived,view+'-'+effect),raw=json(tag+'-frames.json');
      assert.equal(raw.effect,effect);assert.equal(raw.view,view);
      assert.equal(raw.hour,view==='neon'?'night':'day');assert.equal(raw.rain,0);
      const report=summarize(raw);
      assert.deepEqual(report,json(tag+'.json'));
      console.log(view,effect,report.off.gpu,report.on.gpu,report.delta.gpu,'eligible',report.aboveOneMs);
    }
    for(const hour of ['day','night']){
      const tag=join(archived,view+'-'+hour),meta=json(tag+'.json');
      assert.equal(meta.view,view);assert.equal(meta.hour,hour);assert.deepEqual(meta.eye,eyes[view]);
      assert.deepEqual(meta.records.map(r=>r.mode),['off',...effects]);
      for(const [i,r] of meta.records.entries()){
        const data=readFileSync(tag+'-'+r.mode+'.jpg');
        assert.equal(r.n,64);assert.equal(r.frame,meta.records[0].frame+64*i);assert.equal(r.bytes,data.length);
        assert.equal(data.readUInt16BE(),0xffd8);
        let at=2;
        while(![0xc0,0xc1,0xc2].includes(data[at+1])){
          assert.equal(data[at],0xff);at+=2+data.readUInt16BE(at+2);assert(at+9<data.length);
        }
        assert.equal(data.readUInt16BE(at+5),1080);assert.equal(data.readUInt16BE(at+7),1920);
      }
    }
  }
  console.log('Four matched GPU trials and 12 matched 1080p photos validated.');
}else{
  assert.throws(()=>patch(read(root+'/capital/src/engine.js')));
  let failures=0;
  for(const view of views){
    let t=1,frame=0,copies=0,clock=0;
    const draws=Array.from({length:680},(_,i)=>({mesh:'drone-scout-'+i,count:1}));
    const fx={mode:'off',last:'off',frame:0};
    const device={createBuffer({size}){
      const store=new ArrayBuffer(size);
      return {mapAsync(){},unmap(){},getMappedRange(){return store},destroy(){}};
    }};
    const E={dev:device,hasTimestamps:true,fleetProbe:23,errs:[],idle(){},size(){},cut(){},
      draw(cam,time){fx.last=fx.mode;fx.frame=frame++;clock=time}};
    const h={textContent:'Day',click(){this.textContent=({Day:'Night',Night:'Dawn',Dawn:'Day'})[this.textContent]}};
    const cap={E,me:{on:false},S:{bounce:1,rain:0,style:0},world:{draws},
      go(k){h.textContent=k==='neon'?'Night':'Day';return k===view},
      lens(){return {eye:eyes[view]}},command(){return {ok:true}},async shoot(_,w,d,n){
        assert.equal(w,1920);assert.equal(d,1080);
        for(let i=0;i<=n;i++)E.draw(this.lens(),0);
        assert.equal(clock,17+63/60);return {size:31000};
      }};
    const window={__cap:cap,__BIOME__:'wall',__wallEffects:fx,requestAnimationFrame(cb){cb(t)}};
    const document={querySelector:()=>h};
    function tick(){
      fx.last=fx.mode;
      const marks=['shade1',...(frame++%6===1?['shade2']:[]),'solids','velocity','gaps','gapsoft','mist','light',
        'lens','temporal','down','down','up','film'];
      const enc={resolveQuerySet(){},copyBufferToBuffer(_,i,dest,off,len){
        assert(!i&&len===marks.length*16&&off===copies++*768);
        const v=new BigUint64Array(dest.getMappedRange(),off,len/8);
        for(let j=0;j<v.length;j++)v[j]=BigInt(30000000+(fx.mode==='off'?420000:340000)*j);
      }};
      E.frameSample.fleet23(enc,{},null,marks,cap.lens());
      t+=2;E.frameSample.submit(t,18000000,5900,1920,1080);
    }
    const context={window,document,FileReader:class{readAsDataURL(){this.result='empty,mock';this.onload()}},
      GPUBufferUsage:{},GPUMapMode:{},performance:{now(){t+=.1;return t}},setTimeout(cb,ms){
        const end=t+ms;while(t+17<=end){t+=14.5;window.requestAnimationFrame(tick)}t=end;cb();
      }};
    const raf=window.requestAnimationFrame,draw=E.draw;
    for(const effect of effects){
      copies=0;
      const result=structuredClone(await runInNewContext('('+simulatedTimer+')',context)({effect,view,kinds:ids,biome:'wall'}));
      assert.equal(result.effect,effect);assert.equal(result.blocks.length,8);
      assert.equal(copies,result.blocks.reduce((s,b)=>s+b.rows.length,0));
      assert.equal(fx.mode,'off');assert.equal(window.requestAnimationFrame,raf);assert.equal(E.frameSample,null);
      assert(summarize(structuredClone(result)).aboveOneMs);
      for(const mutate of [b=>b.on=!b.on,b=>b.duration=1900,b=>b.rows[2].i++,b=>b.rows[1].mode='bad',
          b=>b.rows[3].eye=[0,12,52],b=>b.rows[0].ns[1]=-1,b=>b.rows[1].submit=b.rows[0].submit]){
        const bad=structuredClone(result);mutate(bad.blocks[0]);assert.throws(()=>summarize(bad));failures++;
      }
    }
    for(const hour of ['day','night']){
      const r=structuredClone(await runInNewContext('('+pairs.toString()+')',context)(view,hour));
      assert.equal(h.textContent.toLowerCase(),hour);assert.deepEqual(r.eye,eyes[view]);assert.equal(E.draw,draw);
      assert.equal(fx.mode,'off');assert.deepEqual(r.records.map(r=>r.mode),['off',...effects]);
      assert.deepEqual(r.records.map(q=>q.frame-r.records[0].frame),[0,64,128]);
    }
  }
  console.log('B23 archive reproduced. Four simulated timing and four pose sets passed,',failures,'malformed trials rejected.');
}
