// Compare what the shader can actually sample on indoor finishes. Each build
// runs in its own process. Drive the persistent light buffer through room
// switches and sky changes instead of inspecting only the initial room data.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const [node,script,seed,kind]=process.argv;
const office=seed==='towers'||kind==='towers';
const roots=['/tmp/astra-b9/jobs/capital','/tmp/astra-b10/city/capital',process.env.ROOT||'/tmp/astra-b11/city/capital'];
const jobs=['jobTray','jobKitchen','jobPartyLoggia','jobParty','jobPartyKitchen'];
const lane=['deskB-seat','laneBot','laneRoad','laneAir','lane40'];
const hash=buf=>createHash('sha256').update(buf).digest('hex');
if(seed==='towers'){
  const report=[];
  for(const id of [0,1,2,3]){
    const read=root=>JSON.parse(execFileSync(node,[script,String(id),'towers'],{env:{...process.env,ROOT:root}}));
    const ref=read('/tmp/astra-b11/office/capital'),now=read(process.env.ROOT||'/tmp/astra-b12/office/capital');
    assert.deepEqual(Object.keys(ref.out),Object.keys(now.out));
    const eyes={};
    for(const [key,b] of Object.entries(ref.out)){
      const a=now.out[key];
      const same=a.tail===b.tail;
      eyes[key]={same,approved:b.tail,source:a.tail,before:b.near,after:a.near,
        count:[b.count,a.count],shift:Math.hypot(...a.eye.map((v,i)=>v-b.eye[i]))};
    }
    report.push({seed:id,moves:now.moves,eyes});
  }
  console.log(JSON.stringify(report,null,2));
  for(const {seed,eyes} of report){
    assert.equal(Object.keys(eyes).length,seed?15:12);
    for(const [key,e] of Object.entries(eyes))assert(e.same&&e.shift<.001,'Office lamp mismatch '+seed+' '+key);
  }
}else if(seed!==undefined){
  const root=process.env.ROOT;
  assert(readFileSync(root+'/src/chunk/finish-look.js','utf8').includes('max(4u,u32(g.misc.x))-4u,m==16u'));
  const {load}=await import('./load.mjs');
  const {world:w}=await load(office?'towers':'city',8,+seed?{jobSeed:+seed}:{});
  const light=w.lights.slice(),out={},moves=[];
  const write=(at,arr)=>{
    assert(at%48===0&&arr.byteLength%48===0&&at+arr.byteLength<=light.byteLength);
    light.set(arr,at/4);
  };
  const visit=(key,sky)=>{
    const {x,y,z}=w.shotsExtra[key],eye=[x,y,z];
    w.air?.({sky},{sky},eye,1);
    w.lamps(eye,write);
    const lamps=[];
    for(let j=0;j<light.length;j+=12)lamps.push(light.slice(j,j+12));
    const selected=lamps.slice(-4),near=selected.map(a=>+Math.hypot(a[0]-x,a[1]-y,a[2]-z).toFixed(3));
    const label=key+'/'+sky;
    const record={eye,count:lamps.length,all:hash(light),ordered:lamps.map(hash),tail:hash(light.slice(-48)),near};
    if(out[label])assert.deepEqual(out[label],record,'Stale lights on re-entry '+label);
    moves.push(label);out[label]=record;
  };
  if(office){
    const keys=['boardroom','reception','mezzanine','vaultdesk'];
    if(+seed)keys.push('jobOffice');
    for(const key of [...keys,...keys.slice().reverse()])for(const sky of [.55,1.15,1.75])visit(key,sky);
    console.log(JSON.stringify({moves:moves.length,out}));
    process.exitCode=0;
  }else{
  const hasLane=!!w.threadLane?.street?.dusk;
  for(let i=0;i<5;i++){
    if(+seed)for(const sky of [.55,1.15,1.75,.55])visit(jobs[i],sky);
    if(hasLane)for(const sky of [.55,1.75,.55])visit(lane[i]+(sky===.55?'-night':'-day'),sky);
    if(+seed)visit(jobs[i],.55);
  }
  if(hasLane)for(const key of lane)visit(key+'-day',1.75);
  console.log(JSON.stringify({moves:moves.length,out}));
  }
}else{
  const result=[];
  for(const i of [3,2,1,0]){
    const read=root=>JSON.parse(execFileSync(node,[script,i],{env:{...process.env,ROOT:root}}));
    const before=read(roots[1]),after=read(roots[2]),ref=i?read(roots[0]):null;
    const job={},street={},failed=[];
    assert.deepEqual(Object.keys(before.out),Object.keys(after.out));
    for(const [key,b] of Object.entries(before.out)){
      const a=after.out[key];
      if(!key.startsWith('job')){
        assert.deepEqual(a,b,'Thread Lane changed '+key);
        street[key]=a.all;continue;
      }
      const r=ref.out[key];
      assert.deepEqual(a.eye,r.eye);
      assert.deepEqual(a.ordered.slice(-7),r.ordered.slice(-7),key+' local lamps');
      assert.equal(a.tail,r.tail,key+' shader');
      assert.deepEqual(a.ordered.slice().sort(),b.ordered.slice().sort(),key+' missing or extra lights');
      if(b.tail!==r.tail)failed.push(key);
      job[key]={approved:r.tail,b10:b.tail,corrected:a.tail,b10Distance:b.near,correctedDistance:a.near};
    }
    assert.equal(Object.keys(street).length,10);
    if(i)assert.equal(failed.length,15,'B10 should fail at five eyes and three skies');
    result.push({seed:i,moves:after.moves,failedB10:failed.length,job,street});
  }
  console.log(JSON.stringify(result,null,2));
}
