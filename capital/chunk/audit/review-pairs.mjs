// Offline archive of independent review captures. Run from capital after
// the last live play run. Input JSON lists the agreed camera pairs by batch.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {join,basename,resolve} from 'node:path';
import {readFileSync,readdirSync,existsSync,mkdirSync,mkdtempSync,copyFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {freeze} from './biome-views.mjs';
// A repeated bookmark title is insufficient evidence of an unchanged eye.
function posePair(a,b,opposite=false,reframe=null){
 assert(a&&b,'Missing recorded camera');
 if(reframe){
   assert(!opposite&&reframe.reason?.trim()&&reframe.eyes.length===2,'Missing reframe basis');
   const eyes=[freeze(a),freeze(b)];
   assert.notDeepEqual(eyes[0],eyes[1],'No reframe');
   assert.deepEqual(eyes,reframe.eyes,'Unexpected reframe');
 }else assert.deepEqual(freeze(a),freeze(b),'Camera moved');
 assert.equal(Boolean(a.indoor),Boolean(b.indoor),'Indoor state differs');
 if(opposite)assert(a.mood==='day'&&b.mood==='night','Need day then night');
 else assert.equal(a.mood,b.mood,'Time of day changed');
}
function requireFullFrame(j){
 assert.equal(j.readUInt16BE(0),0xffd8);
 for(let i=2;i+9<j.length;){
   assert.equal(j[i],255);
   while(j[i]===255)i++;
   const tag=j[i++],n=j.readUInt16BE(i);
   assert(n>=2&&i+n<=j.length,'Invalid JPEG segment');
   if([192,193,194].includes(tag)){
     assert.deepEqual([j.readUInt16BE(i+5),j.readUInt16BE(i+3)],[1920,1080],'Screenshot dimensions');
     return;
   }
   if(tag===218||tag===217)break;
   i+=n;
 }
 assert.fail('JPEG frame header missing');
}
const json=p=>JSON.parse(readFileSync(p));
const timed=(p,key,archive=false)=>{
 const file=join(p,key+'.timing.json');
 const table=join(p,'timings.json');
 const t=existsSync(file)?json(file):archive&&existsSync(table)?json(table).find(t=>t.name===key)?.after:null;
 if(!t)return null;
 assert.equal(t.view,key);assert.deepEqual(t.resolution,[1920,1080]);
 assert(!t.error&&!t.errors&&t.frames===120,'Incomplete sample '+file);
 for(const f of (t.timingVoid?['medianCalls','medianTriangles']:['medianCalls','medianTriangles','medianMs','p95Ms']))assert(Number.isFinite(t[f])&&t[f]>0,f);
 return t;
};
const n=x=>x.toLocaleString('en-US');
function counts(t){
 if(!t)return null;
 const {biome,view,frames,medianCalls,medianTriangles,resolution}=t;
 return {biome,view,frames,medianCalls,medianTriangles,resolution,timingVoid:true};
}
function statistics(x,y){
 if(!x)return '| '+[y.view,'— / '+n(y.medianCalls),'—','— / '+n(y.medianTriangles),'— / '+n(y.medianMs),'— / '+n(y.p95Ms)].join(' | ')+' |';
 const both=f=>(x.timingVoid&&f.endsWith('Ms')?'—':n(x[f]))+' / '+n(y[f]);
 const delta=y.medianCalls-x.medianCalls;
 return '| '+[x.view,both('medianCalls'),(delta>0?'+':'')+delta,both('medianTriangles'),both('medianMs'),both('p95Ms')].join(' | ')+' |';
}
function pack(rule){
 const {biome,batch,before,after,views,title,caption}=rule;
 assert(/^[a-z]+$/.test(biome)&&/^B[1-9][0-9]*-[a-z0-9-]+$/.test(batch));
 assert(views.length>0&&views.length<=6&&title&&caption);
 const path=join('chunk/shots',biome),dest=join(path,batch);
 const temp=mkdtempSync(join(tmpdir(),'paired-review-'));
 const ids=[],rows=[],time=[],details=[];
 const poses=rule.poses?.map(p=>json(p).all);
 if(poses)assert.equal(poses.length,2);
 if(rule.reframe)assert(poses&&views.length===1,'Show each reframed view separately');
 if(rule.beforeTimingVoid)assert(rule.timing===true&&!rule.timingVoid);
 if(rule.callIncrease!==undefined)assert(rule.timing&&Number.isSafeInteger(rule.callIncrease));
 try{
  const a=join(temp,'a'),b=join(temp,'b');mkdirSync(a);mkdirSync(b);
  for(const k of views){
   const [left,right=left,name=left,location,origin]=Array.isArray(k)?k:[k];
   assert(!ids.includes(name)&&[left,right,name].every(t=>/^[-a-zA-Z0-9_]+$/.test(t)));
   const orig=join(path,origin||before,left+'.jpg'),next=join(path,location||after,right+'.jpg');
   assert.notEqual(resolve(orig),resolve(next));
   if(poses)posePair(poses[0][left],poses[1][right],rule.dayToNight,rule.reframe);
   for(const [source,folder] of [[orig,a],[next,b]]){
    const data=readFileSync(source);
    assert(data.length>8192&&data.readUInt16BE(0)===0xffd8,source);
    if(poses)requireFullFrame(data);
    copyFileSync(source,join(folder,name+'.jpg'));
   }
   ids.push(name);
   rows.push('| '+[name,left,right].join(' | ')+' |');
   if(rule.timing){
    const solo=rule.timing==='candidate'||rule.untimedControls?.includes(left);
    const control=solo?null:timed(join(path,origin||before),left,true),y=timed(join(path,location||after),right);
    const x=rule.beforeTimingVoid?counts(control):control;
    assert(y&&(solo||(x&&left===right)),'Timing pair missing at '+name);
    if(x)assert.equal(x.biome,biome);
    assert.equal(y.biome,biome);
    if(rule.callIncrease!==undefined)assert(x&&y.medianCalls-x.medianCalls<=rule.callIncrease,'Call budget at '+name);
    if(rule.timingVoid||(x?.timingVoid&&!rule.beforeTimingVoid)||y.timingVoid){
     assert(rule.timingVoid,'Invalid timing comparison');
     const pair=f=>(x?n(x[f]):'—')+' / '+n(y[f]);
     time.push('| '+[y.view,pair('medianCalls'),x?y.medianCalls-x.medianCalls:'—',pair('medianTriangles')].join(' | ')+' |');
     details.push({name,before:counts(x),after:counts(y)});
    }else{
     time.push(statistics(x,y));details.push({name,before:x,after:y});
    }
   }
  }
  // Do not mix rows left behind from another selection with the sheet.
  if(existsSync(dest))for(const f of readdirSync(dest))if(/\.(jpg|png)$/.test(f)&&f!=='sheet.jpg')assert(ids.includes(basename(f,'.jpg')));
  mkdirSync(dest,{recursive:true});
  execFileSync(process.execPath,['chunk/audit/sheet.mjs',a,b,dest,...ids]);
  for(const id of ids)copyFileSync(join(b,id+'.jpg'),join(dest,id+'.jpg'));
  const text=['# '+title,'',caption,'','[Paired live images](sheet.jpg) · Seed 8 · 1920 × 1080. Each full-size picture is from the right column.','',
   '| Pair | Left | Right |','|---|---|---|',...rows];
  if(poses)text.push('','Checked both camera records, indoor state, time of day and JPEG dimensions for every pair.');
  if(rule.reframe)text.push('','**Camera moved.** '+rule.reframe.reason+' Both poses were checked against the recorded positions. The change in cost includes the change of view.');
  if(rule.beforeTimingVoid)text.push('','The control shared the machine with other tests. Only its calls and triangles are comparable. The frame intervals shown are for the new run.');
  if(rule.callIncrease!==undefined)text.push('','Largest increase of '+Math.max(...details.map(t=>t.after.medianCalls-t.before.medianCalls))+' calls. Limit +'+rule.callIncrease+'.');
  if(time.length){
   if(rule.timingVoid)text.push('','## Frame counters','',
    'Frame times are void because two pages ran together. Before / after medians cover 120 frames. A dash marks an unavailable control. [Counters](timings.json).','',
    '| View | Calls | Δ | Triangles |','|---|---:|---:|---:|',...time);
   else text.push('','## Counters and headless samples','',
    'Before / after over 120 frames per sample. Counts are frame medians. '+(details.some(d=>!d.before)?'A dash means the original picture had no matching sample. ':'')+'These are diagnostic measurements. Foreground performance still needs the visible run. [Raw measurements](timings.json).','',
    '| View | Calls | Δ | Triangles | Median ms | p95 ms |','|---|---:|---:|---:|---:|---:|',...time);
   writeFileSync(join(dest,'timings.json'),JSON.stringify(details,null,2)+'\n');
  }
  writeFileSync(join(dest,'metrics.md'),text.join('\n')+'\n');
  console.log(batch,ids.length,'pairs',time.length,'timed');
 }finally{rmSync(temp,{recursive:true,force:true});}
}
if(process.argv[2]==='--self-test'){
 const p={view:'day',medianCalls:3,medianTriangles:1000,medianMs:18,p95Ms:22};
 assert.equal(statistics(p,{...p,medianCalls:7}),'| day | 3 / 7 | +4 | 1,000 / 1,000 | 18 / 18 | 22 / 22 |');
 assert.equal(statistics(null,p),'| day | — / 3 | — | — / 1,000 | — / 18 | — / 22 |');
 assert.throws(()=>pack({biome:'city',batch:'B16-home',views:[],title:'Empty',caption:'Empty'}));
 const p0={x:3,y:4,z:7,yaw:42,pitch:-1,fov:50,mood:'day'};
 const p1={...p0,mood:'night'};
 posePair(p0,p0);posePair(p0,p1,true);
 for(const t of [null,p1,{...p0,indoor:true},{...p0,yaw:43},{...p0,z:7.1}])assert.throws(()=>posePair(p0,t));
 assert.throws(()=>posePair(p0,p0,true));
 const p2={...p0,x:4},m={eyes:[freeze(p0),freeze(p2)],reason:'Move to the pavement.'};
 posePair(p0,p2,false,m);
 for(const bad of [p0,p1,{...p2,indoor:true},{...p2,x:5}])assert.throws(()=>posePair(p0,bad,false,m));
 const old=counts({...p,gpuP95Ms:15});
 assert(!('medianMs' in old||'p95Ms' in old||'gpuP95Ms' in old));
 assert.equal(statistics(old,p),'| day | 3 / 3 | 0 | 1,000 / 1,000 | — / 18 | — / 22 |');
 const h=Buffer.from('ffd8ffc0000b08043807800101ffff','hex');
 requireFullFrame(h);h[8]=0;assert.throws(()=>requireFullFrame(h));
 console.log('PASS counters, empty selection, mismatched poses, time and size');
}else for(const row of json(process.argv[2]))pack(row);
