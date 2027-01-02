// T-060. For the frozen T-052 copy. Measurement only, no renderer edits.
// From capital: node chunk/audit/passage-ledger.mjs <capture folder>
// --self-test uses small synthetic traces. --verify checks the saved report.
// The source world omits the browser-only model pool. Derive both shifts
// from the captures and check the insertion interval in every frame.
import {mkdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {nodeFirst,motionMask} from './wall-probe-ranges.mjs';

const workspace=fileURLToPath(new URL('../../',import.meta.url));
const source='/tmp/astra-b20/link/after',temp='/tmp/astra-b20/ledger';
const rawDir=join(workspace,'chunk/shots/city/reviewLedger20');
const owners=new Set('scout crawl strike prowl rover dash valkyrie car vacuum delivery palm taxi'.split(' '));
const getKind=label=>label.split('-')[1];
const views=['drumCourt-day','dinerLane-day'],modes=['last','peak'];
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
  const M=L.MESH,w=L.world,start=w.draws.find(t=>t.mesh==='dronegrit').first;
  const first=M.dronestreak.first+M.dronestreak.count;
  const parts=inv.parkedRecords;
  assert.equal(first,M.dronegrit.first,'Expected a DOM-free loader');
  assert(parts>0&&Number.isSafeInteger(parts));
  const checks=[['first',start],['grit',start+parts],['copies',w.copies+parts],
    ['draws',w.draws.length+parts],['start',w.passageTrial.start+parts]];
  for(const [k,v] of checks)assert.equal(inv[k],v,'Inventory mismatch at '+k);
  const live=inv.parkedRows;
  if(live){
    assert.equal(live.length,parts);
    for(let i=0;i<parts;i++){
      const [name,b,count,x,y,z,angle,sx,sy,sz]=live[i];
      assert.equal(b,start+i);assert.equal(count,1);assert(name.startsWith('drone-'));
      assert.deepEqual([x,y,z,angle],[0,-900,0,0]);
      assert([sx,sy,sz].every(v=>abs(v-.01)<1e-6));
    }
  }
  let at=first,matched=0;const bucket=[];
  for(const [index,{records}] of frames.entries()){
    let end=first;
    const partsById=records.filter(r=>r.p==='eye'&&r.b>=start&&r.b<start+parts).sort((a,b)=>a.b-b.b);
    assert.equal(partsById.length,parts);
    for(let i=0;i<parts;i++){
      const {k,n,count,b}=partsById[i];
      assert.equal(b,start+i);assert.equal(count,1);assert.equal(k,end);assert(n>0);
      if(index===0)bucket.push({k,n});else match({k,n},bucket[i],'Browser mesh');
      end+=n;
    }
    if(index)assert.equal(end,at);at=end;
    assert(records.some(q=>q.p==='eye'&&q.b===start+parts&&q.n===M.dronegrit.count&&q.k===end),'Missing grit anchor');
    matched+=records.length;
  }
  const bounds={firstInstance:start,parts,firstIndex:first,followingIndex:at,indexShift:at-first,matched,
    verifiedRows:live?.length??0,groups:inv.groups};
  const catalog=new Map();
  for(const [label,mesh] of Object.entries(M)){
    const k=mesh.first+(mesh.first<first?0:at-first),id=k+':'+mesh.count;
    if(!catalog.has(id))catalog.set(id,{mesh,labels:[]});
    catalog.get(id).labels.push(label);
  }
  return {bucket,bounds,catalog};
}
// A family's status describes the camera, even when recording a shadow.
// The parking test requires a negative forward bound for the whole proxy,
// a separate sun-space test and reference to the original pre-launch page.
function projection(s){
  const a=s.yaw*PI/180,p=s.pitch*PI/180,ty=tan(s.fov*PI/360);
  const r=[cos(a),0,-sin(a)],up=[-sin(a)*sin(p),cos(p),-cos(a)*sin(p)];
  const f=[-sin(a)*cos(p),-sin(p),-cos(a)*cos(p)];
  const eye=[s.x,s.y,s.z].map((x,i)=>x-f[i]*s.dist);
  return {eye,r,up,f,ty,tx:ty*1920/1080};
}
function parking(s){
  // Frozen day uses azimuth −128 degrees for both preset looks. The
  // horizontal sun right vector is independent of elevation.
  const {eye,f}=projection(s),a=-128*PI/180;
  const delta=[0,-900,0].map((x,i)=>x-eye[i]);
  const half=100; // very generous on models scaled to 1 percent
  const forward=delta.reduce((sum,x,i)=>sum+x*f[i]+half*abs(f[i]),0);
  const along=abs(delta[0]*cos(a)-delta[2]*sin(a))-half*(abs(cos(a))+abs(sin(a)));
  // In free view the sun focus advances at least 32 m. Both ground-level
  // presets use that first distance step. Deduct the entire shift.
  const margin=along-32-990-49.5;
  assert(s.dist===0&&s.mood==='day'&&forward<0&&margin>0,'Check parked pool projection');
  return {halfExtent:half,farthestForward:+forward.toFixed(2),wideShadowMargin:+margin.toFixed(2)};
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
    if(first>=w.passageTrial.start)row.family='Passage additions';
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
      else if(r.parked)r.status='outside';
      else if(r.motion)r.status='animated';
      else if(!r.n)r.status='empty';
      else {assert(known.has(r.key));Object.assign(r,known.get(r.key))}
    }
  }
}
function report(scene,verified){
  const {records,passes:work,hud:engine,all,mask}=scene;
  const groups=Object.fromEntries(passes.map(k=>[k,{}])),status={},candidate={},byMesh={};
  function book(o,k,r){add(o[k]??=amount(),r)}
  for(const r of records){
    const unit=amount(1,r.t),g=groups[r.p][r.family]??={total:amount()};
    book(g,r.status,unit);book(g,'total',unit);
    if(hud.includes(r.p))book(status,r.status,unit);
    const labels=byMesh[r.family]??=new Set();
    labels.add(/^drone-/.test(r.label)?'drone-'+getKind(r.label)+'-*':r.label);
    if(r.parked&&hud.includes(r.p)){
      book(candidate,r.first===null?'pool':'legacy',unit);
      if(r.first===null)book(candidate,r.vehicle?'owners':'extras',unit);
      if(verified&&r.vehicle)book(candidate,'parkedProved',unit);
    }
    if(r.p==='eye'&&!r.parked&&!r.motion){
      if(r.status==='outside'||r.status==='hidden'){
        book(candidate,'wholeEye',unit);book(candidate,'wholeEye_'+r.status,unit);
      }else if(r.trim>0){
        book(candidate,'endTrim',amount(0,r.trim));book(candidate,'affectedMixedDraws',unit);
      }
    }
  }
  if(work.screen.calls)groups.screen.effects={total:work.screen,screen:work.screen};
  for(const name of ['pool','legacy','owners','extras','parkedProved','wholeEye','wholeEye_hidden','wholeEye_outside','endTrim','affectedMixedDraws'])candidate[name]??=amount();
  return {passes:work,hud:engine,all,mask,status,groups,candidate,labels:Object.fromEntries(Object.keys(byMesh).sort().map(f=>[f,[...byMesh[f]].sort()]))};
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
  match(sum([r.wholeEye_hidden,r.wholeEye_outside]),r.wholeEye,'Whole static groups');
  assert(r.endTrim.triangles<=r.affectedMixedDraws.triangles);
  match(sum([r.owners,r.extras]),r.pool,'Fleet versus fixtures');
  assert(r.parkedProved.calls===0||r.parkedProved.calls===r.owners.calls);
  assert(r.parkedProved.triangles<=r.owners.triangles);
  assert(r.wholeEye.calls<=q.passes.eye.calls);
}
function estimates(pair){
  const pieces=['parkedProved','wholeEye','endTrim'],lim=amount(1500,3000000);
  const smaller=(l,p)=>amount(min(l.calls,p.calls),min(l.triangles,p.triangles));
  const gains=Object.fromEntries(pieces.map(k=>[k,smaller(...modes.map(m=>pair[m].candidate[k]))]));
  const acc={last:amount(),peak:amount()},rows={};
  for(const k of pieces){
    rows[k]={minimumAcrossFrames:gains[k]};
    for(const m of modes){
      const save=pair[m].candidate[k],sum=add(acc[m],save);
      const target=pair[m].hud,remaining=amount(target.calls-sum.calls,target.triangles-sum.triangles);
      assert(remaining.calls>=0&&remaining.triangles>=0);
      rows[k][m]={save,remaining,inBudget:remaining.calls<=lim.calls&&remaining.triangles<=lim.triangles};
    }
  }
  return rows;
}
function checkReport(q){
  assert.deepEqual(q.index.substitutions,{},'Unrecognised LOD substitutions');
  assert(q.index.verifiedRows===q.index.parts,'Missing browser row evidence');
  assert(q.index.matched>0&&q.index.indexShift>0&&q.index.parts>0);
  let calls=0;
  for(const v of views){
    const pair=q.views[v];
    assert(pair.samples>0);
    for(const mode of modes){
      verifyReport(pair[mode]);
      calls+=pair[mode].all.calls-pair[mode].passes.screen.calls;
    }
    match(pair.engine,pair.last.hud,v+' engine');
    assert(pair.last.hud.triangles<=pair.peak.hud.triangles);
    match(estimates(pair),pair.estimates,'Recommendations');
  }
  assert.equal(calls,q.index.matched);
}
function selfTest(){
  const sample={ranges:{eye:[6,12,4,1,0,18,30,5,2,0],nearShadow:[6,12,4,1,0],farShadow:[],
    bounce:[],other:[27,9,3,3,0],screen:[3,1,6,3]},
    eye:[24,2],nearShadow:[4,1],farShadow:[0,0],bounce:[0,0],other:[9,1],totals:[28,3]};
  const trace=decode(sample);match(trace.all,amount(6,44),'Full draw control');
  assert.throws(()=>decode({...sample,totals:[27,3]}),/HUD/);
  assert.throws(()=>decode({...sample,eye:[24,3]}),/eye/);
  const bad=structuredClone(sample);bad.ranges.nearShadow[4]=1;
  assert.throws(()=>decode(bad),/vertex/);
  const inv={copies:9,draws:2,first:4,grit:5,parkedRecords:1,start:8,parkedRows:[['drone-test-0',4,1,0,-900,0,0,.01,.01,.01]]};
  const fixture={MESH:{dronestreak:{first:0,count:6},dronegrit:{first:6,count:30}},world:{copies:8,draws:[{first:4,mesh:'dronegrit'}],passageTrial:{start:7}}};
  const {bounds}=inventory(fixture,inv,[trace]);
  assert.equal(bounds.indexShift,12);assert.equal(nodeFirst(4,1,bounds),null);
  assert.equal(nodeFirst(5,2,bounds),4);assert.throws(()=>nodeFirst(3,2,bounds));
  const fault=structuredClone(inv);fault.parkedRows[0][4]=5;
  assert.throws(()=>inventory(fixture,fault,[trace]));
  const flip=structuredClone(trace);flip.records[0].k++;
  assert.throws(()=>inventory(fixture,inv,[flip]));
  for(const r of trace.records)Object.assign(r,{family:'test',status:r.p==='other'?'motion':'inView',label:'fake'});
  const set=report(trace,true);verifyReport(set);
  set.groups.eye.test.inView.calls++;
  assert.throws(()=>verifyReport(set),/statuses/);
  console.log('PASS separated effects and motion, missing cached passes, index offsets, wrong count, base, parking and category faults');
}
function guard(){
  for(const b of [18,19,20,21])for(const state of ['ready','reviewing']){
    const phase='B'+b+'.'+state;
    if(existsSync(join(workspace,'../Plan/collab/',phase)))throw Error('Hold heavy work during '+phase);
  }
}
export async function passageLedger(input=rawDir,out=join(workspace,'research')){
  guard();
  const inv=read(join(input,'inventory.json')),cams=read(join(source,'views.json'));
  const frames=[],raw={};
  for(const id of views){
    const t=read(join(input,id+'.passes.json'));raw[id]=t;
    assert.equal(t.biome,'city');assert.equal(t.view,id);assert(t.samples>0);
    assert(inv.views.includes(id));match(t.last.totals,t.engine,'Live counter');
    if(inv.poses?.[id])for(const k of ['x','y','z','dist','yaw','pitch','fov'])assert(abs(inv.poses[id][k]-cams[id][k])<.00001);
    for(const mode of modes)frames.push({...decode(t[mode]),view:id,mode});
  }
  mkdirSync(temp,{recursive:true});process.env.TMPDIR=temp;process.env.ROOT=join(source,'capital');
  const {load}=await import(join(process.env.ROOT,'chunk/audit/load.mjs'));
  const {evaluate}=await import('./park-occlusion.mjs');
  const L=await load('city',8);
  const fleet=readFileSync(join(source,'capital/src/fleet.js'),'utf8').split('export const FLEET = ')[1].split(';')[0];
  match([...fleet.matchAll(/\['([a-z]+)',/g)].map(m=>m[1]),[...owners],'Twelve owner names');
  for(const kind of owners)assert(inv.groups.includes(kind),'Absent fleet name '+kind);
  const info=inventory(L,inv,frames);
  const index={...info.bounds,...apply(L,info,inv,frames)};
  console.log('Index boundary and ownership',index);
  const day=readFileSync(join(source,'capital/src/main.js'),'utf8');
  assert(day.includes('sunAngle: -128')&&day.includes('dist = clamp(ey-flightFloor(ex,ey,ez),32,1200)'));
  const result={
    scene:source,biome:'city',seed:8,resolution:[1920,1080],index,
    metrics:'Indexed geometry is per last and peak frame. Motion and screen stay outside the HUD. All statuses are relative to the camera.',
    views:{}
  };
  for(const id of views){
    guard();
    const scenes=frames.filter(q=>q.view===id),s=cams[id];
    const old=read(join(workspace,'chunk/shots/city/timePassage18-entry',id+'.timing.json'));
    assert.equal(old.view,id);match(old.resolution,[1920,1080],id+' resolution');
    const data=result.views[id]={camera:s,parking:parking(s),engine:hudFrom(raw[id].engine),samples:raw[id].samples,
      previousMedian:amount(old.medianCalls,old.medianTriangles)};
    staticStatus(L,evaluate,s,scenes);
    for(const scene of scenes)data[scene.mode]=report(scene,!!inv.parkedRows);
    data.estimates=estimates(data);
    console.log(id,'HUD',data.engine,'all',data.last.all,'peak',data.peak.hud,'status',data.last.status,'targets',data.estimates);
  }
  checkReport(result);mkdirSync(out,{recursive:true});
  writeFileSync(join(out,'passage-ledger.json'),JSON.stringify(result,null,2)+'\n');
  console.log('PASS both snapshots of both views reconciled down to family and camera status');
}
if(import.meta.url===pathToFileURL(process.argv[1]||'').href){
  selfTest();
  const args=process.argv.slice(2);
  if(args.includes('--verify')){
    checkReport(read(join(workspace,'research/passage-ledger.json')));
    console.log('PASS saved ledger');
  }else if(!args.includes('--self-test')){
    await passageLedger(args.find(t=>!t.startsWith('out=')),args.find(t=>t.startsWith('out='))?.slice(4));
  }
}
