// Compare projected depth to both isolated inputs. For --arcade use the
// joined model as the sole control. Shared static renderer, no browser.
import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {out,base,json,write} from './campus-join-model.mjs';
const arcade=process.argv.includes('--arcade'),folder=join(out,arcade?'arcade':'join');
const roots={control:join(out,'control/capital'),join:join(out,'join/capital'),street:'/tmp/astra-b13/court/capital',campus:base,arcade:join(out,'arcade/capital')};
const side=process.argv.find(s=>s.startsWith('--side='))?.slice(7);
const target=join(folder,'depth'),report=json(join(out,'join/checks.json'));
if(arcade)report.views=json(join(out,'control/kit.json')).eyes;
const width=400,height=225,n=width*height,far=640;
mkdirSync(target,{recursive:true});process.env.TMPDIR=out;
if(side){
  process.env.ROOT=roots[side];
  process.argv=[...process.argv.slice(0,2),'city',target,'size='+width+'x'+height,'range='+far,'seed=8'];
  const {world,depth,instance,render}=await import('./geometry.mjs');
  const spec=json(join(roots[side],'src/chunk',side==='street'?'trial.json':'campus-mass.json'));
  const count=spec.draws.length,first=world.copies-count,streetEnd=json(join(roots.street,'src/chunk/trial.json')).draws.length;
  const bucket=id=>id<0?0:side==='street'?(id-first<report.context?1:2):side==='campus'?1:
    id-first>=report.context&&id-first<streetEnd&&id-first!==report.landing.index?2:1;
  const cache=new Map();
  for(const [key,cam] of Object.entries(report.views)){
    if(!spec.views[key])continue;
    assert.deepEqual(spec.views[key],cam);
    const sig=JSON.stringify({...cam,mood:null});
    if(!cache.has(sig)){
      render(cam);
      const category=Buffer.alloc(n);
      for(let i=0;i<n;i++)category[i]=bucket(instance[i]);
      cache.set(sig,Buffer.concat([Buffer.from(depth.buffer),category]));
    }
    writeFileSync(join(target,side+'-'+key+'.bin'),cache.get(sig));
  }
  console.log(side,'poses',cache.size);
}else{
  const run=side=>execFileSync(process.execPath,[process.argv[1],...(arcade?['--arcade']:[]),'--side='+side],{stdio:'inherit'});
  for(const s of arcade?['control','arcade']:['street','campus','join'])run(s);
  const stats={width,height,far,views:{}};
  for(const key of Object.keys(report.views)){
    const read=s=>{const q=readFileSync(join(target,s+'-'+key+'.bin'));return [new Float32Array(q.buffer,q.byteOffset,n),q.subarray(n*4)];};
    const control=arcade?'control':report.campusViews.includes(key)?'campus':'street';
    const [p,a]=read(control),[q,b]=read(arcade?'arcade':'join');
    let equal=0,change=0,near=0,mid=0,lostStreet=0,newStreet=0,context=0;
    for(let i=0;i<n;i++){
      if(p[i]===q[i]){equal++;continue;}
      const x=1/p[i],y=1/q[i];
      if(Math.abs(x-y)<=.01)continue;
      change++;
      if(Math.min(x,y)<5)near++;
      else if(Math.min(x,y)<40)mid++;
      if(a[i]===2)lostStreet++;
      else if(b[i]===2)newStreet++;
      else context++;
    }
    const result={control,equal,change,near,mid,far:change-near-mid,lostStreet,newStreet,context};
    stats.views[key]=result;
    if(change&&!key.endsWith('-night'))console.log(key,change,'near',near,'context',context,'street foreground',lostStreet);
  }
  write(join(folder,'depth.json'),stats);
}
