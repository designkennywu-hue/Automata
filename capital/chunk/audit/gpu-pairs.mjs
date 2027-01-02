// Matched pictures from the private startup and post-processing trials.
// This is a screening test. Animated streets may change between captures.
// Only a human comparison can rule out a visible loss.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {mkdtempSync,writeFileSync,mkdirSync,copyFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {hold,json,save} from './idle-city-base.mjs';
import {peaks} from './idle-all-stage.mjs';
import {effects,views} from './wall-effects-stats.mjs';
const shots='chunk/shots',trial=process.argv[2],wall=trial==='effects';
const fresh=trial==='fresh';
assert(wall||trial==='fleet'||fresh,'Choose fleet, fresh or effects');
hold();
const folder=mkdtempSync(join(tmpdir(),'paired-b25-'));
const index={},batches=[];
const run=(program,args)=>{hold();execFileSync(program,args,{stdio:'inherit'})};
const dir=(...p)=>{const k=join(...p);mkdirSync(k,{recursive:true});return k};
function add(biome,batch,title,origin,rows,intro,files=[]){
 const before=dir(folder,biome,batch,'left'),after=dir(folder,biome,batch,'right'),keys=[];
 for(const [k,x,y] of rows){
   assert(!(k in index)&&x!==y);
   const left=join(origin,x),right=join(origin,y);
   index[k]=[left,right];keys.push(k);
   for(const [source,side] of [[left,before],[right,after]])copyFileSync(source,join(side,k+'.jpg'));
 }
 batches.push({dest:join(shots,biome,batch),before,after,origin,title,keys,intro,files});
}
if(!wall){
 if(!fresh)run(process.execPath,['chunk/audit/idle-all-report.mjs','--pairs']);
 for(const [k,view] of Object.entries(peaks)){
   if(fresh&&!['wall','city'].includes(k))continue;
   const origin=join(shots,k,fresh?'idleAll25':'idleAll24'),pair=json(join(origin,'idle-pair.json'));
   const {off,on}=pair,id=k+'-'+view;
   const header=['Original loading on the left, unused vehicles parked on the right. Daylight, seed '+on.meta.seed+
     ', 1920 × 1080 at the same eye and hour. [Measurements](idle-pair.json) cover 120 frames on each setting.',
     '',...(fresh?['| Setting | Calls | Triangles |','|---|---:|---:|']:['| Setting | Median ms | p95 ms | Calls | Triangles |','|---|---:|---:|---:|---:|'])];
   for(const [name,row] of [['Original',off],['Parked',on]]){
     const t=row.timings;
     header.push('| '+[name,...(fresh?[]:[t.medianMs,t.p95Ms]),t.medianCalls,t.medianTriangles].join(' | ')+' |');
   }
   header.push('',(fresh?'':'These are headless frame intervals. ')+'The saving falls with every different vehicle launched and is gone after all twelve.');
   if(fresh){
     assert(pair.pass&&pair.callsSaved===1360&&on.photoFrame.frames===120&&Math.abs(on.photoFrame.at-2)<.0001);
     assert.deepEqual(on.photoFrame,off.photoFrame);
     header.push('','Fresh T-081 build. Both photos are frame 120, two seconds after launch. Frame and GPU timings excluded because other tests ran at the same time.');
   }
   add(k,fresh?'B26-parked':'B25-parked',k+' · '+view,origin,[[id,off.image,on.image]],header,['idle-pair.json',off.image,on.image]);
 }
}else{
 const origin=join(shots,'wall','effects24');
 run(process.execPath,['chunk/audit/wall-effects-check.mjs',origin]);
 for(const effect of effects){
   const rows=[],files=[],header=['The left image uses the original setting. Only '+effect+' changes in the right image. The gate timing uses day and neon uses night. Each comparison runs both settings in balanced order.',
     '','| Lens | GPU off ms | GPU on ms | Gain ms | Spread ms |','|---|---:|---:|---:|---:|'];
   for(const view of views){
     const f=view+'-'+effect+'.json',r=json(join(origin,f));
     header.push('| '+['['+view+']('+f+')',r.off.gpu,r.on.gpu,r.delta.gpu.gain,r.delta.gpu.spread].join(' | ')+' |');
     files.push(f);
     for(const h of ['day','night']){
       const k=view+'-'+h;
       rows.push([effect+'-'+k,k+'-off.jpg',k+'-'+effect+'.jpg']);
     }
   }
   add('wall','B25-'+effect,'Wall · '+effect,origin,rows,header,files);
 }
}
save(join(folder,'index.json'),index);
const tool=join(folder,'image-pairs'),raw=join(folder,'measure.json');
run('swiftc',['-O','-module-cache-path',join(folder,'modules'),'chunk/audit/night-compare.swift','-o',tool]);
run(tool,['--pairs',join(folder,'index.json'),raw]);
const results=json(raw);
for(const {dest,before,after,origin,title,keys,intro,files} of batches){
 hold();mkdirSync(dest,{recursive:true});
 run(process.execPath,['chunk/audit/sheet.mjs',before,after,dest,...keys]);
 const rows=[];
 for(const id of keys){
    const v=results[id],k=Object.keys(v).find(t=>t.startsWith('tile-')),t=v[k],all=v.image;
    assert.equal(all.count,1920*1080);assert.equal(t.count,160*135);
    rows.push('| '+[id,(all.absChange/all.count).toFixed(2),(100*all.significant/all.count).toFixed(2)+'%',k,(t.absChange/t.count).toFixed(2)].join(' | ')+' |');
    if(wall)copyFileSync(index[id][1],join(dest,id+'.jpg'));
 }
 for(const k of files)copyFileSync(join(origin,k),join(dest,k));
 const lines=['# '+title,'','[Before and after](sheet.jpg)','',...intro,'',
   'Brightness differences are in 8-bit sRGB levels. A large change is at least 24 levels, in either direction. The tile with the highest mean change is located by column and row from the top left, starting at zero. Moving traffic, weather and camera jitter can also change pixels.',
   '','| View | Mean change | Large changes | Peak tile | Mean there |','|---|---:|---:|---|---:|',...rows];
 save(join(dest,'images.json'),Object.fromEntries(keys.map(k=>[k,results[k]])));
 writeFileSync(join(dest,'metrics.md'),lines.join('\n')+'\n');
 console.log(title,rows.join(' '));
}
rmSync(folder,{recursive:true,force:true});
