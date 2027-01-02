// T-082. CPU accounting only. No world, camera or rendering changes.
// Reuse the T-060 five-number draw decoding and coverage semantics.
// The browser now omits owner draws. Infer inserted index and instance
// spans independently, via the remaining fixture list and grit boundary.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {nodeFirst,motionMask} from './wall-probe-ranges.mjs';
import {sheet} from './ward-ledger-page.mjs';
import {views,dir,guarded,validate} from './ward-ledger-stage.mjs';
import {hold,src as workspace,ids} from './idle-city-base.mjs';
const rawDir=join(workspace,'chunk/shots/city/reviewLedger26');
const file=join(workspace,'research/ward-ledger.json'),modes=['last','peak'];
const owners=new Set(ids),getKind=label=>label.split('-')[1];
const indexed=['eye','nearShadow','farShadow','bounce','other'],passes=[...indexed,'screen'],hud=indexed.slice(0,4);
const read=f=>JSON.parse(existsSync(f)?readFileSync(f):gunzipSync(readFileSync(f+'.gz')));
const {min,max,hypot,abs,sin,cos,tan,PI}=Math;
const amount=(calls=0,triangles=0)=>({calls,triangles});
const add=(out,b)=>{out.calls+=b.calls;out.triangles+=b.triangles;return out};
const sum=rows=>rows.reduce(add,amount());
const hudFrom=([t,c])=>amount(c,t);
const match=(x,y,id)=>assert.deepEqual(x,y,id+' disagrees');
function decode(trace){
  const result={passes:{},records:[]};
  for(const p of indexed){
    const data=trace.ranges[p],tot=amount();assert.equal(data.length%5,0);
    for(let i=0;i<data.length;i+=5){
      const [k,n,b,count,base]=data.slice(i,i+5);
      assert([k,n,b,count].every(t=>Number.isSafeInteger(t)&&t>=0)&&count>0);
      assert.equal(base,0,'Unexpected vertex offset');assert.equal(n%3,0);
      const t=n/3*count;
      result.records.push({p,k,n,b,count,t});
      add(tot,amount(1,t));
    }
    match(tot,hudFrom(trace[p]),p);result.passes[p]=tot;
  }
  const fx=trace.ranges.screen,screen=amount();assert.equal(fx.length%2,0);
  for(let i=0;i<fx.length;i+=2){
    assert.equal(fx[i]%3,0);add(screen,amount(1,fx[i]/3*fx[i+1]));
  }
  result.passes.screen=screen;
  result.hud=sum(hud.map(p=>result.passes[p]));match(result.hud,hudFrom(trace.totals),'HUD');
  result.all=sum(Object.values(result.passes));
  return result;
}

function inventory(L,inv,frames){
 const w=L.world,M=L.MESH,firstInstance=w.draws.find(d=>d.mesh==='dronegrit').first;
 const firstIndex=M.dronestreak.first+M.dronestreak.count;
 assert.equal(firstIndex,M.dronegrit.first,'Use the DOM-free loader');
 const parts=inv.parkedRecords,rows=inv.parkedRows;
 assert.equal(parts,rows.length);
 for(const [k,v] of Object.entries({first:firstInstance,grit:firstInstance+parts,copies:w.copies+parts,draws:w.draws.length+parts}))
   assert.equal(inv[k],v,'Bad instance boundary '+k);
 if(inv.start!=null)assert([w.passageTrial.start,w.linenHome.start].includes(inv.start-parts),'Position anchor');
 const types={},retired=new Set();
 let active=false;
 for(const [i,row] of rows.entries()){
   const [name,b,n,x,y,z,a,sx,sy,sz,live,back]=row;
   const kind=getKind(name),j=types[kind]??0;
   types[kind]=j+1;
   assert.equal(row.length,12,'Expected both visibility fields');
   assert.equal(name,'drone-'+kind+'-'+j);
   match([b,n,x,y,z,a],[firstInstance+i,1,0,-900,0,0],'Pool row');
   assert([sx,sy,sz].every(v=>abs(v-.01)<1e-6));
   if(owners.has(kind)){
     assert(!active,'Owner after fixtures');
     match([live,back],[0,0],'Unused owner escaped T-081');retired.add(b);
   }else{
     active=true;match([live,back],[null,null],'Fixture masked');
   }
 }
 match(Object.keys(types),inv.groups,'Kind order');
 for(const k of owners)assert(types[k]>0,'Missing model '+k);
 const lo=firstInstance+retired.size,hi=firstInstance+parts;
 assert(lo>firstInstance&&hi>lo);
 let followingIndex,firstFixture,matched=0;
 const bucket=[];
 for(const [f,scene] of frames.entries()){
   const a=scene.records;
   matched+=a.length;
   assert(!a.some(r=>retired.has(r.b)),'Inactive owner drawn');
   const pool=a.filter(r=>r.p==='eye'&&r.b>=lo&&r.b<hi).sort((a,b)=>a.b-b.b);
   assert.equal(pool.length,hi-lo,'Missing browser fixture');
   let cursor=pool[0].k;
   if(!f)firstFixture=cursor;
   assert.equal(firstFixture,cursor);
   assert(cursor>firstIndex&&(cursor-firstIndex)%3===0,'Owner boundary');
   for(const [i,{b,k,n,count}] of pool.entries()){
     assert(b===lo+i&&count===1&&k===cursor&&n>0,'Broken fixture sequence');
     if(!f)bucket[b-firstInstance]={k,n};else match({k,n},bucket[b-firstInstance],'Fixture mesh');
     cursor+=n;
   }
   for(const pass of ['nearShadow','farShadow','bounce'])if(scene.passes[pass].calls){
     const used=a.filter(q=>q.p===pass&&q.b>=lo&&q.b<hi).map(q=>q.b).sort((a,b)=>a-b);
     match(used,pool.map(r=>r.b),pass+' fixtures');
   }
   if(!f)followingIndex=cursor;
   assert.equal(followingIndex,cursor);
   assert(a.some(r=>r.p==='eye'&&r.b===hi&&r.n===M.dronegrit.count&&r.k===cursor),'Missing grit anchor');
 }
 const bounds={firstInstance,parts,firstIndex,firstFixture,followingIndex,indexShift:followingIndex-firstIndex,matched,
   types,verifiedRows:rows.length,retained:hi-lo,alreadyExcludedPerPass:amount(retired.size,(firstFixture-firstIndex)/3)};
 const catalog=new Map();
 for(const [label,mesh] of Object.entries(M)){
   const k=mesh.first+(mesh.first<firstIndex?0:bounds.indexShift),id=k+':'+mesh.count;
   if(!catalog.has(id))catalog.set(id,{mesh,labels:[]});
   catalog.get(id).labels.push(label);
 }
 return {bucket,bounds,catalog};
}
function projection(s){
  const a=s.yaw*PI/180,p=s.pitch*PI/180,ty=tan(s.fov*PI/360);
  const r=[cos(a),0,-sin(a)],up=[-sin(a)*sin(p),cos(p),-cos(a)*sin(p)];
  const f=[-sin(a)*cos(p),-sin(p),-cos(a)*cos(p)];
  const eye=[s.x,s.y,s.z].map((x,i)=>x-f[i]*s.dist);
  return {eye,r,up,f,ty,tx:ty*1920/1080};
}
function family(label){
  if(/^drone-/.test(label))return owners.has(getKind(label))?'Fleet vehicles':'Fleet fixtures, riders and loose props';
  if(/^drone(grit|dot|ring|skid|dust|trail|streak)/.test(label))return 'Vehicle effects';
  if(/^drone/.test(label))return 'Legacy flight pieces';
  if(/^(person|dot|speck|clump|walker|glider)$/.test(label))return 'People';
  if(/^car|^bus|^van|^truck/.test(label))return 'Road vehicles';
  if(/^(leaf|pine|bush|turf|shrub|crown|sapling|grassClump)/.test(label))return 'Planting';
  if(/^box/.test(label))return 'Boxes';
  if(/^cyl/.test(label))return 'Cylinders';
  if(/^in[A-Z]/.test(label))return 'Interior fittings';
  if(/^(park|festival|river|lake|climate)/.test(label))return 'Parks';
  if(/^(roof|gable|frust|slab|bay|ev[A-Z])/.test(label))return 'Roof and building shapes';
  if(/^(rail|way|junction|land|grass|walk|asphalt|pad|kerb|pave|track|chalk|concrete)/.test(label))return 'Land and streets';
  return label.replace(/~$/,'').replace(/\d+$/,'');
}
function blocker(label,flags,w,h,d){
  // Only the camera's opaque static masonry boxes write the mask. Lighting
  // passes and foliage never contribute an extra wall to the depth test.
  if(label==='box'&&min(w,d)>=4&&h>=3&&[0,1,2,9,65,66,73,129,193,194,195].includes(flags&~16))return 'architecture';
}
function apply(L,info,inv,frames){
  const {world:w}=L,move=motionMask(w);
  const owner=new Array(w.copies);
  for(const row of w.draws)owner.fill(row,row.first,row.first+row.count);
  const {bounds,catalog,bucket}=info;
  const mismatches=new Map();
  const parkedNative=new Set();
  for(const row of w.draws)if(row.mesh.startsWith('drone')){
    assert(!row.mesh.startsWith('drone-'));
    for(let i=row.first;i<row.first+row.count;i++){
      match([...w.data.slice(i*12,i*12+3)],[0,-900,0],'Source parked pool');
      parkedNative.add(i);
    }
  }
  let shifted=0,pooled=0;
  for(const scene of frames)for(const row of scene.records){
    const {k,n,b,count}=row,id=k+':'+n;
    const first=row.first=nodeFirst(b,count,bounds);
    if(first===null){
      assert.equal(count,1);match({k,n},bucket[b-bounds.firstInstance],'Pool order');
      row.label=inv.parkedRows?.[b-bounds.firstInstance]?.[0]??'drone-browser';
      row.family=family(row.label);row.parked=true;row.vehicle=owners.has(getKind(row.label));pooled++;continue;
    }
    if(first!==b)shifted++;
    const item=catalog.get(id);
    assert(item,'Unmatched GPU range '+[k,n,b,count]);
    assert(first+count<=w.copies,'Bad instance index '+first);
    const {mesh,labels}=item,source=owner[first]?.mesh;
    const label=labels.find(l=>l===source||l===source+'~')??labels[0];
    row.label=label;row.mesh=mesh;row.family=family(label);
    if(label.startsWith('drone')){
      for(let i=first;i<first+count;i++)assert(parkedNative.has(i)&&label===owner[i].mesh);
      row.parked=true;continue;
    }
    const people=['person','dot','speck','clump'].includes(label);
    row.motion=people||move.subarray(first,first+count).includes(1);
    if(!people){
      for(let j=first;j<first+count;j++){
        const raw=owner[j]?.mesh;
        if(!labels.some(l=>l===raw||l===raw+'~'||l.replace(/(Far|Middle|Close|Mid)\d*$/,'')===raw)){
          const signature=raw+' => '+label;
          mismatches.set(signature,(mismatches.get(signature)??0)+1);
        }
      }
    }
    if(first>=w.schoolLanes.first)row.family='School lanes';
    else if(first>=w.linenTrial.start)row.family='Linen rooms and approaches';
    else if(owner[first]?.tenant)row.family='Tenant '+family(label).toLowerCase();
    else if(row.motion&&label==='car')row.family='Traffic';
    row.key=id+'/'+first+'/'+count;
  }
  return {parkedNativeRows:parkedNative.size,shiftedRanges:shifted,poolCalls:pooled,substitutions:Object.fromEntries(mismatches)};
}
// Pool the two static camera lists. Reuse one mask only when both snapshots
// submit the same opaque ranges. Exclude shadow-only geometry from the mask.
function staticStatus(L,evaluate,s,scenes){
  const eyeSet=({records})=>new Set(records.filter(r=>r.p==='eye'&&r.label==='box'&&!r.motion).map(r=>r.key));
  const eyes=scenes.map(eyeSet);
  if(!eyes.every(a=>a.size===eyes[0].size&&[...a].every(k=>eyes[0].has(k)))){
    for(const scene of scenes)staticStatus(L,evaluate,s,[scene]);
    return;
  }
  const all=new Map(),known=new Map();
  for(const scene of scenes)for(const r of scene.records){
    if(r.motion||r.parked||!r.n||r.p==='other')continue;
    const label=r.label==='box'&&!eyes[0].has(r.key)?'shadow-only box':r.label;
    all.set(r.key,{...r,label});
  }
  const calls=[...all.values()],reference={triangles:calls.reduce((n,r)=>n+r.t,0)};
  let id=0,off=0,blocked=0,witness=0,unknown=0,left=0,right=0,i=0;
  const stats=evaluate(L,{C:projection(s),s,calls,reference},1,{
    classify:family,opaque:blocker,
    onInstance(label,dist,row){
      const skip=row.entirelyOutside+row.entirelyHidden===row.triangles;
      if(skip){if(id===left)left++;right++;}else right=0;
      off+=row.entirelyOutside;blocked+=row.entirelyHidden;
      witness+=row.counts[2];unknown+=row.counts[5];id++;
    },
    onGroup(label,t,skip){
      const r=calls[i++];assert.equal(r.count,id);assert.equal(t,r.t);assert.equal(label,r.label);
      assert.equal(skip,off+blocked===t);
      const status=off===t?'outside':skip?'hidden':unknown?'deformed':witness?'inView':'uncertain';
      // No extra draws. Only consecutive invisible copies at either end
      // of a mixed static range count towards this second candidate.
      known.set(r.key,{status,trim:skip||unknown?0:(left+right)*(r.n/3)});
      id=off=blocked=witness=unknown=left=right=0;
    }
  });
  assert.equal(i,calls.length);
  for(const scene of scenes){
    scene.mask={distinctRanges:known.size,triangles:stats.total.triangles,blockers:stats.occluders,pixels:stats.pixels,near:stats.near};
    for(const r of scene.records){
      if(r.p==='other')r.status='motion';
      else if(r.parked)r.status='parked';
      else if(r.motion)r.status='animated';
      else if(!r.n)r.status='empty';
      else {assert(known.has(r.key));Object.assign(r,known.get(r.key))}
    }
  }
}
function report(scene){
  const {records,passes:work,hud:engine,all,mask}=scene;
  const groups=Object.fromEntries(passes.map(k=>[k,{}])),status={},candidate={},byMesh={},leaves={};
  function book(o,k,r){add(o[k]??=amount(),r)}
  for(const r of records){
    const unit=amount(1,r.t),g=groups[r.p][r.family]??={total:amount()};
    book(g,r.status,unit);book(g,'total',unit);
    if(hud.includes(r.p))book(status,r.status,unit);
    const labels=byMesh[r.family]??=new Set();
    labels.add(/^drone-/.test(r.label)?'drone-'+getKind(r.label)+'-*':r.label);
    if(r.parked)assert(!r.vehicle,'Inactive owner can never be a new saving');
    // Exact, pass-local index spans. Count every original instance, including
    // moving leaf vertices. There is no claim that these spans are adjacent.
    if(r.p==='eye'&&r.family==='Planting'){
      const key=r.k+'/'+r.n;
      const a=leaves[key]??={mesh:r.label,instances:0,calls:0,triangles:0};
      assert.equal(a.mesh,r.label);
      a.instances+=r.count;add(a,unit);
    }else if(r.p==='eye'&&!r.parked&&!r.motion){
      if(r.status==='outside'||r.status==='hidden'){
        book(candidate,'wholeEye',unit);book(candidate,'wholeEye_'+r.status,unit);
      }else if(r.trim>0){
        book(candidate,'endTrim',amount(0,r.trim));book(candidate,'affectedMixedDraws',unit);
      }
    }
  }
  if(work.screen.calls)groups.screen.effects={total:work.screen,screen:work.screen};
  for(const name of ['wholeEye','wholeEye_hidden','wholeEye_outside','endTrim','affectedMixedDraws'])candidate[name]??=amount();
  candidate.planting=amount(sum(Object.values(leaves)).calls-Object.keys(leaves).length,0);
  candidate.staticEye=sum([candidate.wholeEye,candidate.endTrim]);
  return {passes:work,hud:engine,all,mask,status,groups,candidate,leaves,labels:Object.fromEntries(Object.keys(byMesh).sort().map(f=>[f,[...byMesh[f]].sort()]))};
}
function verifyReport(q) {
  for(const p of passes){
    for(const [family,{total,...parts}] of Object.entries(q.groups[p])){
      match(sum(Object.values(parts)),total,p+' / '+family+' statuses');
    }
    match(sum(Object.values(q.groups[p]).map(t=>t.total)),q.passes[p],p+' families');
  }
  match(sum(hud.map(p=>q.passes[p])),q.hud,'Counted passes');
  match(sum(Object.values(q.status)),q.hud,'Camera classes');
  match(sum(Object.values(q.passes)),q.all,'All submissions');
  const r=q.candidate;
  match(sum(Object.values(q.leaves)),q.groups.eye.Planting?.total??amount(),'Exact eye foliage mesh counts');
  for(const [key,g] of Object.entries(q.leaves)){
    assert.equal(Number(key.split('/')[1])*g.instances,3*g.triangles);
    assert(g.calls<=g.instances);
  }
  match(r.planting,amount(sum(Object.values(q.leaves)).calls-Object.keys(q.leaves).length,0),'Planting savings');
  match(r.staticEye,sum([r.wholeEye,r.endTrim]),'Non-plant eye savings');
  match(sum([r.wholeEye_hidden,r.wholeEye_outside]),r.wholeEye,'Whole static groups');
  assert(r.endTrim.triangles<=r.affectedMixedDraws.triangles);
  assert(r.wholeEye.calls<=q.passes.eye.calls);
}
const limits=amount(1500,3000000),diff=(a,b)=>amount(a.calls-b.calls,a.triangles-b.triangles);
const candidates=['planting','staticEye'];
const clamp4=x=>+x.toFixed(4);
function fractions(v){
 const a=typeof v==='string'?v.split(',').map(Number):v;
 assert(Array.isArray(a)&&a.length===2&&a.every(t=>Number.isFinite(t)&&t>=0&&t<=1)&&a[0]<a[1],'Use two ascending fractions');
 return a;
}
function comparison(frame,ms,shares){
 const {candidate,hud,passes:{eye}}=frame;
 const normal=sum([eye,frame.passes.nearShadow]);
 const potential={};let remaining=normal;
 for(const key of candidates){
   const save=candidate[key];remaining=diff(remaining,save);
   assert(remaining.calls>=0&&remaining.triangles>=0);
   const share=save.triangles/eye.triangles;
   // Same vertices on vegetation. Credit it zero GPU time in the
   // triangle model. Submission costs can change in either direction.
   potential[key]={save,share:clamp4(share),afterThisAndEarlier:remaining,
     scenarioMs:ms==null?null:shares.map(f=>clamp4(ms*f*share))};
 }
 return {normal,normalMinusLimit:diff(normal,limits),actualMinusLimit:diff(hud,limits),potential,
   bothMinusLimit:diff(remaining,limits)};
}
function timing(a,id){
 assert.equal(a.biome,'city');assert.equal(a.view,id);assert.equal(a.frames,120);assert(!a.errors&&!a.error);
 match(a.resolution,[1920,1080],'Render size');
 const ms=a.passEstimates?.solids;
 assert(ms==null||Number.isFinite(ms)&&ms>=0);
 return {frames:a.frames,median:amount(a.medianCalls,a.medianTriangles),medianMs:a.medianMs,p95Ms:a.p95Ms,
    gpuSamples:a.gpuCount,gpuP95Ms:a.gpuP95Ms,solidsMs:ms>0?ms:null};
}
function history(q,inv){
 const readMedian=(d,id)=>timing(read(join(workspace,'chunk/shots/city',d,id+'.timing.json')),id).median;
 const proof=read(join(workspace,'chunk/shots/city/B26-ward/ward-proof.json'));
 const rowsBefore=inv.copies-inv.parkedRecords;
 assert.equal(proof.rows,proof.school.first+proof.school.kept+proof.school.more);
 const per=q.index.alreadyExcludedPerPass,restore=sum([per,per]),v={};
 for(const id of views){
   const med=q.views[id].timing.median;
   const equivalent=sum([med,restore]),control=readMedian('timeUnion25',id);
   const t080=id==='schoolair'?readMedian('timeWard26',id):null;
   v[id]={overLimit:diff(med,limits),allOwnerEquivalent:equivalent,
     equivalentOverLimit:diff(equivalent,limits),b25Control:control,controlMinusEquivalent:diff(control,equivalent),
     t080,change:t080&&diff(t080,control)};
 }
 return {restore,views:v,rowsBefore,rowsAfter:proof.rows,schoolAdditions:proof.school.more,
   fittedFlat:proof.apartment.added,lobby:readMedian('timeWard26','lnLobby-day')};
}
function check(q){
 const ix=q.index;
 match(ix.substitutions,{},'Unknown LOD substitutions');
 assert(ix.verifiedRows===ix.parts&&ix.indexShift>0&&ix.retained>0);
 assert.equal(ix.alreadyExcludedPerPass.calls+ix.retained,ix.parts);
 assert.equal(ix.alreadyExcludedPerPass.triangles*3+ix.firstIndex,ix.firstFixture);
 let count=0;
 for(const v of views){
   const pair=q.views[v];
   assert(pair.samples>0&&pair.camera.mood==='day');
   for(const mode of modes){
     const a=pair[mode];
     verifyReport(a);
     count+=a.all.calls-a.passes.screen.calls;
     match(a.budget,comparison(a,pair.timing?.solidsMs,fractions(q.shares)),'Budget, recommendations or GPU scenarios');
     assert(a.candidate.wholeEye.triangles+a.candidate.endTrim.triangles<=a.passes.eye.triangles);
   }
   match(pair.engine,pair.last.hud,v+' engine');
   assert(pair.peak.hud.triangles>=pair.last.hud.triangles);
 }
 assert.equal(count,ix.matched);
}
function selfTest(){
 assert.throws(()=>fractions('.8,.5'));
 match(fractions('.2,.4'),[.2,.4],'Scenario');
 const sample={ranges:{eye:[18,12,5,1,0,30,30,6,2,0],nearShadow:[18,12,5,1,0],farShadow:[],
   bounce:[],other:[27,9,3,3,0],screen:[3,1,6,3]},
   eye:[24,2],nearShadow:[4,1],farShadow:[0,0],bounce:[0,0],other:[9,1],totals:[28,3]};
 const trace=decode(sample);match(trace.all,amount(6,44),'All draws');
 assert.throws(()=>decode({...sample,totals:[27,3]}),/HUD/);
 assert.throws(()=>decode({...sample,eye:[24,3]}),/eye/);
 const bad=structuredClone(sample);bad.ranges.nearShadow[4]=1;
 assert.throws(()=>decode(bad),/vertex/);
 // One synthetic owner row for each vehicle plus one retained fixture.
 const labels=[...owners,'stand'];
 const inv={copies:21,draws:14,first:4,grit:17,groups:labels,parkedRecords:13,start:20,
   parkedRows:labels.map((k,i)=>['drone-'+k+'-0',4+i,1,0,-900,0,0,.01,.01,.01,...(owners.has(k)?[0,0]:[null,null])])};
 const fixture={MESH:{dronestreak:{first:0,count:6},dronegrit:{first:6,count:30}},world:{copies:8,draws:[{first:4,mesh:'dronegrit'}],passageTrial:{start:7},linenHome:{start:7}}};
 for(const record of trace.records)if(record.b>=5)record.b+=11;
 const {bounds}=inventory(fixture,inv,[trace]);
 assert.equal(bounds.indexShift,24);assert.equal(nodeFirst(16,1,bounds),null);
 assert.equal(nodeFirst(17,2,bounds),4);assert.throws(()=>nodeFirst(3,2,bounds));
 for(const k of [4,10,11]){
   const fault=structuredClone(inv);fault.parkedRows[0][k]=5;
   assert.throws(()=>inventory(fixture,fault,[trace]));
 }
 const escape=structuredClone(trace);escape.records[0].b=4;
 assert.throws(()=>inventory(fixture,inv,[escape]),/Inactive owner/);
 const flip=structuredClone(trace);flip.records.find(r=>r.p==='eye').k++;
 assert.throws(()=>inventory(fixture,inv,[flip]));
 for(const r of trace.records)Object.assign(r,{family:'test',status:r.p==='other'?'motion':'inView',label:'fake'});
 const set=report(trace);verifyReport(set);
 set.groups.eye.test.inView.calls++;
 assert.throws(()=>verifyReport(set),/statuses/);
 console.log('PASS effects, HUD, index, owner, fixture, transform and family fault controls');
}
// Dry rehearsal combines the real new static eye draws with retained B20
// fixture spans only. It never emits a report, timings or browser totals.
function offline(L,submissions,cams){
 const root=join(workspace,'chunk/shots/city/reviewLedger20'),w=L.world;
 const inv=read(join(root,'inventory.json')),old=decode(read(join(root,'drumCourt-day.passes.json')).last);
 inv.poses=cams;inv.views=views.filter(id=>!cams[id].indoor);
 inv.copies=w.copies+inv.parkedRecords;inv.draws=w.draws.length+inv.parkedRecords;
 inv.start=w.passageTrial.start+inv.parkedRecords;
 for(const row of inv.parkedRows)row.push(...(owners.has(getKind(row[0]))?[0,0]:[null,null]));
 const fixtures=old.records.filter(r=>r.p==='eye'&&r.b>=inv.first&&r.b<=inv.grit&&
   (r.b===inv.grit||!owners.has(getKind(inv.parkedRows[r.b-inv.first][0]))));
 const shift=fixtures.find(r=>r.b===inv.grit).k-L.MESH.dronegrit.first;
 const raw={};
 for(const id of views){
   hold();const {calls}=submissions(L,id,'city');
   const make=(refresh)=>{
     const ranges=Object.fromEntries(passes.map(p=>[p,[]]));
     for(const {mesh,first,count} of calls){
       assert(first+count<=inv.first||first>=inv.first);
       ranges.eye.push(mesh.first+(mesh.first<7134?0:shift),mesh.count,first+(first<inv.first?0:inv.parkedRecords),count,0);
     }
     for(const p of refresh?['eye','nearShadow','farShadow']:['eye','nearShadow'])
       for(const r of fixtures)ranges[p].push(r.k,r.n,r.b,r.count,0);
     ranges.screen=[3,1];
     const q={ranges,totals:[0,0]};
     for(const p of indexed){
       let t=0;const a=ranges[p];
       for(let k=0;k<a.length;k+=5)t+=a[k+1]*a[k+3]/3;
       q[p]=[t,a.length/5];q.totals[0]+=t;q.totals[1]+=a.length/5;
     }
     return q;
   };
   const last=make(false);
   raw[id]={biome:'city',view:id,samples:1,last,peak:make(true),engine:last.totals};
 }
 return {inv,raw};
}
function readCapture(input){
 const inv=read(join(input,'inventory.json')),raw={},times={};
 for(const k of views){
   raw[k]=read(join(input,k+'.passes.json'));
   const path=[join(input,'time'),input].map(d=>join(d,k+'.timing.json')).find(f=>existsSync(f)||existsSync(f+'.gz'));
   assert(path,'Missing separate timing window for '+k);times[k]=timing(read(path),k);
 }
 return {inv,raw,times};
}
function reconcile(L,fixture,cams,evaluate,shares){
 const {inv,raw,times}=fixture,frames=[];
 for(const id of views){
   const t=raw[id];
   assert(t.biome==='city'&&t.view===id&&t.samples>0);
   // rooms.mjs registers indoor aliases in SHOTS but leaves them off
   // the launch strip. Verify both lists and both exact poses.
   assert.equal(inv.views.filter(v=>v===id).length,cams[id].indoor?0:1,id+' launch buttons');
   assert.equal(!!inv.poses[id]?.indoor,!!cams[id].indoor,id+' indoor flag');
   for(const k of ['x','y','z','dist','yaw','pitch','fov','mood']){
     assert.equal(inv.poses[id][k],cams[id][k],id+' browser pose '+k);
     assert.equal(L.world.shotsExtra[id][k],cams[id][k],id+' CPU pose '+k);
   }
   match(t.last.totals,t.engine,id+' last HUD');
   for(const mode of modes)frames.push({...decode(t[mode]),view:id,mode});
 }
 const info=inventory(L,inv,frames);
 const index={...info.bounds,...apply(L,info,inv,frames)};
 const q={schema:'T-082',shares,biome:'city',seed:8,scene:dir,resolution:[1920,1080],limits,index,
   attribution:'Grounded in actual indexed ranges. Status is camera-relative, including casters. Fixture and animated visibility stays unclassified.',
   gpuScenario:'Headless solids EMA x submitted eye triangle fraction x the two shares. Sensitivity only, unknown CPU overhead and overdraw. No edit to renderer.',
   views:{}};
 for(const id of views){
   hold();
   const scenes=frames.filter(s=>s.view===id),camera=cams[id];
   const v=q.views[id]={camera,samples:raw[id].samples,engine:hudFrom(raw[id].engine),timing:times?.[id]??null};
   staticStatus(L,evaluate,camera,scenes);
   for(const s of scenes){
     const r=v[s.mode]=report(s);
     r.budget=comparison(r,v.timing?.solidsMs,shares);
   }
 }
 check(q);
 return q;
}
function show(q){
 console.log('Verified',q.index.matched,'indexed submissions. Already absent per pass',q.index.alreadyExcludedPerPass);
 for(const k of views){
   const v=q.views[k],p=v.last;
   console.log(k,'last',p.hud,'peak',v.peak.hud,'normal',p.budget.normal,'vs limits',p.budget.normalMinusLimit);
   for(const key of candidates){
     const r=p.budget.potential[key];console.log(key,r.save,'GPU scenario (ms)',r.scenarioMs);
   }
 }
}
export async function wardLedger(input=rawDir,dry=false,shares=[.25,.50]){
 hold();const stage=validate();
 const captured=dry?null:readCapture(input);
 process.env.ROOT=join(dir,'capital');process.env.TMPDIR=dir;
 const {load}=await import('./load.mjs'),{evaluate,submissions}=await import('./park-occlusion.mjs');
 const L=await load('city',8);hold();
 const fixture=captured??offline(L,submissions,stage.poses);
 const q=reconcile(L,fixture,stage.poses,evaluate,fractions(shares));
 if(dry){
   // Exercise the sheet with placeholders. No graphics data is implied.
   const offline=structuredClone(q);
   for(const v of Object.values(offline.views))v.timing={median:v.engine,medianMs:null,gpuP95Ms:null,solidsMs:null};
   offline.context=history(offline,fixture.inv);
   assert(sheet(offline).includes('No speedup has been measured.'));
   console.log('PASS rehearsal of both static eye lists against B20 fixture ranges. No live numbers or files emitted.');
   return;
 }
 q.inputs=input;q.stage=stage.audit;q.context=history(q,fixture.inv);
 const page=sheet(q);
 if(dry)throw Error('Offline ledger cannot be saved');
 hold();writeFileSync(file,JSON.stringify(q,null,2)+'\n');
 writeFileSync(join(workspace,'research/ward-ledger.md'),page);show(q);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const args=process.argv.slice(2),worker=args.includes('--worker');
 if(!worker){hold();selfTest()}
 const input=args.find(s=>!s.startsWith('--'));
 if(args.includes('--verify')){
   const saved=read(file);check(saved);show(saved);
   const {inv,raw,times}=readCapture(input??saved.inputs);
   match(saved.context,history(saved,inv),'Unparked control and T-080');
   assert.equal(readFileSync(join(workspace,'research/ward-ledger.md'),'utf8'),sheet(saved));
   assert.equal(inv.parkedRecords,saved.index.parts);
   for(const k of views){
     match(saved.views[k].timing,times[k],'Timing');
     for(const m of modes)match(saved.views[k][m].passes,decode(raw[k][m]).passes,'Raw '+k+'/'+m);
   }
 }else if(!args.includes('--self-test')){
   if(worker)await wardLedger(input,args.includes('--offline'),args.find(s=>s.startsWith('--shares='))?.slice(9));
   else await guarded([fileURLToPath(import.meta.url),'--worker',...args]);
 }
}
