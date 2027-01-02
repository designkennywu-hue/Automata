// T-024, from capital/. Building the two scratch pages does not launch a browser.
// --self-test runs deterministic simulated frames. See research/park-passes-b9.md.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {copyFileSync,existsSync,lstatSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const here=fileURLToPath(new URL('.',import.meta.url)),capital=join(here,'../..'),out='/tmp/astra-b9/passes';
const source=path=>readFileSync(join(capital,path),'utf8');

import {samplePark} from './park-sample.mjs';


// Applied after the study build's treeDetail substitutions. The original
// draw calls, shader text and pipeline attachments are left intact.
function instrument(engine){
  const replace=(from,to)=>{
    if(engine.split(from).length!==2)throw Error('Changed engine anchor '+from);
    engine=engine.replace(from,()=>to);
  };
  replace("type: 'timestamp', count: 24","type: 'timestamp', count: 96");
  replace('size: 192, usage: U.QUERY_RESOLVE','size: 768, usage: U.QUERY_RESOLVE');
  replace('size: 192, usage: U.MAP_READ','size: 768, usage: U.MAP_READ');
  replace('enc.copyBufferToBuffer(qb, 0, rb, 0, 192)','enc.copyBufferToBuffer(qb, 0, rb, 0, marks.length * 16)');
  replace('const fx = out.fx;', 'const fx = out.fx, observer=out.frameSample?.park; observer?.start(W,H,cam,frame);');
  replace('if (!timing) return {}; const i = marks.push(n) - 1;',
    "const i = marks.push(n) - 1; if(i>=48)throw Error('Pass limit'); if (!timing) return {};");
  replace('const solids = (p, crowd, lod, keep) => {',
    'const solids = (p, crowd, lod, keep) => { observer?.begin(marks.at(-1),drawn,batches);');
  replace('botany.draw(p,keep===localShadow);',
    'botany.draw(p,keep===localShadow); observer?.end(drawn,batches);');
  replace("colorAttachments: [0, 1].map(i => ({ view: see[i]",
    "...stamp('bounce'), colorAttachments: [0, 1].map(i => ({ view: see[i]");
  replace("enc.beginComputePass()","enc.beginComputePass(stamp('gather'))");
  replace("colorAttachments: [{ view: T.mv,","...stamp('velocity'), colorAttachments: [{ view: T.mv,");
  replace('...(o.t ? stamp(o.t) : {})',
    "...stamp(o.t || (pipe===dnP?'down':pipe===upP?'up':pipe===softP?'gapsoft':pipe===taaP?'temporal':'unknown'))");
  replace('glassPass?.(enc,T,cam.eye);','glassPass?.(enc,T,cam.eye,stamp);');
  replace('dev.queue.submit([enc.finish()]);',
    'observer?.copy(enc,qs,qb,marks); const commands=enc.finish(); observer?.queue(); dev.queue.submit([commands]);');
  replace('frameSample: null,','frameSample: null, parkTimer:9,');
  return engine;
}
function once(src,from,to){
  assert.equal(src.split(from).length,2,'Review staging anchor '+from);
  return src.replace(from,()=>to);
}
function glass(src){
  return once(once(src,'return (encoder,T)=>','return (encoder,T,eye,stamp)=>'),
    'encoder.beginRenderPass({colorAttachments:',"encoder.beginRenderPass({...stamp('glass'),colorAttachments:");
}
function build(){
  mkdirSync(out,{recursive:true});
  const visibility=source('src/chunk/monument-visibility.js');
  assert(visibility.includes('farPixels=12')&&visibility.includes('size>88?q.near:size>farPixels?q.mid:q.far'));
  // Reuse the exact existing private 88/12 composition. Avoid any second
  // implementation of the park selection policy, or changes to the shared build.
  let setup=source('chunk/audit/monument-stage.mjs');
  setup=once(setup,"fileURLToPath(new URL('../../',import.meta.url))",JSON.stringify(capital));
  setup=once(setup,"mkdtempSync('/tmp/astra-park-')","mkdtempSync("+JSON.stringify(join(out,'copy-'))+")");
  setup=once(setup,"page('control');",'');
  setup+="\nconsole.log('PRIVATE_PATH '+dir);\n";
  const put=(file,content)=>{
    const path=join(out,file);
    if(existsSync(path))assert(!lstatSync(path).isSymbolicLink());
    writeFileSync(path,content);
  };
  put('prepare.mjs',setup);
  const text=execFileSync(process.execPath,[join(out,'prepare.mjs')],{encoding:'utf8'});
  const dir=text.match(/^PRIVATE_PATH (.+)$/m)?.[1];
  assert(dir?.startsWith(join(out,'copy-')));
  const root=join(dir,'capital'),path=join(root,'chunk/build.mjs');
  assert.equal(readFileSync(join(root,'src/chunk/monument-visibility.js'),'utf8'),visibility);
  assert(readFileSync(join(root,'chunk/rooms.mjs'),'utf8').includes('parkRanges(draws,world.data,MESH)'));
  const run=once(readFileSync(path,'utf8'),'contents: treeDetail(k)','contents: instrument(treeDetail(k))');
  writeFileSync(path,run+'\n'+instrument.toString()+'\n');
  const pane=join(root,'src/chunk/shop-glass.js');
  writeFileSync(pane,glass(readFileSync(pane,'utf8')));
  mkdirSync(join(dir,'probe'));
  execFileSync(process.execPath,['chunk/build.mjs','city',join(dir,'probe')],{cwd:root,stdio:'inherit'});
  for(const name of ['study','probe']){
    const path=join(out,name);
    if(existsSync(path))assert(!lstatSync(path).isSymbolicLink());
    mkdirSync(path,{recursive:true});
    const page=join(dir,name,'city.html'),dest=join(path,'city.html'),stat=lstatSync(page);
    assert(stat.isFile()&&stat.size>0);
    if(existsSync(dest))assert(lstatSync(dest).isFile());
    copyFileSync(page,dest);
    assert.equal(lstatSync(dest).size,stat.size);
  }
  console.log('Staged only',dir,'for node chunk/audit/park-look.mjs');
}
if(process.argv.includes('--self-test'))await selfTest();
else build();

async function selfTest(){
  const {treeDetail}=await import('../rooms.mjs'),raw=treeDetail(source('src/engine.js'));
  const changed=instrument(raw);
  assert.throws(()=>instrument(raw.replace('botany.draw','different.draw')),/anchor/);
  assert.throws(()=>instrument(changed),/anchor/);
  assert.equal(changed.match(/beginRenderPass\(/g)?.length,6);
  assert.equal(changed.match(/stamp\(/g)?.length,7);
  assert(glass(source('src/chunk/shop-glass.js')).includes("...stamp('glass')"));
  assert(source('chunk/look.mjs').includes('frameSampler.toString()'));
  assert(source('chunk/audit/park-look.mjs').includes('profile=park'));
  // Execute both real pass lists against an in-memory command recorder.
  // The only allowed differences in the output are timestamp descriptors.
  for(const busy of [false,true])for(const gpu of [false,true]){
    const control=replay(raw,busy,gpu,false),test=replay(changed,busy,gpu,true);
    assert.deepEqual(test.commands,control.commands);
    assert.deepEqual(test.marks,[
      'shade1',...(busy?['shade2','bounce','gather']:[]),'solids','velocity','gaps','gapsoft','mist','light',
      ...(busy?['glass']:[]),'lens','temporal',...(busy?['rush','mistbits']:[]),
      ...Array(7).fill('down'),...Array(6).fill('up'),'film'
    ]);
    assert.equal(test.times,gpu?test.marks.length:0);
  }
  const capture=(0,eval)('('+samplePark.toString()+')');
  await assert.rejects(capture({parkTimer:9,frameSample:{}}),/idle sampler/);
  await assert.rejects(capture({}),/B9 profile/);
  async function simulate(mode){
    let clock=0,destroyed=0,reads=0,timeout,phase=0,buffers=0,copies=0;
    const useGPU=mode!=='unsupported',bad=k=>mode===k;
    class Pass {
      drawIndexed(a,b,c,d,e){assert.equal(a,9);assert.deepEqual([b,c,d,e],[5,1,0,7]);clock+=.010;}
    }
    const draw=Pass.prototype.drawIndexed,pass=new Pass();
    const size=function(x,y,k){this.w=x;this.h=y;assert.equal(k,1);};
    const env={performance:{now:()=>clock+=.002},GPUBufferUsage:{COPY_DST:1,MAP_READ:2},
      GPURenderPassEncoder:Pass,GPUMapMode:{READ:1},
      setTimeout(f){timeout=f;return 1;},clearTimeout(t){assert.equal(t,1);timeout=null;}};
    const E={size,errs:[],frameSample:null,parkTimer:9,hasTimestamps:useGPU,dev:{
      createBuffer({size,usage}){
        buffers++;assert.equal(size,120*96*8);assert.equal(usage,3);
        return {t:new BigUint64Array(size/8),mapAsync(){reads++;return bad('map')?Promise.reject(Error('Map failed')):Promise.resolve();},
          getMappedRange(){return bad('length')?this.t.buffer.slice(8):this.t.buffer;},
          unmap(){},destroy(){destroyed++;}};
      }
    }};
    const result=capture(E,env).then(data=>({data}),err=>({err}));
    for(;phase<2;phase++){
      if(!E.frameSample)break;
      E.size(600,400,.5);
      if(bad('timeout')){timeout();break;}
      for(let j=0;j<150&&E.frameSample;j++){
        const watch=E.frameSample.park,enc={
          resolveQuerySet(q,start,k,b,off){
            assert.equal(start+off,0);assert(!phase&&j>=30&&k<=96);
            b.t=Array.from({length:k},(_,i)=>BigInt(1+j*500+i)*100000n);
            if(bad('reversed'))b.t[5]=b.t[4]-1n;
            if(bad('zero'))b.t.fill(0n);
            if(mode==='overlapping'){
              // Every pass covers 0..1 ms. A second downsample overlaps
              // and extends it to 1.5. Film resumes at 2 for 0.25 ms.
              const ns=x=>BigInt(x)*1000n;
              b.t=b.t.map((_,j)=>ns(j%2?1000:0));
              const i=marks.lastIndexOf('down')*2;
              b.t[i]=ns(400);b.t[i+1]=ns(1500);
              b.t[k-2]=ns(2000);b.t[k-1]=ns(2250);
            }
          },
          copyBufferToBuffer(b,start,dest,offset,bytes){
            assert.equal(start,0);assert.equal(bytes/8,b.t.length);
            assert.equal(offset,copies*768);assert.equal(offset%256,0);
            dest.t.set(b.t,offset/8);copies++;
          }
        };
        let tris=0,calls=0;
        const marks=[];
        watch.start(1920,1080,{eye:[1,2,3],fwd:[0,0,-1],fov:1.15},j+(bad('skip')&&j===43?1:0));
        const group=(key,n)=>{
          marks.push(key);watch.begin(key,tris,calls);
          for(let i=0;i<n;i++){pass.drawIndexed(9,5,1,0,7);tris+=15;calls++;}
          watch.end(tris,calls+(bad('wrapper')&&phase&&j===31?1:0));
        };
        group('shade1',2);
        if(j%6===0)group('shade2',4);
        if(j%10===0){group('bounce',1);marks.push('gather');}
        group('solids',3);
        marks.push('velocity','gaps','gapsoft','mist','light','glass','lens','temporal','down','down','up','film');
        if(bad('missing'))marks.pop();
        if(bad('overflow'))marks.push(...Array(60).fill('up'));
        if(bad('unknown'))marks[marks.length-2]='stray';
        watch.copy(enc,{}, {},marks);clock+=.03;watch.queue();clock+=.07;
        E.frameSample.submit(clock,tris,calls+(bad('count')?1:0),bad('size')?1280:1920,1080);
        clock+=16;
      }
      await new Promise(resolve=>setImmediate(resolve));
    }
    const {data,err}=await result;
    assert.equal(E.frameSample,null);assert.equal(E.size,size);
    assert.equal(timeout,null);assert.equal(draw,Pass.prototype.drawIndexed);
    assert.equal(destroyed,buffers);
    if(err)throw err;
    assert.equal(reads,+useGPU);assert.equal(copies,useGPU?120:0);
    assert.equal(data.frames,120);
    assert.equal(data.passes.groups.shade2.frames,20);
    assert.equal(data.passes.groups.bounce.frames,12);
    assert.equal(data.passes.submitted.calls.median,5);
    assert.equal(data.passes.submitted.triangles.median,75);
    assert.equal(data.draws.gpu,null);
    assert(Math.abs(data.draws.indexedApi.adjustedNsPerCall-10000)<.01);
    if(!useGPU){assert.equal(data.passes.gpu,null);return;}
    const {ms,byPass,percentOfTimedPasses}=data.passes.gpu;
    if(mode==='overlapping'){
      const {pass,group}=data.passes.gpu.coverageMeanMs;
      for(const r of [pass,group]){
        assert.equal(r.envelope,2.25);assert.equal(r.union,1.75);
        assert.equal(r.idle,.5);assert.equal(r.shared,1);
      }
      assert.equal(percentOfTimedPasses,null);
      assert.equal(pass.covered.down,1.5);assert.equal(pass.exclusive.down,.5);
      assert.equal(pass.exclusive.film,.25);assert.equal(pass.exclusive.solids,0);
      assert.equal(group.exclusive.screen,.75);
      return;
    }
    assert.equal(byPass.down.activeMs.median,.2);
    assert.equal(byPass.shade2.activeFrames,20);
    assert(Math.abs(ms.shadows.mean-(.1+.1/6))<1e-9);
    assert(Math.abs(ms.screen.mean-1)<1e-9);
    assert(Math.abs(Object.values(percentOfTimedPasses).reduce((a,b)=>a+b,0)-100)<1e-9);
  }
  for(const mode of ['success','unsupported','overlapping'])await simulate(mode);
  for(const [key,err] of Object.entries({
    reversed:/Invalid GPU pass/,zero:/timestamp span/,missing:/Incomplete render/,unknown:/Invalid GPU pass/,
    map:/Map failed/,length:/readback size/,overflow:/capacity/,skip:/Nonconsecutive/,size:/1920 x 1080/,
    count:/reconcile/,wrapper:/disagrees/,timeout:/timed out/
  }))await assert.rejects(simulate(key),err);
  console.log('PASS private overlay, GPU and CPU paths, 120 consecutive frames per window, 20 far shadows, overlapping intervals, repeated bloom, indexed calls, 12 faults and cleanup');
}

function replay(code,busy,timing,probe){
  const commands=[],vars={},noop=()=>{};
  let times=0;
  for(const k of ('shp seeP seeB gatP geo geoB inView localShadow movP vb ib aoP softP airP liP lensP '+
      'taaP rushP misP dnP upP filmP inst wasB bitB rushU').split(' '))vars[k]=k;
  const begin=({timestampWrites,...options}={})=>{
    if(timestampWrites){
      assert.equal(timestampWrites.beginningOfPassWriteIndex,2*times);
      assert.equal(timestampWrites.endOfPassWriteIndex,2*times+1);
      times++;
    }
    commands.push(['begin',options]);
    return Object.fromEntries(['draw','drawIndexed','end','setPipeline','setBindGroup','setBlendConstant',
      'setVertexBuffer','setIndexBuffer','dispatchWorkgroups'].map(k=>[k,(...a)=>commands.push([k,...a])]));
  };
  const enc={beginRenderPass:begin,beginComputePass:begin,copyBufferToBuffer(...a){commands.push(['copy',...a]);}};
  const glassPass=(encoder,T,eye,stamp)=>{
    const p=begin({colorAttachments:[{view:T.lit}],...stamp?.('glass')});p.draw(4,3);p.end();
  };
  Object.assign(vars,{enc,qs:{},timing,redo:busy,lookAgain:busy,gather:busy,
    glassPass:busy?glassPass:null,V0:{side:0,shot:{}},see:[1,2,3],smV:[1,2],shB:[1,2],gatB:[1,2],
    r1:1,r0:0,inSun:noop,solids:noop,folk:[],seen:[],own:[],hi:3,lo:0,cam:{eye:[]},frame:0,
    T:{liB:[[0],[1]],taaB:[],hist:[],rushB:[],dn:[],bv:[1,2,3,4,5,6,7],dnB:[],upB:[],film:[]},
    fx:busy?{n:1,jets:[],bits:[]}:null,dev:{queue:{writeBuffer:noop}},time:0,then:0,OW:1920,OH:1080,
    S:{motion:1},BITS:1,ctx:{getCurrentTexture:()=>({createView:()=>1})}});
  const init=code.slice(code.indexOf('const marks = []'),code.indexOf('// which blocks'));
  const draw=code.slice(code.indexOf('for (const k of redo'),code.indexOf('if (timing && !reading)'));
  assert(!probe||init.includes('Pass limit'));
  const marks=new Function('{'+Object.keys(vars).join(',')+'}',init+draw+'\nreturn marks;')(vars);
  return {marks,commands,times};
}
