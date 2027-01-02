// T-058, B21 archive only. No page, browser, world loader or /tmp dependencies.
// Reconstruct the shooting line independently of stack-sweep.mjs.
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
const root=join(import.meta.dirname,'../shots/wall');
const target=[-121.13981628417969,61.16999816894531,7049.37060546875];
const yaw=168.00000500895632,pitch=39,a=yaw*Math.PI/180,p=pitch*Math.PI/180;
const direction=[Math.sin(a)*Math.cos(p),Math.sin(p),Math.cos(a)*Math.cos(p)];
const stops=[165,150,140,135,134,133,132,131,130,129,128,127,126,125,124,123,120,110,90];
const moods=['day','night'],positive=n=>Number.isSafeInteger(n)&&n>0;
function eye(xyz,d){
  assert.equal(xyz.length,3);
  assert(Math.hypot(...xyz.map((v,i)=>v-target[i]-direction[i]*d))<1e-7,'Wrong lens at '+d);
}
function timing(t,key){
  assert.equal(t.view,key);assert.equal(t.biome,'wall');assert.equal(t.kind,'headless only');
  assert.equal(t.frames,120);assert.deepEqual(t.resolution,[1920,1080]);
  assert.equal(t.errors,0);assert.equal(t.error,null);
  assert(positive(t.medianCalls)&&positive(t.medianTriangles));
  assert(t.medianMs>0&&t.p95Ms>=t.medianMs);
}
function rails(r,d){
  assert.equal(r.active,true);assert(!r.invalid);eye(r.eye,d);
  assert.deepEqual([r.tested,r.copies,r.rangeCount,r.saved,r.bytes],[1,1,1,252,147888]);
}
function route(data,mood,trial){
  assert.equal(data.route.length,301);assert.equal(data.rows.length,301);
  for(const [i,q] of data.route.entries()){
    const d=165-i*.25;
    assert.deepEqual([q.s,q.dist,q.mood,q.yaw,q.pitch,q.fov],[d,0,mood,yaw,pitch,53]);
    eye([q.x,q.y,q.z],d);
    const row=data.rows[i],n=Number(trial&&d>130.5);
    assert(positive(row[1])&&positive(row[2])&&row.length===6);
    assert.deepEqual([row[0],...row.slice(3)],[d,n,n*252,0]);
  }
}
function depth({proof,rows},trial){
  assert.equal(rows.length,trial.rows.length);
  let replays=0;
  for(const [i,r] of rows.entries()){
    const ref=trial.rows[i];
    assert.equal(r.length,6);assert(positive(r[1])&&positive(r[2]));
    assert.deepEqual([r[0],r[3],r[4]],[ref[0],ref[3],ref[4]]);
    replays+=r[3];
  }
  assert.equal(replays,138);
  assert.deepEqual(proof,{frames:301,total:replays,empty:[],visible:[]});
  return replays;
}
function jpeg(data){
  assert(data.length>5000&&data.readUInt16BE(0)===0xffd8&&data.readUInt16BE(data.length-2)===0xffd9);
  for(let j=2;j<data.length-8;){
    const marker=data.readUInt16BE(j),len=data.readUInt16BE(j+2);
    assert(marker>0xff00&&len>=2&&j+2+len<data.length);
    if([0xffc0,0xffc1,0xffc2].includes(marker)){
      assert.deepEqual([data.readUInt16BE(j+7),data.readUInt16BE(j+5)],[1920,1080]);
      return createHash('sha256').update(data).digest('hex');
    }
    j+=2+len;
  }
  assert.fail('JPEG size missing');
}
function pair(){
  const paths=['before','after'].map(k=>join(root,'timeRails21-'+k));
  const read=(i,key)=>JSON.parse(readFileSync(join(paths[i],key+'.json'),'utf8'));
  const keys=[],fixed=[],replays={};
  for(const mood of moods){
    for(const d of [150,300,600]){
      const key='stack'+d+'-'+mood;keys.push(key);
      const [before,after]=paths.map((_,i)=>read(i,key+'.timing'));
      for(const t of [before,after])timing(t,key);
      const info=read(1,key+'.rails');rails(info,d);
      fixed.push({key,savedEye:info.saved,medianCallDelta:after.medianCalls-before.medianCalls,
        medianTriangleDelta:after.medianTriangles-before.medianTriangles});
    }
    const [base,test]=paths.map((_,i)=>read(i,'approach-'+mood));
    route(base,mood,false);route(test,mood,true);
    assert.deepEqual(base.route,test.route);
    const proof=read(1,'proof-'+mood);
    replays[mood]=depth(proof,test);
    for(const defect of [{total:137},{frames:300},{empty:[10]},{visible:[24]}])
      assert.throws(()=>depth({...proof,proof:{...proof.proof,...defect}},test));
    keys.push(...stops.map(d=>'approach-'+mood+'-'+d));
  }
  for(const path of paths){
    const files=keys.map(k=>k+'.jpg');
    assert.deepEqual(readdirSync(path).filter(k=>k.endsWith('.jpg')).sort(),files.sort());
    const ids=files.map(k=>jpeg(readFileSync(join(path,k))));
    assert.equal(new Set(ids).size,keys.length,'Repeated frame in '+path);
  }
  return {pairs:keys.length,fixed,replays,firstFullAt:130.5,
    caveat:'Concurrent sessions invalidate timing. Aggregate triangle medians are not eye savings.'};
}
assert.equal(process.argv.length,2,'B21 archive only');
assert(!readdirSync(join(import.meta.dirname,'../../../Plan/collab')).some(k=>/^B\d+\.(ready|reviewing)$/.test(k)));
console.log(JSON.stringify(pair(),null,2));
